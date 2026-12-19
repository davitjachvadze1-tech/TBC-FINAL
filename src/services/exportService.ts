import * as XLSX from 'xlsx';
import { DAYS_KA, PERIOD_TIMES } from '../data/seedData';
import { Lesson, Profile, Room, SchoolClass, Subject, Teacher, TimetableDataset } from '../types/timetable';

const ICS_DAY_CODES = ['MO', 'TU', 'WE', 'TH', 'FR'] as const;

export function exportTimetableToExcel(dataset: TimetableDataset): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Full timetable
  const rows = dataset.lessons
    .filter((l) => l.status !== 'cancelled')
    .sort((a, b) => a.day - b.day || a.period - b.period)
    .map((lesson) => {
      const cls = dataset.classes.find((c) => c.id === lesson.class_id);
      const subj = dataset.subjects.find((s) => s.id === lesson.subject_id);
      const teacher = dataset.teachers.find((t) => t.id === lesson.teacher_id);
      const profile = dataset.profiles.find((p) => p.id === teacher?.profile_id);
      const room = dataset.rooms.find((r) => r.id === lesson.room_id);
      const slot = PERIOD_TIMES.find((p) => p.period === lesson.period);

      return {
        დღე: DAYS_KA[lesson.day] ?? '',
        გაკვეთილი: `${lesson.period} (${slot?.start_time ?? ''}–${slot?.end_time ?? ''})`,
        კლასი: cls?.name ?? '',
        საგანი: subj?.name_ka ?? '',
        მასწავლებელი: profile?.full_name ?? '',
        ოთახი: room ? `${room.number} (${room.building})` : '',
        სტატუსი: lesson.status === 'substituted' ? 'ჩანაცვლებული' : 'დაგეგმილი',
      };
    });

  const wsTimetable = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, wsTimetable, 'სრული ცხრილი');

  // Sheet 2: Teacher workload
  const workloadRows = dataset.teachers.map((t) => {
    const prof = dataset.profiles.find((p) => p.id === t.profile_id);
    const assigned = dataset.lessons.filter(
      (l) => l.teacher_id === t.id && l.status !== 'cancelled',
    ).length;
    return {
      მასწავლებელი: prof?.full_name ?? '',
      კორპუსი: t.building_id,
      'მიმდინარე საათები': assigned,
      'მაქსიმალური საათები': t.max_hours_per_week,
      'თავისუფალი რესურსი': Math.max(0, t.max_hours_per_week - assigned),
    };
  });

  const wsWorkload = XLSX.utils.json_to_sheet(workloadRows);
  XLSX.utils.book_append_sheet(wb, wsWorkload, 'დატვირთვა');

  // Sheet 3: Rooms
  const roomRows = dataset.rooms.map((r) => {
    const used = dataset.lessons.filter(
      (l) => l.room_id === r.id && l.status !== 'cancelled',
    ).length;
    return {
      ოთახი: r.number,
      კორპუსი: r.building,
      სართული: r.floor,
      ტიპი: r.type,
      'დაკავებული საათები': used,
    };
  });

  const wsRooms = XLSX.utils.json_to_sheet(roomRows);
  XLSX.utils.book_append_sheet(wb, wsRooms, 'ოთახები');

  XLSX.writeFile(wb, 'chkviari-tskhrili.xlsx');
}

function getNextWeekdayDate(dayIndex: number): Date {
  const now = new Date();
  const currentJsDay = now.getDay(); // 0=Sun, 1=Mon
  const targetJsDay = dayIndex + 1;
  let diff = targetJsDay - currentJsDay;
  if (diff < 0) diff += 7;
  const d = new Date(now);
  d.setDate(now.getDate() + diff);
  return d;
}

function formatIcsDateTime(date: Date, timeStr: string): string {
  const [hh, mm] = timeStr.split(':');
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}00`;
}

export function generateTeacherICS(
  teacher: Teacher,
  profile: Profile | undefined,
  lessons: Lesson[],
  subjects: Subject[],
  classes: SchoolClass[],
  rooms: Room[],
): string {
  const teacherLessons = lessons.filter(
    (l) => l.teacher_id === teacher.id && l.status !== 'cancelled',
  );

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chkviani Tskhrili//Smart Timetable//KA',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${profile?.full_name ?? 'პედაგოგი'} | ჭკვიანი ცხრილი`,
  ];

  for (const lesson of teacherLessons) {
    const subj = subjects.find((s) => s.id === lesson.subject_id);
    const cls = classes.find((c) => c.id === lesson.class_id);
    const room = rooms.find((r) => r.id === lesson.room_id);
    const slot = PERIOD_TIMES.find((p) => p.period === lesson.period);
    if (!slot) continue;

    const eventDate = getNextWeekdayDate(lesson.day);
    const dtStart = formatIcsDateTime(eventDate, slot.start_time);
    const dtEnd = formatIcsDateTime(eventDate, slot.end_time);
    const rruleDay = ICS_DAY_CODES[lesson.day] ?? 'MO';

    lines.push(
      'BEGIN:VEVENT',
      `UID:${lesson.id}@chkviani-tskhrili.ge`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${rruleDay}`,
      `SUMMARY:${subj?.name_ka ?? 'გაკვეთილი'} (${cls?.name ?? ''} კლასი)`,
      `LOCATION:ოთახი ${room?.number ?? ''}, ${room?.building ?? ''}`,
      `DESCRIPTION:სტატუსი: ${lesson.status === 'substituted' ? 'ჩანაცვლება' : 'დაგეგმილი'}`,
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadTeacherICS(
  teacher: Teacher,
  profile: Profile | undefined,
  lessons: Lesson[],
  subjects: Subject[],
  classes: SchoolClass[],
  rooms: Room[],
): void {
  const content = generateTeacherICS(teacher, profile, lessons, subjects, classes, rooms);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `schedule-${teacher.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildGoogleCalendarAddUrl(
  lesson: Lesson,
  subject: Subject | undefined,
  schoolClass: SchoolClass | undefined,
  room: Room | undefined,
): string {
  const slot = PERIOD_TIMES.find((p) => p.period === lesson.period);
  const eventDate = getNextWeekdayDate(lesson.day);
  const start = formatIcsDateTime(eventDate, slot?.start_time ?? '09:00');
  const end = formatIcsDateTime(eventDate, slot?.end_time ?? '09:45');
  const title = `${subject?.name_ka ?? 'გაკვეთილი'} · კლასი ${schoolClass?.name ?? ''}`;
  const location = `ოთახი ${room?.number ?? ''}, ${room?.building ?? ''}`;
  const details = 'სასკოლო ცხრილი: ჭკვიანი ცხრილი';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    location,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function triggerPrintTimetable(): void {
  window.print();
}
