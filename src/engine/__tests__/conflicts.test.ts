import { describe, expect, it } from 'vitest';
import { createSeedData } from '../../data/seedData';
import { detectLessonConflicts, findAllScheduleConflicts } from '../conflicts';
import { Lesson } from '../../types/timetable';

describe('Conflict Detection Engine', () => {
  it('seed data has zero scheduling errors', () => {
    const seed = createSeedData();
    const conflictsMap = findAllScheduleConflicts({
      allLessons: seed.lessons,
      availability: seed.teacher_availability,
      subjects: seed.subjects,
      rooms: seed.rooms,
      teachers: seed.teachers,
      profiles: seed.profiles,
      classes: seed.classes,
    });

    const errors = Object.values(conflictsMap)
      .flat()
      .filter((c) => c.severity === 'error');
    expect(errors).toHaveLength(0);
  });

  it('detects teacher, room, and class double-booking with Georgian messages', () => {
    const seed = createSeedData();
    const existing = seed.lessons[0];

    const conflictingMove: Lesson = {
      id: 'moved_lesson',
      class_id: existing.class_id,
      subject_id: existing.subject_id,
      teacher_id: existing.teacher_id,
      room_id: existing.room_id,
      day: existing.day,
      period: existing.period,
      status: 'scheduled',
    };

    const conflicts = detectLessonConflicts(conflictingMove, {
      allLessons: seed.lessons,
      availability: seed.teacher_availability,
      subjects: seed.subjects,
      rooms: seed.rooms,
      teachers: seed.teachers,
      profiles: seed.profiles,
      classes: seed.classes,
    });

    const types = conflicts.map((c) => c.type);
    expect(types).toContain('teacher_double_booking');
    expect(types).toContain('room_double_booking');
    expect(types).toContain('class_double_booking');
    expect(conflicts[0].message_ka).toContain('გადაფარვა');
  });

  it('warns when a class has more than 3 consecutive heavy subjects', () => {
    const seed = createSeedData();
    const fourHeavy: Lesson[] = [1, 2, 3, 4].map((p) => ({
      id: `heavy_${p}`,
      class_id: 'cls_9b',
      subject_id: 'subj_math',
      teacher_id: p <= 2 ? 't1' : 't2',
      room_id: `r_10${p}`,
      day: 4,
      period: p,
      status: 'scheduled',
    }));

    const conflicts = detectLessonConflicts(fourHeavy[3], {
      allLessons: fourHeavy,
      availability: seed.teacher_availability,
      subjects: seed.subjects,
      rooms: seed.rooms,
      teachers: seed.teachers,
      profiles: seed.profiles,
      classes: seed.classes,
    });

    expect(conflicts.some((c) => c.type === 'heavy_consecutive_warning')).toBe(true);
  });
});
