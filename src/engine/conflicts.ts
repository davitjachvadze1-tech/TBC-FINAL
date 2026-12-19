import {
  ConflictResult,
  Lesson,
  Profile,
  Room,
  SchoolClass,
  Subject,
  Teacher,
  TeacherAvailability,
} from '../types/timetable';

export interface ConflictContext {
  allLessons: Lesson[];
  availability: TeacherAvailability[];
  subjects: Subject[];
  rooms: Room[];
  teachers: Teacher[];
  profiles: Profile[];
  classes: SchoolClass[];
}

export function getTeacherName(teacherId: string, teachers: Teacher[], profiles: Profile[]): string {
  const teacher = teachers.find((t) => t.id === teacherId);
  if (!teacher) return 'უცნობი მასწავლებელი';
  const profile = profiles.find((p) => p.id === teacher.profile_id);
  return profile?.full_name ?? 'უცნობი მასწავლებელი';
}

export function getRoomLabel(roomId: string, rooms: Room[]): string {
  const room = rooms.find((r) => r.id === roomId);
  return room ? `ოთახი ${room.number} (${room.building})` : 'უცნობი ოთახი';
}

export function getClassName(classId: string, classes: SchoolClass[]): string {
  return classes.find((c) => c.id === classId)?.name ?? classId;
}

export function getMaxConsecutiveHeavySubjectsForClassDay(
  classId: string,
  day: number,
  lessons: Lesson[],
  subjects: Subject[],
): number {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const dayLessons = lessons
    .filter((l) => l.class_id === classId && l.day === day && l.status !== 'cancelled')
    .sort((a, b) => a.period - b.period);

  let maxRun = 0;
  let currentRun = 0;
  let prevPeriod: number | null = null;

  for (const lesson of dayLessons) {
    const isHeavy = subjectMap.get(lesson.subject_id)?.is_heavy ?? false;
    if (!isHeavy) {
      currentRun = 0;
      prevPeriod = lesson.period;
      continue;
    }

    if (prevPeriod !== null && lesson.period === prevPeriod + 1 && currentRun > 0) {
      currentRun += 1;
    } else {
      currentRun = 1;
    }

    if (currentRun > maxRun) {
      maxRun = currentRun;
    }
    prevPeriod = lesson.period;
  }

  return maxRun;
}

export function detectLessonConflicts(
  candidate: Lesson,
  ctx: ConflictContext,
): ConflictResult[] {
  if (candidate.status === 'cancelled') {
    return [];
  }

  const conflicts: ConflictResult[] = [];
  const otherLessons = ctx.allLessons.filter(
    (l) => l.id !== candidate.id && l.status !== 'cancelled',
  );

  // 1. Teacher double-booking
  const teacherConflict = otherLessons.find(
    (l) =>
      l.day === candidate.day &&
      l.period === candidate.period &&
      l.teacher_id === candidate.teacher_id,
  );
  if (teacherConflict) {
    const teacherName = getTeacherName(candidate.teacher_id, ctx.teachers, ctx.profiles);
    const otherClass = getClassName(teacherConflict.class_id, ctx.classes);
    conflicts.push({
      type: 'teacher_double_booking',
      severity: 'error',
      related_lesson_id: teacherConflict.id,
      message_ka: `მასწავლებლის გადაფარვა: ${teacherName} ამ საათზე უკვე ასწავლის ${otherClass} კლასს.`,
    });
  }

  // 2. Room double-booking
  const roomConflict = otherLessons.find(
    (l) =>
      l.day === candidate.day &&
      l.period === candidate.period &&
      l.room_id === candidate.room_id,
  );
  if (roomConflict) {
    const roomLabel = getRoomLabel(candidate.room_id, ctx.rooms);
    const otherClass = getClassName(roomConflict.class_id, ctx.classes);
    conflicts.push({
      type: 'room_double_booking',
      severity: 'error',
      related_lesson_id: roomConflict.id,
      message_ka: `ოთახის გადაფარვა: ${roomLabel} ამ დროს დაკავებულია (${otherClass} კლასი).`,
    });
  }

  // 3. Class double-booking
  const classConflict = otherLessons.find(
    (l) =>
      l.day === candidate.day &&
      l.period === candidate.period &&
      l.class_id === candidate.class_id,
  );
  if (classConflict) {
    const className = getClassName(candidate.class_id, ctx.classes);
    conflicts.push({
      type: 'class_double_booking',
      severity: 'error',
      related_lesson_id: classConflict.id,
      message_ka: `კლასის გადაფარვა: ${className} კლასს ამ საათზე უკვე აქვს სხვა გაკვეთილი.`,
    });
  }

  // 4. Teacher unavailability
  const unavailable = ctx.availability.find(
    (a) =>
      a.teacher_id === candidate.teacher_id &&
      a.day === candidate.day &&
      a.period === candidate.period &&
      !a.is_available,
  );
  if (unavailable) {
    const teacherName = getTeacherName(candidate.teacher_id, ctx.teachers, ctx.profiles);
    conflicts.push({
      type: 'teacher_unavailable',
      severity: 'error',
      message_ka: `მიუწვდომელი დრო: ${teacherName} ამ დღეს და საათზე მონიშნულია როგორც მიუწვდომელი.`,
    });
  }

  // 5. Heavy consecutive subjects warning (> 3 in a row, i.e. 4+; also check >= 4 or > 2)
  const subject = ctx.subjects.find((s) => s.id === candidate.subject_id);
  if (subject?.is_heavy) {
    const simulatedLessons = [...otherLessons, candidate];
    const maxRun = getMaxConsecutiveHeavySubjectsForClassDay(
      candidate.class_id,
      candidate.day,
      simulatedLessons,
      ctx.subjects,
    );
    if (maxRun > 3) {
      const className = getClassName(candidate.class_id, ctx.classes);
      conflicts.push({
        type: 'heavy_consecutive_warning',
        severity: 'warning',
        message_ka: `დატვირთვის გაფრთხილება: ${className} კლასს ზედიზედ ${maxRun} მძიმე საგანი უგროვდება (დასაშვებია მაქსიმუმ 3).`,
      });
    }
  }

  return conflicts;
}

export function findAllScheduleConflicts(
  ctx: ConflictContext,
): Record<string, ConflictResult[]> {
  const map: Record<string, ConflictResult[]> = {};
  for (const lesson of ctx.allLessons) {
    const res = detectLessonConflicts(lesson, ctx);
    if (res.length > 0) {
      map[lesson.id] = res;
    }
  }
  return map;
}
