import React, { useMemo, useState } from 'react';
import { BellRing, CalendarDays, Clock, Printer } from 'lucide-react';
import { DAYS_KA, DAYS_SHORT_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { AppShell, NavItem } from '../components/AppShell';
import { SectionHeaderMotif } from '../components/DesignPrimitives';
import { triggerPrintTimetable } from '../services/exportService';

export const StudentPortal: React.FC = () => {
  const { dataset, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'today' | 'week' | 'changes'>('today');

  const defaultClassId = currentUser?.class_id ?? dataset?.classes[0]?.id ?? 'cls_9b';
  const [selectedClassId, setSelectedClassId] = useState<string>(defaultClassId);

  // Default to current weekday Mon..Fri (0..4); if weekend, default to Wednesday (2) or Monday (0)
  const jsDay = new Date().getDay();
  const initialDay = jsDay >= 1 && jsDay <= 5 ? jsDay - 1 : 0;
  const [selectedDay, setSelectedDay] = useState<number>(initialDay);

  const classLessons = useMemo(() => {
    if (!dataset) return [];
    return dataset.lessons.filter(
      (l) => l.class_id === selectedClassId && l.status !== 'cancelled',
    );
  }, [dataset, selectedClassId]);

  if (!dataset) return null;

  const subjectMap = new Map(dataset.subjects.map((s) => [s.id, s]));
  const teacherMap = new Map(dataset.teachers.map((t) => [t.id, t]));
  const profileMap = new Map(dataset.profiles.map((p) => [p.id, p]));
  const roomMap = new Map(dataset.rooms.map((r) => [r.id, r]));
  const currentClass = dataset.classes.find((c) => c.id === selectedClassId);

  const substitutedLessons = classLessons.filter((l) => l.status === 'substituted');
  const todayLessons = classLessons
    .filter((l) => l.day === selectedDay)
    .sort((a, b) => a.period - b.period);

  const navItems: NavItem[] = [
    { id: 'today', label: 'დღის ცხრილი', icon: <Clock className="w-4 h-4" /> },
    { id: 'week', label: 'კვირის ცხრილი', icon: <CalendarDays className="w-4 h-4" /> },
    {
      id: 'changes',
      label: 'ცვლილებები',
      icon: <BellRing className="w-4 h-4" />,
      badgeCount: substitutedLessons.length,
    },
  ];

  return (
    <AppShell
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as typeof activeTab)}
      roleTitle={`მოსწავლისა და მშობლის ხედვა · კლასი ${currentClass?.name ?? ''}`}
    >
      {/* Top Class Selector */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <label
            htmlFor="student-class-select"
            className="text-sm font-medium text-slate-700 dark:text-[#C4B5FD]"
          >
            კლასი:
          </label>
          <select
            id="student-class-select"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm font-semibold"
          >
            {dataset.classes.map((c) => (
              <option key={c.id} value={c.id}>
                კლასი {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={triggerPrintTimetable}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium hover:bg-violet-500/15 inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Printer className="w-4 h-4 text-violet-400" />
          <span>ბეჭდვა / PDF</span>
        </button>
      </div>

      {/* 1. TODAY'S SCHEDULE (Mobile-first card matching Slide 12) */}
      {activeTab === 'today' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            title={`დღის ცხრილი · ${currentClass?.name ?? ''} კლასი`}
            subtitle="ოთახის ნომრები, დროები და რეალურ დროში ასახული ჩანაცვლებები"
          />

          {/* Weekday selector */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-violet-100/80 dark:bg-[#160932] max-w-xl">
            {DAYS_SHORT_KA.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setSelectedDay(idx)}
                className={`min-h-[44px] flex-1 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  selectedDay === idx
                    ? 'bg-violet-600 text-white shadow'
                    : 'text-slate-700 dark:text-[#C4B5FD]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="max-w-xl smart-card p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-violet-300/30 dark:border-violet-400/20">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {DAYS_KA[selectedDay]}
              </h3>
              <span className="text-xs text-slate-600 dark:text-[#B9A7E8] tabular-nums">
                {todayLessons.length} გაკვეთილი
              </span>
            </div>

            {todayLessons.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-[#B9A7E8]">
                ამ დღეს გაკვეთილები დაგეგმილი არ არის.
              </div>
            ) : (
              <div className="space-y-3">
                {todayLessons.map((lesson) => {
                  const subj = subjectMap.get(lesson.subject_id);
                  const room = roomMap.get(lesson.room_id);
                  const t = teacherMap.get(lesson.teacher_id);
                  const prof = t ? profileMap.get(t.profile_id) : undefined;
                  const slot = PERIOD_TIMES.find((p) => p.period === lesson.period);
                  const isSub = lesson.status === 'substituted';

                  return (
                    <div
                      key={lesson.id}
                      data-testid={`student-lesson-${lesson.id}`}
                      className={`p-4 rounded-2xl border flex items-center gap-4 transition-colors ${
                        isSub
                          ? 'bg-pink-200 border-pink-400 text-slate-900 shadow-lg'
                          : 'bg-white/75 dark:bg-[#190A3B]/80 border-violet-300/40 dark:border-violet-400/30 text-slate-900 dark:text-white'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 tabular-nums ${
                          isSub
                            ? 'bg-pink-500 text-white'
                            : 'bg-violet-600/20 text-violet-800 dark:text-[#C4B5FD]'
                        }`}
                      >
                        {ROMAN_PERIODS[lesson.period - 1]}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-base truncate">
                          {subj?.name_ka}
                          {isSub ? ' (ჩანაცვლება)' : ''}
                        </div>
                        <div
                          className={`text-xs sm:text-sm mt-0.5 ${
                            isSub ? 'text-slate-800 font-medium' : 'text-slate-600 dark:text-[#C4B5FD]'
                          }`}
                        >
                          ოთახი {room?.number} ({room?.building}){isSub ? ' · ახალი' : ''} ·{' '}
                          {prof?.full_name}
                        </div>
                      </div>

                      <div
                        className={`text-xs font-mono tabular-nums shrink-0 ${
                          isSub ? 'text-slate-800 font-semibold' : 'text-slate-500 dark:text-[#B9A7E8]'
                        }`}
                      >
                        {slot?.start_time}
                        <br />
                        {slot?.end_time}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. WEEKLY SCHEDULE */}
      {activeTab === 'week' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            title={`კვირის ცხრილი · ${currentClass?.name ?? ''} კლასი`}
            subtitle="სრული ხუთდღიანი განრიგი"
          />

          <div className="smart-card p-4 overflow-x-auto">
            <table className="w-full min-w-[680px] border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="w-24 text-left text-xs text-slate-600 dark:text-[#B9A7E8] px-2">
                    საათი
                  </th>
                  {DAYS_KA.map((d) => (
                    <th key={d} className="text-center text-sm font-bold">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIOD_TIMES.slice(0, 6).map((pt) => (
                  <tr key={pt.period}>
                    <td className="px-2 py-2">
                      <div className="font-bold text-sm tabular-nums">
                        {ROMAN_PERIODS[pt.period - 1]}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-[#B9A7E8]">
                        {pt.start_time}
                      </div>
                    </td>
                    {[0, 1, 2, 3, 4].map((dayIdx) => {
                      const lesson = classLessons.find(
                        (l) => l.day === dayIdx && l.period === pt.period,
                      );
                      if (!lesson) {
                        return (
                          <td key={`${dayIdx}_${pt.period}`} className="text-center text-xs opacity-40">
                            თავისუფალი
                          </td>
                        );
                      }
                      const subj = subjectMap.get(lesson.subject_id);
                      const room = roomMap.get(lesson.room_id);
                      const t = teacherMap.get(lesson.teacher_id);
                      const prof = t ? profileMap.get(t.profile_id) : undefined;
                      const isSub = lesson.status === 'substituted';

                      return (
                        <td key={`${dayIdx}_${pt.period}`}>
                          <div
                            className={`p-2.5 rounded-xl border ${
                              isSub
                                ? 'bg-pink-200 border-pink-400 text-slate-900'
                                : 'bg-white/60 dark:bg-[#190A3B]/80 border-violet-300/30 dark:border-violet-400/25'
                            }`}
                          >
                            <div className="font-semibold text-xs sm:text-sm truncate">
                              {subj?.name_ka}
                            </div>
                            <div className="text-[11px] opacity-85 truncate">
                              ოთახი {room?.number} · {prof?.full_name}
                            </div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. CHANGES FEED */}
      {activeTab === 'changes' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            title="ცხრილის ცვლილებები"
            subtitle="ჩანაცვლებული გაკვეთილები და შეტყობინებები რეალურ დროში"
          />

          {substitutedLessons.length === 0 ? (
            <div className="smart-card p-8 text-center text-sm text-slate-500 dark:text-[#B9A7E8]">
              ამ კლასისთვის მიმდინარე კვირაში ცვლილებები არ არის.
            </div>
          ) : (
            <div className="space-y-3">
              {substitutedLessons.map((l) => {
                const subj = subjectMap.get(l.subject_id);
                const room = roomMap.get(l.room_id);
                const newT = teacherMap.get(l.teacher_id);
                const newProf = newT ? profileMap.get(newT.profile_id) : undefined;
                const origT = l.original_teacher_id
                  ? teacherMap.get(l.original_teacher_id)
                  : undefined;
                const origProf = origT ? profileMap.get(origT.profile_id) : undefined;

                return (
                  <div
                    key={l.id}
                    className="p-4 rounded-2xl bg-pink-200 border border-pink-400 text-slate-900"
                  >
                    <div className="font-bold text-base">
                      {DAYS_KA[l.day]}, {ROMAN_PERIODS[l.period - 1]} გაკვეთილი · {subj?.name_ka}
                    </div>
                    <div className="text-sm mt-1">
                      შემცვლელი პედაგოგი: <strong>{newProf?.full_name}</strong>
                      {origProf ? ` (ნაცვლად: ${origProf.full_name})` : ''} · ოთახი{' '}
                      <strong>{room?.number}</strong> ({room?.building})
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
};
