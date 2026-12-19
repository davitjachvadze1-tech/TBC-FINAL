import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BellRing,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  History,
  LayoutDashboard,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  Trash2,
  Undo2,
  UserCheck,
  Users,
  XCircle,
  CalendarDays,
} from 'lucide-react';
import { DAYS_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { AppShell, NavItem } from '../components/AppShell';
import { GlossyIconBadge, SectionHeaderMotif } from '../components/DesignPrimitives';
import { TimetableGrid } from '../components/TimetableGrid';
import { GeorgianAssistantChat } from '../components/GeorgianAssistantChat';
import { exportTimetableToExcel, triggerPrintTimetable } from '../services/exportService';
import { notificationSender } from '../services/notificationService';
import { NotificationChannel, RoomType } from '../types/timetable';

export const AdminWorkspace: React.FC = () => {
  const {
    dataset,
    conflictsMap,
    repoMode,
    theme,
    toggleTheme,
    undoChange,
    registerAbsenceAndPropose,
    decideAbsence,
    decideSubstitution,
    approveProfile,
    addClass,
    deleteClass,
    addRoom,
    deleteRoom,
    addSubject,
    deleteSubject,
    addTeacher,
    deleteTeacher,
    resetDemoData,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Absence registration form state
  const [absTeacherId, setAbsTeacherId] = useState<string>('t1');
  const [absDate, setAbsDate] = useState<string>('2026-12-09');
  const [absDay, setAbsDay] = useState<number>(2);
  const [absPeriods, setAbsPeriods] = useState<number[]>([2, 3]);
  const [absReason, setAbsReason] = useState<string>('');
  const [absError, setAbsError] = useState<string | null>(null);
  const [absBusy, setAbsBusy] = useState(false);

  // Directory forms
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState(9);
  const [newClassRoom, setNewClassRoom] = useState('r_101');

  const [newRoomNum, setNewRoomNum] = useState('');
  const [newRoomBuilding, setNewRoomBuilding] = useState('კორპუსი A');
  const [newRoomFloor, setNewRoomFloor] = useState(1);
  const [newRoomType, setNewRoomType] = useState<RoomType>('regular');

  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjHeavy, setNewSubjHeavy] = useState(false);

  const [newTName, setNewTName] = useState('');
  const [newTEmail, setNewTEmail] = useState('');
  const [newTPhone, setNewTPhone] = useState('+995 ');
  const [newTBuilding, setNewTBuilding] = useState('კორპუსი A');
  const [newTMaxHours, setNewTMaxHours] = useState(22);
  const [newTSubjects, setNewTSubjects] = useState<string[]>(['subj_math']);

  // Notification center state
  const [notifFilter, setNotifFilter] = useState<'all' | NotificationChannel>('all');
  const [manualNotifChannel, setManualNotifChannel] = useState<NotificationChannel>('whatsapp');
  const [manualNotifRecipient, setManualNotifRecipient] = useState('კლასი 9ბ (მშობლები)');
  const [manualNotifText, setManualNotifText] = useState('');

  const workloadChartData = useMemo(() => {
    if (!dataset) return [];
    return dataset.teachers.map((t) => {
      const prof = dataset.profiles.find((p) => p.id === t.profile_id);
      const shortName = prof?.full_name.split(' ')[0] ?? t.id;
      const hours = dataset.lessons.filter(
        (l) => l.teacher_id === t.id && l.status !== 'cancelled',
      ).length;
      return {
        name: shortName,
        საათები: hours,
        მაქსიმუმი: t.max_hours_per_week,
      };
    });
  }, [dataset]);

  const heavyByDayChartData = useMemo(() => {
    if (!dataset) return [];
    const heavyIds = new Set(dataset.subjects.filter((s) => s.is_heavy).map((s) => s.id));
    return DAYS_KA.map((dayName, dayIdx) => {
      const count = dataset.lessons.filter(
        (l) => l.day === dayIdx && l.status !== 'cancelled' && heavyIds.has(l.subject_id),
      ).length;
      return {
        name: dayName,
        'მძიმე საგნები': count,
      };
    });
  }, [dataset]);

  if (!dataset) return null;

  const pendingSubs = dataset.substitutions.filter((s) => s.status === 'pending');
  const pendingProfiles = dataset.profiles.filter((p) => !p.approved);
  const conflictCount = Object.keys(conflictsMap).length;

  const profileMap = new Map(dataset.profiles.map((p) => [p.id, p]));
  const teacherMap = new Map(dataset.teachers.map((t) => [t.id, t]));
  const subjectMap = new Map(dataset.subjects.map((s) => [s.id, s]));
  const classMap = new Map(dataset.classes.map((c) => [c.id, c]));
  const roomMap = new Map(dataset.rooms.map((r) => [r.id, r]));
  const lessonMap = new Map(dataset.lessons.map((l) => [l.id, l]));

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'მიმოხილვა', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'timetable',
      label: 'ცხრილის რედაქტორი',
      icon: <CalendarDays className="w-4 h-4" />,
      badgeCount: conflictCount,
    },
    {
      id: 'substitutions',
      label: 'ჩანაცვლებები',
      icon: <RefreshCw className="w-4 h-4" />,
      badgeCount: pendingSubs.length,
    },
    { id: 'classes', label: 'კლასები', icon: <Users className="w-4 h-4" /> },
    { id: 'teachers', label: 'მასწავლებლები', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'rooms', label: 'ოთახები', icon: <Building2 className="w-4 h-4" /> },
    { id: 'subjects', label: 'საგნები', icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'notifications',
      label: 'შეტყობინებები',
      icon: <BellRing className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'პარამეტრები',
      icon: <Settings className="w-4 h-4" />,
      badgeCount: pendingProfiles.length,
    },
  ];

  const togglePeriodSelection = (p: number) => {
    setAbsPeriods((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p].sort((a, b) => a - b),
    );
  };

  const handleAbsenceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAbsError(null);
    if (absPeriods.length === 0) {
      setAbsError('გთხოვთ აირჩიოთ მინიმუმ ერთი გაკვეთილი.');
      return;
    }
    setAbsBusy(true);
    try {
      await registerAbsenceAndPropose({
        teacher_id: absTeacherId,
        date: absDate,
        day: absDay,
        periods: absPeriods,
        reason: absReason || 'გაცდენა',
        autoApproveAbsence: true,
      });
      setAbsReason('');
    } finally {
      setAbsBusy(false);
    }
  };

  // Group pending substitutions by lesson_id so admin picks the best of Top 3 per lesson
  const groupedPendingSubs = pendingSubs.reduce<Record<string, typeof pendingSubs>>(
    (acc, sub) => {
      if (!acc[sub.lesson_id]) acc[sub.lesson_id] = [];
      acc[sub.lesson_id].push(sub);
      return acc;
    },
    {},
  );

  const filteredNotifications =
    notifFilter === 'all'
      ? dataset.notifications
      : dataset.notifications.filter((n) => n.channel === notifFilter);

  const handleManualBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualNotifText.trim()) return;
    await notificationSender.send({
      channel: manualNotifChannel,
      recipient: manualNotifRecipient,
      message: manualNotifText.trim(),
    });
    setManualNotifText('');
    pushToast('შეტყობინება გაიგზავნა.', 'success');
  };

  return (
    <AppShell
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      roleTitle="სასწავლო ნაწილი (ადმინისტრატორი)"
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeaderMotif
              title="სასწავლო ნაწილის დეშბორდი"
              subtitle="ადმინისტრატორის სამუშაო სივრცე სრული კონტროლით"
            />
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => exportTimetableToExcel(dataset)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium hover:bg-violet-500/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Excel</span>
              </button>
              <button
                type="button"
                onClick={triggerPrintTimetable}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium hover:bg-violet-500/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-violet-400" />
                <span>ბეჭდვა / PDF</span>
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="smart-card p-5">
              <div className="text-xs text-slate-600 dark:text-[#B9A7E8]">კვირეული გაკვეთილები</div>
              <div className="mt-2 text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {dataset.lessons.filter((l) => l.status !== 'cancelled').length}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]">
                {dataset.classes.length} კლასი · {dataset.rooms.length} ოთახი
              </div>
            </div>

            <div className="smart-card p-5">
              <div className="text-xs text-slate-600 dark:text-[#B9A7E8]">მოლოდინში ჩანაცვლება</div>
              <div className="mt-2 text-3xl font-bold text-pink-600 dark:text-pink-300 tabular-nums">
                {Object.keys(groupedPendingSubs).length}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]">
                {pendingSubs.length} AI ვარიანტი დასამტკიცებლად
              </div>
            </div>

            <div className="smart-card p-5">
              <div className="text-xs text-slate-600 dark:text-[#B9A7E8]">მასწავლებლები</div>
              <div className="mt-2 text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {dataset.teachers.length}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]">
                2 კორპუსში განაწილებული
              </div>
            </div>

            <div className="smart-card p-5">
              <div className="text-xs text-slate-600 dark:text-[#B9A7E8]">ცხრილის კონფლიქტები</div>
              <div
                className={`mt-2 text-3xl font-bold tabular-nums ${
                  conflictCount > 0 ? 'text-rose-500' : 'text-emerald-500'
                }`}
              >
                {conflictCount}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]">
                {conflictCount === 0 ? 'გადაფარვები არ არის' : 'საჭიროებს კორექტირებას'}
              </div>
            </div>
          </div>

          {/* Charts Row: Teacher Workload + Heavy Subjects per Day */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="smart-card p-5 sm:p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                მასწავლებელთა კვირეული დატვირთვა
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#B9A7E8] mb-4">
                დაგეგმილი საათები მაქსიმალურ ლიმიტთან შედარებით
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={workloadChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(167,139,250,0.2)" />
                    <XAxis dataKey="name" stroke="#B9A7E8" fontSize={12} />
                    <YAxis stroke="#B9A7E8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A0B3B',
                        borderColor: '#A78BFA',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="საათები" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="მაქსიმუმი" fill="#0D9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="smart-card p-5 sm:p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                მძიმე საგნების განაწილება დღის მიხედვით
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#B9A7E8] mb-4">
                მათემატიკა, ფიზიკა და ქიმია სკოლის მასშტაბით
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={heavyByDayChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(167,139,250,0.2)" />
                    <XAxis dataKey="name" stroke="#B9A7E8" fontSize={12} />
                    <YAxis stroke="#B9A7E8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A0B3B',
                        borderColor: '#A78BFA',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="მძიმე საგნები" fill="#A78BFA" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Georgian AI Chat + Change History */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <GeorgianAssistantChat onGoToSubstitutions={() => setActiveTab('substitutions')} />
            </div>

            <div className="lg:col-span-5 smart-card p-5 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <GlossyIconBadge color="cyan" size="sm">
                  <History className="w-4 h-4" />
                </GlossyIconBadge>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    ცვლილებების ისტორია
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-[#B9A7E8]">
                    ყველა შესწორება ფიქსირდება და შესაძლებელია გაუქმება
                  </p>
                </div>
              </div>

              {dataset.change_logs.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-[#B9A7E8] py-8 text-center">
                  ჯერ ცვლილებები არ დაფიქსირებულა. გადაიტანეთ გაკვეთილი ცხრილის რედაქტორში.
                </div>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {dataset.change_logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-white/60 dark:bg-[#13072C]/70 border border-violet-300/30 dark:border-violet-400/20 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {log.action_ka}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-[#B9A7E8] mt-1 tabular-nums">
                          {log.actor_name} · {new Date(log.timestamp).toLocaleTimeString('ka-GE')}
                        </div>
                      </div>
                      {!log.undone ? (
                        <button
                          type="button"
                          onClick={() => undoChange(log.id)}
                          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-violet-400/40 text-xs font-medium hover:bg-violet-500/15 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          <span>გაუქმება</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 shrink-0">გაუქმებულია</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. TIMETABLE EDITOR */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeaderMotif
              title="ცხრილის რედაქტორი"
              subtitle="Drag-and-Drop და კლავიატურით რედაქტირება მყისიერი კონფლიქტების შემოწმებით"
            />
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => exportTimetableToExcel(dataset)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium hover:bg-violet-500/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Excel ექსპორტი</span>
              </button>
              <button
                type="button"
                onClick={triggerPrintTimetable}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium hover:bg-violet-500/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-violet-400" />
                <span>ბეჭდვა / PDF</span>
              </button>
            </div>
          </div>

          <TimetableGrid />
        </div>
      )}

      {/* 3. ABSENCES & AI SUBSTITUTIONS */}
      {activeTab === 'substitutions' && (
        <div className="space-y-8">
          <SectionHeaderMotif
            title="გაცდენები და AI ჩანაცვლება"
            subtitle="დაარეგისტრირეთ მასწავლებლის გაცდენა და დაამტკიცეთ AI-ის მიერ შერჩეული ვარიანტი"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Register Absence Form */}
            <form
              onSubmit={handleAbsenceSubmit}
              className="lg:col-span-5 smart-card p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <GlossyIconBadge color="amber" size="sm">
                  <UserCheck className="w-4 h-4" />
                </GlossyIconBadge>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  გაცდენის რეგისტრაცია
                </h3>
              </div>

              <div>
                <label htmlFor="abs-teacher" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                  მასწავლებელი
                </label>
                <select
                  id="abs-teacher"
                  value={absTeacherId}
                  onChange={(e) => setAbsTeacherId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                >
                  {dataset.teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {profileMap.get(t.profile_id)?.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="abs-date" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                    თარიღი
                  </label>
                  <input
                    id="abs-date"
                    type="date"
                    value={absDate}
                    onChange={(e) => setAbsDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="abs-day" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                    კვირის დღე
                  </label>
                  <select
                    id="abs-day"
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
                <div className="text-xs mb-1.5 text-slate-600 dark:text-[#B9A7E8]">
                  გაცდენილი გაკვეთილები
                </div>
                <div className="flex flex-wrap gap-2">
                  {PERIOD_TIMES.map((pt) => {
                    const selected = absPeriods.includes(pt.period);
                    return (
                      <button
                        key={pt.period}
                        type="button"
                        onClick={() => togglePeriodSelection(pt.period)}
                        className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
                          selected
                            ? 'bg-violet-600 border-violet-500 text-white'
                            : 'border-violet-300 dark:border-violet-400/30 text-slate-700 dark:text-[#C4B5FD] hover:bg-violet-500/15'
                        }`}
                      >
                        {ROMAN_PERIODS[pt.period - 1]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="abs-reason" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                  მიზეზი
                </label>
                <input
                  id="abs-reason"
                  type="text"
                  value={absReason}
                  onChange={(e) => setAbsReason(e.target.value)}
                  placeholder="მაგ: სამედიცინო ცნობა / კონფერენცია"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                />
              </div>

              {absError && (
                <div role="alert" className="text-xs text-rose-500 font-medium">
                  {absError}
                </div>
              )}

              <button
                type="submit"
                disabled={absBusy}
                data-testid="submit-absence-btn"
                className="w-full min-h-[44px] py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold hover:from-violet-500 hover:to-purple-500 cursor-pointer"
              >
                {absBusy ? 'AI ეძებს ვარიანტებს...' : 'გაცდენის დამატება და AI ძებნა'}
              </button>
            </form>

            {/* Right: Pending Teacher Absence Requests + AI Substitution Proposals */}
            <div className="lg:col-span-7 space-y-5">
              {/* Pending absence requests from teachers */}
              {dataset.absences.some((a) => a.status === 'pending') && (
                <div className="smart-card p-5 space-y-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span>მასწავლებლის გაცდენის მოთხოვნები</span>
                  </h3>
                  {dataset.absences
                    .filter((a) => a.status === 'pending')
                    .map((abs) => {
                      const t = teacherMap.get(abs.teacher_id);
                      const prof = t ? profileMap.get(t.profile_id) : undefined;
                      return (
                        <div
                          key={abs.id}
                          className="p-4 rounded-xl border border-amber-400/40 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-semibold text-sm">
                              {prof?.full_name} · {DAYS_KA[abs.day]} ({abs.periods.map((p) => ROMAN_PERIODS[p - 1]).join(', ')})
                            </div>
                            <div className="text-xs text-slate-600 dark:text-[#C4B5FD]">
                              {abs.date} · {abs.reason}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => decideAbsence(abs.id, 'approved')}
                              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              დამტკიცება
                            </button>
                            <button
                              type="button"
                              onClick={() => decideAbsence(abs.id, 'rejected')}
                              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-400/50 text-rose-400 text-xs font-semibold cursor-pointer"
                            >
                              უარყოფა
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}

              {/* AI Substitution Proposals grouped by lesson */}
              <div className="smart-card p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    AI ჩანაცვლების შემოთავაზებები
                  </h3>
                  <span className="text-xs text-slate-600 dark:text-[#B9A7E8] tabular-nums">
                    {Object.keys(groupedPendingSubs).length} გაკვეთილი მოლოდინში
                  </span>
                </div>

                {Object.keys(groupedPendingSubs).length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-500 dark:text-[#B9A7E8]">
                    ამ ეტაპზე დასამტკიცებელი ჩანაცვლება არ არის. დაარეგისტრირეთ გაცდენა მარცხენა ფორმით.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(groupedPendingSubs).map(([lessonId, proposals]) => {
                      const lesson = lessonMap.get(lessonId);
                      if (!lesson) return null;
                      const cls = classMap.get(lesson.class_id);
                      const subj = subjectMap.get(lesson.subject_id);
                      const origT = teacherMap.get(lesson.teacher_id);
                      const origProf = origT ? profileMap.get(origT.profile_id) : undefined;
                      const origRoom = roomMap.get(lesson.room_id);

                      return (
                        <div
                          key={lessonId}
                          className="p-4 rounded-2xl border border-violet-400/35 bg-white/50 dark:bg-[#13072C]/60 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-violet-400/20">
                            <div>
                              <div className="font-bold text-sm text-slate-900 dark:text-white">
                                კლასი {cls?.name} · {subj?.name_ka}
                              </div>
                              <div className="text-xs text-slate-600 dark:text-[#C4B5FD] tabular-nums">
                                {DAYS_KA[lesson.day]}, {ROMAN_PERIODS[lesson.period - 1]} გაკვეთილი ·
                                აცდენს: {origProf?.full_name} · ოთახი {origRoom?.number}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            {proposals.map((sub, idx) => {
                              const candT = teacherMap.get(sub.proposed_teacher_id);
                              const candProf = candT
                                ? profileMap.get(candT.profile_id)
                                : undefined;
                              const candRoom = roomMap.get(sub.proposed_room_id);

                              return (
                                <div
                                  key={sub.id}
                                  className="p-3.5 rounded-xl border border-violet-300/40 dark:border-violet-400/30 bg-white/80 dark:bg-[#2A1457]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                  <div className="space-y-1.5 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-sm">
                                      <span className="font-bold text-violet-700 dark:text-violet-300 tabular-nums">
                                        #{idx + 1}
                                      </span>
                                      <span className="font-bold text-slate-900 dark:text-white">
                                        {candProf?.full_name}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-xs text-slate-600 dark:text-[#C4B5FD]">
                                        ოთახი {candRoom?.number} ({candRoom?.building})
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                                        ქულა: {sub.score}/100
                                      </span>
                                    </div>

                                    {sub.explanation_ka && (
                                      <p className="text-xs text-slate-600 dark:text-[#C4B5FD]">
                                        {sub.explanation_ka}
                                      </p>
                                    )}

                                    <div className="text-[11px] text-slate-500 dark:text-[#B9A7E8] flex flex-wrap gap-x-3 gap-y-1">
                                      {sub.breakdown.map((b, bIdx) => (
                                        <span
                                          key={bIdx}
                                          className={
                                            b.positive
                                              ? 'text-emerald-700 dark:text-emerald-300'
                                              : 'text-amber-700 dark:text-amber-300'
                                          }
                                        >
                                          {b.label_ka} ({b.points > 0 ? `+${b.points}` : b.points})
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      data-testid={`approve-sub-${sub.id}`}
                                      onClick={() => decideSubstitution(sub.id, 'approved')}
                                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold hover:from-emerald-500 hover:to-teal-500 inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>დამტკიცება</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => decideSubstitution(sub.id, 'rejected')}
                                      className="min-h-[40px] px-3 py-2 rounded-xl border border-rose-400/50 text-rose-600 dark:text-rose-300 hover:bg-rose-500/15 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <XCircle className="w-3.5 h-3.5" />
                                      <span>უარყოფა</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. CLASSES */}
      {activeTab === 'classes' && (
        <div className="space-y-6">
          <SectionHeaderMotif title="კლასები" subtitle="სკოლის კლასების და საბაზისო ოთახების მართვა" />

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newClassName.trim()) return;
              await addClass({
                name: newClassName.trim(),
                grade: newClassGrade,
                homeroom_room_id: newClassRoom,
              });
              setNewClassName('');
            }}
            className="smart-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs mb-1">კლასის სახელი (მაგ: 10ა)</label>
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="10ა"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs mb-1">საფეხური / კლასი</label>
              <input
                type="number"
                min={1}
                max={12}
                value={newClassGrade}
                onChange={(e) => setNewClassGrade(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs mb-1">საკლასო ოთახი</label>
              <select
                value={newClassRoom}
                onChange={(e) => setNewClassRoom(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              >
                {dataset.rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    ოთახი {r.number} ({r.building})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>დამატება</span>
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dataset.classes.map((cls) => {
              const hr = roomMap.get(cls.homeroom_room_id);
              const lessonCount = dataset.lessons.filter(
                (l) => l.class_id === cls.id && l.status !== 'cancelled',
              ).length;
              return (
                <div key={cls.id} className="smart-card p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xl font-bold text-slate-900 dark:text-white">
                      კლასი {cls.name}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#C4B5FD] mt-1 tabular-nums">
                      საფეხური {cls.grade} · ოთახი {hr?.number ?? 'არ არის'} · {lessonCount} გაკვ./კვირა
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteClass(cls.id)}
                    aria-label={`კლასის წაშლა: ${cls.name}`}
                    className="p-2.5 rounded-xl text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. TEACHERS */}
      {activeTab === 'teachers' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            title="მასწავლებლები"
            subtitle="კვალიფიკაცია, კორპუსები და კვირეული დატვირთვის ლიმიტები"
          />

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newTName.trim() || !newTEmail.trim()) return;
              await addTeacher({
                full_name: newTName.trim(),
                email: newTEmail.trim(),
                phone: newTPhone.trim(),
                building_id: newTBuilding,
                max_hours_per_week: newTMaxHours,
                subjects: newTSubjects,
              });
              setNewTName('');
              setNewTEmail('');
            }}
            className="smart-card p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                value={newTName}
                onChange={(e) => setNewTName(e.target.value)}
                placeholder="სახელი და გვარი"
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                required
              />
              <input
                type="email"
                value={newTEmail}
                onChange={(e) => setNewTEmail(e.target.value)}
                placeholder="ელფოსტა"
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                required
              />
              <input
                type="text"
                value={newTPhone}
                onChange={(e) => setNewTPhone(e.target.value)}
                placeholder="ტელეფონი"
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              />
              <select
                value={newTBuilding}
                onChange={(e) => setNewTBuilding(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              >
                <option value="კორპუსი A">კორპუსი A</option>
                <option value="კორპუსი B">კორპუსი B</option>
              </select>
              <input
                type="number"
                min={5}
                max={35}
                value={newTMaxHours}
                onChange={(e) => setNewTMaxHours(Number(e.target.value))}
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                aria-label="მაქსიმალური საათები"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {dataset.subjects.map((s) => {
                  const active = newTSubjects.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setNewTSubjects((prev) =>
                          prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id],
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        active
                          ? 'bg-violet-600 border-violet-500 text-white'
                          : 'border-violet-400/30 text-slate-600 dark:text-[#C4B5FD]'
                      }`}
                    >
                      {s.name_ka}
                    </button>
                  );
                })}
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>მასწავლებლის დამატება</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dataset.teachers.map((t) => {
              const prof = profileMap.get(t.profile_id);
              const hours = dataset.lessons.filter(
                (l) => l.teacher_id === t.id && l.status !== 'cancelled',
              ).length;
              const subjNames = t.subjects
                .map((id) => subjectMap.get(id)?.name_ka)
                .filter(Boolean)
                .join(' · ');

              return (
                <div key={t.id} className="smart-card p-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-bold text-base text-slate-900 dark:text-white">
                      {prof?.full_name}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#C4B5FD] mt-1">
                      {t.building_id} · {prof?.email} · {prof?.phone}
                    </div>
                    <div className="text-xs text-violet-700 dark:text-violet-300 mt-2">
                      {subjNames}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#B9A7E8] mt-1 tabular-nums">
                      დატვირთვა: {hours} / {t.max_hours_per_week} საათი
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTeacher(t.id)}
                    aria-label={`წაშლა: ${prof?.full_name}`}
                    className="p-2.5 rounded-xl text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. ROOMS */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <SectionHeaderMotif title="ოთახები" subtitle="კორპუსების, სართულებისა და ლაბორატორიების ფონდი" />

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newRoomNum.trim()) return;
              await addRoom({
                number: newRoomNum.trim(),
                building: newRoomBuilding,
                floor: newRoomFloor,
                type: newRoomType,
              });
              setNewRoomNum('');
            }}
            className="smart-card p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-xs mb-1">ნომერი</label>
              <input
                type="text"
                value={newRoomNum}
                onChange={(e) => setNewRoomNum(e.target.value)}
                placeholder="204"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs mb-1">კორპუსი</label>
              <select
                value={newRoomBuilding}
                onChange={(e) => setNewRoomBuilding(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              >
                <option value="კორპუსი A">კორპუსი A</option>
                <option value="კორპუსი B">კორპუსი B</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1">სართული</label>
              <select
                value={newRoomFloor}
                onChange={(e) => setNewRoomFloor(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              >
                <option value={1}>1 სართული</option>
                <option value={2}>2 სართული</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1">ტიპი</label>
              <select
                value={newRoomType}
                onChange={(e) => setNewRoomType(e.target.value as RoomType)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              >
                <option value="regular">საკლასო</option>
                <option value="lab">ლაბორატორია</option>
                <option value="gym">სპორტდარბაზი</option>
                <option value="library">ბიბლიოთეკა</option>
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold cursor-pointer"
            >
              დამატება
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {dataset.rooms.map((r) => {
              const typeKa =
                r.type === 'lab'
                  ? 'ლაბორატორია'
                  : r.type === 'gym'
                    ? 'სპორტდარბაზი'
                    : r.type === 'library'
                      ? 'ბიბლიოთეკა'
                      : 'საკლასო';
              return (
                <div key={r.id} className="smart-card p-5 flex items-center justify-between">
                  <div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                      ოთახი {r.number}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#C4B5FD] mt-1">
                      {r.building} · {r.floor} სართული · {typeKa}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRoom(r.id)}
                    aria-label={`ოთახის წაშლა: ${r.number}`}
                    className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. SUBJECTS */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            title="საგნები"
            subtitle="მძიმე საგნების მონიშვნა და სასწავლო დატვირთვის წესები"
          />

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newSubjName.trim()) return;
              await addSubject({
                name_ka: newSubjName.trim(),
                is_heavy: newSubjHeavy,
                required_room_type: 'regular',
              });
              setNewSubjName('');
              setNewSubjHeavy(false);
            }}
            className="smart-card p-5 flex flex-col sm:flex-row gap-3 items-start sm:items-end"
          >
            <div className="flex-1 w-full">
              <label className="block text-xs mb-1">საგნის დასახელება</label>
              <input
                type="text"
                value={newSubjName}
                onChange={(e) => setNewSubjName(e.target.value)}
                placeholder="მაგ: სამოქალაქო განათლება"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                required
              />
            </div>
            <label className="min-h-[44px] px-3 rounded-xl border border-violet-400/30 flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={newSubjHeavy}
                onChange={(e) => setNewSubjHeavy(e.target.checked)}
                className="w-4 h-4 accent-violet-600"
              />
              <span>მძიმე საგანი</span>
            </label>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold cursor-pointer"
            >
              დამატება
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dataset.subjects.map((s) => (
              <div key={s.id} className="smart-card p-5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{s.name_ka}</div>
                  <div className="text-xs text-slate-600 dark:text-[#C4B5FD] mt-1">
                    {s.is_heavy ? 'მძიმე საგანი (რეკომენდებულია I–III საათი)' : 'სტანდარტული დატვირთვა'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSubject(s.id)}
                  aria-label={`საგნის წაშლა: ${s.name_ka}`}
                  className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. NOTIFICATIONS CENTER */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            title="შეტყობინებების ცენტრი"
            subtitle="SMS, Push და WhatsApp არხებით გაგზავნილი შეტყობინებები"
          />

          <form onSubmit={handleManualBroadcast} className="smart-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              სასწრაფო შეტყობინების გაგზავნა
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={manualNotifChannel}
                onChange={(e) => setManualNotifChannel(e.target.value as NotificationChannel)}
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="sms">SMS</option>
                <option value="push">Push</option>
              </select>
              <input
                type="text"
                value={manualNotifRecipient}
                onChange={(e) => setManualNotifRecipient(e.target.value)}
                placeholder="მიმღები"
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
              />
              <input
                type="text"
                value={manualNotifText}
                onChange={(e) => setManualNotifText(e.target.value)}
                placeholder="ტექსტი..."
                className="sm:col-span-2 min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>გაგზავნა</span>
              </button>
            </div>
          </form>

          {/* Channel filter */}
          <div className="flex flex-wrap gap-2">
            {(['all', 'sms', 'push', 'whatsapp'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setNotifFilter(ch)}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer ${
                  notifFilter === ch
                    ? 'bg-violet-600 border-violet-500 text-white'
                    : 'border-violet-400/30 text-slate-700 dark:text-[#C4B5FD]'
                }`}
              >
                {ch === 'all' ? 'ყველა არხი' : ch.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredNotifications.map((n) => (
              <div key={n.id} className="smart-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#B9A7E8]">
                    <span className="font-bold text-violet-700 dark:text-violet-300 uppercase">
                      {n.channel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {n.recipient}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(n.sent_at).toLocaleString('ka-GE')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 dark:text-[#EDE9FE]">{n.message}</p>
                </div>
                <div className="text-xs font-medium text-emerald-600 dark:text-emerald-300 shrink-0">
                  გაგზავნილია ({n.provider})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            title="პარამეტრები და მომხმარებლები"
            subtitle="რეგისტრაციების დადასტურება, თემა და დემო მონაცემების მართვა"
          />

          {/* Pending Parent/Student Signups */}
          <div className="smart-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              მოლოდინში მყოფი მშობლებისა და მოსწავლეების ანგარიშები
            </h3>

            {pendingProfiles.length === 0 ? (
              <div className="text-sm text-slate-500 dark:text-[#B9A7E8]">
                დასადასტურებელი განაცხადები არ არის.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingProfiles.map((p) => {
                  const cls = p.class_id ? classMap.get(p.class_id) : undefined;
                  return (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl border border-amber-400/40 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {p.full_name}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-[#C4B5FD]">
                          {p.email} · {p.phone} · კლასი {cls?.name ?? 'მითითებული არ არის'}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => approveProfile(p.id, true)}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          დადასტურება
                        </button>
                        <button
                          type="button"
                          onClick={() => approveProfile(p.id, false)}
                          className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-400/50 text-rose-400 text-xs font-semibold cursor-pointer"
                        >
                          უარყოფა
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="smart-card p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ვიზუალური თემა და საცავი
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#C4B5FD]">
                მონაცემთა საცავის რეჟიმი:{' '}
                <strong>
                  {repoMode === 'supabase' ? 'Supabase Postgres + Realtime' : 'ლოკალური საცავი (BroadcastChannel)'}
                </strong>
              </p>
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-violet-400/40 text-sm font-semibold hover:bg-violet-500/15 cursor-pointer"
              >
                {theme === 'dark' ? 'ნათელ თემაზე გადართვა' : 'მუქ თემაზე გადართვა'}
              </button>
            </div>

            <div className="smart-card p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                დემო მონაცემების განულება
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#C4B5FD]">
                აღადგენს საწყის 8 მასწავლებელს, 6 კლასს, 12 ოთახს და სრულ კვირეულ ცხრილს.
              </p>
              <button
                type="button"
                data-testid="reset-demo-btn"
                onClick={resetDemoData}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-rose-400/50 text-rose-600 dark:text-rose-300 hover:bg-rose-500/15 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>დემო მონაცემების განულება</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
