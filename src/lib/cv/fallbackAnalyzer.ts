import type { DrillAnalyzerType } from '$lib/types';
import type { CvAnalysisResult, CvMetric } from './types';

export interface RawImageStats {
	width: number;
	height: number;
	inkRatio: number;
	edgeRatio: number;
	verticalEdgeShare: number;
	horizontalEdgeShare: number;
	diagonalEdgeShare: number;
	valueBuckets: [number, number, number, number, number];
	boundingFillRatio: number;
	centerOffsetRatio: number;
}

/**
 * Pure TypeScript pixel-level analyzer operating on RGBA ImageData.
 * Serves both as a deterministic unit-testable baseline and an instant offline
 * fallback if the OpenCV.js WASM CDN is unreachable.
 */
export function computeRawImageStats(
	rgba: Uint8ClampedArray,
	width: number,
	height: number
): RawImageStats {
	const total = width * height;
	const gray = new Float32Array(total);
	let lumSum = 0;

	for (let i = 0; i < total; i++) {
		const idx = i * 4;
		const l = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
		gray[i] = l;
		lumSum += l;
	}

	const meanLum = lumSum / Math.max(1, total);
	const inkThreshold = Math.min(205, Math.max(85, meanLum - 26));

	let inkPixels = 0;
	let minX = width;
	let maxX = 0;
	let minY = height;
	let maxY = 0;
	const buckets: [number, number, number, number, number] = [0, 0, 0, 0, 0];

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const l = gray[y * width + x];
			const bucketIdx = Math.min(4, Math.floor((l / 256) * 5));
			buckets[bucketIdx] += 1;

			if (l < inkThreshold) {
				inkPixels += 1;
				if (x < minX) minX = x;
				if (x > maxX) maxX = x;
				if (y < minY) minY = y;
				if (y > maxY) maxY = y;
			}
		}
	}

	// Sobel gradient orientation breakdown
	let edgeCount = 0;
	let vertCount = 0;
	let horizCount = 0;
	let diagCount = 0;

	for (let y = 1; y < height - 1; y++) {
		for (let x = 1; x < width - 1; x++) {
			const tl = gray[(y - 1) * width + (x - 1)];
			const tc = gray[(y - 1) * width + x];
			const tr = gray[(y - 1) * width + (x + 1)];
			const ml = gray[y * width + (x - 1)];
			const mr = gray[y * width + (x + 1)];
			const bl = gray[(y + 1) * width + (x - 1)];
			const bc = gray[(y + 1) * width + x];
			const br = gray[(y + 1) * width + (x + 1)];

			const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
			const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
			const mag = Math.hypot(gx, gy);

			if (mag > 75) {
				edgeCount += 1;
				const angle = Math.abs((Math.atan2(gy, gx) * 180) / Math.PI);
				// Gradient angle is perpendicular to edge direction
				if (angle < 20 || angle > 160) {
					vertCount += 1;
				} else if (angle > 70 && angle < 110) {
					horizCount += 1;
				} else {
					diagCount += 1;
				}
			}
		}
	}

	const normBuckets: [number, number, number, number, number] = [
		buckets[0] / total,
		buckets[1] / total,
		buckets[2] / total,
		buckets[3] / total,
		buckets[4] / total
	];

	const bboxArea =
		inkPixels > 0 ? Math.max(1, (maxX - minX + 1) * (maxY - minY + 1)) : 0;
	const boundingFillRatio = bboxArea / total;

	const cx = inkPixels > 0 ? (minX + maxX) / 2 / width : 0.5;
	const cy = inkPixels > 0 ? (minY + maxY) / 2 / height : 0.5;
	const centerOffsetRatio = Math.hypot(cx - 0.5, cy - 0.5);

	const safeEdges = Math.max(1, edgeCount);
	return {
		width,
		height,
		inkRatio: inkPixels / total,
		edgeRatio: edgeCount / total,
		verticalEdgeShare: vertCount / safeEdges,
		horizontalEdgeShare: horizCount / safeEdges,
		diagonalEdgeShare: diagCount / safeEdges,
		valueBuckets: normBuckets,
		boundingFillRatio,
		centerOffsetRatio
	};
}

