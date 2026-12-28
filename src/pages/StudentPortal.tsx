import React, { useMemo, useState } from 'react';
import { BellRing, CalendarDays, Clock, Printer } from 'lucide-react';
import { DAYS_KA, DAYS_SHORT_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { AppShell, NavItem } from '../components/AppShell';
import {
  AllClearIllustration,
  KpiSparkCard,
  Mini3DIcon,
  RestDayIllustration,
  SectionHeaderMotif,
  StudentReadingIllustration,
  SubjectGlyph,
} from '../components/DesignPrimitives';
import { triggerPrintTimetable } from '../services/exportService';

const LESSON_TONES = [
  'bg-[#8B5CF6]/14 border-[#8B5CF6]/35 text-[#4C1D95] dark:bg-[#8B5CF6]/20 dark:border-[#8B5CF6]/38 dark:text-[#EDE9FE]',
  'bg-blue-500/12 border-blue-400/35 text-blue-900 dark:bg-blue-500/18 dark:border-blue-400/35 dark:text-blue-100',
  'bg-emerald-500/12 border-emerald-400/35 text-emerald-900 dark:bg-emerald-500/18 dark:border-emerald-400/35 dark:text-emerald-100',
  'bg-cyan-500/12 border-cyan-400/35 text-cyan-900 dark:bg-cyan-500/18 dark:border-cyan-400/35 dark:text-cyan-100',
];

function lessonTone(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % LESSON_TONES.length;
  return LESSON_TONES[hash];
}

export const StudentPortal: React.FC = () => {
  const { dataset, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'today' | 'week' | 'changes'>('today');

  const defaultClassId = currentUser?.class_id ?? dataset?.classes[0]?.id ?? 'cls_9b';
  const [selectedClassId, setSelectedClassId] = useState<string>(defaultClassId);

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
      roleTitle={`კლასი ${currentClass?.name ?? ''}`}
      notificationTabId="changes"
      notificationCount={substitutedLessons.length}
    >
      {/* Top Greeting Banner + Class Selector + Animated Student Illustration */}
      <div className="mb-5 sm:mb-6 rounded-2xl sm:rounded-3xl border border-[#E1DAF2] dark:border-[#8B5CF6]/28 bg-gradient-to-br from-[#F2ECFE] via-white to-[#EAE2FD] dark:from-[#1D113A] dark:via-[#130D25] dark:to-[#0C0818] p-4 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5 overflow-hidden relative no-print">
        <div className="flex-1 min-w-0 space-y-3.5 sm:space-y-4">
          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#140D2A] dark:text-[#F8F7FF] leading-tight">
              გამარჯობა,{' '}
              <span className="smart-gradient-text">
                {currentUser?.full_name?.split(' ')[0] ?? 'მოსწავლე'}
              </span>
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4]">
              კლასი {currentClass?.name ?? ''} · განახლებული გაკვეთილების განრიგი და ჩანაცვლებები
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 flex-1 sm:flex-none min-w-0">
              <label
                htmlFor="student-class-select"
                className="text-xs font-semibold text-[#5B5175] dark:text-[#C4B5FD] shrink-0"
              >
                კლასი:
              </label>
              <select
                id="student-class-select"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="flex-1 sm:flex-none min-w-0 min-h-[42px] px-3 rounded-xl school-input text-sm font-semibold"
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
              className="flex-1 sm:flex-none min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl smart-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>ბეჭდვა / PDF</span>
            </button>
          </div>
        </div>

        <StudentReadingIllustration />
      </div>

      {/* 3 Real KPI Sparkline Cards */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
        <KpiSparkCard
          color="violet"
          bareIcon
          icon={<Mini3DIcon variant="sunclock" size="md" />}
          value={todayLessons.length}
          label="დღევანდელი გაკვეთილები"
          sublabel={DAYS_KA[selectedDay]}
        />
        <KpiSparkCard
          color="blue"
          bareIcon
          icon={<Mini3DIcon variant="notebook" size="md" />}
          value={classLessons.length}
          label="კვირის გაკვეთილები"
          sublabel={`კლასი ${currentClass?.name ?? ''}`}
        />
        <KpiSparkCard
          color={substitutedLessons.length > 0 ? 'amber' : 'emerald'}
          bareIcon
          icon={<Mini3DIcon variant={substitutedLessons.length > 0 ? 'notice' : 'bookmark'} size="md" />}
          value={substitutedLessons.length}
          label="ჩანაცვლებები"
          sublabel={substitutedLessons.length > 0 ? 'განახლებულია განრიგი' : 'ცვლილებები არ არის'}
          onClick={() => setActiveTab('changes')}
        />
      </div>

      {/* 1. TODAY'S SCHEDULE */}
      {activeTab === 'today' && (
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#ECE8FA] dark:bg-[#130D25] border border-[#E1DAF2] dark:border-[#8B5CF6]/22 max-w-xl">
            {DAYS_SHORT_KA.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setSelectedDay(idx)}
                className={`min-h-[42px] flex-1 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  selectedDay === idx
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white shadow-[0_4px_16px_rgba(139,92,246,0.38)]'
                    : 'text-[#5B5175] dark:text-[#C4B5FD] hover:text-[#140D2A] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="max-w-2xl smart-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/18">
              <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                {DAYS_KA[selectedDay]}
              </h3>
              <span className="text-xs font-mono text-[#5B5175] dark:text-[#A89EC4] tabular-nums">
                {todayLessons.length} გაკვეთილი
              </span>
            </div>

            {todayLessons.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#5B5175] dark:text-[#A89EC4]">
                <RestDayIllustration />
                <p>ამ დღეს გაკვეთილები დაგეგმილი არ არის.</p>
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
                      className={`p-3.5 sm:p-4 rounded-2xl border flex items-center gap-3 sm:gap-4 transition-all ${
                        isSub
                          ? 'bg-orange-500/18 border-orange-400/50 text-orange-950 dark:text-orange-100'
                          : 'bg-[#F5F3FC] dark:bg-[#0E091E]/85 border-[#E1DAF2] dark:border-[#8B5CF6]/22 text-[#140D2A] dark:text-[#F8F7FF]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 tabular-nums ${
                          isSub
                            ? 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md'
                            : 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white shadow-[0_4px_14px_rgba(139,92,246,0.38)]'
                        }`}
                      >
                        {ROMAN_PERIODS[lesson.period - 1]}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm sm:text-base flex items-center gap-1.5 min-w-0">
                          <SubjectGlyph subjectName={subj?.name_ka} className="w-4 h-4 shrink-0 text-[#8B5CF6] dark:text-[#C4B5FD]" />
                          <span className="truncate">
                            {subj?.name_ka}
                            {isSub ? ' (ჩანაცვლება)' : ''}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm mt-0.5 opacity-80 truncate">
                          ოთ. {room?.number} ({room?.building}){isSub ? ' · ახალი' : ''} · {prof?.full_name}
                        </div>
                      </div>

                      <div className="text-[11px] sm:text-xs font-mono tabular-nums shrink-0 text-right opacity-85">
                        <div>{slot?.start_time}</div>
                        <div>{slot?.end_time}</div>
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
        <div className="space-y-5">
          <SectionHeaderMotif
            eyebrow="სრული კვირა"
            title={`კვირის ცხრილი · ${currentClass?.name ?? ''} კლასი`}
            subtitle="სრული ხუთდღიანი განრიგი"
          />

          <div className="smart-card p-4 sm:p-5 overflow-x-auto">
            <table className="w-full min-w-[680px] border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="w-24 text-left text-xs text-[#5B5175] dark:text-[#A89EC4] px-2">
                    საათი
                  </th>
                  {DAYS_KA.map((d) => (
                    <th key={d} className="text-center text-sm font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIOD_TIMES.slice(0, 6).map((pt) => (
                  <tr key={pt.period}>
                    <td className="px-2 py-2">
                      <div className="font-bold text-sm text-[#140D2A] dark:text-[#F8F7FF] tabular-nums">
                        {ROMAN_PERIODS[pt.period - 1]}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4]">
                        {pt.start_time}
                      </div>
                    </td>
                    {[0, 1, 2, 3, 4].map((dayIdx) => {
                      const lesson = classLessons.find(
                        (l) => l.day === dayIdx && l.period === pt.period,
                      );
                      if (!lesson) {
                        return (
                          <td
                            key={`${dayIdx}_${pt.period}`}
                            className="text-center text-[11px] text-[#5B5175]/45 dark:text-[#A89EC4]/35"
                          >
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
                                ? 'bg-orange-500/20 border-orange-400/50 text-orange-950 dark:text-orange-100'
                                : lessonTone(lesson.subject_id)
                            }`}
                          >
                            <div className="font-bold text-xs sm:text-sm truncate">
                              {subj?.name_ka}
                            </div>
                            <div className="text-[11px] opacity-80 truncate mt-0.5">
                              ოთ. {room?.number} · {prof?.full_name}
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
        <div className="space-y-5">
          <SectionHeaderMotif
            eyebrow="განახლებები"
            title="ცხრილის ცვლილებები"
            subtitle="ჩანაცვლებული გაკვეთილები და შეტყობინებები რეალურ დროში"
          />

          {substitutedLessons.length === 0 ? (
            <div className="smart-card p-10 text-center text-sm text-[#5B5175] dark:text-[#A89EC4]">
              <AllClearIllustration />
              <p>ამ კლასისთვის მიმდინარე კვირაში ცვლილებები არ არის.</p>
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
                    className="p-5 rounded-2xl bg-orange-500/15 border border-orange-400/45 text-orange-950 dark:text-orange-100"
                  >
                    <div className="font-bold text-base">
                      {DAYS_KA[l.day]}, {ROMAN_PERIODS[l.period - 1]} გაკვეთილი · {subj?.name_ka}
                    </div>
                    <div className="text-sm mt-1 opacity-90">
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
