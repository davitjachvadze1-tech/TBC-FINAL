import {
  Absence,
  Lesson,
  NotificationItem,
  Profile,
  Room,
  SchoolClass,
  Subject,
  Teacher,
  TeacherAvailability,
  TimeSlot,
  TimetableDataset,
} from '../types/timetable';
import { generateSubstitutionsForAbsence } from '../engine/substitutionEngine';

export const DAYS_KA = [
  'ორშაბათი',
  'სამშაბათი',
  'ოთხშაბათი',
  'ხუთშაბათი',
  'პარასკევი',
] as const;

export const DAYS_SHORT_KA = ['ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ'] as const;

export const ROMAN_PERIODS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

export const PERIOD_TIMES: Array<{ period: number; start_time: string; end_time: string }> = [
  { period: 1, start_time: '09:00', end_time: '09:45' },
  { period: 2, start_time: '09:55', end_time: '10:40' },
  { period: 3, start_time: '10:55', end_time: '11:40' },
  { period: 4, start_time: '11:50', end_time: '12:35' },
  { period: 5, start_time: '12:45', end_time: '13:30' },
  { period: 6, start_time: '13:40', end_time: '14:25' },
  { period: 7, start_time: '14:35', end_time: '15:20' },
];

export function createSeedData(): TimetableDataset {
  const profiles: Profile[] = [
    {
      id: 'prof_admin_1',
      full_name: 'ეკატერინე მაისურაძე',
      role: 'admin',
      email: 'admin@skola.ge',
      phone: '+995 599 10 20 30',
      approved: true,
    },
    {
      id: 'prof_t1',
      full_name: 'გიორგი ბერიძე',
      role: 'teacher',
      email: 'giorgi@skola.ge',
      phone: '+995 599 21 31 41',
      approved: true,
    },
    {
      id: 'prof_t2',
      full_name: 'ნინო კაპანაძე',
      role: 'teacher',
      email: 'nino@skola.ge',
      phone: '+995 599 22 32 42',
      approved: true,
    },
    {
      id: 'prof_t3',
      full_name: 'თამარ ლომიძე',
      role: 'teacher',
      email: 'tamar@skola.ge',
      phone: '+995 599 23 33 43',
      approved: true,
    },
    {
      id: 'prof_t4',
      full_name: 'დავით გელაშვილი',
      role: 'teacher',
      email: 'davit@skola.ge',
      phone: '+995 599 24 34 44',
      approved: true,
    },
    {
      id: 'prof_t5',
      full_name: 'მარიამ ჯავახიშვილი',
      role: 'teacher',
      email: 'mariam@skola.ge',
      phone: '+995 599 25 35 45',
      approved: true,
    },
    {
      id: 'prof_t6',
      full_name: 'ლევან ჩიქოვანი',
      role: 'teacher',
      email: 'levan@skola.ge',
      phone: '+995 599 26 36 46',
      approved: true,
    },
    {
      id: 'prof_t7',
      full_name: 'ანა წერეთელი',
      role: 'teacher',
      email: 'ana@skola.ge',
      phone: '+995 599 27 37 47',
      approved: true,
    },
    {
      id: 'prof_t8',
      full_name: 'სოფო კვარაცხელია',
      role: 'teacher',
      email: 'sopo@skola.ge',
      phone: '+995 599 28 38 48',
      approved: true,
    },
    {
      id: 'prof_s1',
      full_name: 'ლუკა აბაშიძე (9ბ მოსწავლე)',
      role: 'student_parent',
      email: 'student@skola.ge',
      phone: '+995 577 45 67 89',
      class_id: 'cls_9b',
      approved: true,
    },
    {
      id: 'prof_s2',
      full_name: 'მაია ნიკოლაიშვილი (8ა მშობელი)',
      role: 'student_parent',
      email: 'parent@skola.ge',
      phone: '+995 577 98 76 54',
      class_id: 'cls_8a',
      approved: true,
    },
    {
      id: 'prof_s3',
      full_name: 'ირაკლი ქავთარაძე (7ა მშობელი)',
      role: 'student_parent',
      email: 'irakli.parent@skola.ge',
      phone: '+995 595 11 22 33',
      class_id: 'cls_7a',
      approved: false, // Pending approval demonstration
    },
  ];

  const subjects: Subject[] = [
    { id: 'subj_math', name_ka: 'მათემატიკა', is_heavy: true, required_room_type: 'regular' },
    { id: 'subj_phys', name_ka: 'ფიზიკა', is_heavy: true, required_room_type: 'lab' },
    { id: 'subj_chem', name_ka: 'ქიმია', is_heavy: true, required_room_type: 'lab' },
    { id: 'subj_geo_lang', name_ka: 'ქართული ენა', is_heavy: false, required_room_type: 'regular' },
    { id: 'subj_eng', name_ka: 'ინგლისური ენა', is_heavy: false, required_room_type: 'regular' },
    { id: 'subj_hist', name_ka: 'ისტორია', is_heavy: false, required_room_type: 'regular' },
    { id: 'subj_bio', name_ka: 'ბიოლოგია', is_heavy: false, required_room_type: 'regular' },
    { id: 'subj_geog', name_ka: 'გეოგრაფია', is_heavy: false, required_room_type: 'regular' },
    { id: 'subj_it', name_ka: 'ინფორმატიკა', is_heavy: false, required_room_type: 'lab' },
    { id: 'subj_pe', name_ka: 'სპორტი', is_heavy: false, required_room_type: 'gym' },
  ];

  // 8 teachers, overlapping subject qualifications so substitutions always have 2-3 valid candidates
  const teachers: Teacher[] = [
    {
      id: 't1',
      profile_id: 'prof_t1',
      subjects: ['subj_math', 'subj_phys', 'subj_it'],
      max_hours_per_week: 25,
      building_id: 'კორპუსი A',
    },
    {
      id: 't2',
      profile_id: 'prof_t2',
      subjects: ['subj_math', 'subj_phys'],
      max_hours_per_week: 25,
      building_id: 'კორპუსი A',
    },
    {
      id: 't3',
      profile_id: 'prof_t3',
      subjects: ['subj_chem', 'subj_bio', 'subj_math'],
      max_hours_per_week: 24,
      building_id: 'კორპუსი A',
    },
    {
      id: 't4',
      profile_id: 'prof_t4',
      subjects: ['subj_phys', 'subj_it', 'subj_chem', 'subj_math'],
      max_hours_per_week: 24,
      building_id: 'კორპუსი B',
    },
    {
      id: 't5',
      profile_id: 'prof_t5',
      subjects: ['subj_geo_lang', 'subj_hist'],
      max_hours_per_week: 25,
      building_id: 'კორპუსი A',
    },
    {
      id: 't6',
      profile_id: 'prof_t6',
      subjects: ['subj_hist', 'subj_geog', 'subj_geo_lang'],
      max_hours_per_week: 24,
      building_id: 'კორპუსი B',
    },
    {
      id: 't7',
      profile_id: 'prof_t7',
      subjects: ['subj_eng', 'subj_geo_lang'],
      max_hours_per_week: 25,
      building_id: 'კორპუსი A',
    },
    {
      id: 't8',
      profile_id: 'prof_t8',
      subjects: ['subj_pe', 'subj_bio', 'subj_geog', 'subj_eng'],
      max_hours_per_week: 25,
      building_id: 'კორპუსი B',
    },
  ];

  // 12 rooms across 2 buildings and 2 floors
  const rooms: Room[] = [
    { id: 'r_101', number: '101', building: 'კორპუსი A', floor: 1, type: 'regular' },
    { id: 'r_102', number: '102', building: 'კორპუსი A', floor: 1, type: 'regular' },
    { id: 'r_103', number: '103', building: 'კორპუსი A', floor: 1, type: 'regular' },
    { id: 'r_201', number: '201', building: 'კორპუსი A', floor: 2, type: 'regular' },
    { id: 'r_202', number: '202', building: 'კორპუსი A', floor: 2, type: 'regular' },
    { id: 'r_203', number: '203', building: 'კორპუსი A', floor: 2, type: 'lab' },
    { id: 'r_301', number: '301', building: 'კორპუსი B', floor: 1, type: 'regular' },
    { id: 'r_302', number: '302', building: 'კორპუსი B', floor: 1, type: 'lab' },
    { id: 'r_303', number: '303', building: 'კორპუსი B', floor: 1, type: 'gym' },
    { id: 'r_401', number: '401', building: 'კორპუსი B', floor: 2, type: 'regular' },
    { id: 'r_402', number: '402', building: 'კორპუსი B', floor: 2, type: 'lab' },
    { id: 'r_403', number: '403', building: 'კორპუსი B', floor: 2, type: 'library' },
  ];

  const classes: SchoolClass[] = [
    { id: 'cls_7a', name: '7ა', grade: 7, homeroom_room_id: 'r_101' },
    { id: 'cls_7b', name: '7ბ', grade: 7, homeroom_room_id: 'r_102' },
    { id: 'cls_8a', name: '8ა', grade: 8, homeroom_room_id: 'r_201' },
    { id: 'cls_8b', name: '8ბ', grade: 8, homeroom_room_id: 'r_202' },
    { id: 'cls_9a', name: '9ა', grade: 9, homeroom_room_id: 'r_301' },
    { id: 'cls_9b', name: '9ბ', grade: 9, homeroom_room_id: 'r_401' },
  ];

  const time_slots: TimeSlot[] = [];
  for (let day = 0; day < 5; day++) {
    for (const pt of PERIOD_TIMES) {
      time_slots.push({
        id: `ts_${day}_${pt.period}`,
        day,
        period: pt.period,
        start_time: pt.start_time,
        end_time: pt.end_time,
      });
    }
  }

  // Availability: most slots true, a few intentional unavailable slots for realistic rules
  const teacher_availability: TeacherAvailability[] = [];
  for (const teacher of teachers) {
    for (let day = 0; day < 5; day++) {
      for (let period = 1; period <= 7; period++) {
        let is_available = true;
        if (teacher.id === 't4' && day === 0 && period === 7) is_available = false;
        if (teacher.id === 't6' && day === 4 && period === 7) is_available = false;
        if (teacher.id === 't3' && day === 1 && period === 7) is_available = false;
        teacher_availability.push({
          teacher_id: teacher.id,
          day,
          period,
          is_available,
        });
      }
    }
  }

  // Construct a clean, conflict-free 5x6 schedule across 6 classes
  interface SlotTemplate {
    class_id: string;
    subject_id: string;
    teacher_id: string;
    room_id: string;
  }

  const baseRotation: SlotTemplate[][] = [
    [
      { class_id: 'cls_9b', subject_id: 'subj_math', teacher_id: 't1', room_id: 'r_401' },
      { class_id: 'cls_9a', subject_id: 'subj_phys', teacher_id: 't2', room_id: 'r_203' },
      { class_id: 'cls_8b', subject_id: 'subj_chem', teacher_id: 't3', room_id: 'r_302' },
      { class_id: 'cls_8a', subject_id: 'subj_geo_lang', teacher_id: 't5', room_id: 'r_201' },
      { class_id: 'cls_7b', subject_id: 'subj_eng', teacher_id: 't7', room_id: 'r_102' },
      { class_id: 'cls_7a', subject_id: 'subj_hist', teacher_id: 't6', room_id: 'r_101' },
    ],
    [
      { class_id: 'cls_9b', subject_id: 'subj_geo_lang', teacher_id: 't5', room_id: 'r_401' },
      { class_id: 'cls_9a', subject_id: 'subj_math', teacher_id: 't1', room_id: 'r_301' },
      { class_id: 'cls_8b', subject_id: 'subj_eng', teacher_id: 't7', room_id: 'r_202' },
      { class_id: 'cls_8a', subject_id: 'subj_phys', teacher_id: 't4', room_id: 'r_203' },
      { class_id: 'cls_7b', subject_id: 'subj_bio', teacher_id: 't3', room_id: 'r_102' },
      { class_id: 'cls_7a', subject_id: 'subj_pe', teacher_id: 't8', room_id: 'r_303' },
    ],
    [
      { class_id: 'cls_9b', subject_id: 'subj_phys', teacher_id: 't1', room_id: 'r_402' },
      { class_id: 'cls_9a', subject_id: 'subj_eng', teacher_id: 't7', room_id: 'r_301' },
      { class_id: 'cls_8b', subject_id: 'subj_hist', teacher_id: 't6', room_id: 'r_202' },
      { class_id: 'cls_8a', subject_id: 'subj_math', teacher_id: 't2', room_id: 'r_201' },
      { class_id: 'cls_7b', subject_id: 'subj_it', teacher_id: 't4', room_id: 'r_302' },
      { class_id: 'cls_7a', subject_id: 'subj_geo_lang', teacher_id: 't5', room_id: 'r_101' },
    ],
    [
      { class_id: 'cls_9b', subject_id: 'subj_eng', teacher_id: 't7', room_id: 'r_401' },
      { class_id: 'cls_9a', subject_id: 'subj_hist', teacher_id: 't6', room_id: 'r_301' },
      { class_id: 'cls_8b', subject_id: 'subj_pe', teacher_id: 't8', room_id: 'r_303' },
      { class_id: 'cls_8a', subject_id: 'subj_bio', teacher_id: 't3', room_id: 'r_201' },
      { class_id: 'cls_7b', subject_id: 'subj_math', teacher_id: 't2', room_id: 'r_102' },
      { class_id: 'cls_7a', subject_id: 'subj_it', teacher_id: 't4', room_id: 'r_203' },
    ],
    [
      { class_id: 'cls_9b', subject_id: 'subj_hist', teacher_id: 't6', room_id: 'r_401' },
      { class_id: 'cls_9a', subject_id: 'subj_pe', teacher_id: 't8', room_id: 'r_303' },
      { class_id: 'cls_8b', subject_id: 'subj_geo_lang', teacher_id: 't5', room_id: 'r_202' },
      { class_id: 'cls_8a', subject_id: 'subj_eng', teacher_id: 't7', room_id: 'r_201' },
      { class_id: 'cls_7b', subject_id: 'subj_chem', teacher_id: 't3', room_id: 'r_302' },
      { class_id: 'cls_7a', subject_id: 'subj_math', teacher_id: 't1', room_id: 'r_101' },
    ],
    [
      { class_id: 'cls_9b', subject_id: 'subj_geog', teacher_id: 't8', room_id: 'r_401' },
      { class_id: 'cls_9a', subject_id: 'subj_bio', teacher_id: 't3', room_id: 'r_301' },
      { class_id: 'cls_8b', subject_id: 'subj_it', teacher_id: 't4', room_id: 'r_402' },
      { class_id: 'cls_8a', subject_id: 'subj_hist', teacher_id: 't5', room_id: 'r_201' },
    ],
  ];

  const lessons: Lesson[] = [];
  let lessonCounter = 1;

  for (let day = 0; day < 5; day++) {
    for (let pIdx = 0; pIdx < baseRotation.length; pIdx++) {
      const period = pIdx + 1;
      const templateIdx = (pIdx + day) % baseRotation.length;
      const entries = baseRotation[templateIdx];

      for (const entry of entries) {
        if (day === 2 && period === 2 && entry.teacher_id === 't2') continue;
        if (day === 2 && period === 3 && entry.teacher_id === 't4') continue;
        if (day === 0 && period === 6 && entry.class_id === 'cls_8b') continue;
        if (day === 4 && period === 6) continue;

        lessons.push({
          id: `les_${lessonCounter++}`,
          class_id: entry.class_id,
          subject_id: entry.subject_id,
          teacher_id: entry.teacher_id,
          room_id: entry.room_id,
          day,
          period,
          status: 'scheduled',
        });
      }
    }
  }

  // Ensure გიორგი ბერიძე (t1) has a lesson on Wednesday (day 2) period 2 (period 3 is already assigned to t1 in baseRotation[4])
  const ensureT1Wed2 = lessons.some((l) => l.teacher_id === 't1' && l.day === 2 && l.period === 2);
  if (!ensureT1Wed2) {
    const existing9b = lessons.find((l) => l.class_id === 'cls_9b' && l.day === 2 && l.period === 2);
    if (existing9b) {
      existing9b.teacher_id = 't1';
      existing9b.subject_id = 'subj_math';
      existing9b.room_id = 'r_401';
    }
  }

  // Seed one realistic pending absence (for თამარ ლომიძე on Thursday periods 1-2) with AI proposals ready for admin review!
  const sampleAbsence: Absence = {
    id: 'abs_seed_1',
    teacher_id: 't3',
    date: '2026-12-10',
    day: 3, // ხუთშაბათი
    periods: [1, 2],
    reason: 'საგნობრივი კონფერენცია',
    status: 'approved',
    created_at: '2026-12-04T09:15:00.000Z',
  };

  const sampleProposals = generateSubstitutionsForAbsence({
    absence: sampleAbsence,
    allLessons: lessons,
    teachers,
    profiles,
    rooms,
    subjects,
    classes,
    availability: teacher_availability,
  });

  const notifications: NotificationItem[] = [
    {
      id: 'notif_seed_1',
      channel: 'push',
      recipient: 'ადმინისტრაცია (ეკატერინე მაისურაძე)',
      recipient_role: 'admin',
      message: 'თამარ ლომიძემ დაარეგისტრირა გაცდენა ხუთშაბათს (I–II გაკვეთილები). სისტემამ მოამზადა ჩანაცვლების ვარიანტები.',
      sent_at: '2026-12-04T09:16:00.000Z',
      status: 'sent',
      provider: 'mock',
    },
    {
      id: 'notif_seed_2',
      channel: 'whatsapp',
      recipient: 'კლასი 9ბ (მშობლების ჯგუფი)',
      recipient_role: 'student_parent',
      message: 'შეხსენება: ხუთშაბათის ცხრილში შესაძლოა აისახოს ჩანაცვლება დამტკიცებისთანავე.',
      sent_at: '2026-12-04T09:20:00.000Z',
      status: 'sent',
      provider: 'mock',
    },
    {
      id: 'notif_seed_3',
      channel: 'sms',
      recipient: '+995 577 45 67 89 (ლუკა აბაშიძე)',
      recipient_role: 'student_parent',
      message: 'ჭკვიანი ცხრილი: მიმდინარე კვირის ცხრილი განახლდა პორტალზე.',
      sent_at: '2026-12-04T08:00:00.000Z',
      status: 'sent',
      provider: 'mock',
    },
  ];

  return {
    profiles,
    teachers,
    rooms,
    subjects,
    classes,
    time_slots,
    teacher_availability,
    lessons,
    absences: [sampleAbsence],
    substitutions: sampleProposals,
    notifications,
    change_logs: [],
  };
}
