import {
  Absence,
  Lesson,
  Profile,
  Room,
  SchoolClass,
  ScoreBreakdownItem,
  Subject,
  Substitution,
  SubstitutionCandidate,
  Teacher,
  TeacherAvailability,
} from '../types/timetable';
import { getMaxConsecutiveHeavySubjectsForClassDay } from './conflicts';

export interface SubstitutionEngineInput {
  lesson: Lesson;
  allLessons: Lesson[];
  teachers: Teacher[];
  profiles: Profile[];
  rooms: Room[];
  subjects: Subject[];
  classes: SchoolClass[];
  availability: TeacherAvailability[];
}

export function getTeacherWeeklyHours(teacherId: string, allLessons: Lesson[]): number {
  return allLessons.filter(
    (l) => l.teacher_id === teacherId && l.status !== 'cancelled',
  ).length;
}

function getTeacherAdjacentLessons(
  teacherId: string,
  day: number,
  period: number,
  allLessons: Lesson[],
): Lesson[] {
  return allLessons.filter(
    (l) =>
      l.teacher_id === teacherId &&
      l.day === day &&
      l.status !== 'cancelled' &&
      (l.period === period - 1 || l.period === period + 1),
  );
}

function isRoomFree(
  roomId: string,
  day: number,
  period: number,
  excludeLessonId: string,
  allLessons: Lesson[],
): boolean {
  return !allLessons.some(
    (l) =>
      l.id !== excludeLessonId &&
      l.day === day &&
      l.period === period &&
      l.room_id === roomId &&
      l.status !== 'cancelled',
  );
}

