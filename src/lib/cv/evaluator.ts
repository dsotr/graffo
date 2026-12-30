import type { DrillAnalyzerType } from '$lib/types';
import { computeRawImageStats, scoreStatsForDrill } from './fallbackAnalyzer';
import type { CvAnalysisResult } from './types';

let workerInstance: Worker | null = null;
let reqSeq = 0;

function getWorker(): Worker | null {
	if (typeof window === 'undefined' || typeof Worker === 'undefined') return null;
	if (!workerInstance) {
		workerInstance = new Worker(new URL('./opencv.worker.ts', import.meta.url), {
			type: 'classic'
		});
	}
	return workerInstance;
}

async function dataUrlToImageData(
	dataUrl: string,
	maxDim = 640
): Promise<{ imageData: ImageData; width: number; height: number }> {
	const img = await new Promise<HTMLImageElement>((resolve, reject) => {
		const el = new Image();
		el.onload = () => resolve(el);
		el.onerror = reject;
		el.src = dataUrl;
	});

	const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
	const width = Math.max(1, Math.round(img.width * scale));
	const height = Math.max(1, Math.round(img.height * scale));

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) throw new Error('Canvas 2D context unavailable');
	ctx.drawImage(img, 0, 0, width, height);
	return { imageData: ctx.getImageData(0, 0, width, height), width, height };
}

function rgbaToDataUrl(buffer: ArrayBuffer, width: number, height: number): string {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) return '';
	const imgData = new ImageData(new Uint8ClampedArray(buffer), width, height);
	ctx.putImageData(imgData, 0, 0);
	return canvas.toDataURL('image/png');
}

/**
 * Lazy-loads OpenCV.js WASM in a background Web Worker to evaluate a paper drawing
 * without blocking the UI thread. Falls back seamlessly to the local TypeScript
 * Sobel/histogram analyzer if offline or if Worker execution fails.
 */
export async function analyzeDrawingPhoto(
	imageDataUrl: string,
	analyzer: DrillAnalyzerType
): Promise<CvAnalysisResult> {
	const t0 = performance.now();
	const { imageData, width, height } = await dataUrlToImageData(imageDataUrl, 640);

	const worker = getWorker();
	if (!worker) {
		const stats = computeRawImageStats(imageData.data, width, height);
		return scoreStatsForDrill(stats, analyzer, 'canvas-fallback', Math.round(performance.now() - t0));
	}

	const id = ++reqSeq;
	const copy = new Uint8ClampedArray(imageData.data);

	return new Promise<CvAnalysisResult>((resolve) => {
		const timer = setTimeout(() => {
			const stats = computeRawImageStats(imageData.data, width, height);
			resolve(
				scoreStatsForDrill(stats, analyzer, 'canvas-fallback', Math.round(performance.now() - t0))
			);
		}, 18_000);

		const onMessage = (event: MessageEvent) => {
			if (event.data?.id !== id) return;
			clearTimeout(timer);
			worker.removeEventListener('message', onMessage);
			worker.removeEventListener('error', onError);

			const result: CvAnalysisResult = event.data.result;
			if (event.data.annotatedRgba && event.data.annotatedWidth && event.data.annotatedHeight) {
				result.annotatedDataUrl = rgbaToDataUrl(
					event.data.annotatedRgba,
					event.data.annotatedWidth,
					event.data.annotatedHeight
				);
			}
			resolve(result);
		};

		const onError = () => {
			clearTimeout(timer);
			worker.removeEventListener('message', onMessage);
			worker.removeEventListener('error', onError);
			const stats = computeRawImageStats(imageData.data, width, height);
			resolve(
				scoreStatsForDrill(stats, analyzer, 'canvas-fallback', Math.round(performance.now() - t0))
			);
		};

		worker.addEventListener('message', onMessage);
		worker.addEventListener('error', onError);
		worker.postMessage(
			{
				id,
				analyzer,
				width,
				height,
				rgbaBuffer: copy.buffer
			},
			[copy.buffer]
		);
	});
}
