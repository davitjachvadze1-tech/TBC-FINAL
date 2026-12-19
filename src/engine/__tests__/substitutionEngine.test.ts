import { describe, expect, it } from 'vitest';
import { createSeedData } from '../../data/seedData';
import {
  generateSubstitutionsForAbsence,
  proposeSubstitutionsForLesson,
} from '../substitutionEngine';
import { Lesson } from '../../types/timetable';

describe('AI Substitution Engine', () => {
  it('excludes the absent teacher and unqualified teachers', () => {
    const seed = createSeedData();
    const mathLesson = seed.lessons.find(
      (l) => l.subject_id === 'subj_math' && l.teacher_id === 't1',
    );
    expect(mathLesson).toBeDefined();

    const candidates = proposeSubstitutionsForLesson({
      lesson: mathLesson!,
      allLessons: seed.lessons,
      teachers: seed.teachers,
      profiles: seed.profiles,
      rooms: seed.rooms,
      subjects: seed.subjects,
      classes: seed.classes,
      availability: seed.teacher_availability,
    });

    expect(candidates.length).toBeGreaterThan(0);
    expect(candidates.length).toBeLessThanOrEqual(3);

    for (const cand of candidates) {
      expect(cand.teacher_id).not.toBe(mathLesson!.teacher_id);
      const teacher = seed.teachers.find((t) => t.id === cand.teacher_id)!;
      expect(teacher.subjects).toContain(mathLesson!.subject_id);
    }
  });

  it('respects teacher unavailability and busy slots (hard constraints)', () => {
    const seed = createSeedData();
    const targetLesson: Lesson = {
      id: 'test_l1',
      class_id: 'cls_9b',
      subject_id: 'subj_math',
      teacher_id: 't1',
      room_id: 'r_401',
      day: 0,
      period: 7,
      status: 'scheduled',
    };

    // Only t2 and t3 also teach math; mark t2 unavailable at day 0 period 7 and give t3 a lesson there
    const availability = seed.teacher_availability.map((a) =>
      a.teacher_id === 't2' && a.day === 0 && a.period === 7
        ? { ...a, is_available: false }
        : a,
    );
    const lessonsWithT3Busy: Lesson[] = [
      ...seed.lessons,
      targetLesson,
      {
        id: 'busy_t3',
        class_id: 'cls_7a',
        subject_id: 'subj_bio',
        teacher_id: 't3',
        room_id: 'r_101',
        day: 0,
        period: 7,
        status: 'scheduled',
      },
    ];

    const candidates = proposeSubstitutionsForLesson({
      lesson: targetLesson,
      allLessons: lessonsWithT3Busy,
      teachers: seed.teachers,
      profiles: seed.profiles,
      rooms: seed.rooms,
      subjects: seed.subjects,
      classes: seed.classes,
      availability,
    });

    expect(candidates).toHaveLength(0);
  });

  it('prefers same building and balanced workload with Georgian breakdown', () => {
    const seed = createSeedData();
    const targetLesson: Lesson = {
      id: 'test_l2',
      class_id: 'cls_8a',
      subject_id: 'subj_math',
      teacher_id: 't1',
      room_id: 'r_201', // კორპუსი A, floor 2
      day: 4,
      period: 7,
      status: 'scheduled',
    };

    const lessons = [...seed.lessons, targetLesson];
    const candidates = proposeSubstitutionsForLesson({
      lesson: targetLesson,
      allLessons: lessons,
      teachers: seed.teachers,
      profiles: seed.profiles,
      rooms: seed.rooms,
      subjects: seed.subjects,
      classes: seed.classes,
      availability: seed.teacher_availability,
    });

    expect(candidates.length).toBeGreaterThanOrEqual(2);
    expect(candidates[0].score).toBeGreaterThanOrEqual(candidates[1].score);
    const labels = candidates[0].breakdown.map((b) => b.label_ka);
    expect(labels).toContain('ოთახი თავისუფალია');
    expect(labels).toContain('იგივე კორპუსში');
  });

  it('generates ranked proposals for all affected lessons in an absence', () => {
    const seed = createSeedData();
    const t1WedLessons = seed.lessons.filter(
      (l) => l.teacher_id === 't1' && l.day === 2 && [2, 3].includes(l.period),
    );
    expect(t1WedLessons.length).toBeGreaterThan(0);

    const proposals = generateSubstitutionsForAbsence({
      absence: {
        id: 'abs_test',
        teacher_id: 't1',
        date: '2026-12-09',
        day: 2,
        periods: [2, 3],
        reason: 'ოჯახური გარემოება',
        status: 'approved',
        created_at: new Date().toISOString(),
      },
      allLessons: seed.lessons,
      teachers: seed.teachers,
      profiles: seed.profiles,
      rooms: seed.rooms,
      subjects: seed.subjects,
      classes: seed.classes,
      availability: seed.teacher_availability,
    });

    expect(proposals.length).toBeGreaterThan(0);
    expect(proposals.every((p) => p.status === 'pending')).toBe(true);
  });
});