export function proposeSubstitutionsForLesson(
  input: SubstitutionEngineInput,
): SubstitutionCandidate[] {
  const {
    lesson,
    allLessons,
    teachers,
    profiles,
    rooms,
    subjects,
    classes,
    availability,
  } = input;

  const subject = subjects.find((s) => s.id === lesson.subject_id);
  const schoolClass = classes.find((c) => c.id === lesson.class_id);
  const currentRoom = rooms.find((r) => r.id === lesson.room_id);

  // Average teacher load ratio across school for workload balancing
  const loadRatios = teachers.map((t) => {
    const hrs = getTeacherWeeklyHours(t.id, allLessons);
    return t.max_hours_per_week > 0 ? hrs / t.max_hours_per_week : 1;
  });
  const avgLoadRatio =
    loadRatios.length > 0
      ? loadRatios.reduce((acc, v) => acc + v, 0) / loadRatios.length
      : 0.7;

  // Check if class has another lesson already at (day, period) excluding this lesson
  const classDoubleBooked = allLessons.some(
    (l) =>
      l.id !== lesson.id &&
      l.class_id === lesson.class_id &&
      l.day === lesson.day &&
      l.period === lesson.period &&
      l.status !== 'cancelled',
  );
  if (classDoubleBooked) {
    return [];
  }

  // Find eligible free rooms at this slot
  const requiredType = subject?.required_room_type;
  const freeRooms = rooms.filter((r) => {
    if (!isRoomFree(r.id, lesson.day, lesson.period, lesson.id, allLessons)) {
      return false;
    }
    if (requiredType && requiredType !== 'regular') {
      return r.type === requiredType;
    }
    return true;
  });

  if (freeRooms.length === 0) {
    return [];
  }

  const candidates: SubstitutionCandidate[] = [];

  for (const teacher of teachers) {
    // Hard constraint 1: Not the absent teacher
    if (teacher.id === lesson.teacher_id) continue;

    // Hard constraint 2: Qualified for the subject
    if (!teacher.subjects.includes(lesson.subject_id)) continue;

    // Hard constraint 3: Available at this day & period
    const isMarkedUnavailable = availability.some(
      (a) =>
        a.teacher_id === teacher.id &&
        a.day === lesson.day &&
        a.period === lesson.period &&
        !a.is_available,
    );
    if (isMarkedUnavailable) continue;

    // Hard constraint 4: No other active lesson at that day & period
    const hasLessonConflict = allLessons.some(
      (l) =>
        l.id !== lesson.id &&
        l.teacher_id === teacher.id &&
        l.day === lesson.day &&
        l.period === lesson.period &&
        l.status !== 'cancelled',
    );
    if (hasLessonConflict) continue;

    // Hard constraint 5: Within max_hours_per_week
    const currentHours = getTeacherWeeklyHours(teacher.id, allLessons);
    if (currentHours >= teacher.max_hours_per_week) continue;

    // Pick best room for this candidate
    const roomMap = new Map(rooms.map((r) => [r.id, r]));
    const adjacentLessons = getTeacherAdjacentLessons(
      teacher.id,
      lesson.day,
      lesson.period,
      allLessons,
    );

    const scoredRooms = freeRooms.map((room) => {
      let roomRank = 0;
      if (room.id === lesson.room_id) roomRank += 20;
      if (schoolClass && room.id === schoolClass.homeroom_room_id) roomRank += 10;
      if (room.building === teacher.building_id) roomRank += 15;
      if (currentRoom && room.floor === currentRoom.floor) roomRank += 6;
      return { room, roomRank };
    });
    scoredRooms.sort((a, b) => b.roomRank - a.roomRank);
    const chosenRoom = scoredRooms[0].room;

    // Evaluate soft constraints
    let score = 40;
    const breakdown: ScoreBreakdownItem[] = [];

    // 1. Room status
    if (chosenRoom.id === lesson.room_id) {
      score += 20;
      breakdown.push({ label_ka: 'ოთახი თავისუფალია', points: 20, positive: true });
    } else {
      score += 10;
      breakdown.push({
        label_ka: `თავისუფალი ალტერნატიული ოთახი (${chosenRoom.number})`,
        points: 10,
        positive: true,
      });
    }

    // 2. Same building preference
    const sameBuildingAsTeacher = chosenRoom.building === teacher.building_id;
    const sameBuildingAsAdjacent = adjacentLessons.some((adj) => {
      const adjRoom = roomMap.get(adj.room_id);
      return adjRoom?.building === chosenRoom.building;
    });
    if (sameBuildingAsTeacher || sameBuildingAsAdjacent) {
      score += 15;
      breakdown.push({ label_ka: 'იგივე კორპუსში', points: 15, positive: true });
    } else if (adjacentLessons.length > 0) {
      score -= 8;
      breakdown.push({
        label_ka: 'კორპუსებს შორის გადაადგილება',
        points: -8,
        positive: false,
      });
    }

    // 3. Minimise floor changes
    const sameFloorAsAdjacent = adjacentLessons.some((adj) => {
      const adjRoom = roomMap.get(adj.room_id);
      return (
        adjRoom?.building === chosenRoom.building &&
        adjRoom?.floor === chosenRoom.floor
      );
    });
    const classSameFloor =
      currentRoom &&
      chosenRoom.building === currentRoom.building &&
      chosenRoom.floor === currentRoom.floor;

    if (sameFloorAsAdjacent || classSameFloor) {
      score += 8;
      breakdown.push({
        label_ka: 'სართულის მინიმალური ცვლილება',
        points: 8,
        positive: true,
      });
    }

    // 4. Heavy subject constraints (<= 2 consecutive, periods 1-3)
    if (subject?.is_heavy) {
      if (lesson.period <= 3) {
        score += 7;
        breakdown.push({
          label_ka: 'მძიმე საგანი I–III გაკვეთილზე',
          points: 7,
          positive: true,
        });
      }

      const simulatedLessons = allLessons.map((l) =>
        l.id === lesson.id ? { ...l, teacher_id: teacher.id, room_id: chosenRoom.id } : l,
      );
      const maxConsecutiveHeavy = getMaxConsecutiveHeavySubjectsForClassDay(
        lesson.class_id,
        lesson.day,
        simulatedLessons,
        subjects,
      );
      if (maxConsecutiveHeavy > 2) {
        score -= 18;
        breakdown.push({
          label_ka: `ზედიზედ ${maxConsecutiveHeavy} მძიმე საგანი კლასში`,
          points: -18,
          positive: false,
        });
      } else {
        score += 5;
        breakdown.push({
          label_ka: 'მძიმე საგნების ბალანსი დაცულია',
          points: 5,
          positive: true,
        });
      }
    }

    // 5. Workload balance across teachers
    const ratio =
      teacher.max_hours_per_week > 0
        ? currentHours / teacher.max_hours_per_week
        : 1;
    if (ratio <= avgLoadRatio + 0.05) {
      score += 15;
      breakdown.push({
        label_ka: 'დატვირთვა დაბალანსებულია',
        points: 15,
        positive: true,
      });
    } else if (ratio > 0.85) {
      score -= 10;
      breakdown.push({
        label_ka: 'მაღალი კვირეული დატვირთვა',
        points: -10,
        positive: false,
      });
    } else {
      score += 6;
      breakdown.push({
        label_ka: 'დასაშვები კვირეული დატვირთვა',
        points: 6,
        positive: true,
      });
    }

    const clampedScore = Math.max(0, Math.min(100, score));
    const teacherProfile = profiles.find((p) => p.id === teacher.profile_id);
    const teacherName = teacherProfile?.full_name ?? 'პედაგოგი';
    const positiveReasons = breakdown
      .filter((b) => b.positive)
      .slice(0, 3)
      .map((b) => b.label_ka)
      .join(', ');

    candidates.push({
      teacher_id: teacher.id,
      room_id: chosenRoom.id,
      score: clampedScore,
      breakdown,
      summary_ka: `${teacherName} (ოთახი ${chosenRoom.number}, ${chosenRoom.building}): ${positiveReasons}.`,
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, 3);
}

export function generateSubstitutionsForAbsence(params: {
  absence: Absence;
  allLessons: Lesson[];
  teachers: Teacher[];
  profiles: Profile[];
  rooms: Room[];
  subjects: Subject[];
  classes: SchoolClass[];
  availability: TeacherAvailability[];
}): Substitution[] {
  const { absence, allLessons } = params;
  const affectedLessons = allLessons.filter(
    (l) =>
      l.teacher_id === absence.teacher_id &&
      l.day === absence.day &&
      absence.periods.includes(l.period) &&
      l.status !== 'cancelled',
  );

  const proposals: Substitution[] = [];

  for (const lesson of affectedLessons) {
    const candidates = proposeSubstitutionsForLesson({
      ...params,
      lesson,
    });

    candidates.forEach((cand, idx) => {
      proposals.push({
        id: `sub_${absence.id}_${lesson.id}_${idx + 1}`,
        absence_id: absence.id,
        lesson_id: lesson.id,
        proposed_teacher_id: cand.teacher_id,
        proposed_room_id: cand.room_id,
        score: cand.score,
        breakdown: cand.breakdown,
        explanation_ka: cand.summary_ka,
        status: 'pending',
      });
    });
  }

  return proposals;
}
