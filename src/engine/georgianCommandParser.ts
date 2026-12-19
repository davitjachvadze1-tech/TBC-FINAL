import { Profile, Teacher } from '../types/timetable';

export interface ParsedGeorgianCommand {
  intent: 'register_absence' | 'query_schedule' | 'unknown';
  teacher_id?: string;
  teacher_name?: string;
  day?: number;
  day_name_ka?: string;
  periods: number[];
  confidence: number;
  message_ka: string;
}

const DAY_KEYWORDS: Array<{ day: number; label: string; stems: string[] }> = [
  { day: 0, label: 'ორშაბათი', stems: ['ორშაბათ'] },
  { day: 1, label: 'სამშაბათი', stems: ['სამშაბათ'] },
  { day: 2, label: 'ოთხშაბათი', stems: ['ოთხშაბათ'] },
  { day: 3, label: 'ხუთშაბათი', stems: ['ხუთშაბათ'] },
  { day: 4, label: 'პარასკევი', stems: ['პარასკევ'] },
];

const ROMAN_MAP: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  VII: 7,
};

const ORDINAL_STEMS: Array<{ stem: string; period: number }> = [
  { stem: 'პირველ', period: 1 },
  { stem: 'მეორე', period: 2 },
  { stem: 'მესამე', period: 3 },
  { stem: 'მეოთხე', period: 4 },
  { stem: 'მეხუთე', period: 5 },
  { stem: 'მეექვსე', period: 6 },
  { stem: 'მეშვიდე', period: 7 },
];

function extractPeriods(text: string): number[] {
  const found = new Set<number>();

  // Roman range like II-III or I–IV
  const romanRangeRegex = /\b(VII|VI|IV|V|III|II|I)\s*[-–—]\s*(VII|VI|IV|V|III|II|I)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = romanRangeRegex.exec(text)) !== null) {
    const start = ROMAN_MAP[match[1].toUpperCase()];
    const end = ROMAN_MAP[match[2].toUpperCase()];
    if (start && end) {
      for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
        found.add(p);
      }
    }
  }

  // Arabic range like 2-3 or 1-4
  const arabicRangeRegex = /\b([1-7])\s*[-–—]\s*([1-7])\b/g;
  while ((match = arabicRangeRegex.exec(text)) !== null) {
    const start = Number(match[1]);
    const end = Number(match[2]);
    for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
      found.add(p);
    }
  }

  // Individual Roman tokens
  const romanTokenRegex = /\b(VII|VI|IV|V|III|II|I)\b/g;
  while ((match = romanTokenRegex.exec(text)) !== null) {
    const p = ROMAN_MAP[match[1]];
    if (p) found.add(p);
  }

  // მე-3 / მე-4 style
  const geoDashOrdinal = /მე-([1-7])/g;
  while ((match = geoDashOrdinal.exec(text)) !== null) {
    found.add(Number(match[1]));
  }

  // Standalone numbers 1-7 when referring to lessons/hours
  if (/(გაკვეთილ|საათ)/i.test(text)) {
    const numRegex = /\b([1-7])\b/g;
    while ((match = numRegex.exec(text)) !== null) {
      found.add(Number(match[1]));
    }
  }

  // Georgian ordinal words
  for (const item of ORDINAL_STEMS) {
    if (text.includes(item.stem)) {
      found.add(item.period);
    }
  }

  return Array.from(found).sort((a, b) => a - b);
}

function normalizeGeorgianName(name: string): string {
  return name.trim().toLowerCase();
}

function matchTeacher(
  text: string,
  teachers: Teacher[],
  profiles: Profile[],
): { teacher: Teacher; fullName: string } | undefined {
  const normalizedText = text.toLowerCase();

  for (const teacher of teachers) {
    const profile = profiles.find((p) => p.id === teacher.profile_id);
    if (!profile) continue;
    const fullName = profile.full_name;
    const parts = normalizeGeorgianName(fullName).split(/\s+/);
    const firstName = parts[0];
    const lastName = parts[1];

    // Match full name or stem of first name (Georgian names drop final vowel in ergative/dative, e.g. ნინო/ნინომ, გიორგი/გიორგიმ, თამარი/თამარმა)
    const firstStem = firstName.length > 3 ? firstName.slice(0, -1) : firstName;
    const lastStem = lastName && lastName.length > 4 ? lastName.slice(0, -1) : lastName;

    if (
      normalizedText.includes(normalizeGeorgianName(fullName)) ||
      normalizedText.includes(firstName) ||
      (firstStem.length >= 3 && normalizedText.includes(firstStem)) ||
      (lastStem && normalizedText.includes(lastStem))
    ) {
      return { teacher, fullName };
    }
  }

  return undefined;
}