export function scoreStatsForDrill(
	stats: RawImageStats,
	analyzer: DrillAnalyzerType,
	engine: 'opencv-wasm' | 'canvas-fallback',
	durationMs: number,
	extra?: {
		detectedLines?: number;
		avgLineLength?: number;
		detectedEllipses?: number;
		ellipseSymmetry?: number;
		annotatedDataUrl?: string;
	}
): CvAnalysisResult {
	const metrics: CvMetric[] = [];
	const tips: string[] = [];
	let score = 72;

	// Universal blank-page / low-contrast guard
	if (stats.inkRatio < 0.004 || stats.edgeRatio < 0.003) {
		return {
			engine,
			analyzer,
			score: 45,
			metrics: [
				{ label: 'Ink Visibility', value: `${(stats.inkRatio * 100).toFixed(1)}%`, status: 'warn' },
				{ label: 'Edge Clarity', value: 'Low', status: 'warn' }
			],
			summary: 'Very faint pencil strokes detected. Try better lighting or a slightly darker 2B pass.',
			tips: [
				'Photograph your sheet under even daylight without harsh shadows.',
				'Fill the camera frame with the paper so strokes stay crisp.'
			],
			annotatedDataUrl: extra?.annotatedDataUrl,
			durationMs
		};
	}

	const inkPct = (stats.inkRatio * 100).toFixed(1);
	const fillPct = Math.round(stats.boundingFillRatio * 100);
	const centeredGood = stats.centerOffsetRatio < 0.22;

	if (analyzer === 'line-straightness') {
		const lines = extra?.detectedLines ?? Math.round(stats.edgeRatio * 220);
		const avgLen = extra?.avgLineLength ?? 62;
		const cleanStrokes = stats.inkRatio < 0.22;
		score = Math.min(
			98,
			Math.max(55, Math.round(62 + Math.min(20, lines * 1.4) + Math.min(16, avgLen / 5)))
		);
		metrics.push(
			{
				label: 'Detected Strokes',
				value: `${lines}`,
				status: lines >= 6 ? 'good' : 'warn'
			},
			{
				label: 'Stroke Continuity',
				value: avgLen >= 48 ? 'Confident' : 'Short passes',
				status: avgLen >= 48 ? 'good' : 'tip'
			},
			{
				label: 'Page Cleanliness',
				value: cleanStrokes ? 'Clean' : 'Heavy',
				status: cleanStrokes ? 'good' : 'tip'
			}
		);
		if (avgLen < 48) {
			tips.push('Ghost longer strokes from your shoulder so lines stay unbroken.');
		} else {
			tips.push('Great decisive stroke length—keep aiming cleanly for the end dot.');
		}
	} else if (analyzer === 'ellipse-accuracy') {
		const ellipses = extra?.detectedEllipses ?? Math.max(1, Math.round(stats.diagonalEdgeShare * 8));
		const sym = extra?.ellipseSymmetry ?? Math.round((1 - Math.abs(stats.verticalEdgeShare - stats.horizontalEdgeShare)) * 100);
		score = Math.min(97, Math.max(58, Math.round(58 + Math.min(18, ellipses * 3) + sym * 0.2)));
		metrics.push(
			{
				label: 'Curved Forms',
				value: `${ellipses} detected`,
				status: ellipses >= 3 ? 'good' : 'tip'
			},
			{
				label: 'Axis Balance',
				value: `${Math.min(99, sym)}%`,
				status: sym >= 72 ? 'good' : 'warn'
			},
			{ label: 'Page Framing', value: `${fillPct}%`, status: fillPct >= 20 ? 'good' : 'tip' }
		);
		tips.push('Check that your minor axis cuts every ellipse into two symmetrical halves.');
	} else if (analyzer === 'perspective-convergence') {
		const verticals = Math.round(stats.verticalEdgeShare * 100);
		const diagonals = Math.round(stats.diagonalEdgeShare * 100);
		score = Math.min(
			97,
			Math.max(58, Math.round(64 + Math.min(18, verticals * 0.6) + Math.min(15, diagonals * 0.4)))
		);
		metrics.push(
			{
				label: 'Vertical Anchors',
				value: `${verticals}%`,
				status: verticals >= 18 ? 'good' : 'tip'
			},
			{
				label: 'Receding Edges',
				value: `${diagonals}%`,
				status: diagonals >= 25 ? 'good' : 'warn'
			},
			{
				label: 'Composition',
				value: centeredGood ? 'Balanced' : 'Off-center',
				status: centeredGood ? 'good' : 'tip'
			}
		);
		tips.push('Trace receding edges lightly toward the horizon to confirm none diverge outward.');
	} else if (analyzer === 'value-distribution') {
		const activeBuckets = stats.valueBuckets.filter((v) => v > 0.03).length;
		const hasDarkAnchor = stats.valueBuckets[0] + stats.valueBuckets[1] > 0.04;
		const hasLightAnchor = stats.valueBuckets[3] + stats.valueBuckets[4] > 0.15;
		score = Math.min(
			98,
			Math.max(
				56,
				Math.round(52 + activeBuckets * 8 + (hasDarkAnchor ? 5 : 0) + (hasLightAnchor ? 5 : 0))
			)
		);
		metrics.push(
			{
				label: 'Tonal Steps',
				value: `${activeBuckets} / 5 values`,
				status: activeBuckets >= 4 ? 'good' : 'warn'
			},
			{
				label: 'Dark Shadow Anchor',
				value: hasDarkAnchor ? 'Rich V4–V5' : 'Too light',
				status: hasDarkAnchor ? 'good' : 'warn'
			},
			{
				label: 'Paper Highlights',
				value: hasLightAnchor ? 'Preserved' : 'Muddied',
				status: hasLightAnchor ? 'good' : 'tip'
			}
		);
		if (!hasDarkAnchor) {
			tips.push('Push your core shadow and V5 step darker so the light family pops.');
		} else {
			tips.push('Strong tonal range—squint at the page to verify clean light vs. shadow grouping.');
		}
	} else {
		// proportion-bounds & capstone-ai local pre-check
		score = Math.min(
			95,
			Math.max(
				62,
				Math.round(
					64 +
						(fillPct >= 18 && fillPct <= 88 ? 14 : 6) +
						(centeredGood ? 10 : 4) +
						Math.min(8, stats.edgeRatio * 120)
				)
			)
		);
		metrics.push(
			{
				label: 'Subject Scale',
				value: `${fillPct}% of frame`,
				status: fillPct >= 18 && fillPct <= 88 ? 'good' : 'tip'
			},
			{
				label: 'Ink Density',
				value: `${inkPct}%`,
				status: 'good'
			},
			{
				label: 'Placement',
				value: centeredGood ? 'Centered' : 'Edge-heavy',
				status: centeredGood ? 'good' : 'tip'
			}
		);
		tips.push(
			analyzer === 'capstone-ai'
				? 'Structural pre-check complete. Use the overlay slider & ArtWod checklist to inspect 3D planes (Gemini Vision critique unlocks in Phase 3).'
				: 'Verify your overall height-to-width bounding proportions before darkening final outlines.'
		);
	}

	const summary =
		score >= 85
			? 'Solid geometric structure and confident marks.'
			: score >= 70
				? 'Good foundation—review the highlighted metrics and checklist for your next rep.'
				: 'Promising start—focus on cleaner construction lines and stronger contrast.';

	return {
		engine,
		analyzer,
		score,
		metrics,
		summary,
		tips,
		annotatedDataUrl: extra?.annotatedDataUrl,
		durationMs
	};
}
