import { describe, expect, it } from 'vitest';
import {
	buildCycleUnits,
	DEFAULT_CYCLE,
	DIAGNOSTIC_QUESTIONS,
	getAllLessons,
	getLessonById
} from './curriculum';

describe('ArtWod 6-Stage Spiral Cycle curriculum', () => {
	it('builds 6 ordered self-paced stages with a capstone project in Stage 6', () => {
		const units = buildCycleUnits(DEFAULT_CYCLE);
		expect(units).toHaveLength(6);
		units.forEach((unit, idx) => {
			expect(unit.number).toBe(idx + 1);
			expect(unit.lessons.length).toBeGreaterThanOrEqual(2);
		});
		expect(units[5].lessons.some((l) => l.isCapstone)).toBe(true);
		expect(getAllLessons(units).length).toBe(12);
	});

	it('supports 4-Stage Fast Track mode skipping Stages 1 & 2', () => {
		const fastUnits = buildCycleUnits({ ...DEFAULT_CYCLE, fastTrack: true });
		expect(fastUnits).toHaveLength(4);
		expect(fastUnits[0].number).toBe(3);
		expect(fastUnits[3].number).toBe(6);
	});

	it('dynamically injects custom micro-focus and artist inspiration into Stages 4-6', () => {
		const units = buildCycleUnits({
			...DEFAULT_CYCLE,
			cycleNumber: 2,
			focusTopic: 'Dwarf Noses',
			artistInspiration: 'Kim Jung Gi',
			medium: 'ballpoint'
		});
		expect(units[3].title).toContain('Dwarf Noses');
		expect(units[4].title).toContain('Kim Jung Gi');
		expect(units[5].title).toContain('Dwarf Noses');
		expect(units[0].artwodPillar).toContain('Ballpoint Pen');
	});

	it('has unique lesson IDs and valid lookups', () => {
		const units = buildCycleUnits(DEFAULT_CYCLE);
		const lessons = getAllLessons(units);
		const uniqueIds = new Set(lessons.map((l) => l.id));
		expect(uniqueIds.size).toBe(lessons.length);

		for (const lesson of lessons) {
			const found = getLessonById(lesson.id, units);
			expect(found?.lesson.id).toBe(lesson.id);
			expect(found?.unit.id).toBe(lesson.unitId);
		}
		expect(DIAGNOSTIC_QUESTIONS.length).toBeGreaterThanOrEqual(4);
	});
});
