import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BellRing,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FlaskConical,
  Dumbbell,
  Library,
  GraduationCap,
  History,
  LayoutDashboard,
  Megaphone,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  Undo2,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { DAYS_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp, AccentColor } from '../context/AppContext';
import { AppShell, NavItem } from '../components/AppShell';
import {
  AnimatedGearsIllustration,
  BroadcastMegaphoneIllustration,
  ClassroomsIllustration,
  DashboardBannerArt,
  FamilyPortalIllustration,
  GlossyIconBadge,
  KpiSparkCard,
  Mini3DIcon,
  RoomsBlueprintIllustration,
  SectionHeaderMotif,
  SubjectGlyph,
  SubjectsPaletteIllustration,
  WorkflowStepIcon,
} from '../components/DesignPrimitives';
import { TimetableGrid } from '../components/TimetableGrid';
import { GeorgianAssistantChat } from '../components/GeorgianAssistantChat';
import { exportTimetableToExcel, triggerPrintTimetable } from '../services/exportService';
import { notificationSender } from '../services/notificationService';
import { NotificationChannel, RoomType } from '../types/timetable';

const DONUT_COLORS = [
  '#8B5CF6',
  '#A855F7',
  '#60A5FA',
  '#34D399',
  '#F59E0B',
  '#EC4899',
  '#22D3EE',
  '#C084FC',
];

const SUBJECT_ICON_COLORS: AccentColor[] = [
  'violet',
  'blue',
  'teal',
  'amber',
  'pink',
  'cyan',
  'green',
  'rose',
];

const ROOM_TYPE_META: Record<
  RoomType,
  { label: string; color: AccentColor; badgeClass: string; icon: React.ReactNode }
> = {
  regular: {
    label: 'საკლასო',
    color: 'violet',
    badgeClass: 'bg-[#8B5CF6]/14 text-[#6D28D9] dark:text-[#C4B5FD] border-[#8B5CF6]/30',
    icon: <Building2 className="w-4 h-4" />,
  },
  lab: {
    label: 'ლაბორატორია',
    color: 'cyan',
    badgeClass: 'bg-cyan-500/14 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    icon: <FlaskConical className="w-4 h-4" />,
  },
  gym: {
    label: 'სპორტდარბაზი',
    color: 'amber',
    badgeClass: 'bg-amber-500/14 text-amber-700 dark:text-amber-300 border-amber-500/30',
    icon: <Dumbbell className="w-4 h-4" />,
  },
  library: {
    label: 'ბიბლიოთეკა',
    color: 'teal',
    badgeClass: 'bg-teal-500/14 text-teal-700 dark:text-teal-300 border-teal-500/30',
    icon: <Library className="w-4 h-4" />,
  },
};

