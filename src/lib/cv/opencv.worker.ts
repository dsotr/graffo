/// <reference lib="webworker" />

import type { DrillAnalyzerType } from '$lib/types';
import { computeRawImageStats, scoreStatsForDrill } from './fallbackAnalyzer';
import type { CvAnalysisResult } from './types';

declare const self: DedicatedWorkerGlobalScope & {
	cv?: any;
	Module?: Record<string, unknown>;
};

const OPENCV_CDN_URL = 'https://docs.opencv.org/4.10.0/opencv.js';
let cvReadyPromise: Promise<any> | null = null;

function loadOpenCv(): Promise<any> {
	if (cvReadyPromise) return cvReadyPromise;

	cvReadyPromise = new Promise((resolve, reject) => {
		const timeout = setTimeout(() => {
			reject(new Error('OpenCV.js WASM load timeout'));
		}, 15_000);

		try {
			self.Module = {
				onRuntimeInitialized: () => {
					clearTimeout(timeout);
					resolve(self.cv);
				}
			};
			importScripts(OPENCV_CDN_URL);
			// Some builds expose a Promise-like cv or already-ready Mat
			if (self.cv && typeof self.cv.Mat === 'function') {
				clearTimeout(timeout);
				resolve(self.cv);
			}
		} catch (err) {
			clearTimeout(timeout);
			reject(err);
		}
	});

	return cvReadyPromise;
}

interface WorkerRequest {
	id: number;
	analyzer: DrillAnalyzerType;
	width: number;
	height: number;
	rgbaBuffer: ArrayBuffer;
}

interface WorkerResponse {
	id: number;
	result?: CvAnalysisResult;
	annotatedRgba?: ArrayBuffer;
	annotatedWidth?: number;
	annotatedHeight?: number;
	error?: string;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
	const { id, analyzer, width, height, rgbaBuffer } = event.data;
	const t0 = performance.now();
	const rgba = new Uint8ClampedArray(rgbaBuffer);
	const baseStats = computeRawImageStats(rgba, width, height);

	try {
		const cv = await loadOpenCv();
		const src = cv.matFromImageData({ data: rgba, width, height });
		const gray = new cv.Mat();
		const blurred = new cv.Mat();
		const edges = new cv.Mat();
		const overlay = src.clone();

		cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
		cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0);
		cv.Canny(blurred, edges, 45, 130);

		let detectedLines = 0;
		let avgLineLength = 0;
		let detectedEllipses = 0;
		let ellipseSymmetry = 78;

		// 1. Probabilistic Hough Lines for line/perspective drills
		const lines = new cv.Mat();
		cv.HoughLinesP(edges, lines, 1, Math.PI / 180, 40, Math.max(24, width * 0.06), 12);
		detectedLines = lines.rows;

		let lengthSum = 0;
		for (let i = 0; i < Math.min(lines.rows, 60); i++) {
			const x1 = lines.data32S[i * 4];
			const y1 = lines.data32S[i * 4 + 1];
			const x2 = lines.data32S[i * 4 + 2];
			const y2 = lines.data32S[i * 4 + 3];
			lengthSum += Math.hypot(x2 - x1, y2 - y1);

			if (analyzer === 'line-straightness' || analyzer === 'perspective-convergence') {
				cv.line(overlay, new cv.Point(x1, y1), new cv.Point(x2, y2), [43, 89, 195, 220], 2);
			}
		}
		avgLineLength = detectedLines > 0 ? lengthSum / Math.min(detectedLines, 60) : 0;

		// 2. Contours & Ellipse fitting for ellipse/form drills
		const contours = new cv.MatVector();
		const hierarchy = new cv.Mat();
		cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

		let symSum = 0;
		for (let i = 0; i < contours.size(); i++) {
			const cnt = contours.get(i);
			const area = cv.contourArea(cnt);
			if (cnt.rows >= 12 && area > width * height * 0.002) {
				try {
					const rect = cv.fitEllipse(cnt);
					const major = Math.max(rect.size.width, rect.size.height);
					const minor = Math.min(rect.size.width, rect.size.height);
					if (major > 18 && minor > 6) {
						detectedEllipses += 1;
						symSum += Math.min(100, Math.round((minor / major) * 100 + 45));
						if (analyzer === 'ellipse-accuracy' || analyzer === 'proportion-bounds') {
							cv.ellipse1(overlay, rect, [224, 90, 71, 210], 2);
						}
					}
				} catch {
					// Ignore degenerate contours
				}
			}
			cnt.delete();
		}
		if (detectedEllipses > 0) {
			ellipseSymmetry = Math.round(symSum / detectedEllipses);
		}

		const annotatedCopy = new Uint8ClampedArray(overlay.data);
		const durationMs = Math.round(performance.now() - t0);

		const result = scoreStatsForDrill(baseStats, analyzer, 'opencv-wasm', durationMs, {
			detectedLines,
			avgLineLength,
			detectedEllipses,
			ellipseSymmetry
		});

		src.delete();
		gray.delete();
		blurred.delete();
		edges.delete();
		overlay.delete();
		lines.delete();
		contours.delete();
		hierarchy.delete();

		const resp: WorkerResponse = {
			id,
			result,
			annotatedRgba: annotatedCopy.buffer,
			annotatedWidth: width,
			annotatedHeight: height
		};
		self.postMessage(resp, [annotatedCopy.buffer]);
	} catch {
		// Graceful offline fallback using our TypeScript Sobel/histogram analyzer
		const durationMs = Math.round(performance.now() - t0);
		const result = scoreStatsForDrill(baseStats, analyzer, 'canvas-fallback', durationMs);
		const resp: WorkerResponse = { id, result };
		self.postMessage(resp);
	}
};
