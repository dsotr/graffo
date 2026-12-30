export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type UnitAccent = 'cobalt' | 'ochre' | 'coral' | 'sage';

export type DrawingMedium = 'graphite' | 'ballpoint' | 'charcoal' | 'digital-1brush';

export interface ArtistArtwork {
	url: string;
	caption: string;
}

export interface ArtistPreset {
	name: string;
	slug: string;
	processCue: string;
	imageUrl: string;
	artworks?: ArtistArtwork[];
	studyNotes?: string[];
}

export interface CycleConfig {
	cycleNumber: number;
	medium: DrawingMedium;
	focusTopic: string;
	artistInspiration: string;
	fastTrack: boolean; // Skips Stages 1 & 2 for returning/advanced cycles (4-stage cycle)
	startedAt: string;
}

export interface CompletedCycle extends CycleConfig {
	completedAt: string;
	lessonsCompleted: number;
}

export type Form3DType =
	| 'box'
	| 'plane-stack'
	| 'cylinder'
	| 'taper-tube'
	| 'carved-block'
	| 'organic-bean'
	| 'mug'
	| 'sphere-lit'
	| 'head-mannequin';

export type WorkoutFormat =
	| 'warmup-sprint'
	| 'studio-3d'
	| 'guided-stages'
	| 'memory-rotation'
	| 'capstone';

export type DiagramId =
	| 'ghosted-lines'
	| 'ellipse-axis'
	| 'planes-horizon'
	| 'box-1pt'
	| 'box-2pt'
	| 'box-2pt-error'
	| 'cylinder-3d'
	| 'sphere-cross'
	| 'taper-bend'
	| 'carve-round'
	| 'organic-bean'
	| 'contour-wrap'
	| 'form-combo-mug'
	| 'form-combo-hammer'
	| 'value-scale'
	| 'sphere-light'
	| 'head-loomis-box'
	| 'imagination-rotate';

export type DrillAnalyzerType =
	| 'line-straightness'
	| 'ellipse-accuracy'
	| 'perspective-convergence'
	| 'proportion-bounds'
	| 'value-distribution'
	| 'capstone-ai';

export interface EyeQuizStep {
	id: string;
	kind: 'eye-quiz';
	title: string;
	prompt: string;
	diagram?: DiagramId;
	options: {
		id: string;
		label: string;
		detail?: string;
	}[];
	correctOptionId: string;
	explanation: string;
}

export interface ConceptStep {
	id: string;
	kind: 'concept';
	title: string;
	principleTag: string;
	summary: string;
	bullets: string[];
	diagram: DiagramId;
}

export interface GuidedStage {
	label: string;
	instruction: string;
	pencilTip: string;
}

export interface PaperWorkoutStep {
	id: string;
	kind: 'paper-workout';
	format: WorkoutFormat;
	title: string;
	goalTag: string;
	durationMinutes: number;
	setsCount?: number;
	memoryStudySeconds?: number;
	instructions: string[];
	stages?: GuidedStage[];
	form3d?: Form3DType;
	illustrationUrl?: string;
	diagram: DiagramId;
	analyzer: DrillAnalyzerType;
	isCapstone?: boolean;
	checklist: string[];
}

export type LessonStep = ConceptStep | EyeQuizStep | PaperWorkoutStep;

export interface Lesson {
	id: string;
	unitId: string;
	order: number;
	title: string;
	subtitle: string;
	estimatedMinutes: number;
	xpReward: number;
	isCapstone?: boolean;
	steps: LessonStep[];
}

export interface Unit {
	id: string;
	number: number;
	title: string;
	artwodPillar: string;
	description: string;
	accent: UnitAccent;
	illustrationUrl: string;
	recommendedStartFor: SkillLevel;
	lessons: Lesson[];
}

/**
 * Hardware-agnostic submission contract so v1 (paper photo) and v2 (tablet canvas)
 * plug into the same evaluation & sketchbook pipeline.
 */
export interface DrawingSubmission {
	id: string;
	cycleNumber?: number;
	focusTopic?: string;
	lessonId: string;
	unitId: string;
	stepId: string;
	source: 'paper-photo' | 'canvas';
	imageDataUrl: string;
	createdAt: string;
	evalMode: 'self-check' | 'opencv' | 'gemini-vision';
	score: number;
	checklistPassed: string[];
	notes?: string;
	aiFeedback?: {
		strengths: string[];
		improvements: string[];
		nextAction: string;
	};
}

export interface LessonProgress {
	lessonId: string;
	status: 'completed';
	bestScore: number;
	attempts: number;
	completedAt: string;
	lastReviewedAt: string;
	nextReviewAt: string;
}

export interface UserState {
	onboarded: boolean;
	skillLevel: SkillLevel;
	activeCycle: CycleConfig;
	completedCycles: CompletedCycle[];
	xp: number;
	streakCount: number;
	streakFreezes: number;
	lastPracticeDate: string | null;
	unlockedUnits: string[];
	progress: Record<string, LessonProgress>;
}

export interface DiagnosticQuestion {
	id: string;
	prompt: string;
	diagram: DiagramId;
	options: { id: string; label: string }[];
	correctOptionId: string;
	weight: number;
}
