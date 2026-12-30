import type { DrillAnalyzerType } from '$lib/types';

export interface CvMetric {
	label: string;
	value: string;
	status: 'good' | 'warn' | 'tip';
}

export interface CvAnalysisResult {
	engine: 'opencv-wasm' | 'canvas-fallback';
	analyzer: DrillAnalyzerType;
	score: number;
	metrics: CvMetric[];
	summary: string;
	tips: string[];
	annotatedDataUrl?: string;
	durationMs: number;
}