export const AdminWorkspace: React.FC = () => {
  const {
    dataset,
    currentUser,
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

  // Search / filter states for management tabs
  const [studentQuery, setStudentQuery] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [teacherQuery, setTeacherQuery] = useState('');
  const [roomQuery, setRoomQuery] = useState('');
  const [roomTypeFilter, setRoomTypeFilter] = useState<'all' | RoomType>('all');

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

  const classDistributionData = useMemo(() => {
    if (!dataset) return [];
    return dataset.classes.map((cls, idx) => {
      const count = dataset.lessons.filter(
        (l) => l.class_id === cls.id && l.status !== 'cancelled',
      ).length;
      return {
        id: cls.id,
        name: `${cls.name} კლასი`,
        value: count,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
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

  const roomUtilizationData = useMemo(() => {
    if (!dataset) return [];
    const maxSlots = DAYS_KA.length * PERIOD_TIMES.length;
    return dataset.rooms
      .map((r) => {
        const count = dataset.lessons.filter(
          (l) => l.room_id === r.id && l.status !== 'cancelled',
        ).length;
        return {
          room: r,
          count,
          pct: Math.min(100, Math.round((count / maxSlots) * 100)),
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [dataset]);

  if (!dataset) return null;

  const activeLessonsCount = dataset.lessons.filter((l) => l.status !== 'cancelled').length;
  const pendingSubs = dataset.substitutions.filter((s) => s.status === 'pending');
  const pendingProfiles = dataset.profiles.filter((p) => !p.approved);
  const studentProfiles = dataset.profiles.filter((p) => p.role === 'student_parent');
  const conflictCount = Object.keys(conflictsMap).length;

  const profileMap = new Map(dataset.profiles.map((p) => [p.id, p]));
  const teacherMap = new Map(dataset.teachers.map((t) => [t.id, t]));
  const subjectMap = new Map(dataset.subjects.map((s) => [s.id, s]));
  const classMap = new Map(dataset.classes.map((c) => [c.id, c]));
  const roomMap = new Map(dataset.rooms.map((r) => [r.id, r]));
  const lessonMap = new Map(dataset.lessons.map((l) => [l.id, l]));

  const filteredStudents = studentProfiles.filter((p) => {
    if (studentStatusFilter === 'approved' && !p.approved) return false;
    if (studentStatusFilter === 'pending' && p.approved) return false;
    const q = studentQuery.trim().toLowerCase();
    if (!q) return true;
    const clsName = p.class_id ? classMap.get(p.class_id)?.name ?? '' : '';
    return (
      p.full_name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      clsName.toLowerCase().includes(q)
    );
  });

  const filteredTeachers = dataset.teachers.filter((t) => {
    const q = teacherQuery.trim().toLowerCase();
    if (!q) return true;
    const prof = profileMap.get(t.profile_id);
    const subjStr = t.subjects
      .map((id) => subjectMap.get(id)?.name_ka ?? '')
      .join(' ')
      .toLowerCase();
    return (
      (prof?.full_name.toLowerCase().includes(q) ?? false) ||
      (prof?.email.toLowerCase().includes(q) ?? false) ||
      t.building_id.toLowerCase().includes(q) ||
      subjStr.includes(q)
    );
  });

  const filteredRooms = dataset.rooms.filter((r) => {
    if (roomTypeFilter !== 'all' && r.type !== roomTypeFilter) return false;
    const q = roomQuery.trim().toLowerCase();
    if (!q) return true;
    return r.number.toLowerCase().includes(q) || r.building.toLowerCase().includes(q);
  });

  // Group pending substitutions by lesson_id so admin picks the best of Top 3 per lesson
  const groupedPendingSubs = pendingSubs.reduce<Record<string, typeof pendingSubs>>(
    (acc, sub) => {
      if (!acc[sub.lesson_id]) acc[sub.lesson_id] = [];
      acc[sub.lesson_id].push(sub);
      return acc;
    },
    {},
  );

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
    {
      id: 'students',
      label: 'მოსწავლეები',
      icon: <Users className="w-4 h-4" />,
      badgeCount: studentProfiles.filter((p) => !p.approved).length,
    },
    { id: 'teachers', label: 'მასწავლებლები', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'classes', label: 'კლასები', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'subjects', label: 'საგნები', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'rooms', label: 'ოთახები', icon: <Building2 className="w-4 h-4" /> },
    { id: 'reports', label: 'ანგარიშები', icon: <BarChart3 className="w-4 h-4" /> },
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

  const tooltipStyle =
    theme === 'dark'
      ? {
          backgroundColor: '#130D25',
          borderColor: 'rgba(139,92,246,0.45)',
          borderRadius: '12px',
          color: '#F8F7FF',
          boxShadow: '0 12px 30px rgba(0,0,0,0.45)',
        }
      : {
          backgroundColor: '#FFFFFF',
          borderColor: '#E1DAF2',
          borderRadius: '12px',
          color: '#140D2A',
          boxShadow: '0 10px 25px rgba(20,13,42,0.1)',
        };

  return (
    <AppShell
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      roleTitle="სასწავლო ნაწილი"
      notificationTabId="notifications"
      notificationCount={pendingSubs.length + pendingProfiles.length}
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Welcome Hero Banner with Animated 3D Calendar Illustration */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E1DAF2] dark:border-[#8B5CF6]/28 bg-gradient-to-br from-[#F2ECFE] via-white to-[#EAE2FD] dark:from-[#1D113A] dark:via-[#130D25] dark:to-[#0C0818] p-4 sm:p-8 shadow-[0_14px_48px_rgba(139,92,246,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-40 dark:opacity-55"
              style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.6), transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
              <div className="max-w-xl space-y-3 sm:space-y-4 text-center lg:text-left flex flex-col items-center lg:items-start">
                <p className="text-xs font-semibold tracking-wide text-[#7C3AED] dark:text-[#C4B5FD]">
                  სასკოლო მართვის სისტემა
                </p>
                <div>
                  <h1 className="text-[22px] sm:text-3xl lg:text-4xl font-extrabold text-[#140D2A] dark:text-[#F8F7FF] leading-[1.2] tracking-tight">
                    მოგესალმებით,{' '}
                    <span className="smart-gradient-text">
                      {currentUser?.full_name?.split(' ')[0] ?? 'ადმინ'}
                    </span>
                  </h1>
                  <p className="mt-2 text-xs sm:text-base text-[#5B5175] dark:text-[#A89EC4] leading-relaxed">
                    მართეთ სასკოლო ცხრილი, აკონტროლეთ მასწავლებელთა დატვირთვა, დაამტკიცეთ ჩანაცვლებები და მიიღეთ სრული სტატისტიკა ერთ სივრცეში.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full sm:w-auto pt-1 no-print">
                  <button
                    type="button"
                    onClick={() => setActiveTab('timetable')}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CalendarDays className="w-4 h-4" />
                    <span>ცხრილის ნახვა</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reports')}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl smart-btn-secondary text-sm font-semibold text-[#140D2A] dark:text-[#F8F7FF] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <BarChart3 className="w-4 h-4 text-[#8B5CF6]" />
                    <span>ანგარიშები</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-center lg:justify-end">
                <DashboardBannerArt />
              </div>
            </div>
          </div>

          {/* 4 KPI Cards with Colored Bottom Sparkline Curves */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiSparkCard
              color="violet"
              bareIcon
              icon={<Mini3DIcon variant="calendar" size="md" />}
              value={activeLessonsCount}
              label="კვირეული გაკვეთილები"
              sublabel={`${dataset.classes.length} კლასი · ${dataset.rooms.length} ოთახი`}
              badgeText={`${dataset.subjects.length} საგანი`}
              badgeTone="neutral"
              onClick={() => setActiveTab('timetable')}
            />
            <KpiSparkCard
              color="amber"
              bareIcon
              icon={<Mini3DIcon variant="swap" size="md" />}
              value={Object.keys(groupedPendingSubs).length}
              label="მოლოდინში ჩანაცვლება"
              sublabel={`${pendingSubs.length} ვარიანტი დასამტკიცებლად`}
              badgeText={pendingSubs.length > 0 ? 'საჭიროებს' : 'მზადაა'}
              badgeTone={pendingSubs.length > 0 ? 'negative' : 'positive'}
              onClick={() => setActiveTab('substitutions')}
            />
            <KpiSparkCard
              color="blue"
              bareIcon
              icon={<Mini3DIcon variant="teacher" size="md" />}
              value={dataset.teachers.length}
              label="მასწავლებლები"
              sublabel={`${studentProfiles.length} მოსწავლე/მშობელი`}
              badgeText="აქტიური"
              badgeTone="positive"
              onClick={() => setActiveTab('teachers')}
            />
            <KpiSparkCard
              color={conflictCount > 0 ? 'rose' : 'emerald'}
              bareIcon
              icon={<Mini3DIcon variant={conflictCount > 0 ? 'alert' : 'check'} size="md" />}
              value={conflictCount}
              label="ცხრილის კონფლიქტები"
              sublabel={conflictCount === 0 ? 'გადაფარვები არ არის' : 'საჭიროებს კორექტირებას'}
              badgeText={conflictCount === 0 ? 'სუფთაა' : 'ყურადღება'}
              badgeTone={conflictCount === 0 ? 'positive' : 'negative'}
              onClick={() => setActiveTab('timetable')}
            />
          </div>

          {/* Analytics Row: Grouped Bar Chart + Donut Chart with Side Legend */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 smart-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <Mini3DIcon variant="chart" size="sm" />
                  <div>
                    <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                      მასწავლებელთა კვირეული დატვირთვა
                    </h3>
                    <p className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                      დაგეგმილი საათები მაქსიმალურ ლიმიტთან შედარებით
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#5B5175] dark:text-[#A89EC4]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6]" />
                    <span>საათები</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C4B5FD]" />
                    <span>მაქსიმუმი</span>
                  </span>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={workloadChartData} barGap={6}>
                    <defs>
                      <linearGradient id="barVioletGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#A855F7" />
                        <stop offset="100%" stopColor="#6D28D9" />
                      </linearGradient>
                      <linearGradient id="barSoftGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#DDD6FE" />
                        <stop offset="100%" stopColor="#A78BFA" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.14)" vertical={false} />
                    <XAxis dataKey="name" stroke="#A89EC4" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#A89EC4" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(139,92,246,0.08)' }} />
                    <Bar dataKey="საათები" fill="url(#barVioletGrad)" radius={[7, 7, 0, 0]} maxBarSize={26} />
                    <Bar dataKey="მაქსიმუმი" fill="url(#barSoftGrad)" radius={[7, 7, 0, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 smart-card p-5 sm:p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <Mini3DIcon variant="donut" size="sm" />
                <div>
                  <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    კლასების განაწილება
                  </h3>
                  <p className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                    გაკვეთილების რაოდენობა კლასების მიხედვით
                  </p>
                </div>
              </div>

              <div className="flex-1 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-44 h-44 sm:w-48 sm:h-48 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={classDistributionData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={80}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {classDistributionData.map((entry) => (
                          <Cell key={entry.id} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold text-[#140D2A] dark:text-[#F8F7FF] tabular-nums">
                      {dataset.classes.length}
                    </span>
                    <span className="text-[11px] text-[#5B5175] dark:text-[#A89EC4]">კლასი</span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2 max-h-48 overflow-y-auto pr-1">
                  {classDistributionData.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-[#140D2A] dark:text-[#EDE9FE] truncate">
                          {item.name}
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-[#5B5175] dark:text-[#A89EC4] tabular-nums shrink-0">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Activity Feed + System Status Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 smart-card p-5 sm:p-6 flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <Mini3DIcon variant="history" size="sm" />
                  <div>
                    <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                      ბოლო აქტივობა
                    </h3>
                    <p className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                      ყველა ცვლილება ფიქსირდება გაუქმების შესაძლებლობით
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('notifications')}
                  className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD] hover:underline cursor-pointer shrink-0"
                >
                  ყველა ნახვა →
                </button>
              </div>

              {dataset.change_logs.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-sm text-[#5B5175] dark:text-[#A89EC4] py-10 text-center gap-2">
                  <Activity className="w-6 h-6 text-[#8B5CF6]/60" />
                  <span>ჯერ ცვლილებები არ დაფიქსირებულა. გადაიტანეთ გაკვეთილი ცხრილის რედაქტორში.</span>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {dataset.change_logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 sm:p-3.5 rounded-xl bg-[#F5F3FC] dark:bg-[#0E091E]/85 border border-[#E1DAF2] dark:border-[#8B5CF6]/18 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-[#8B5CF6]/18 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0 mt-0.5">
                          <History className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-[#140D2A] dark:text-[#F8F7FF]">
                            {log.action_ka}
                          </div>
                          <div className="text-[11px] text-[#5B5175] dark:text-[#A89EC4] mt-0.5 tabular-nums">
                            {log.actor_name} · {new Date(log.timestamp).toLocaleTimeString('ka-GE')}
                          </div>
                        </div>
                      </div>
                      {!log.undone ? (
                        <button
                          type="button"
                          onClick={() => undoChange(log.id)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg smart-btn-secondary text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer self-end sm:self-auto"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          <span>გაუქმება</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#5B5175] dark:text-[#A89EC4] shrink-0 self-end sm:self-auto">
                          გაუქმებულია
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* System Health / Broadcast Callout Card */}
            <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-[#8B5CF6]/35 bg-gradient-to-br from-[#2B1466] via-[#1C0F42] to-[#11092B] p-4 sm:p-6 text-white flex flex-col justify-between shadow-[0_18px_48px_rgba(139,92,246,0.22)]">
              <div
                className="pointer-events-none absolute -bottom-16 -right-12 w-56 h-56 rounded-full opacity-50"
                style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.75), transparent 70%)' }}
                aria-hidden="true"
              />
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#A855F7] to-[#7C3AED] flex items-center justify-center shadow-[0_6px_20px_rgba(168,85,247,0.45)] shrink-0">
                    <Megaphone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">სისტემის მდგომარეობა</h3>
                    <p className="text-xs text-[#DDD6FE]/80">
                      {repoMode === 'supabase' ? 'Supabase Postgres სინქრონიზაცია' : 'ლოკალური რეჟიმი'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white/8 border border-white/12">
                    <div className="text-[#DDD6FE]/75">დასადასტურებელი</div>
                    <div className="mt-1 text-lg font-extrabold tabular-nums">
                      {pendingProfiles.length}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/8 border border-white/12">
                    <div className="text-[#DDD6FE]/75">ოთახი / კლასი</div>
                    <div className="mt-1 text-lg font-extrabold tabular-nums">
                      {dataset.rooms.length} / {dataset.classes.length}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#DDD6FE]/85 leading-relaxed">
                  სწრაფი ექსპორტისთვის და ბეჭდვისთვის შეგიძლიათ გამოიყენოთ ქვემოთ მოცემული ღილაკები ან გახსნათ ანგარიშების სექცია.
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap gap-2.5 pt-5 no-print">
                <button
                  type="button"
                  onClick={() => exportTimetableToExcel(dataset)}
                  className="flex-1 sm:flex-none min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] hover:brightness-110 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  <span>Excel</span>
                </button>
                <button
                  type="button"
                  onClick={triggerPrintTimetable}
                  className="flex-1 sm:flex-none min-h-[40px] px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span>ბეჭდვა / PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Georgian Assistant Chat */}
          <GeorgianAssistantChat onGoToSubstitutions={() => setActiveTab('substitutions')} />
        </div>
      )}

      {/* 2. TIMETABLE EDITOR */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="ცხრილი"
              title="ცხრილის რედაქტორი"
              subtitle="Drag-and-Drop და კლავიატურით რედაქტირება მყისიერი კონფლიქტების შემოწმებით"
            />
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => exportTimetableToExcel(dataset)}
                className="min-h-[42px] px-4 py-2 rounded-xl smart-btn-secondary text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Excel ექსპორტი</span>
              </button>
              <button
                type="button"
                onClick={triggerPrintTimetable}
                className="min-h-[42px] px-4 py-2 rounded-xl smart-btn-secondary text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#A855F7]" />
                <span>ბეჭდვა / PDF</span>
              </button>
            </div>
          </div>

          <TimetableGrid />
        </div>
      )}

      {/* 3. ABSENCES & AI SUBSTITUTIONS */}
      {activeTab === 'substitutions' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="ავტომატური განაწილება"
              title="გაცდენები და ჩანაცვლებები"
              subtitle="დაარეგისტრირეთ მასწავლებლის გაცდენა და დაამტკიცეთ ოპტიმალური შემცვლელი"
            />
            <div className="hidden sm:block shrink-0">
              <WorkflowStepIcon variant="match" size="md" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleAbsenceSubmit} className="lg:col-span-5 smart-card p-4 sm:p-6 space-y-4">
              <div className="flex items-center gap-3">
                <WorkflowStepIcon variant="absence" size="sm" />
                <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                  გაცდენის რეგისტრაცია
                </h3>
              </div>

              <div>
                <label htmlFor="abs-teacher" className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                  მასწავლებელი
                </label>
                <select
                  id="abs-teacher"
                  value={absTeacherId}
                  onChange={(e) => setAbsTeacherId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                >
                  {dataset.teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {profileMap.get(t.profile_id)?.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="abs-date" className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                    თარიღი
                  </label>
                  <input
                    id="abs-date"
                    type="date"
                    value={absDate}
                    onChange={(e) => setAbsDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="abs-day" className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                    კვირის დღე
                  </label>
                  <select
                    id="abs-day"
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
                <div className="text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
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
                        className={`min-h-[42px] min-w-[42px] px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer tabular-nums ${
                          selected
                            ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-transparent text-white shadow-[0_4px_16px_rgba(139,92,246,0.35)]'
                            : 'border-[#E1DAF2] dark:border-[#8B5CF6]/25 text-[#5B5175] dark:text-[#C4B5FD] hover:bg-[#8B5CF6]/12'
                        }`}
                      >
                        {ROMAN_PERIODS[pt.period - 1]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="abs-reason" className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                  მიზეზი
                </label>
                <input
                  id="abs-reason"
                  type="text"
                  value={absReason}
                  onChange={(e) => setAbsReason(e.target.value)}
                  placeholder="მაგ: სამედიცინო ცნობა / კონფერენცია"
                  className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                className="w-full min-h-[44px] py-3 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer"
              >
                {absBusy ? 'მიმდინარეობს ძებნა...' : 'გაცდენის დამატება და შემცვლელის ძებნა'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-5">
              {dataset.absences.some((a) => a.status === 'pending') && (
                <div className="smart-card p-5 space-y-3">
                  <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF] flex items-center gap-2">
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
                          className="p-4 rounded-xl border border-amber-400/35 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-semibold text-sm text-[#140D2A] dark:text-[#F8F7FF]">
                              {prof?.full_name} · {DAYS_KA[abs.day]} ({abs.periods.map((p) => ROMAN_PERIODS[p - 1]).join(', ')})
                            </div>
                            <div className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                              {abs.date} · {abs.reason}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => decideAbsence(abs.id, 'approved')}
                              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                            >
                              დამტკიცება
                            </button>
                            <button
                              type="button"
                              onClick={() => decideAbsence(abs.id, 'rejected')}
                              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-rose-400/45 text-rose-500 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                            >
                              უარყოფა
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}

              <div className="smart-card p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    შემოთავაზებული ჩანაცვლებები
                  </h3>
                  <span className="text-xs text-[#5B5175] dark:text-[#A89EC4] tabular-nums">
                    {Object.keys(groupedPendingSubs).length} გაკვეთილი მოლოდინში
                  </span>
                </div>

                {Object.keys(groupedPendingSubs).length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#5B5175] dark:text-[#A89EC4]">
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
                          className="p-4 rounded-2xl border border-[#E1DAF2] dark:border-[#8B5CF6]/24 bg-[#F5F3FC] dark:bg-[#0E091E]/80 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/18">
                            <div>
                              <div className="font-bold text-sm text-[#140D2A] dark:text-[#F8F7FF]">
                                კლასი {cls?.name} · {subj?.name_ka}
                              </div>
                              <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] tabular-nums">
                                {DAYS_KA[lesson.day]}, {ROMAN_PERIODS[lesson.period - 1]} გაკვეთილი · აცდენს: {origProf?.full_name} · ოთახი {origRoom?.number}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            {proposals.map((sub, idx) => {
                              const candT = teacherMap.get(sub.proposed_teacher_id);
                              const candProf = candT ? profileMap.get(candT.profile_id) : undefined;
                              const candRoom = roomMap.get(sub.proposed_room_id);

                              return (
                                <div
                                  key={sub.id}
                                  className="p-4 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/24 bg-white dark:bg-[#21133D]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                  <div className="space-y-2 min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 text-sm">
                                      <span className="font-bold text-[#7C3AED] dark:text-[#C4B5FD] tabular-nums">
                                        #{idx + 1}
                                      </span>
                                      <span className="font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                                        {candProf?.full_name}
                                      </span>
                                      <span className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                                        · ოთახი {candRoom?.number} ({candRoom?.building})
                                      </span>
                                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                                        · ქულა: {sub.score}/100
                                      </span>
                                    </div>

                                    <div className="h-1.5 w-full max-w-xs rounded-full bg-[#E1DAF2] dark:bg-[#090714]/80 overflow-hidden">
                                      <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-emerald-400"
                                        style={{ width: `${Math.max(8, Math.min(100, sub.score))}%` }}
                                      />
                                    </div>

                                    {sub.explanation_ka && (
                                      <p className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                                        {sub.explanation_ka}
                                      </p>
                                    )}

                                    <div className="text-[11px] flex flex-wrap gap-x-3 gap-y-1">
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
                                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>დამტკიცება</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => decideSubstitution(sub.id, 'rejected')}
                                      className="min-h-[40px] px-3 py-2 rounded-xl border border-rose-400/45 text-rose-600 dark:text-rose-300 hover:bg-rose-500/15 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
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

      {/* 4. STUDENTS & PARENTS (NEW DEDICATED TAB) */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="ანგარიშები"
              title="მოსწავლეები და მშობლები"
              subtitle="დარეგისტრირებული ანგარიშების მოძებნა, გაფილტვრა და დადასტურება"
            />
            <FamilyPortalIllustration />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiSparkCard
              color="violet"
              bareIcon
              icon={<Mini3DIcon variant="idcard" size="md" />}
              value={studentProfiles.length}
              label="სულ რეგისტრირებული"
            />
            <KpiSparkCard
              color="emerald"
              bareIcon
              icon={<Mini3DIcon variant="verified" size="md" />}
              value={studentProfiles.filter((p) => p.approved).length}
              label="დადასტურებული ანგარიში"
            />
            <KpiSparkCard
              color="amber"
              bareIcon
              icon={<Mini3DIcon variant="userplus" size="md" />}
              value={studentProfiles.filter((p) => !p.approved).length}
              label="მოლოდინში"
            />
          </div>

          <div className="smart-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none w-4 h-4 text-[#5B5175] dark:text-[#A89EC4] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="მოძებნე სახელით, ელფოსტით ან კლასით..."
                className="w-full min-h-[42px] pl-10 pr-3 rounded-xl school-input text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {([
                { id: 'all', label: 'ყველა' },
                { id: 'approved', label: 'დადასტურებული' },
                { id: 'pending', label: 'მოლოდინში' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStudentStatusFilter(f.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    studentStatusFilter === f.id
                      ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-transparent text-white shadow-sm'
                      : 'border-[#E1DAF2] dark:border-[#8B5CF6]/25 text-[#5B5175] dark:text-[#C4B5FD] hover:bg-[#8B5CF6]/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="smart-card p-10 text-center text-sm text-[#5B5175] dark:text-[#A89EC4]">
              არჩეული ფილტრით მოსწავლის ან მშობლის ანგარიში ვერ მოიძებნა.
            </div>
          ) : (
            <div className="smart-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[#E1DAF2] dark:border-[#8B5CF6]/20 text-[11px] uppercase tracking-wider text-[#5B5175] dark:text-[#A89EC4] bg-[#F5F3FC] dark:bg-[#0E091E]/65">
                      <th className="py-3.5 px-5 font-semibold">მომხმარებელი</th>
                      <th className="py-3.5 px-4 font-semibold">კლასი</th>
                      <th className="py-3.5 px-4 font-semibold">კონტაქტი</th>
                      <th className="py-3.5 px-4 font-semibold">სტატუსი</th>
                      <th className="py-3.5 px-5 font-semibold text-right">ქმედება</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1DAF2]/70 dark:divide-[#8B5CF6]/14 text-sm">
                    {filteredStudents.map((p) => {
                      const cls = p.class_id ? classMap.get(p.class_id) : undefined;
                      const initial = (p.full_name.trim()[0] ?? 'M').toUpperCase();
                      return (
                        <tr
                          key={p.id}
                          className="hover:bg-[#F5F3FC]/70 dark:hover:bg-[#21133D]/45 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#A855F7] text-white text-xs font-bold flex items-center justify-center shrink-0">
                                {initial}
                              </div>
                              <span className="font-semibold text-[#140D2A] dark:text-[#F8F7FF]">
                                {p.full_name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {cls ? (
                              <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#8B5CF6]/14 text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-semibold">
                                კლასი {cls.name}
                              </span>
                            ) : (
                              <span className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                                არ არის მითითებული
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#5B5175] dark:text-[#A89EC4]">
                            <div>{p.email}</div>
                            {p.phone && <div className="mt-0.5 tabular-nums">{p.phone}</div>}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                p.approved
                                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                                  : 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30'
                              }`}
                            >
                              {p.approved ? 'აქტიური' : 'მოლოდინში'}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            {!p.approved ? (
                              <div className="inline-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => approveProfile(p.id, true)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                                >
                                  დადასტურება
                                </button>
                                <button
                                  type="button"
                                  onClick={() => approveProfile(p.id, false)}
                                  className="px-3 py-1.5 rounded-lg border border-rose-400/45 text-rose-500 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                                >
                                  უარყოფა
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                                დადასტურებულია
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. TEACHERS */}
      {activeTab === 'teachers' && (
        <div className="space-y-6">
          <SectionHeaderMotif
            eyebrow="პერსონალი"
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
                className="min-h-[44px] px-3 rounded-xl school-input text-sm"
                required
              />
              <input
                type="email"
                value={newTEmail}
                onChange={(e) => setNewTEmail(e.target.value)}
                placeholder="ელფოსტა"
                className="min-h-[44px] px-3 rounded-xl school-input text-sm"
                required
              />
              <input
                type="text"
                value={newTPhone}
                onChange={(e) => setNewTPhone(e.target.value)}
                placeholder="ტელეფონი"
                className="min-h-[44px] px-3 rounded-xl school-input text-sm"
              />
              <select
                value={newTBuilding}
                onChange={(e) => setNewTBuilding(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                className="min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                        active
                          ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-transparent text-white'
                          : 'border-[#E1DAF2] dark:border-[#8B5CF6]/25 text-[#5B5175] dark:text-[#A89EC4]'
                      }`}
                    >
                      {s.name_ka}
                    </button>
                  );
                })}
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>მასწავლებლის დამატება</span>
              </button>
            </div>
          </form>

          <div className="relative max-w-md">
            <Search className="pointer-events-none w-4 h-4 text-[#5B5175] dark:text-[#A89EC4] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={teacherQuery}
              onChange={(e) => setTeacherQuery(e.target.value)}
              placeholder="მოძებნე მასწავლებელი, საგანი ან კორპუსი..."
              className="w-full min-h-[42px] pl-10 pr-3 rounded-xl school-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTeachers.map((t) => {
              const prof = profileMap.get(t.profile_id);
              const hours = dataset.lessons.filter(
                (l) => l.teacher_id === t.id && l.status !== 'cancelled',
              ).length;
              const pct = Math.min(100, Math.round((hours / Math.max(1, t.max_hours_per_week)) * 100));
              const initial = (prof?.full_name.trim()[0] ?? 'T').toUpperCase();

              return (
                <div key={t.id} className="smart-card smart-card-hover p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white font-bold flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(139,92,246,0.38)]">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-base text-[#140D2A] dark:text-[#F8F7FF] truncate">
                          {prof?.full_name}
                        </div>
                        <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] truncate mt-0.5">
                          {t.building_id} · {prof?.email}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteTeacher(t.id)}
                      aria-label={`წაშლა: ${prof?.full_name}`}
                      className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/15 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {t.subjects.map((id) => {
                      const sName = subjectMap.get(id)?.name_ka;
                      if (!sName) return null;
                      return (
                        <span
                          key={id}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#8B5CF6]/14 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#8B5CF6]/25"
                        >
                          {sName}
                        </span>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#5B5175] dark:text-[#A89EC4]">კვირეული დატვირთვა</span>
                      <span className="font-mono font-semibold text-[#140D2A] dark:text-[#F8F7FF] tabular-nums">
                        {hours} / {t.max_hours_per_week} სთ
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E1DAF2] dark:bg-[#090714] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct >= 90
                            ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                            : 'bg-gradient-to-r from-[#8B5CF6] to-emerald-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. CLASSES */}
      {activeTab === 'classes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="სტრუქტურა"
              title="კლასები"
              subtitle="სკოლის კლასების და საბაზისო ოთახების მართვა"
            />
            <ClassroomsIllustration className="hidden sm:block" />
          </div>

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
            className="smart-card p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                კლასის სახელი (მაგ: 10ა)
              </label>
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="10ა"
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                საფეხური / კლასი
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={newClassGrade}
                onChange={(e) => setNewClassGrade(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                საკლასო ოთახი
              </label>
              <select
                value={newClassRoom}
                onChange={(e) => setNewClassRoom(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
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
              className="min-h-[44px] px-4 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>დამატება</span>
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {dataset.classes.map((cls, idx) => {
              const hr = roomMap.get(cls.homeroom_room_id);
              const lessonCount = dataset.lessons.filter(
                (l) => l.class_id === cls.id && l.status !== 'cancelled',
              ).length;
              const badgeColor = SUBJECT_ICON_COLORS[idx % SUBJECT_ICON_COLORS.length];
              return (
                <div
                  key={cls.id}
                  className="smart-card smart-card-hover p-4 sm:p-5 flex items-center justify-between gap-3 group min-w-0"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shrink-0">
                      <GlossyIconBadge color={badgeColor} size="lg">
                        <span className="font-extrabold text-sm tabular-nums">{cls.name}</span>
                      </GlossyIconBadge>
                    </div>
                    <div className="min-w-0">
                      <div className="text-base sm:text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF] truncate">
                        კლასი {cls.name}
                      </div>
                      <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5 tabular-nums">
                        საფეხური {cls.grade} · ოთახი {hr?.number ?? '-'} · {lessonCount} გაკვ.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteClass(cls.id)}
                    aria-label={`კლასის წაშლა: ${cls.name}`}
                    className="p-2.5 rounded-xl text-rose-400 hover:bg-rose-500/15 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. SUBJECTS (Matching vibrant Courses grid from reference collage) */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="სასწავლო პროგრამა"
              title="საგნები"
              subtitle="მძიმე საგნების მონიშვნა და სასწავლო დატვირთვის წესები"
            />
            <SubjectsPaletteIllustration />
          </div>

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
            className="smart-card p-4 sm:p-5 flex flex-col lg:flex-row lg:flex-wrap gap-3 items-stretch lg:items-end"
          >
            <div className="flex-1 min-w-0 lg:min-w-[220px]">
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">
                საგნის დასახელება
              </label>
              <input
                type="text"
                value={newSubjName}
                onChange={(e) => setNewSubjName(e.target.value)}
                placeholder="მაგ: სამოქალაქო განათლება"
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                required
              />
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <label className="min-h-[44px] px-3.5 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/25 flex items-center gap-2 text-sm cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={newSubjHeavy}
                  onChange={(e) => setNewSubjHeavy(e.target.checked)}
                  className="w-4 h-4 accent-[#8B5CF6]"
                />
                <span>მძიმე საგანი</span>
              </label>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0 flex-1 sm:flex-none"
              >
                <Plus className="w-4 h-4" />
                <span>დამატება</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {dataset.subjects.map((s, idx) => {
              const color = SUBJECT_ICON_COLORS[idx % SUBJECT_ICON_COLORS.length];
              const weeklyCount = dataset.lessons.filter(
                (l) => l.subject_id === s.id && l.status !== 'cancelled',
              ).length;
              return (
                <div
                  key={s.id}
                  className="smart-card smart-card-hover p-4 sm:p-5 flex items-center justify-between gap-3 group min-w-0"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shrink-0">
                      <GlossyIconBadge color={color} size="lg">
                        <SubjectGlyph subjectName={s.name_ka} className="w-5 h-5" />
                      </GlossyIconBadge>
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-base text-[#140D2A] dark:text-[#F8F7FF] truncate">
                        {s.name_ka}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs text-[#5B5175] dark:text-[#A89EC4] tabular-nums">
                          {weeklyCount} გაკვ./კვირა
                        </span>
                        {s.is_heavy && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                            მძიმე
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSubject(s.id)}
                    aria-label={`საგნის წაშლა: ${s.name_ka}`}
                    className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/15 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. ROOMS */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="ინფრასტრუქტურა"
              title="ოთახები"
              subtitle="კორპუსების, სართულებისა და ლაბორატორიების ფონდი"
            />
            <RoomsBlueprintIllustration />
          </div>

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
            className="smart-card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">ნომერი</label>
              <input
                type="text"
                value={newRoomNum}
                onChange={(e) => setNewRoomNum(e.target.value)}
                placeholder="204"
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">კორპუსი</label>
              <select
                value={newRoomBuilding}
                onChange={(e) => setNewRoomBuilding(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
              >
                <option value="კორპუსი A">კორპუსი A</option>
                <option value="კორპუსი B">კორპუსი B</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">სართული</label>
              <select
                value={newRoomFloor}
                onChange={(e) => setNewRoomFloor(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
              >
                <option value={1}>1 სართული</option>
                <option value={2}>2 სართული</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1.5 text-[#5B5175] dark:text-[#A89EC4]">ტიპი</label>
              <select
                value={newRoomType}
                onChange={(e) => setNewRoomType(e.target.value as RoomType)}
                className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
              >
                <option value="regular">საკლასო</option>
                <option value="lab">ლაბორატორია</option>
                <option value="gym">სპორტდარბაზი</option>
                <option value="library">ბიბლიოთეკა</option>
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>დამატება</span>
            </button>
          </form>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none w-4 h-4 text-[#5B5175] dark:text-[#A89EC4] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={roomQuery}
                onChange={(e) => setRoomQuery(e.target.value)}
                placeholder="მოძებნე ოთახი..."
                className="w-full min-h-[40px] pl-10 pr-3 rounded-xl school-input text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['all', 'regular', 'lab', 'gym', 'library'] as const).map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setRoomTypeFilter(rt)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                    roomTypeFilter === rt
                      ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-transparent text-white'
                      : 'border-[#E1DAF2] dark:border-[#8B5CF6]/25 text-[#5B5175] dark:text-[#C4B5FD]'
                  }`}
                >
                  {rt === 'all' ? 'ყველა' : ROOM_TYPE_META[rt].label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {filteredRooms.map((r) => {
              const meta = ROOM_TYPE_META[r.type];
              return (
                <div key={r.id} className="smart-card smart-card-hover p-4 sm:p-5 flex items-start justify-between gap-2 group min-w-0">
                  <div className="space-y-2.5 min-w-0">
                    <div className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 inline-block">
                      <GlossyIconBadge color={meta.color} size="sm">
                        {meta.icon}
                      </GlossyIconBadge>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF] tabular-nums">
                        ოთახი {r.number}
                      </div>
                      <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] mt-0.5">
                        {r.building} · {r.floor} სართული
                      </div>
                    </div>
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRoom(r.id)}
                    aria-label={`ოთახის წაშლა: ${r.number}`}
                    className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/15 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 9. REPORTS & ANALYTICS (NEW DEDICATED TAB) */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="ანალიტიკა"
              title="ანგარიშები და დატვირთვის ბალანსი"
              subtitle="რეალური მონაცემები მძიმე საგნების, ოთახების და მასწავლებლების დატვირთვის შესახებ"
            />
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => exportTimetableToExcel(dataset)}
                className="min-h-[42px] px-4 py-2 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Excel ექსპორტი</span>
              </button>
              <button
                type="button"
                onClick={triggerPrintTimetable}
                className="min-h-[42px] px-4 py-2 rounded-xl smart-btn-secondary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#A855F7]" />
                <span>ბეჭდვა / PDF</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="smart-card p-6">
              <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF] mb-1">
                მძიმე საგნების განაწილება დღის მიხედვით
              </h3>
              <p className="text-xs text-[#5B5175] dark:text-[#A89EC4] mb-4">
                მათემატიკა, ფიზიკა, ქიმია და სხვა მაღალი დატვირთვის საგნები
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={heavyByDayChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.14)" vertical={false} />
                    <XAxis dataKey="name" stroke="#A89EC4" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#A89EC4" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="მძიმე საგნები" fill="#A855F7" radius={[8, 8, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="smart-card p-6">
              <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF] mb-1">
                ოთახების დატვირთვა
              </h3>
              <p className="text-xs text-[#5B5175] dark:text-[#A89EC4] mb-4">
                კვირის განმავლობაში დაკავებული საათები თითოეულ კაბინეტში
              </p>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {roomUtilizationData.map(({ room, count, pct }) => (
                  <div key={room.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#140D2A] dark:text-[#F8F7FF]">
                        ოთახი {room.number} · {room.building}
                      </span>
                      <span className="font-mono text-[#5B5175] dark:text-[#A89EC4] tabular-nums">
                        {count} გაკვ. ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E1DAF2] dark:bg-[#090714] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-cyan-400"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="smart-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E1DAF2] dark:border-[#8B5CF6]/20">
              <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                მასწავლებელთა დატვირთვის შეჯამება
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-[#E1DAF2] dark:border-[#8B5CF6]/18 text-[11px] uppercase tracking-wider text-[#5B5175] dark:text-[#A89EC4] bg-[#F5F3FC] dark:bg-[#0E091E]/60">
                    <th className="py-3 px-6 font-semibold">მასწავლებელი</th>
                    <th className="py-3 px-4 font-semibold">კორპუსი</th>
                    <th className="py-3 px-4 font-semibold">დაგეგმილი</th>
                    <th className="py-3 px-4 font-semibold">მაქსიმუმი</th>
                    <th className="py-3 px-6 font-semibold">ათვისება</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1DAF2]/70 dark:divide-[#8B5CF6]/14 text-sm">
                  {dataset.teachers.map((t) => {
                    const prof = profileMap.get(t.profile_id);
                    const hours = dataset.lessons.filter(
                      (l) => l.teacher_id === t.id && l.status !== 'cancelled',
                    ).length;
                    const pct = Math.round((hours / Math.max(1, t.max_hours_per_week)) * 100);
                    return (
                      <tr key={t.id}>
                        <td className="py-3 px-6 font-semibold text-[#140D2A] dark:text-[#F8F7FF]">
                          {prof?.full_name}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#5B5175] dark:text-[#A89EC4]">
                          {t.building_id}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums">{hours} სთ</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4]">
                          {t.max_hours_per_week} სთ
                        </td>
                        <td className="py-3 px-6">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold tabular-nums ${
                              pct >= 90
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {pct}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 10. NOTIFICATIONS CENTER */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="კომუნიკაცია"
              title="შეტყობინებების ცენტრი"
              subtitle="SMS, Push და WhatsApp არხებით გაგზავნილი შეტყობინებები"
            />
            <BroadcastMegaphoneIllustration />
          </div>

          <form onSubmit={handleManualBroadcast} className="smart-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Mini3DIcon variant="send" size="sm" />
              <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                სასწრაფო შეტყობინების გაგზავნა
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={manualNotifChannel}
                onChange={(e) => setManualNotifChannel(e.target.value as NotificationChannel)}
                className="min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                className="min-h-[44px] px-3 rounded-xl school-input text-sm"
              />
              <input
                type="text"
                value={manualNotifText}
                onChange={(e) => setManualNotifText(e.target.value)}
                placeholder="ტექსტი..."
                className="sm:col-span-2 min-h-[44px] px-3 rounded-xl school-input text-sm"
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>გაგზავნა</span>
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {(['all', 'sms', 'push', 'whatsapp'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setNotifFilter(ch)}
                className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold border cursor-pointer ${
                  notifFilter === ch
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-transparent text-white shadow-sm'
                    : 'border-[#E1DAF2] dark:border-[#8B5CF6]/25 text-[#5B5175] dark:text-[#C4B5FD]'
                }`}
              >
                {ch === 'all' ? 'ყველა არხი' : ch.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredNotifications.map((n) => (
              <div
                key={n.id}
                className="smart-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B5175] dark:text-[#A89EC4]">
                    <span className="px-2 py-0.5 rounded-md bg-[#8B5CF6]/15 font-bold text-[#7C3AED] dark:text-[#C4B5FD] uppercase">
                      {n.channel}
                    </span>
                    <span className="font-semibold text-[#140D2A] dark:text-[#F8F7FF]">
                      {n.recipient}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(n.sent_at).toLocaleString('ka-GE')}
                    </span>
                  </div>
                  <p className="text-sm text-[#140D2A] dark:text-[#EDE9FE]">{n.message}</p>
                </div>
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-300 shrink-0">
                  გაგზავნილია ({n.provider})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 11. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeaderMotif
              eyebrow="სისტემა"
              title="პარამეტრები და მომხმარებლები"
              subtitle="რეგისტრაციების დადასტურება, თემა და დემო მონაცემების მართვა"
            />
            <div className="hidden sm:block">
              <AnimatedGearsIllustration />
            </div>
          </div>

          <div className="smart-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Mini3DIcon variant="shield" size="sm" />
              <h3 className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                მოლოდინში მყოფი ანგარიშები
              </h3>
            </div>

            {pendingProfiles.length === 0 ? (
              <div className="text-sm text-[#5B5175] dark:text-[#A89EC4]">
                დასადასტურებელი განაცხადები არ არის.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingProfiles.map((p) => {
                  const cls = p.class_id ? classMap.get(p.class_id) : undefined;
                  return (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl border border-amber-400/35 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-[#140D2A] dark:text-[#F8F7FF]">
                          {p.full_name}
                        </div>
                        <div className="text-xs text-[#5B5175] dark:text-[#A89EC4]">
                          {p.email} · {p.phone} · კლასი {cls?.name ?? 'მითითებული არ არის'}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => approveProfile(p.id, true)}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          დადასტურება
                        </button>
                        <button
                          type="button"
                          onClick={() => approveProfile(p.id, false)}
                          className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-400/45 text-rose-500 dark:text-rose-300 text-xs font-semibold cursor-pointer"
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
            <div className="smart-card p-6 space-y-4">
              <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                ვიზუალური თემა და საცავი
              </h3>
              <p className="text-sm text-[#5B5175] dark:text-[#A89EC4]">
                მონაცემთა საცავის რეჟიმი:{' '}
                <strong className="text-[#140D2A] dark:text-[#F8F7FF]">
                  {repoMode === 'supabase'
                    ? 'Supabase Postgres + Realtime'
                    : 'ლოკალური საცავი (BroadcastChannel)'}
                </strong>
              </p>
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[44px] px-5 py-2.5 rounded-xl smart-btn-secondary text-sm font-semibold cursor-pointer"
              >
                {theme === 'dark' ? 'ნათელ თემაზე გადართვა' : 'მუქ თემაზე გადართვა'}
              </button>
            </div>

            <div className="smart-card p-6 space-y-4">
              <h3 className="text-base font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                დემო მონაცემების განულება
              </h3>
              <p className="text-sm text-[#5B5175] dark:text-[#A89EC4]">
                აღადგენს საწყის მასწავლებლებს, კლასებს, ოთახებს და სრულ კვირეულ ცხრილს.
              </p>
              <button
                type="button"
                data-testid="reset-demo-btn"
                onClick={resetDemoData}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-rose-400/45 text-rose-600 dark:text-rose-300 hover:bg-rose-500/15 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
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
