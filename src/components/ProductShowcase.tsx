import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAYS_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { Lesson } from '../types/timetable';

interface ProductShowcaseProps {
  onOpenAdmin: () => void;
}

const SUBJECT_TONES = [
  'bg-[#8B5CF6]/14 border-[#8B5CF6]/35 text-[#4C1D95] dark:bg-[#8B5CF6]/22 dark:border-[#8B5CF6]/40 dark:text-[#EDE9FE]',
  'bg-[#E3F7EF] border-[#BEEAD8] text-[#126242] dark:bg-[#27B57E]/20 dark:border-[#27B57E]/40 dark:text-[#D1FAE5]',
  'bg-[#E5F6FC] border-[#BCE7F6] text-[#0F5D78] dark:bg-[#1DA2CE]/20 dark:border-[#1DA2CE]/40 dark:text-[#E0F2FE]',
  'bg-[#FEF4E1] border-[#FBE2B4] text-[#8A5404] dark:bg-[#EB9A1A]/20 dark:border-[#EB9A1A]/40 dark:text-[#FEF3C7]',
  'bg-[#FDEEE9] border-[#F7CFC4] text-[#9B331C] dark:bg-[#E86144]/20 dark:border-[#E86144]/40 dark:text-[#FEE2E2]',
];

function toneForSubject(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % SUBJECT_TONES.length;
  return SUBJECT_TONES[hash];
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({ onOpenAdmin }) => {
  const { dataset } = useApp();
  const classes = dataset?.classes ?? [];
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id ?? 'cls_9b');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [mobileDay, setMobileDay] = useState<number>(0);

  const activeClassId = classes.some((c) => c.id === selectedClassId)
    ? selectedClassId
    : classes[0]?.id ?? 'cls_9b';

  const subjects = useMemo(
    () => new Map((dataset?.subjects ?? []).map((s) => [s.id, s])),
    [dataset?.subjects],
  );
  const teachers = useMemo(
    () => new Map((dataset?.teachers ?? []).map((t) => [t.id, t])),
    [dataset?.teachers],
  );
  const profiles = useMemo(
    () => new Map((dataset?.profiles ?? []).map((p) => [p.id, p])),
    [dataset?.profiles],
  );
  const rooms = useMemo(
    () => new Map((dataset?.rooms ?? []).map((r) => [r.id, r])),
    [dataset?.rooms],
  );

  const classLessons = useMemo(
    () =>
      (dataset?.lessons ?? []).filter(
        (l) => l.class_id === activeClassId && l.status !== 'cancelled',
      ),
    [activeClassId, dataset?.lessons],
  );

  const activeLesson: Lesson | null = useMemo(() => {
    if (selectedLessonId) {
      const found = classLessons.find((l) => l.id === selectedLessonId);
      if (found) return found;
    }
    return classLessons[0] ?? null;
  }, [classLessons, selectedLessonId]);

  const upcomingToday = useMemo(
    () =>
      classLessons
        .filter((l) => l.day === 0)
        .sort((a, b) => a.period - b.period)
        .slice(0, 4),
    [classLessons],
  );

  const breakdown = useMemo(() => {
    const counts = new Map<string, number>();
    classLessons.forEach((l) => {
      counts.set(l.subject_id, (counts.get(l.subject_id) ?? 0) + 1);
    });
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    const max = sorted[0]?.[1] ?? 1;
    return sorted.map(([subjectId, count]) => ({
      id: subjectId,
      name: subjects.get(subjectId)?.name_ka ?? 'საგანი',
      count,
      pct: Math.round((count / max) * 100),
    }));
  }, [classLessons, subjects]);

  const periodsToShow = [1, 2, 3, 4, 5];

  const activeTeacherProf = activeLesson
    ? profiles.get(teachers.get(activeLesson.teacher_id)?.profile_id ?? '')
    : undefined;
  const activeRoom = activeLesson ? rooms.get(activeLesson.room_id) : undefined;
  const activeSubject = activeLesson ? subjects.get(activeLesson.subject_id) : undefined;
  const activeTime = activeLesson
    ? PERIOD_TIMES.find((p) => p.period === activeLesson.period)
    : undefined;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#130D25]/92 border border-[#E1DAF2] dark:border-[#8B5CF6]/28 shadow-[0_18px_54px_rgba(139,92,246,0.1)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.55)] overflow-hidden backdrop-blur-md">
      {/* Top Workspace Bar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/20 bg-[#F5F3FC] dark:bg-[#1A1033]/85 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="h-4 w-px bg-[#E1DAF2] dark:bg-[#8B5CF6]/25 shrink-0" aria-hidden="true" />
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#140D2A] dark:text-[#F8F7FF] truncate">
            <CalendarDays className="w-4 h-4 text-[#8B5CF6] dark:text-[#A855F7] shrink-0" />
            <span className="truncate">ინტერაქტიული ცხრილის დემო ხედვა</span>
          </div>
        </div>

        {/* Interactive Class Selector */}
        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-[#ECE8FA] dark:bg-[#090714] border border-[#E1DAF2] dark:border-[#8B5CF6]/22 overflow-x-auto max-w-full"
          role="tablist"
          aria-label="კლასის არჩევა"
        >
          {classes.slice(0, 4).map((cls) => {
            const isSelected = cls.id === activeClassId;
            return (
              <button
                key={cls.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedClassId(cls.id);
                  setSelectedLessonId(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white shadow-[0_4px_12px_rgba(139,92,246,0.35)]'
                    : 'text-[#5B5175] dark:text-[#A89EC4] hover:text-[#140D2A] dark:hover:text-[#F8F7FF]'
                }`}
              >
                {cls.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Rail: Today + Breakdown */}
        <div className="lg:col-span-3 p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[#E1DAF2] dark:border-[#8B5CF6]/18 bg-[#FAF8FF] dark:bg-[#0C0818]/75 space-y-6">
          <div>
            <div className="text-xs font-semibold text-[#5B5370] dark:text-[#A9A3BD] mb-3">
              ორშაბათის გაკვეთილები
            </div>
            <div className="space-y-1.5">
              {upcomingToday.length === 0 ? (
                <p className="text-xs text-[#5B5370] dark:text-[#A9A3BD]">
                  ამ დღეს გაკვეთილები არ არის დამატებული.
                </p>
              ) : (
                upcomingToday.map((lesson) => {
                  const subj = subjects.get(lesson.subject_id);
                  const t = PERIOD_TIMES.find((p) => p.period === lesson.period);
                  const isActive = activeLesson?.id === lesson.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => setSelectedLessonId(lesson.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-[#8B5CF6]/14 border-[#8B5CF6]/45 text-[#141126] dark:text-[#F8F7FF]'
                          : 'bg-transparent border-transparent hover:bg-[#EFEBF8] dark:hover:bg-[#19152D] text-[#141126] dark:text-[#F8F7FF]'
                      }`}
                    >
                      <span className="text-xs font-medium truncate">
                        {subj?.name_ka ?? 'საგანი'}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#5B5370] dark:text-[#A9A3BD] shrink-0">
                        {t?.start_time ?? ''}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-5 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/18">
            <div className="text-xs font-semibold text-[#5B5370] dark:text-[#A9A3BD] mb-3">
              კვირის საათობრივი განაწილება
            </div>
            <div className="space-y-3">
              {breakdown.map((item, idx) => (
                <div key={item.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[#141126] dark:text-[#F8F7FF] truncate pr-2">
                      {item.name}
                    </span>
                    <span className="font-mono tabular-nums text-[#5B5370] dark:text-[#A9A3BD] shrink-0">
                      {item.count} სთ
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#E2DCF0] dark:bg-[#130D25] overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        idx === 0
                          ? 'bg-[#7C3AED] dark:bg-[#6491F4]'
                          : idx === 1
                            ? 'bg-[#8B5CF6]'
                            : idx === 2
                              ? 'bg-[#27B57E]'
                              : 'bg-[#EB9A1A]'
                      }`}
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: item.pct / 100 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: 'left' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: Weekly Calendar Matrix */}
        <div className="lg:col-span-6 p-4 sm:p-5 overflow-x-auto">
          {/* Mobile Day Switcher */}
          <div className="flex sm:hidden items-center gap-1.5 mb-3 overflow-x-auto pb-1">
            {DAYS_KA.map((day, idx) => (
              <button
                key={day}
                type="button"
                onClick={() => setMobileDay(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border ${
                  mobileDay === idx
                    ? 'bg-[#8B5CF6] border-[#8B5CF6] text-[#F8F7FF]'
                    : 'bg-[#F7F6FB] dark:bg-[#130D25] border-[#E1DAF2] dark:border-[#8B5CF6]/18 text-[#5B5370] dark:text-[#A9A3BD]'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Mobile Single-Day List */}
          <div className="sm:hidden space-y-2">
            {periodsToShow.map((period) => {
              const lesson = classLessons.find((l) => l.day === mobileDay && l.period === period);
              const t = PERIOD_TIMES.find((p) => p.period === period);
              if (!lesson) {
                return (
                  <div
                    key={period}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-dashed border-[#E1DAF2] dark:border-[#8B5CF6]/18 text-xs text-[#5B5370] dark:text-[#A9A3BD]"
                  >
                    <span className="font-mono tabular-nums">{ROMAN_PERIODS[period - 1]} · {t?.start_time}</span>
                    <span>თავისუფალი</span>
                  </div>
                );
              }
              const subj = subjects.get(lesson.subject_id);
              const rm = rooms.get(lesson.room_id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border flex items-center justify-between gap-2 cursor-pointer ${
                    lesson.status === 'substituted'
                      ? 'bg-[#FDEEE9] border-[#F7CFC4] text-[#9B331C] dark:bg-[#E86144]/20 dark:border-[#E86144]/40 dark:text-[#FEE2E2]'
                      : toneForSubject(lesson.subject_id)
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">{subj?.name_ka ?? 'საგანი'}</div>
                    <div className="text-[11px] opacity-80 font-mono tabular-nums mt-0.5">
                      {t?.start_time} · ოთ. {rm?.number ?? '-'}
                    </div>
                  </div>
                  <span className="text-[11px] font-medium">
                    {lesson.status === 'substituted' ? 'ჩანაცვლებული' : 'გეგმიური'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop / Tablet 5-Day Grid */}
          <div className="hidden sm:grid grid-cols-[54px_repeat(5,minmax(0,1fr))] gap-2 min-w-[500px]">
            <div />
            {DAYS_KA.map((day, idx) => (
              <div
                key={day}
                className={`text-center py-1.5 rounded-lg text-[11px] font-semibold ${
                  idx === 0
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white'
                    : 'text-[#5B5370] dark:text-[#A9A3BD]'
                }`}
              >
                {day}
              </div>
            ))}

            {periodsToShow.map((period) => {
              const t = PERIOD_TIMES.find((p) => p.period === period);
              return (
                <React.Fragment key={period}>
                  <div className="flex flex-col items-center justify-center text-[10px] font-mono tabular-nums text-[#5B5370] dark:text-[#A9A3BD]">
                    <span className="font-bold text-[#141126] dark:text-[#F8F7FF]">
                      {ROMAN_PERIODS[period - 1]}
                    </span>
                    <span>{t?.start_time}</span>
                  </div>
                  {DAYS_KA.map((_d, dayIdx) => {
                    const lesson = classLessons.find((l) => l.day === dayIdx && l.period === period);
                    if (!lesson) {
                      return (
                        <div
                          key={`${dayIdx}_${period}`}
                          className="min-h-[54px] rounded-lg border border-dashed border-[#E1DAF2] dark:border-[#8B5CF6]/18 bg-[#FAF9FE] dark:bg-[#0E091E]/40"
                        />
                      );
                    }
                    const subj = subjects.get(lesson.subject_id);
                    const rm = rooms.get(lesson.room_id);
                    const isSelected = activeLesson?.id === lesson.id;
                    const cellTone =
                      lesson.status === 'substituted'
                        ? 'bg-[#FDEEE9] border-[#F7CFC4] text-[#9B331C] dark:bg-[#E86144]/22 dark:border-[#E86144]/40 dark:text-[#FEE2E2]'
                        : toneForSubject(lesson.subject_id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setSelectedLessonId(lesson.id)}
                        className={`min-h-[54px] p-2 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${cellTone} ${
                          isSelected
                            ? 'ring-2 ring-[#8B5CF6] ring-offset-1 ring-offset-white dark:ring-offset-[#19152D]'
                            : 'hover:brightness-97 dark:hover:brightness-110'
                        }`}
                      >
                        <span className="text-[11px] font-semibold leading-tight line-clamp-1">
                          {subj?.name_ka ?? 'საგანი'}
                        </span>
                        <span className="text-[10px] opacity-80 font-mono tabular-nums truncate">
                          {lesson.status === 'substituted' ? 'ჩანაცვლ.' : `ოთ. ${rm?.number ?? '-'}`}
                        </span>
                      </button>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>

          {/* Clean Color Legend Strip (inspired by school calendar legend) */}
          <div className="mt-4 pt-3 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/18 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#5B5370] dark:text-[#A9A3BD]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#8B5CF6]" />
              <span>გაკვეთილი</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#27B57E]" />
              <span>შემაჯამებელი</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#EB9A1A]" />
              <span>აღდგენა</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#1DA2CE]" />
              <span>ლაბორატორია</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#E86144]" />
              <span>ჩანაცვლება</span>
            </span>
          </div>
        </div>

        {/* Right Detail Panel: Active Lesson Card */}
        <div className="lg:col-span-3 p-4 sm:p-5 border-t lg:border-t-0 lg:border-l border-[#E1DAF2] dark:border-[#8B5CF6]/18 bg-[#FAF9FE] dark:bg-[#130D25]/65 flex flex-col justify-between gap-5">
          {activeLesson ? (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-[#8B5CF6] dark:text-[#C4B5FD]">
                  არჩეული გაკვეთილი
                </div>
                <h4 className="mt-1 text-base font-bold text-[#141126] dark:text-[#F8F7FF]">
                  {activeSubject?.name_ka ?? 'საგანი'}
                </h4>
              </div>

              <div className="space-y-2.5 text-xs text-[#5B5370] dark:text-[#A9A3BD]">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                  <span className="tabular-nums">
                    {DAYS_KA[activeLesson.day]} · {ROMAN_PERIODS[activeLesson.period - 1]} ({activeTime?.start_time} - {activeTime?.end_time})
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <User className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                  <span className="truncate">
                    {activeTeacherProf?.full_name ?? 'მასწავლებელი'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <DoorOpen className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                  <span>
                    ოთახი {activeRoom?.number ?? '-'} · {activeRoom?.building ?? ''}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                  <span>
                    {activeSubject?.is_heavy ? 'მაღალი დატვირთვის საგანი' : 'სტანდარტული დატვირთვა'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 pt-1 text-[#141126] dark:text-[#F8F7FF] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#27B57E] shrink-0" />
                  <span>
                    {activeLesson.status === 'substituted'
                      ? 'დადასტურებული ჩანაცვლება'
                      : 'გეგმიური გაკვეთილი'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#5B5370] dark:text-[#A9A3BD]">
              აირჩიეთ გაკვეთილი დეტალების სანახავად.
            </div>
          )}

          <button
            type="button"
            onClick={onOpenAdmin}
            className="w-full min-h-[40px] px-4 py-2 rounded-lg smart-btn-primary text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>სრულ პანელში გახსნა</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Real Dataset Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/18 bg-[#F7F6FA] dark:bg-[#0E091E] divide-y sm:divide-y-0 divide-x divide-[#E1DAF2] dark:divide-[#8B5CF6]/18">
        {[
          { label: 'კლასი სისტემაში', value: dataset?.classes.length ?? 6, color: 'text-[#7C3AED] dark:text-[#C4B5FD]' },
          { label: 'სასწავლო ოთახი', value: dataset?.rooms.length ?? 12, color: 'text-[#8B5CF6] dark:text-[#DDD6FE]' },
          { label: 'საგანი ბაზაში', value: dataset?.subjects.length ?? 10, color: 'text-[#1A8A5E] dark:text-[#6EE7B7]' },
          { label: 'დაგეგმილი გაკვეთილი', value: dataset?.lessons.length ?? 120, color: 'text-[#141126] dark:text-[#F8F7FF]' },
        ].map((stat) => (
          <div key={stat.label} className="px-4 py-3.5 text-center sm:text-left">
            <div className={`text-lg sm:text-xl font-bold font-mono tabular-nums ${stat.color}`}>
              {stat.value}
            </div>
            <div className="text-[11px] text-[#5B5370] dark:text-[#A9A3BD] mt-0.5">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