export function parseGeorgianCommand(
  input: string,
  teachers: Teacher[],
  profiles: Profile[],
): ParsedGeorgianCommand {
  const text = input.trim();
  if (!text) {
    return {
      intent: 'unknown',
      periods: [],
      confidence: 0,
      message_ka: 'გთხოვთ შეიყვანოთ ბრძანება ქართულ ენაზე.',
    };
  }

  const matchedTeacher = matchTeacher(text, teachers, profiles);
  const lower = text.toLowerCase();

  let matchedDay: { day: number; label: string } | undefined;
  for (const d of DAY_KEYWORDS) {
    if (d.stems.some((stem) => lower.includes(stem))) {
      matchedDay = { day: d.day, label: d.label };
      break;
    }
  }

  const periods = extractPeriods(text);

  const isAbsenceIntent =
    /(ვერ იქნება|არ იქნება|ვერ მოვა|გაცდ|ჩანაცვლებ|შეცვლ|თავისუფალ|გაათავისუფლ)/.test(
      lower,
    );

  if (isAbsenceIntent || (matchedTeacher && matchedDay && periods.length > 0)) {
    const resolvedDay = matchedDay?.day ?? 0;
    const resolvedDayLabel = matchedDay?.label ?? 'ორშაბათი';
    const resolvedPeriods = periods.length > 0 ? periods : [1, 2];

    if (!matchedTeacher) {
      return {
        intent: 'unknown',
        day: resolvedDay,
        day_name_ka: resolvedDayLabel,
        periods: resolvedPeriods,
        confidence: 0.35,
        message_ka:
          'მასწავლებლის სახელი ვერ ამოიცნო. მიუთითეთ პედაგოგის სახელი (მაგ: „გიორგი ოთხშაბათს II-III გაკვეთილებზე ვერ იქნება, იპოვე ჩანაცვლება“).',
      };
    }

    return {
      intent: 'register_absence',
      teacher_id: matchedTeacher.teacher.id,
      teacher_name: matchedTeacher.fullName,
      day: resolvedDay,
      day_name_ka: resolvedDayLabel,
      periods: resolvedPeriods,
      confidence: matchedDay && periods.length > 0 ? 0.95 : 0.72,
      message_ka: `ამოცნობილია მოთხოვნა: ${matchedTeacher.fullName}, ${resolvedDayLabel}, გაკვეთილები: ${resolvedPeriods.join(', ')}. ვამზადებ ჩანაცვლების ვარიანტებს.`,
    };
  }

  if (/(ცხრილ|კლას|საათ)/.test(lower)) {
    return {
      intent: 'query_schedule',
      teacher_id: matchedTeacher?.teacher.id,
      teacher_name: matchedTeacher?.fullName,
      day: matchedDay?.day,
      day_name_ka: matchedDay?.label,
      periods,
      confidence: 0.65,
      message_ka: matchedTeacher
        ? `${matchedTeacher.fullName}-ის ცხრილის მოთხოვნა დაფიქსირდა.`
        : 'შეგიძლიათ მომწეროთ გაცდენის ბრძანება, მაგალითად: „გიორგი ოთხშაბათს II-III გაკვეთილებზე ვერ იქნება, იპოვე ჩანაცვლება“.',
    };
  }

  return {
    intent: 'unknown',
    periods: [],
    confidence: 0.2,
    message_ka:
      'ვერ გავიგე ბრძანება. სცადეთ ასე: „გიორგი ოთხშაბათს II-III გაკვეთილებზე ვერ იქნება, იპოვე ჩანაცვლება“.',
  };
}
