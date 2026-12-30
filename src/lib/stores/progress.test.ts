import { describe, expect, it } from 'vitest';
import { buildCycleUnits, DEFAULT_CYCLE } from '$lib/data/curriculum';
import {
	applyLessonCompletion,
	applyStartNextCycle,
	createDefaultUserState,
	daysBetweenIsoDates,
	isLessonRusty,
	unlockedUnitsForCycle
} from './progress.svelte';

describe('progress store & spiral cycle logic', () => {
	it('unlocks appropriate stages for each skill level', () => {
		const units = buildCycleUnits(DEFAULT_CYCLE);
		expect(unlockedUnitsForCycle(units, 'beginner')).toHaveLength(1);
		expect(unlockedUnitsForCycle(units, 'intermediate')).toHaveLength(2);
		expect(unlockedUnitsForCycle(units, 'advanced')).toHaveLength(4);
	});

	it('awards full XP on first completion and 40% XP on review', () => {
		const initial = createDefaultUserState();
		const units = buildCycleUnits(initial.activeCycle);
		const lesson = units[0].lessons[0];
		const day1 = new Date('2026-12-28T10:00:00Z');

		const afterFirst = applyLessonCompletion(initial, lesson.id, 90, day1);
		expect(afterFirst.xp).toBe(lesson.xpReward);
		expect(afterFirst.streakCount).toBe(1);
		expect(afterFirst.progress[lesson.id]?.bestScore).toBe(90);

		const afterSecond = applyLessonCompletion(afterFirst, lesson.id, 100, day1);
		expect(afterSecond.xp).toBe(lesson.xpReward + Math.round(lesson.xpReward * 0.4));
		expect(afterSecond.progress[lesson.id]?.bestScore).toBe(100);
		expect(afterSecond.progress[lesson.id]?.attempts).toBe(2);
	});

	it('protects streak with streak freeze when missing exactly 1 day', () => {
		const initial = createDefaultUserState();
		const lessonId = buildCycleUnits(initial.activeCycle)[0].lessons[0].id;
		const day1 = new Date('2026-12-20T12:00:00Z');
		const day3 = new Date('2026-12-22T12:00:00Z');

		const s1 = applyLessonCompletion(initial, lessonId, 80, day1);
		expect(s1.streakCount).toBe(1);
		expect(s1.streakFreezes).toBe(1);

		const s2 = applyLessonCompletion(s1, lessonId, 85, day3);
		expect(s2.streakCount).toBe(2);
		expect(s2.streakFreezes).toBe(0);
	});

	it('auto-unlocks Stage 2 once all Stage 1 lessons are completed', () => {
		let state = createDefaultUserState();
		const units = buildCycleUnits(state.activeCycle);
		const now = new Date('2026-12-28T12:00:00Z');
		for (const lesson of units[0].lessons) {
			state = applyLessonCompletion(state, lesson.id, 95, now);
		}
		expect(state.unlockedUnits).toContain(units[1].id);
	});

	it('archives Cycle #1 and launches Cycle #2 while preserving XP and streak', () => {
		const initial = createDefaultUserState();
		const units = buildCycleUnits(initial.activeCycle);
		const day1 = new Date('2026-12-28T12:00:00Z');
		const progressed = applyLessonCompletion(initial, units[0].lessons[0].id, 92, day1);

		const cycle2 = applyStartNextCycle(
			progressed,
			{
				medium: 'ballpoint',
				focusTopic: 'Sports Car Wheels',
				artistInspiration: 'Daniel Simon',
				fastTrack: true
			},
			day1
		);

		expect(cycle2.activeCycle.cycleNumber).toBe(2);
		expect(cycle2.activeCycle.focusTopic).toBe('Sports Car Wheels');
		expect(cycle2.completedCycles).toHaveLength(1);
		expect(cycle2.completedCycles[0].cycleNumber).toBe(1);
		expect(cycle2.xp).toBe(progressed.xp);
		expect(cycle2.streakCount).toBe(progressed.streakCount);
		expect(cycle2.unlockedUnits).toEqual(['stage-3-observation']);
	});

	it('flags a completed lesson as rusty once nextReviewAt has passed', () => {
		const initial = createDefaultUserState();
		const lessonId = buildCycleUnits(initial.activeCycle)[0].lessons[0].id;
		const day1 = new Date('2026-12-01T12:00:00Z');
		const state = applyLessonCompletion(initial, lessonId, 80, day1);

		expect(isLessonRusty(state.progress[lessonId], new Date('2026-12-02T12:00:00Z'))).toBe(false);
		expect(isLessonRusty(state.progress[lessonId], new Date('2026-12-06T12:00:00Z'))).toBe(true);
		expect(daysBetweenIsoDates('2026-12-01', '2026-12-03')).toBe(2);
	});
});
