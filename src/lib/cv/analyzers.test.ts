import { describe, expect, it } from 'vitest';
import { computeRawImageStats, scoreStatsForDrill } from './fallbackAnalyzer';

function createBlankPaper(w: number, h: number): Uint8ClampedArray {
	const data = new Uint8ClampedArray(w * h * 4);
	for (let i = 0; i < w * h; i++) {
		data[i * 4] = 248;
		data[i * 4 + 1] = 245;
		data[i * 4 + 2] = 240;
		data[i * 4 + 3] = 255;
	}
	return data;
}

function drawDarkLine(
	data: Uint8ClampedArray,
	w: number,
	h: number,
	x0: number,
	y0: number,
	x1: number,
	y1: number
) {
	const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
	for (let i = 0; i <= steps; i++) {
		const x = Math.round(x0 + ((x1 - x0) * i) / Math.max(1, steps));
		const y = Math.round(y0 + ((y1 - y0) * i) / Math.max(1, steps));
		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				const px = x + dx;
				const py = y + dy;
				if (px >= 0 && px < w && py >= 0 && py < h) {
					const idx = (py * w + px) * 4;
					data[idx] = 32;
					data[idx + 1] = 32;
					data[idx + 2] = 32;
				}
			}
		}
	}
}

describe('CV geometric & tonal analyzers', () => {
	it('flags a blank sheet with low ink visibility', () => {
		const blank = createBlankPaper(120, 90);
		const stats = computeRawImageStats(blank, 120, 90);
		const result = scoreStatsForDrill(stats, 'line-straightness', 'canvas-fallback', 12);
		expect(result.score).toBeLessThan(55);
		expect(result.metrics[0].status).toBe('warn');
	});

	it('scores drawn lines higher and detects vertical/horizontal orientations', () => {
		const buf = createBlankPaper(160, 120);
		for (let i = 0; i < 6; i++) {
			drawDarkLine(buf, 160, 120, 20, 15 + i * 16, 140, 15 + i * 16);
		}
		const stats = computeRawImageStats(buf, 160, 120);
		expect(stats.inkRatio).toBeGreaterThan(0.02);
		expect(stats.horizontalEdgeShare).toBeGreaterThan(0.5);

		const res = scoreStatsForDrill(stats, 'line-straightness', 'opencv-wasm', 35, {
			detectedLines: 10,
			avgLineLength: 95
		});
		expect(res.score).toBeGreaterThanOrEqual(85);
		expect(res.engine).toBe('opencv-wasm');
	});

	it('evaluates tonal value scale buckets across V1-V5', () => {
		const w = 150;
		const h = 60;
		const buf = new Uint8ClampedArray(w * h * 4);
		const shades = [25, 80, 130, 185, 240];
		for (let y = 0; y < h; y++) {
			for (let x = 0; x < w; x++) {
				const band = Math.min(4, Math.floor((x / w) * 5));
				const v = shades[band];
				const idx = (y * w + x) * 4;
				buf[idx] = v;
				buf[idx + 1] = v;
				buf[idx + 2] = v;
				buf[idx + 3] = 255;
			}
		}
		const stats = computeRawImageStats(buf, w, h);
		const res = scoreStatsForDrill(stats, 'value-distribution', 'opencv-wasm', 22);
		expect(res.score).toBeGreaterThanOrEqual(90);
		expect(res.metrics[0].value).toBe('5 / 5 values');
	});
});
