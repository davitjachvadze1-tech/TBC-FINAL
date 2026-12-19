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
  XCircle,
} from 'lucide-react';
import { DAYS_KA, DAYS_SHORT_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { AppShell, NavItem } from '../components/AppShell';
import { SectionHeaderMotif } from '../components/DesignPrimitives';
import {
  buildGoogleCalendarAddUrl,
  downloadTeacherICS,
  triggerPrintTimetable,
} from '../services/exportService';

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
        autoApproveAbsence: false, // goes to admin for approval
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
      roleTitle="მასწავლებლის პირადი კაბინეტი"
    >
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeaderMotif
              title="ჩემი კვირის ცხრილი"
              subtitle="საკუთარი გაკვეთილები, თავისუფალი ფანჯრები და დამტკიცებული ჩანაცვლებები"
            />
            <div className="flex flex-wrap gap-2 no-print">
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
                className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium hover:bg-violet-500/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-violet-400" />
                <span>iCal (.ics)</span>
              </button>
              <button
                type="button"
                onClick={triggerPrintTimetable}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium hover:bg-violet-500/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-teal-400" />
                <span>ბეჭდვა / PDF</span>
              </button>
            </div>
          </div>

          {/* Weekly Matrix matching Slide 11 */}
          <div className="smart-card p-4 overflow-x-auto">
            <table className="w-full min-w-[680px] border-separate border-spacing-2.5">
              <thead>
                <tr>
                  <th className="w-24 text-left text-xs font-semibold text-slate-600 dark:text-[#B9A7E8] px-2">
                    საათი
                  </th>
                  {DAYS_SHORT_KA.map((dayLabel, idx) => (
                    <th
                      key={dayLabel}
                      className="text-center text-sm font-bold text-slate-900 dark:text-white pb-2"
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
                      <div className="font-bold text-sm text-slate-900 dark:text-white tabular-nums">
                        {ROMAN_PERIODS[pt.period - 1]}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-[#B9A7E8]">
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
                            <div className="h-20 rounded-xl border border-violet-400/25 bg-white/25 dark:bg-[#13072C]/35 flex items-center justify-center text-[11px] text-slate-400 dark:text-[#B9A7E8]/55">
                              თავისუფალი ფანჯარა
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
                            className={`h-full min-h-[80px] rounded-xl p-2.5 flex flex-col justify-between transition-transform ${
                              isSub
                                ? 'bg-pink-200 text-slate-900 border border-pink-400 shadow-md'
                                : 'bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-md shadow-violet-900/25'
                            }`}
                          >
                            <div>
                              <div className="font-bold text-xs sm:text-sm truncate">
                                კლასი {cls?.name} {isSub ? '· ჩანაცვლება' : ''}
                              </div>
                              <div className="text-[11px] opacity-90 truncate">
                                {subj?.name_ka} · ოთახი {room?.number}
                              </div>
                            </div>
                            <a
                              href={gcalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`mt-1.5 text-[10px] font-medium inline-flex items-center gap-1 hover:underline no-print ${
                                isSub ? 'text-slate-800' : 'text-violet-100'
                              }`}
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
            title="თავისუფალი საათები და ხელმისაწვდომობა"
            subtitle="დააჭირეთ თავისუფალ საათს ხელმისაწვდომობის სტატუსის შესაცვლელად"
          />

          <div className="smart-card p-5 overflow-x-auto">
            <table className="w-full min-w-[600px] border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="text-left text-xs text-slate-600 dark:text-[#B9A7E8] px-2">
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
                {PERIOD_TIMES.map((pt) => (
                  <tr key={pt.period}>
                    <td className="px-2 text-xs font-mono tabular-nums">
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
                            <div className="min-h-[44px] rounded-xl bg-violet-600/30 border border-violet-400/40 flex items-center justify-center text-xs font-medium">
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
                            className={`w-full min-h-[44px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                              isAvailable
                                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-400/50 bg-rose-500/15 text-rose-700 dark:text-rose-300'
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
            title="ჩანაცვლების მოთხოვნები და გაცდენა"
            subtitle="უპასუხეთ შემოსულ შემოთავაზებებს ან გაგზავნეთ გაცდენის მოთხოვნა ადმინთან"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Incoming substitution requests */}
            <div className="lg:col-span-7 smart-card p-6 space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                შემოსული ჩანაცვლების მოთხოვნები
              </h3>

              {incomingRequests.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 dark:text-[#B9A7E8]">
                  ამ ეტაპზე ჩანაცვლების ახალი მოთხოვნა არ არის.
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
                        className="p-4 rounded-xl border border-violet-400/40 bg-white/70 dark:bg-[#13072C]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white">
                            კლასი {cls?.name} · {subj?.name_ka}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-[#C4B5FD] mt-0.5 tabular-nums">
                            {DAYS_KA[lesson.day]}, {ROMAN_PERIODS[lesson.period - 1]} გაკვეთილი ·
                            ოთახი {room?.number} ({room?.building})
                          </div>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => decideSubstitution(sub.id, 'approved')}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>დათანხმება</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => decideSubstitution(sub.id, 'rejected')}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-rose-400/50 text-rose-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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

            {/* Submit own absence request */}
            <form
              onSubmit={handleTeacherAbsenceSubmit}
              className="lg:col-span-5 smart-card p-6 space-y-4"
            >
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                გაცდენის მოთხოვნის გაგზავნა
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1">თარიღი</label>
                  <input
                    type="date"
                    value={absDate}
                    onChange={(e) => setAbsDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">დღე</label>
                  <select
                    value={absDay}
                    onChange={(e) => setAbsDay(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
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
                <div className="text-xs mb-1.5">გაკვეთილები</div>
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
                        className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          selected
                            ? 'bg-violet-600 border-violet-500 text-white'
                            : 'border-violet-400/30 text-slate-700 dark:text-[#C4B5FD]'
                        }`}
                      >
                        {ROMAN_PERIODS[pt.period - 1]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1">მიზეზი</label>
                <input
                  type="text"
                  value={absReason}
                  onChange={(e) => setAbsReason(e.target.value)}
                  placeholder="მიზეზი..."
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={absBusy}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold cursor-pointer"
              >
                {absBusy ? 'იგზავნება...' : 'ადმინთან გაგზავნა'}
              </button>

              {myAbsences.length > 0 && (
                <div className="pt-3 border-t border-violet-400/20 space-y-2">
                  <div className="text-xs font-semibold">ჩემი ბოლო მოთხოვნები</div>
                  {myAbsences.slice(0, 3).map((a) => (
                    <div key={a.id} className="text-xs flex justify-between text-slate-600 dark:text-[#C4B5FD]">
                      <span>
                        {DAYS_KA[a.day]} ({a.periods.map((p) => ROMAN_PERIODS[p - 1]).join(', ')})
                      </span>
                      <span>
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
