import { browser } from '$app/environment';
import {
	buildCycleUnits,
	DEFAULT_CYCLE,
	getLessonById
} from '$lib/data/curriculum';
import { authStore } from '$lib/stores/auth.svelte';
import {
	fetchRemoteProfile,
	mergeUserStates,
	pushRemoteProfile
} from '$lib/supabase/sync';
import type {
	CompletedCycle,
	CycleConfig,
	LessonProgress,
	SkillLevel,
	Unit,
	UserState
} from '$lib/types';

const STORAGE_KEY = 'graffo_user_state_v2';

const REVIEW_INTERVAL_DAYS = [3, 7, 14, 30];

export function todayLocalIso(now: Date = new Date()): string {
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, '0');
	const d = String(now.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function daysBetweenIsoDates(fromIso: string, toIso: string): number {
	const [fy, fm, fd] = fromIso.split('-').map(Number);
	const [ty, tm, td] = toIso.split('-').map(Number);
	const fromUtc = Date.UTC(fy, fm - 1, fd);
	const toUtc = Date.UTC(ty, tm - 1, td);
	return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function computeNextReviewIso(attempts: number, now: Date = new Date()): string {
	const idx = Math.min(Math.max(attempts - 1, 0), REVIEW_INTERVAL_DAYS.length - 1);
	const days = REVIEW_INTERVAL_DAYS[idx];
	return new Date(now.getTime() + days * 86_400_000).toISOString();
}

export function isLessonRusty(progress: LessonProgress | undefined, now: Date = new Date()): boolean {
	if (!progress) return false;
	return new Date(progress.nextReviewAt).getTime() <= now.getTime();
}

export function unlockedUnitsForCycle(units: Unit[], level: SkillLevel): string[] {
	if (units.length === 0) return [];
	if (level === 'advanced') return units.slice(0, Math.min(4, units.length)).map((u) => u.id);
	if (level === 'intermediate') return units.slice(0, Math.min(2, units.length)).map((u) => u.id);
	return [units[0].id];
}

export function createDefaultUserState(): UserState {
	const defaultUnits = buildCycleUnits(DEFAULT_CYCLE);
	return {
		onboarded: false,
		skillLevel: 'beginner',
		activeCycle: { ...DEFAULT_CYCLE, startedAt: new Date().toISOString() },
		completedCycles: [],
		xp: 0,
		streakCount: 0,
		streakFreezes: 1,
		lastPracticeDate: null,
		unlockedUnits: [defaultUnits[0].id],
		progress: {}
	};
}

export function applyLessonCompletion(
	state: UserState,
	lessonId: string,
	score: number,
	now: Date = new Date()
): UserState {
	const units = buildCycleUnits(state.activeCycle);
	const found = getLessonById(lessonId, units);
	if (!found) return state;

	const today = todayLocalIso(now);
	let streakCount = state.streakCount;
	let streakFreezes = state.streakFreezes;

	if (!state.lastPracticeDate) {
		streakCount = 1;
	} else {
		const diff = daysBetweenIsoDates(state.lastPracticeDate, today);
		if (diff === 1) {
			streakCount += 1;
		} else if (diff === 2 && streakFreezes > 0) {
			streakFreezes -= 1;
			streakCount += 1;
		} else if (diff > 1) {
			streakCount = 1;
		}
	}

	const prev = state.progress[lessonId];
	const attempts = (prev?.attempts ?? 0) + 1;
	const wasCompleted = Boolean(prev);
	const earnedXp = wasCompleted ? Math.round(found.lesson.xpReward * 0.4) : found.lesson.xpReward;

	const nextProgress: Record<string, LessonProgress> = {
		...state.progress,
		[lessonId]: {
			lessonId,
			status: 'completed',
			bestScore: Math.max(prev?.bestScore ?? 0, Math.round(score)),
			attempts,
			completedAt: prev?.completedAt ?? now.toISOString(),
			lastReviewedAt: now.toISOString(),
			nextReviewAt: computeNextReviewIso(attempts, now)
		}
	};

	// Auto-unlock next stage once every workout in the current stage is complete
	const unlockedSet = new Set(state.unlockedUnits);
	unlockedSet.add(found.unit.id);
	const unitComplete = found.unit.lessons.every((l) => Boolean(nextProgress[l.id]));
	if (unitComplete) {
		const unitIdx = units.findIndex((u) => u.id === found.unit.id);
		const nextUnit = units[unitIdx + 1];
		if (nextUnit) {
			unlockedSet.add(nextUnit.id);
		}
	}

	return {
		...state,
		xp: state.xp + earnedXp,
		streakCount,
		streakFreezes,
		lastPracticeDate: today,
		unlockedUnits: Array.from(unlockedSet),
		progress: nextProgress
	};
}

export function applyStartNextCycle(
	state: UserState,
	nextConfig: Omit<CycleConfig, 'cycleNumber' | 'startedAt'>,
	now: Date = new Date()
): UserState {
	const currentUnits = buildCycleUnits(state.activeCycle);
	const currentLessons = currentUnits.flatMap((u) => u.lessons);
	const doneInCurrent = currentLessons.filter((l) => Boolean(state.progress[l.id])).length;

	const archived: CompletedCycle = {
		...state.activeCycle,
		completedAt: now.toISOString(),
		lessonsCompleted: doneInCurrent
	};

	const nextCycle: CycleConfig = {
		...nextConfig,
		cycleNumber: state.activeCycle.cycleNumber + 1,
		startedAt: now.toISOString()
	};

	const nextUnits = buildCycleUnits(nextCycle);
	return {
		...state,
		activeCycle: nextCycle,
		completedCycles: [archived, ...state.completedCycles],
		unlockedUnits: [nextUnits[0].id],
		progress: {} // Fresh stage progression for the new spiral cycle while preserving XP, Streak & Sketchbook!
	};
}

function loadInitialState(): UserState {
	if (!browser) return createDefaultUserState();
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return createDefaultUserState();
		const parsed = JSON.parse(raw) as Partial<UserState>;
		const activeCycle = parsed.activeCycle ?? { ...DEFAULT_CYCLE, startedAt: new Date().toISOString() };
		const units = buildCycleUnits(activeCycle);
		return {
			...createDefaultUserState(),
			...parsed,
			activeCycle,
			completedCycles: parsed.completedCycles ?? [],
			unlockedUnits:
				parsed.unlockedUnits && parsed.unlockedUnits.length > 0
					? parsed.unlockedUnits
					: [units[0].id],
			progress: parsed.progress ?? {}
		};
	} catch {
		return createDefaultUserState();
	}
}

class ProgressStore {
	state = $state<UserState>(loadInitialState());

	private persist() {
		if (!browser) return;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
		} catch {
			// Ignore storage quota errors
		}
		if (authStore.isAuthorized && authStore.user) {
			void pushRemoteProfile(authStore.user.id, $state.snapshot(this.state));
		}
	}

	async syncWithCloud(userId: string) {
		authStore.syncStatus = 'syncing';
		try {
			const remote = await fetchRemoteProfile(userId);
			const merged = mergeUserStates($state.snapshot(this.state), remote);
			this.state = merged;
			if (browser) {
				try {
					localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
				} catch {
					// Ignore storage quota errors
				}
			}
			await pushRemoteProfile(userId, merged);
			authStore.syncStatus = 'synced';
		} catch {
			authStore.syncStatus = 'error';
		}
	}

	get units(): Unit[] {
		return buildCycleUnits(this.state.activeCycle);
	}

	startInitialCycle(config: Omit<CycleConfig, 'cycleNumber' | 'startedAt'>, level: SkillLevel) {
		const activeCycle: CycleConfig = {
			...config,
			cycleNumber: 1,
			startedAt: new Date().toISOString()
		};
		const units = buildCycleUnits(activeCycle);
		this.state = {
			...this.state,
			onboarded: true,
			skillLevel: level,
			activeCycle,
			unlockedUnits: unlockedUnitsForCycle(units, level)
		};
		this.persist();
	}

	updateActiveCycle(partial: Partial<Omit<CycleConfig, 'cycleNumber' | 'startedAt'>>) {
		const nextCycle = { ...this.state.activeCycle, ...partial };
		const nextUnits = buildCycleUnits(nextCycle);
		const unlocked = new Set(this.state.unlockedUnits);
		if (nextUnits[0]) unlocked.add(nextUnits[0].id);
		this.state = {
			...this.state,
			activeCycle: nextCycle,
			unlockedUnits: Array.from(unlocked)
		};
		this.persist();
	}

	startNextCycle(config: Omit<CycleConfig, 'cycleNumber' | 'startedAt'>) {
		this.state = applyStartNextCycle(this.state, config);
		this.persist();
	}

	completeLesson(lessonId: string, score: number) {
		this.state = applyLessonCompletion(this.state, lessonId, score);
		this.persist();
	}

	unlockUnit(unitId: string) {
		if (this.state.unlockedUnits.includes(unitId)) return;
		this.state = {
			...this.state,
			unlockedUnits: [...this.state.unlockedUnits, unitId]
		};
		this.persist();
	}

	resetAll() {
		this.state = createDefaultUserState();
		this.persist();
	}

	isUnitUnlocked(unitId: string): boolean {
		return this.state.unlockedUnits.includes(unitId);
	}

	get rustyLessonIds(): string[] {
		return Object.values(this.state.progress)
			.filter((p) => isLessonRusty(p))
			.map((p) => p.lessonId);
	}

	get completedCount(): number {
		const activeIds = new Set(this.units.flatMap((u) => u.lessons.map((l) => l.id)));
		return Object.keys(this.state.progress).filter((id) => activeIds.has(id)).length;
	}

	get totalLessonsInCycle(): number {
		return this.units.reduce((acc, u) => acc + u.lessons.length, 0);
	}

	get isCycleComplete(): boolean {
		return this.totalLessonsInCycle > 0 && this.completedCount >= this.totalLessonsInCycle;
	}
}

export const progressStore = new ProgressStore();
