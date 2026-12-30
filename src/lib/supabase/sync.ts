import { getSupabaseClient } from '$lib/supabase/client';
import type { CompletedCycle, DrawingSubmission, LessonProgress, UserState } from '$lib/types';

/**
 * Pure deterministic merge between local and cloud UserState.
 * Preserves the higher XP/streak, unions completed lessons (keeping best score & latest review),
 * and merges completed cycle archives without duplicates.
 */
export function mergeUserStates(local: UserState, remote: UserState | null): UserState {
	if (!remote) return local;

	// If local hasn't onboarded yet, prefer remote completely
	if (!local.onboarded && remote.onboarded) {
		return remote;
	}
	// If remote hasn't onboarded yet, prefer local
	if (local.onboarded && !remote.onboarded) {
		return local;
	}

	// Pick whichever active cycle is further ahead (higher cycleNumber, or newer startedAt)
	const useRemoteCycle =
		remote.activeCycle.cycleNumber > local.activeCycle.cycleNumber ||
		(remote.activeCycle.cycleNumber === local.activeCycle.cycleNumber &&
			new Date(remote.activeCycle.startedAt).getTime() >
				new Date(local.activeCycle.startedAt).getTime());

	const activeCycle = useRemoteCycle ? remote.activeCycle : local.activeCycle;

	// Merge lesson progress map (union, keeping max bestScore, max attempts, latest timestamps)
	const mergedProgress: Record<string, LessonProgress> = { ...remote.progress };
	for (const [lessonId, loc] of Object.entries(local.progress)) {
		const rem = mergedProgress[lessonId];
		if (!rem) {
			mergedProgress[lessonId] = loc;
		} else {
			mergedProgress[lessonId] = {
				lessonId,
				status: 'completed',
				bestScore: Math.max(loc.bestScore, rem.bestScore),
				attempts: Math.max(loc.attempts, rem.attempts),
				completedAt:
					new Date(loc.completedAt).getTime() < new Date(rem.completedAt).getTime()
						? loc.completedAt
						: rem.completedAt,
				lastReviewedAt:
					new Date(loc.lastReviewedAt).getTime() > new Date(rem.lastReviewedAt).getTime()
						? loc.lastReviewedAt
						: rem.lastReviewedAt,
				nextReviewAt:
					new Date(loc.nextReviewAt).getTime() > new Date(rem.nextReviewAt).getTime()
						? loc.nextReviewAt
						: rem.nextReviewAt
			};
		}
	}

	// Merge completed cycles deduplicated by cycleNumber + startedAt
	const cycleMap = new Map<string, CompletedCycle>();
	for (const c of [...remote.completedCycles, ...local.completedCycles]) {
		cycleMap.set(`${c.cycleNumber}:${c.startedAt}`, c);
	}
	const completedCycles = Array.from(cycleMap.values()).sort(
		(a, b) => b.cycleNumber - a.cycleNumber
	);

	// Latest practice date
	let lastPracticeDate = local.lastPracticeDate;
	if (remote.lastPracticeDate && (!lastPracticeDate || remote.lastPracticeDate > lastPracticeDate)) {
		lastPracticeDate = remote.lastPracticeDate;
	}

	return {
		onboarded: local.onboarded || remote.onboarded,
		skillLevel: useRemoteCycle ? remote.skillLevel : local.skillLevel,
		activeCycle,
		completedCycles,
		xp: Math.max(local.xp, remote.xp),
		streakCount: Math.max(local.streakCount, remote.streakCount),
		streakFreezes: Math.max(local.streakFreezes, remote.streakFreezes),
		lastPracticeDate,
		unlockedUnits: Array.from(new Set([...local.unlockedUnits, ...remote.unlockedUnits])),
		progress: mergedProgress
	};
}

export async function fetchRemoteProfile(userId: string): Promise<UserState | null> {
	const supabase = getSupabaseClient();
	if (!supabase) return null;
	const { data, error } = await supabase
		.from('graffo_profiles')
		.select('state_json')
		.eq('user_id', userId)
		.maybeSingle();

	if (error || !data?.state_json) return null;
	return data.state_json as UserState;
}

export async function pushRemoteProfile(userId: string, state: UserState): Promise<void> {
	const supabase = getSupabaseClient();
	if (!supabase) return;
	await supabase.from('graffo_profiles').upsert(
		{
			user_id: userId,
			state_json: state,
			updated_at: new Date().toISOString()
		},
		{ onConflict: 'user_id' }
	);
}

export async function fetchRemoteSketches(userId: string): Promise<DrawingSubmission[]> {
	const supabase = getSupabaseClient();
	if (!supabase) return [];
	const { data, error } = await supabase
		.from('graffo_sketchbook_entries')
		.select('*')
		.eq('user_id', userId)
		.order('created_at', { ascending: false })
		.limit(100);

	if (error || !data) return [];

	return data
		.filter((row) => Boolean(row.image_data_url))
		.map((row) => {
			const meta = (row.feedback_json as Record<string, unknown> | null) ?? {};
			const evalModeRaw = row.eval_mode as string | null;
			const evalMode: DrawingSubmission['evalMode'] =
				evalModeRaw === 'opencv' || evalModeRaw === 'gemini-vision' ? evalModeRaw : 'self-check';
			return {
				id: row.id as string,
				lessonId: row.lesson_id as string,
				unitId: row.unit_id as string,
				stepId: typeof meta.stepId === 'string' ? meta.stepId : 'step-1',
				cycleNumber: typeof meta.cycleNumber === 'number' ? meta.cycleNumber : undefined,
				focusTopic: typeof meta.focusTopic === 'string' ? meta.focusTopic : undefined,
				source: (row.source === 'canvas' ? 'canvas' : 'paper-photo') as 'paper-photo' | 'canvas',
				imageDataUrl: row.image_data_url as string,
				createdAt: row.created_at as string,
				evalMode,
				score: typeof row.score === 'number' ? row.score : 80,
				checklistPassed: Array.isArray(meta.checklistPassed)
					? (meta.checklistPassed as string[])
					: [],
				notes: (row.self_check_note as string | null) ?? undefined,
				aiFeedback: (meta.aiFeedback as DrawingSubmission['aiFeedback']) ?? undefined
			};
		});
}

export async function pushRemoteSketch(userId: string, entry: DrawingSubmission): Promise<void> {
	const supabase = getSupabaseClient();
	if (!supabase) return;
	await supabase.from('graffo_sketchbook_entries').upsert(
		{
			id: entry.id,
			user_id: userId,
			lesson_id: entry.lessonId,
			unit_id: entry.unitId,
			source: entry.source,
			image_data_url: entry.imageDataUrl,
			eval_mode: entry.evalMode,
			score: entry.score,
			feedback_json: {
				stepId: entry.stepId,
				cycleNumber: entry.cycleNumber,
				focusTopic: entry.focusTopic,
				checklistPassed: entry.checklistPassed,
				aiFeedback: entry.aiFeedback
			},
			self_check_note: entry.notes ?? null,
			created_at: entry.createdAt
		},
		{ onConflict: 'id' }
	);
}

export async function deleteRemoteSketch(userId: string, id: string): Promise<void> {
	const supabase = getSupabaseClient();
	if (!supabase) return;
	await supabase.from('graffo_sketchbook_entries').delete().eq('id', id).eq('user_id', userId);
}
