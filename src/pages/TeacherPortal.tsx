import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Printer,
  Send,
  Users,
  XCircle,
} from 'lucide-react';
import { DAYS_KA, DAYS_SHORT_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { AppShell, NavItem } from '../components/AppShell';
import {
  BooksCapIllustration,
  KpiSparkCard,
  Mini3DIcon,
  SectionHeaderMotif,
  TeacherCalmIllustration,
} from '../components/DesignPrimitives';
import {
  buildGoogleCalendarAddUrl,
  downloadTeacherICS,
  triggerPrintTimetable,
} from '../services/exportService';

const LESSON_TONES = [
  'bg-gradient-to-br from-[#8B5CF6]/28 to-[#6D28D9]/18 border-[#8B5CF6]/45 text-[#3B0764] dark:text-[#F5F3FF]',
  'bg-gradient-to-br from-blue-500/24 to-indigo-600/16 border-blue-400/40 text-blue-950 dark:text-blue-100',
  'bg-gradient-to-br from-emerald-500/22 to-teal-600/14 border-emerald-400/40 text-emerald-950 dark:text-emerald-100',
  'bg-gradient-to-br from-cyan-500/22 to-sky-600/14 border-cyan-400/40 text-cyan-950 dark:text-cyan-100',
];

function lessonTone(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % LESSON_TONES.length;
  return LESSON_TONES[hash];
}

export const TeacherPortal: React.FC = () => {
  const {
    dataset,
    currentUser,
    decideSubstitution,
    registerAbsenceAndPropose,
    toggleTeacherAvailability,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'schedule' | 'windows' | 'requests'>('schedule');
  const [absDate, setAbsDate] = useState('2026-12-09');
  const [absDay, setAbsDay] = useState(2);
  const [absPeriods, setAbsPeriods] = useState<number[]>([2, 3]);
  const [absReason, setAbsReason] = useState('');
  const [absBusy, setAbsBusy] = useState(false);

  const teacher = useMemo(() => {
    if (!dataset || !currentUser) return undefined;
    return dataset.teachers.find((t) => t.profile_id === currentUser.id) ?? dataset.teachers[0];
  }, [currentUser, dataset]);

  if (!dataset || !teacher) return null;

  const myLessons = dataset.lessons.filter(
    (l) => l.teacher_id === teacher.id && l.status !== 'cancelled',
  );
  const distinctClasses = new Set(myLessons.map((l) => l.class_id)).size;
  const incomingRequests = dataset.substitutions.filter(
    (s) => s.proposed_teacher_id === teacher.id && s.status === 'pending',
  );
  const myAbsences = dataset.absences.filter((a) => a.teacher_id === teacher.id);

  const classMap = new Map(dataset.classes.map((c) => [c.id, c]));
  const subjectMap = new Map(dataset.subjects.map((s) => [s.id, s]));
  const roomMap = new Map(dataset.rooms.map((r) => [r.id, r]));
  const lessonMap = new Map(dataset.lessons.map((l) => [l.id, l]));

  const navItems: NavItem[] = [
    { id: 'schedule', label: 'ჩემი ცხრილი', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'windows', label: 'თავისუფალი საათები', icon: <Clock className="w-4 h-4" /> },
    {
      id: 'requests',
      label: 'მოთხოვნები',
      icon: <Send className="w-4 h-4" />,
      badgeCount: incomingRequests.length,
    },
  ];

  const handleTeacherAbsenceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (absPeriods.length === 0) return;
    setAbsBusy(true);
    try {
      await registerAbsenceAndPropose({
        teacher_id: teacher.id,
        date: absDate,
        day: absDay,
        periods: absPeriods,
        reason: absReason || 'მასწავლებლის მოთხოვნა',
        autoApproveAbsence: false,
      });
      setAbsReason('');
    } finally {
      setAbsBusy(false);
    }
  };

  return (
    <AppShell
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as typeof activeTab)}
      roleTitle="მასწავლებლის კაბინეტი"
      notificationTabId="requests"
      notificationCount={incomingRequests.length}
    >
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="rounded-2xl sm:rounded-3xl border border-[#E1DAF2] dark:border-[#8B5CF6]/28 bg-gradient-to-br from-[#F2ECFE] via-white to-[#EAE2FD] dark:from-[#1D113A] dark:via-[#130D25] dark:to-[#0C0818] p-4 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5 overflow-hidden relative">
            <div className="flex-1 min-w-0 space-y-3.5 sm:space-y-4">
              <div>
                <h1 className="text-xl sm:text-3xl font-extrabold text-[#140D2A] dark:text-[#F8F7FF] leading-tight">
                  გამარჯობა,{' '}
                  <span className="smart-gradient-text">
                    {currentUser?.full_name?.split(' ')[0] ?? 'პედაგოგო'}
                  </span>
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-[#5B5175] dark:text-[#A89EC4]">
                  თქვენი კვირის ცხრილი, თავისუფალი ფანჯრები და დამტკიცებული ჩანაცვლებები
                </p>
              </div>
              <div className="flex flex-wrap gap-2 no-print w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() =>
                    downloadTeacherICS(
                      teacher,
                      currentUser ?? undefined,
                      dataset.lessons,
                      dataset.subjects,
                      dataset.classes,
                      dataset.rooms,
                    )
                  }
                  className="flex-1 sm:flex-none min-h-[42px] px-3 sm:px-4 py-2 rounded-xl smart-btn-secondary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#A855F7] shrink-0" />
                  <span>iCal (.ics)</span>
                </button>
                <button
                  type="button"
                  onClick={triggerPrintTimetable}
                  className="flex-1 sm:flex-none min-h-[42px] px-3 sm:px-4 py-2 rounded-xl smart-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span>ბეჭდვა / PDF</span>
                </button>
              </div>
            </div>
            <BooksCapIllustration className="mx-auto md:mx-0" />
          </div>

          {/* 3 Real KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiSparkCard
              color="violet"
              bareIcon
              icon={<Mini3DIcon variant="hourglass" size="md" />}
              value={myLessons.length}
              label="ჩემი საათები კვირაში"
              sublabel={`მაქსიმალური ლიმიტი: ${teacher.max_hours_per_week} სთ`}
            />
            <KpiSparkCard
              color="blue"
              bareIcon
              icon={<Mini3DIcon variant="chalkboard" size="md" />}
              value={distinctClasses}
              label="აქტიური კლასები"
              sublabel={teacher.building_id}
            />
            <KpiSparkCard
              color={incomingRequests.length > 0 ? 'amber' : 'emerald'}
              bareIcon
              icon={<Mini3DIcon variant={incomingRequests.length > 0 ? 'inbox' : 'stamped'} size="md" />}
              value={incomingRequests.length}
              label="შემოსული მოთხოვნები"
              sublabel={incomingRequests.length > 0 ? 'საჭიროებს პასუხს' : 'ყველაფერი განხილულია'}
              onClick={() => setActiveTab('requests')}
            />
          </div>

          {/* Weekly Matrix */}
          <div className="smart-card p-4 sm:p-5 overflow-x-auto">
            <table className="w-full min-w-[680px] border-separate border-spacing-2.5">
              <thead>
                <tr>
                  <th className="w-24 text-left text-xs font-semibold text-[#5B5175] dark:text-[#A89EC4] px-2">
                    საათი
                  </th>
                  {DAYS_SHORT_KA.map((dayLabel, idx) => (
                    <th
                      key={dayLabel}
                      className="text-center text-sm font-bold text-[#140D2A] dark:text-[#F8F7FF] pb-2"
                      title={DAYS_KA[idx]}
                    >
                      {dayLabel}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIOD_TIMES.slice(0, 6).map((pt) => (
                  <tr key={pt.period}>
                    <td className="align-middle px-2">
                      <div className="font-bold text-sm text-[#140D2A] dark:text-[#F8F7FF] tabular-nums">
                        {ROMAN_PERIODS[pt.period - 1]}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4]">
                        {pt.start_time}
                      </div>
                    </td>

                    {[0, 1, 2, 3, 4].map((dayIdx) => {
                      const lesson = myLessons.find(
                        (l) => l.day === dayIdx && l.period === pt.period,
                      );

                      if (!lesson) {
                        return (
                          <td key={`${dayIdx}_${pt.period}`} className="align-stretch">
                            <div className="h-20 rounded-xl border border-dashed border-[#E1DAF2] dark:border-[#8B5CF6]/18 bg-[#F5F3FC]/60 dark:bg-[#0E091E]/55 flex items-center justify-center text-[11px] text-[#5B5175]/60 dark:text-[#A89EC4]/45">
                              თავისუფალი
                            </div>
                          </td>
                        );
                      }

                      const cls = classMap.get(lesson.class_id);
                      const subj = subjectMap.get(lesson.subject_id);
                      const room = roomMap.get(lesson.room_id);
                      const isSub = lesson.status === 'substituted';
                      const gcalUrl = buildGoogleCalendarAddUrl(lesson, subj, cls, room);

                      return (
                        <td key={`${dayIdx}_${pt.period}`} className="align-stretch">
                          <div
                            className={`h-full min-h-[82px] rounded-xl p-2.5 border flex flex-col justify-between transition-all ${
                              isSub
                                ? 'bg-orange-500/20 border-orange-400/50 text-orange-950 dark:text-orange-100'
                                : lessonTone(lesson.subject_id)
                            }`}
                          >
                            <div>
                              <div className="font-bold text-xs sm:text-sm truncate">
                                კლასი {cls?.name} {isSub ? '· ჩანაცვლ.' : ''}
                              </div>
                              <div className="text-[11px] opacity-85 truncate mt-0.5">
                                {subj?.name_ka} · ოთ. {room?.number}
                              </div>
                            </div>
                            <a
                              href={gcalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 text-[10px] font-medium inline-flex items-center gap-1 opacity-80 hover:opacity-100 hover:underline no-print"
                            >
                              <Calendar className="w-3 h-3" />
                              <span>Google Calendar</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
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

      {activeTab === 'windows' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            eyebrow="ხელმისაწვდომობა"
            title="თავისუფალი საათები"
            subtitle="დააჭირეთ თავისუფალ საათს ხელმისაწვდომობის სტატუსის შესაცვლელად"
          />

          <div className="smart-card p-5 overflow-x-auto">
            <table className="w-full min-w-[600px] border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="text-left text-xs text-[#5B5175] dark:text-[#A89EC4] px-2">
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
                {PERIOD_TIMES.map((pt) => (
                  <tr key={pt.period}>
                    <td className="px-2 text-xs font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4]">
                      {ROMAN_PERIODS[pt.period - 1]} ({pt.start_time})
                    </td>
                    {[0, 1, 2, 3, 4].map((dayIdx) => {
                      const hasLesson = myLessons.some(
                        (l) => l.day === dayIdx && l.period === pt.period,
                      );
                      const avail = dataset.teacher_availability.find(
                        (a) =>
                          a.teacher_id === teacher.id &&
                          a.day === dayIdx &&
                          a.period === pt.period,
                      );
                      const isAvailable = avail ? avail.is_available : true;

                      if (hasLesson) {
                        return (
                          <td key={`${dayIdx}_${pt.period}`}>
                            <div className="min-h-[44px] rounded-xl bg-[#8B5CF6]/18 border border-[#8B5CF6]/35 text-[#4C1D95] dark:text-[#EDE9FE] flex items-center justify-center text-xs font-semibold">
                              გაკვეთილი
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td key={`${dayIdx}_${pt.period}`}>
                          <button
                            type="button"
                            onClick={() =>
                              toggleTeacherAvailability(teacher.id, dayIdx, pt.period)
                            }
                            className={`w-full min-h-[44px] rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              isAvailable
                                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/22'
                                : 'border-rose-400/45 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/22'
                            }`}
                          >
                            {isAvailable ? 'თავისუფალია' : 'დაკავებული ვარ'}
                          </button>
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

      {activeTab === 'requests' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            eyebrow="ჩანაცვლება"
            title="ჩანაცვლების მოთხოვნები და გაცდენა"
            subtitle="უპასუხეთ შემოსულ შემოთავაზებებს ან გაგზავნეთ გაცდენის მოთხოვნა ადმინთან"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 smart-card p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                შემოსული ჩანაცვლების მოთხოვნები
              </h3>

              {incomingRequests.length === 0 ? (
                <div className="py-8 text-center text-sm text-[#5B5175] dark:text-[#A89EC4]">
                  <TeacherCalmIllustration />
                  <p>ამ ეტაპზე ჩანაცვლების ახალი მოთხოვნა არ არის.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {incomingRequests.map((sub) => {
                    const lesson = lessonMap.get(sub.lesson_id);
                    if (!lesson) return null;
                    const cls = classMap.get(lesson.class_id);
                    const subj = subjectMap.get(lesson.subject_id);
                    const room = roomMap.get(sub.proposed_room_id);

                    return (
                      <div
                        key={sub.id}
                        className="p-4 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/25 bg-[#F5F3FC] dark:bg-[#0E091E]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="font-bold text-sm text-[#140D2A] dark:text-[#F8F7FF]">
                            კლასი {cls?.name} · {subj?.name_ka}
                          </div>
                          <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5 tabular-nums">
                            {DAYS_KA[lesson.day]}, {ROMAN_PERIODS[lesson.period - 1]} გაკვეთილი · ოთახი {room?.number} ({room?.building})
                          </div>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => decideSubstitution(sub.id, 'approved')}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>დათანხმება</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => decideSubstitution(sub.id, 'rejected')}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-rose-400/45 text-rose-500 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>უარყოფა</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <form
              onSubmit={handleTeacherAbsenceSubmit}
              className="lg:col-span-5 smart-card p-6 space-y-4"
            >
              <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                გაცდენის მოთხოვნის გაგზავნა
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">თარიღი</label>
                  <input
                    type="date"
                    value={absDate}
                    onChange={(e) => setAbsDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">დღე</label>
                  <select
                    value={absDay}
                    onChange={(e) => setAbsDay(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  >
                    {DAYS_KA.map((d, idx) => (
                      <option key={d} value={idx}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">გაკვეთილები</div>
                <div className="flex flex-wrap gap-2">
                  {PERIOD_TIMES.map((pt) => {
                    const selected = absPeriods.includes(pt.period);
                    return (
                      <button
                        key={pt.period}
                        type="button"
                        onClick={() =>
                          setAbsPeriods((prev) =>
                            prev.includes(pt.period)
                              ? prev.filter((p) => p !== pt.period)
                              : [...prev, pt.period].sort((a, b) => a - b),
                          )
                        }
                        className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                          selected
                            ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-transparent text-white shadow-sm'
                            : 'border-[#E1DAF2] dark:border-[#8B5CF6]/25 text-[#5B5175] dark:text-[#C4B5FD]'
                        }`}
                      >
                        {ROMAN_PERIODS[pt.period - 1]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">მიზეზი</label>
                <input
                  type="text"
                  value={absReason}
                  onChange={(e) => setAbsReason(e.target.value)}
                  placeholder="მიზეზი..."
                  className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={absBusy}
                className="w-full min-h-[44px] py-2.5 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer"
              >
                {absBusy ? 'იგზავნება...' : 'ადმინთან გაგზავნა'}
              </button>

              {myAbsences.length > 0 && (
                <div className="pt-3 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/18 space-y-2">
                  <div className="text-xs font-semibold text-[#140D2A] dark:text-[#F8F7FF]">
                    ჩემი ბოლო მოთხოვნები
                  </div>
                  {myAbsences.slice(0, 3).map((a) => (
                    <div key={a.id} className="text-xs flex justify-between text-[#5B5175] dark:text-[#A89EC4]">
                      <span>
                        {DAYS_KA[a.day]} ({a.periods.map((p) => ROMAN_PERIODS[p - 1]).join(', ')})
                      </span>
                      <span className="font-medium">
                        {a.status === 'approved'
                          ? 'დამტკიცებულია'
                          : a.status === 'rejected'
                            ? 'უარყოფილია'
                            : 'მოლოდინში'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
