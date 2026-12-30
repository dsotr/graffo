import { describe, expect, it } from 'vitest';
import { createDefaultUserState } from '$lib/stores/progress.svelte';
import { mergeUserStates } from '$lib/supabase/sync';
import type { UserState } from '$lib/types';

describe('mergeUserStates', () => {
	it('prefers remote state when local has not onboarded', () => {
		const local = createDefaultUserState();
		const remote: UserState = {
			...createDefaultUserState(),
			onboarded: true,
			xp: 250,
			streakCount: 4
		};
		const merged = mergeUserStates(local, remote);
		expect(merged.onboarded).toBe(true);
		expect(merged.xp).toBe(250);
		expect(merged.streakCount).toBe(4);
	});

	it('unions lesson progress and preserves higher XP, streak, and best scores', () => {
		const local: UserState = {
			...createDefaultUserState(),
			onboarded: true,
			xp: 180,
			streakCount: 3,
			lastPracticeDate: '2026-12-29',
			unlockedUnits: ['stage-1', 'stage-2'],
			progress: {
				's1-l1': {
					lessonId: 's1-l1',
					status: 'completed',
					bestScore: 80,
					attempts: 1,
					completedAt: '2026-12-28T10:00:00Z',
					lastReviewedAt: '2026-12-28T10:00:00Z',
					nextReviewAt: '2026-12-31T10:00:00Z'
				}
			}
		};

		const remote: UserState = {
			...createDefaultUserState(),
			onboarded: true,
			xp: 220,
			streakCount: 2,
			lastPracticeDate: '2026-12-30',
			unlockedUnits: ['stage-1', 'stage-3'],
			progress: {
				's1-l1': {
					lessonId: 's1-l1',
					status: 'completed',
					bestScore: 95,
					attempts: 2,
					completedAt: '2026-12-27T10:00:00Z',
					lastReviewedAt: '2026-12-30T10:00:00Z',
					nextReviewAt: '2027-01-06T10:00:00Z'
				},
				's2-l1': {
					lessonId: 's2-l1',
					status: 'completed',
					bestScore: 88,
					attempts: 1,
					completedAt: '2026-12-30T11:00:00Z',
					lastReviewedAt: '2026-12-30T11:00:00Z',
					nextReviewAt: '2027-01-02T11:00:00Z'
				}
			}
		};

		const merged = mergeUserStates(local, remote);
		expect(merged.xp).toBe(220);
		expect(merged.streakCount).toBe(3);
		expect(merged.lastPracticeDate).toBe('2026-12-30');
		expect(merged.unlockedUnits).toEqual(expect.arrayContaining(['stage-1', 'stage-2', 'stage-3']));
		expect(merged.progress['s1-l1'].bestScore).toBe(95);
		expect(merged.progress['s1-l1'].attempts).toBe(2);
		expect(merged.progress['s2-l1'].bestScore).toBe(88);
	});
});
