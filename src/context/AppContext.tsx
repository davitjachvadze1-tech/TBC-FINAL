import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DAYS_KA, ROMAN_PERIODS } from '../data/seedData';
import { findAllScheduleConflicts } from '../engine/conflicts';
import { generateSubstitutionsForAbsence } from '../engine/substitutionEngine';
import { createTimetableRepository } from '../repositories/TimetableRepository';
import { apiFetch, buildApiUrl, getAuthHeaders, getAuthToken, setAuthToken, warmupBackend } from '../services/apiClient';
import { preloadPortalByRole } from '../utils/routePreload';
import { notificationSender } from '../services/notificationService';
import {
  Absence,
  ConflictResult,
  Lesson,
  Profile,
  Role,
  Room,
  SchoolClass,
  Subject,
  Substitution,
  Teacher,
  TeacherAvailability,
  TimetableDataset,
} from '../types/timetable';

export type AccentColor =
  | 'violet'
  | 'teal'
  | 'pink'
  | 'amber'
  | 'blue'
  | 'green'
  | 'cyan'
  | 'rose';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  dataset: TimetableDataset | null;
  loading: boolean;
  repoMode: 'supabase' | 'local';
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  currentUser: Profile | null;
  login: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string; pending?: boolean }>;
  loginAsRole: (role: Role) => Promise<boolean>;
  registerParentOrStudent: (data: {
    full_name: string;
    email: string;
    phone: string;
    class_id: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  conflictsMap: Record<string, ConflictResult[]>;
  toasts: ToastMessage[];
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  moveLesson: (lessonId: string, targetDay: number, targetPeriod: number) => Promise<void>;
  updateLessonDirect: (lesson: Lesson) => Promise<void>;
  addLesson: (lesson: Omit<Lesson, 'id'>) => Promise<void>;
  deleteLesson: (lessonId: string) => Promise<void>;
  undoChange: (changeId: string) => Promise<void>;
  registerAbsenceAndPropose: (params: {
    teacher_id: string;
    date: string;
    day: number;
    periods: number[];
    reason: string;
    autoApproveAbsence?: boolean;
  }) => Promise<{ absence: Absence; proposals: Substitution[] }>;
  decideAbsence: (absenceId: string, decision: 'approved' | 'rejected') => Promise<void>;
  decideSubstitution: (
    substitutionId: string,
    decision: 'approved' | 'rejected',
  ) => Promise<void>;
  approveProfile: (profileId: string, approve: boolean) => Promise<void>;
  addClass: (item: Omit<SchoolClass, 'id'>) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  addRoom: (item: Omit<Room, 'id'>) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  addSubject: (item: Omit<Subject, 'id'>) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  addTeacher: (item: {
    full_name: string;
    email: string;
    phone: string;
    building_id: string;
    max_hours_per_week: number;
    subjects: string[];
  }) => Promise<void>;
  deleteTeacher: (teacherId: string) => Promise<void>;
  toggleTeacherAvailability: (teacherId: string, day: number, period: number) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const repository = useMemo(() => createTimetableRepository(), []);
  const [dataset, setDataset] = useState<TimetableDataset | null>(null);
  const datasetRef = useRef<TimetableDataset | null>(null);
  const lastSyncAtRef = useRef<number>(0);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);

  const commitDataset = useCallback((next: TimetableDataset | null) => {
    datasetRef.current = next;
    setDataset(next);
  }, []);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      // Begin waking sleeping backend immediately in background
      void warmupBackend();

      // Render instantly from local/cached dataset (zero blocking wait for cold-starting servers)
      const localData = await repository.loadDataset();
      if (mounted) {
        commitDataset(localData);
        setLoading(false);
      }

      // Sync latest data from backend silently in the background
      const apiRes = await apiFetch<{ dataset?: TimetableDataset }>('/api/timetable', {
        timeoutMs: 45000,
        retries: 1,
      });
      if (mounted && apiRes.ok && apiRes.data?.dataset) {
        lastSyncAtRef.current = Date.now();
        commitDataset(apiRes.data.dataset);
      }
    }

    void bootstrap();

    const unsub = repository.subscribe((updated) => {
      if (mounted) {
        commitDataset(updated);
      }
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, [commitDataset, repository]);

  const persist = useCallback(
    async (updater: (prev: TimetableDataset) => TimetableDataset) => {
      const prev = datasetRef.current;
      if (!prev) return;
      const next = updater(prev);
      commitDataset(next);
      void repository.saveDataset(next);
      if (getAuthToken()) {
        void apiFetch('/api/timetable', {
          method: 'PUT',
          body: JSON.stringify({ dataset: next }),
        });
      }
    },
    [commitDataset, repository],
  );

  const conflictsMap = useMemo(() => {
    if (!dataset) return {};
    return findAllScheduleConflicts({
      allLessons: dataset.lessons,
      availability: dataset.teacher_availability,
      subjects: dataset.subjects,
      rooms: dataset.rooms,
      teachers: dataset.teachers,
      profiles: dataset.profiles,
      classes: dataset.classes,
    });
  }, [dataset]);

  const login = useCallback(
    async (email: string, password: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password || password.length < 4) {
        return { ok: false, error: 'შეიყვანეთ სწორი ელფოსტა და მინიმუმ 4-სიმბოლოიანი პაროლი.' };
      }

      // Preload portal JS chunks concurrently while server verifies credentials
      if (normalizedEmail === 'admin@skola.ge') {
        preloadPortalByRole('admin');
      } else if (normalizedEmail === 'giorgi@skola.ge') {
        preloadPortalByRole('teacher');
      } else {
        preloadPortalByRole();
      }

      const res = await apiFetch<{ token?: string; user?: Profile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail, password }),
        timeoutMs: 25000,
        retries: 1,
      });

      if (!res.ok || !res.data?.token || !res.data?.user) {
        return {
          ok: false,
          pending: res.pending,
          error: res.error ?? 'ელფოსტა ან პაროლი არასწორია.',
        };
      }

      preloadPortalByRole(res.data.user.role);
      setAuthToken(res.data.token);
      setCurrentUser(res.data.user);

      // Avoid immediate redundant full-dataset refetch when bootstrap already synced recently
      if (Date.now() - lastSyncAtRef.current > 30000) {
        window.setTimeout(() => {
          void apiFetch<{ dataset?: TimetableDataset }>('/api/timetable', { timeoutMs: 25000 }).then((refreshed) => {
            if (refreshed.ok && refreshed.data?.dataset) {
              lastSyncAtRef.current = Date.now();
              commitDataset(refreshed.data.dataset);
            }
          });
        }, 120);
      }

      pushToast(`კეთილი იყოს თქვენი მობრძანება, ${res.data.user.full_name}!`, 'success');
      return { ok: true };
    },
    [commitDataset, pushToast],
  );

  const loginAsRole = useCallback(
    async (role: Role) => {
      preloadPortalByRole(role);
      const roleEmail =
        role === 'admin'
          ? 'admin@skola.ge'
          : role === 'teacher'
            ? 'giorgi@skola.ge'
            : 'student@skola.ge';
      const result = await login(roleEmail, 'skola2026');
      if (!result.ok) {
        pushToast(result.error ?? 'დემო შესვლა ვერ შესრულდა.', 'error');
        return false;
      }
      return true;
    },
    [login, pushToast],
  );

  const registerParentOrStudent = useCallback(
    async (data: {
      full_name: string;
      email: string;
      phone: string;
      class_id: string;
      password: string;
    }) => {
      const res = await apiFetch<{ user?: Profile; message?: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
        timeoutMs: 45000,
        retries: 1,
      });

      if (!res.ok) {
        return { ok: false, error: res.error ?? 'რეგისტრაცია ვერ შესრულდა.' };
      }

      if (res.data?.user && datasetRef.current) {
        const createdUser = res.data.user;
        const prev = datasetRef.current;
        commitDataset({
          ...prev,
          profiles: [...prev.profiles, createdUser],
          notifications: [
            {
              id: `notif_reg_${Date.now()}`,
              channel: 'push',
              recipient: 'ადმინისტრაცია',
              recipient_role: 'admin',
              message: `ახალი რეგისტრაციის მოთხოვნა: ${createdUser.full_name} (${createdUser.email}).`,
              sent_at: new Date().toISOString(),
              status: 'sent',
              provider: 'mock',
            },
            ...prev.notifications,
          ],
        });
      }

      return { ok: true };
    },
    [commitDataset],
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setCurrentUser(null);
    pushToast('გამოხვედით სისტემიდან.', 'info');
  }, [pushToast]);

  const moveLesson = useCallback(
    async (lessonId: string, targetDay: number, targetPeriod: number) => {
      if (!dataset) return;
      const existing = dataset.lessons.find((l) => l.id === lessonId);
      if (!existing) return;
      if (existing.day === targetDay && existing.period === targetPeriod) return;

      const previousLessons = dataset.lessons;
      const nextLessons = dataset.lessons.map((l) =>
        l.id === lessonId ? { ...l, day: targetDay, period: targetPeriod } : l,
      );

      const subj = dataset.subjects.find((s) => s.id === existing.subject_id);
      const cls = dataset.classes.find((c) => c.id === existing.class_id);

      await persist((prev) => ({
        ...prev,
        lessons: nextLessons,
        change_logs: [
          {
            id: `chg_${Date.now()}`,
            action_ka: `${cls?.name ?? ''} კლასის „${subj?.name_ka ?? ''}“ გადავიდა: ${DAYS_KA[targetDay]} ${ROMAN_PERIODS[targetPeriod - 1]} გაკვეთილზე`,
            actor_name: currentUser?.full_name ?? 'ადმინისტრატორი',
            actor_id: currentUser?.id ?? 'prof_admin_1',
            timestamp: new Date().toISOString(),
            previous_lessons: previousLessons,
            next_lessons: nextLessons,
          },
          ...prev.change_logs.slice(0, 29),
        ],
      }));
      pushToast('გაკვეთილი გადატანილია და ცვლილება შენახულია.', 'success');
    },
    [currentUser, dataset, persist, pushToast],
  );

  const updateLessonDirect = useCallback(
    async (updatedLesson: Lesson) => {
      if (!dataset) return;
      const previousLessons = dataset.lessons;
      const nextLessons = dataset.lessons.map((l) =>
        l.id === updatedLesson.id ? updatedLesson : l,
      );
      await persist((prev) => ({
        ...prev,
        lessons: nextLessons,
        change_logs: [
          {
            id: `chg_${Date.now()}`,
            action_ka: 'გაკვეთილის პარამეტრების რედაქტირება',
            actor_name: currentUser?.full_name ?? 'ადმინისტრატორი',
            actor_id: currentUser?.id ?? 'prof_admin_1',
            timestamp: new Date().toISOString(),
            previous_lessons: previousLessons,
            next_lessons: nextLessons,
          },
          ...prev.change_logs.slice(0, 29),
        ],
      }));
      pushToast('გაკვეთილი განახლდა.', 'success');
    },
    [currentUser, dataset, persist, pushToast],
  );

  const addLesson = useCallback(
    async (lessonData: Omit<Lesson, 'id'>) => {
      if (!dataset) return;
      const newLesson: Lesson = {
        ...lessonData,
        id: `les_${Date.now()}`,
      };
      const previousLessons = dataset.lessons;
      const nextLessons = [...dataset.lessons, newLesson];
      await persist((prev) => ({
        ...prev,
        lessons: nextLessons,
        change_logs: [
          {
            id: `chg_${Date.now()}`,
            action_ka: `ახალი გაკვეთილის დამატება (${DAYS_KA[newLesson.day]} ${ROMAN_PERIODS[newLesson.period - 1]})`,
            actor_name: currentUser?.full_name ?? 'ადმინისტრატორი',
            actor_id: currentUser?.id ?? 'prof_admin_1',
            timestamp: new Date().toISOString(),
            previous_lessons: previousLessons,
            next_lessons: nextLessons,
          },
          ...prev.change_logs.slice(0, 29),
        ],
      }));
      pushToast('ახალი გაკვეთილი დაემატა ცხრილში.', 'success');
    },
    [currentUser, dataset, persist, pushToast],
  );

  const deleteLesson = useCallback(
    async (lessonId: string) => {
      if (!dataset) return;
      const previousLessons = dataset.lessons;
      const nextLessons = dataset.lessons.filter((l) => l.id !== lessonId);
      await persist((prev) => ({
        ...prev,
        lessons: nextLessons,
        change_logs: [
          {
            id: `chg_${Date.now()}`,
            action_ka: 'გაკვეთილის წაშლა ცხრილიდან',
            actor_name: currentUser?.full_name ?? 'ადმინისტრატორი',
            actor_id: currentUser?.id ?? 'prof_admin_1',
            timestamp: new Date().toISOString(),
            previous_lessons: previousLessons,
            next_lessons: nextLessons,
          },
          ...prev.change_logs.slice(0, 29),
        ],
      }));
      pushToast('გაკვეთილი წაიშალა.', 'info');
    },
    [currentUser, dataset, persist, pushToast],
  );

  const undoChange = useCallback(
    async (changeId: string) => {
      if (!dataset) return;
      const entry = dataset.change_logs.find((c) => c.id === changeId);
      if (!entry || entry.undone) return;

      await persist((prev) => ({
        ...prev,
        lessons: entry.previous_lessons,
        change_logs: prev.change_logs.map((c) =>
          c.id === changeId ? { ...c, undone: true } : c,
        ),
      }));
      pushToast('ცვლილება გაუქმებულია (Undo).', 'info');
    },
    [dataset, persist, pushToast],
  );

  const registerAbsenceAndPropose = useCallback(
    async (params: {
      teacher_id: string;
      date: string;
      day: number;
      periods: number[];
      reason: string;
      autoApproveAbsence?: boolean;
    }) => {
      if (!dataset) {
        throw new Error('Dataset not loaded');
      }
      const absence: Absence = {
        id: `abs_${Date.now()}`,
        teacher_id: params.teacher_id,
        date: params.date,
        day: params.day,
        periods: params.periods,
        reason: params.reason.trim() || 'პირადი გარემოება',
        status: params.autoApproveAbsence === false ? 'pending' : 'approved',
        created_at: new Date().toISOString(),
      };

      const proposals = generateSubstitutionsForAbsence({
        absence,
        allLessons: dataset.lessons,
        teachers: dataset.teachers,
        profiles: dataset.profiles,
        rooms: dataset.rooms,
        subjects: dataset.subjects,
        classes: dataset.classes,
        availability: dataset.teacher_availability,
      });

      // Optionally enrich top proposal explanation via server-side Gemini endpoint
      if (proposals.length > 0) {
        const top = proposals[0];
        const lesson = dataset.lessons.find((l) => l.id === top.lesson_id);
        const teacher = dataset.teachers.find((t) => t.id === top.proposed_teacher_id);
        const profile = dataset.profiles.find((p) => p.id === teacher?.profile_id);
        const subj = dataset.subjects.find((s) => s.id === lesson?.subject_id);
        const cls = dataset.classes.find((c) => c.id === lesson?.class_id);
        const room = dataset.rooms.find((r) => r.id === top.proposed_room_id);

        try {
          const res = await fetch(buildApiUrl('/api/ai/explain-substitution'), {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
              teacherName: profile?.full_name ?? '',
              subjectName: subj?.name_ka ?? '',
              className: cls?.name ?? '',
              roomLabel: room ? `ოთახი ${room.number} (${room.building})` : '',
              score: top.score,
              reasons: top.breakdown.filter((b) => b.positive).map((b) => b.label_ka),
            }),
          });
          if (res.ok) {
            const aiData = (await res.json()) as { explanation_ka?: string | null };
            if (aiData.explanation_ka) {
              top.explanation_ka = aiData.explanation_ka;
            }
          }
        } catch {
          // Graceful deterministic fallback already in top.explanation_ka
        }
      }

      const teacherObj = dataset.teachers.find((t) => t.id === params.teacher_id);
      const teacherProf = dataset.profiles.find((p) => p.id === teacherObj?.profile_id);
      const adminNotif = await notificationSender.send({
        channel: 'push',
        recipient: 'სასწავლო ნაწილი (ადმინისტრატორი)',
        recipient_role: 'admin',
        message: `${teacherProf?.full_name ?? 'პედაგოგი'}: გაცდენა ${DAYS_KA[params.day]} (${params.periods.map((p) => ROMAN_PERIODS[p - 1]).join(', ')} გაკვ.). მომზადდა ${proposals.length} ჩანაცვლების ვარიანტი.`,
      });

      await persist((prev) => ({
        ...prev,
        absences: [absence, ...prev.absences],
        substitutions: [...proposals, ...prev.substitutions],
        notifications: [adminNotif, ...prev.notifications],
      }));

      pushToast(
        proposals.length > 0
          ? `ნაპოვნია ${proposals.length} ჩანაცვლების ვარიანტი.`
          : 'გაცდენა დარეგისტრირდა (ამ საათებზე გაკვეთილი არ ფიქსირდება).',
        'success',
      );

      return { absence, proposals };
    },
    [dataset, persist, pushToast],
  );

  const decideAbsence = useCallback(
    async (absenceId: string, decision: 'approved' | 'rejected') => {
      await persist((prev) => ({
        ...prev,
        absences: prev.absences.map((a) =>
          a.id === absenceId ? { ...a, status: decision } : a,
        ),
      }));
      pushToast(
        decision === 'approved' ? 'გაცდენის მოთხოვნა დამტკიცდა.' : 'გაცდენის მოთხოვნა უარყოფილია.',
        'info',
      );
    },
    [persist, pushToast],
  );

  const decideSubstitution = useCallback(
    async (substitutionId: string, decision: 'approved' | 'rejected') => {
      if (!dataset) return;
      const targetSub = dataset.substitutions.find((s) => s.id === substitutionId);
      if (!targetSub) return;

      const decidedAt = new Date().toISOString();
      const actorName = currentUser?.full_name ?? 'ადმინისტრატორი';

      if (decision === 'rejected') {
        const subTeacher = dataset.teachers.find((t) => t.id === targetSub.proposed_teacher_id);
        const subProf = dataset.profiles.find((p) => p.id === subTeacher?.profile_id);
        const notif = await notificationSender.send({
          channel: 'push',
          recipient: 'სასწავლო ნაწილი',
          recipient_role: 'admin',
          message: `უარყოფილია ჩანაცვლების ვარიანტი: ${subProf?.full_name ?? 'პედაგოგი'}.`,
        });
        await persist((prev) => ({
          ...prev,
          substitutions: prev.substitutions.map((s) =>
            s.id === substitutionId
              ? { ...s, status: 'rejected', decided_by: actorName, decided_at: decidedAt }
              : s,
          ),
          notifications: [notif, ...prev.notifications],
        }));
        pushToast('ჩანაცვლების ვარიანტი უარყოფილია.', 'info');
        return;
      }

      // Approved! Update lesson, mark siblings rejected, log change, dispatch SMS/Push/WhatsApp
      const targetLesson = dataset.lessons.find((l) => l.id === targetSub.lesson_id);
      if (!targetLesson) return;

      const subTeacher = dataset.teachers.find((t) => t.id === targetSub.proposed_teacher_id);
      const subProf = dataset.profiles.find((p) => p.id === subTeacher?.profile_id);
      const subRoom = dataset.rooms.find((r) => r.id === targetSub.proposed_room_id);
      const cls = dataset.classes.find((c) => c.id === targetLesson.class_id);
      const subj = dataset.subjects.find((s) => s.id === targetLesson.subject_id);

      const previousLessons = dataset.lessons;
      const nextLessons = dataset.lessons.map((l) =>
        l.id === targetSub.lesson_id
          ? {
              ...l,
              original_teacher_id: l.original_teacher_id ?? l.teacher_id,
              teacher_id: targetSub.proposed_teacher_id,
              room_id: targetSub.proposed_room_id,
              status: 'substituted' as const,
            }
          : l,
      );

      const changeSummary = `${DAYS_KA[targetLesson.day]} ${ROMAN_PERIODS[targetLesson.period - 1]} გაკვეთილი (${cls?.name ?? ''} · ${subj?.name_ka ?? ''}): შემცვლელი ${subProf?.full_name ?? ''}, ოთახი ${subRoom?.number ?? ''}`;

      const classParents = dataset.profiles.filter(
        (p) => p.role === 'student_parent' && p.class_id === targetLesson.class_id && p.approved,
      );

      const sentNotifs = await Promise.all([
        notificationSender.send({
          channel: 'whatsapp',
          recipient: `${subProf?.full_name ?? 'პედაგოგი'} (${subProf?.phone ?? ''})`,
          recipient_role: 'teacher',
          message: `ჩანაცვლება დამტკიცდა: ${changeSummary}`,
        }),
        notificationSender.send({
          channel: 'push',
          recipient: `კლასი ${cls?.name ?? ''} (მოსწავლეები)`,
          recipient_role: 'student_parent',
          message: `ცხრილის ცვლილება: ${changeSummary}`,
        }),
        ...(classParents.length > 0
          ? classParents.map((parent) =>
              notificationSender.send({
                channel: 'sms',
                recipient: `${parent.phone} (${parent.full_name})`,
                recipient_role: 'student_parent',
                message: `ჭკვიანი ცხრილი: ${changeSummary}`,
              }),
            )
          : [
              notificationSender.send({
                channel: 'sms',
                recipient: `კლასი ${cls?.name ?? ''} (მშობლების სია)`,
                recipient_role: 'student_parent',
                message: `ჭკვიანი ცხრილი: ${changeSummary}`,
              }),
            ]),
      ]);

      await persist((prev) => ({
        ...prev,
        lessons: nextLessons,
        substitutions: prev.substitutions.map((s) => {
          if (s.id === substitutionId) {
            return { ...s, status: 'approved', decided_by: actorName, decided_at: decidedAt };
          }
          if (s.lesson_id === targetSub.lesson_id && s.status === 'pending') {
            return { ...s, status: 'rejected', decided_by: actorName, decided_at: decidedAt };
          }
          return s;
        }),
        notifications: [...sentNotifs, ...prev.notifications],
        change_logs: [
          {
            id: `chg_${Date.now()}`,
            action_ka: `ჩანაცვლება დამტკიცდა: ${changeSummary}`,
            actor_name: actorName,
            actor_id: currentUser?.id ?? 'prof_admin_1',
            timestamp: decidedAt,
            previous_lessons: previousLessons,
            next_lessons: nextLessons,
          },
          ...prev.change_logs.slice(0, 29),
        ],
      }));

      pushToast('ჩანაცვლება დამტკიცდა და შეტყობინებები გაიგზავნა!', 'success');
    },
    [currentUser, dataset, persist, pushToast],
  );

  const approveProfile = useCallback(
    async (profileId: string, approve: boolean) => {
      await persist((prev) => ({
        ...prev,
        profiles: approve
          ? prev.profiles.map((p) => (p.id === profileId ? { ...p, approved: true } : p))
          : prev.profiles.filter((p) => p.id !== profileId),
      }));
      pushToast(
        approve ? 'მომხმარებლის ანგარიში დადასტურდა.' : 'მოთხოვნა წაიშალა.',
        'success',
      );
    },
    [persist, pushToast],
  );

  const addClass = useCallback(
    async (item: Omit<SchoolClass, 'id'>) => {
      const newCls: SchoolClass = { ...item, id: `cls_${Date.now()}` };
      await persist((prev) => ({ ...prev, classes: [...prev.classes, newCls] }));
      pushToast(`კლასი ${newCls.name} დაემატა.`, 'success');
    },
    [persist, pushToast],
  );

  const deleteClass = useCallback(
    async (id: string) => {
      await persist((prev) => ({
        ...prev,
        classes: prev.classes.filter((c) => c.id !== id),
        lessons: prev.lessons.filter((l) => l.class_id !== id),
      }));
      pushToast('კლასი წაიშალა.', 'info');
    },
    [persist, pushToast],
  );

  const addRoom = useCallback(
    async (item: Omit<Room, 'id'>) => {
      const newRoom: Room = { ...item, id: `r_${Date.now()}` };
      await persist((prev) => ({ ...prev, rooms: [...prev.rooms, newRoom] }));
      pushToast(`ოთახი ${newRoom.number} დაემატა.`, 'success');
    },
    [persist, pushToast],
  );

  const deleteRoom = useCallback(
    async (id: string) => {
      await persist((prev) => ({ ...prev, rooms: prev.rooms.filter((r) => r.id !== id) }));
      pushToast('ოთახი წაიშალა.', 'info');
    },
    [persist, pushToast],
  );

  const addSubject = useCallback(
    async (item: Omit<Subject, 'id'>) => {
      const newSubj: Subject = { ...item, id: `subj_${Date.now()}` };
      await persist((prev) => ({ ...prev, subjects: [...prev.subjects, newSubj] }));
      pushToast(`საგანი „${newSubj.name_ka}“ დაემატა.`, 'success');
    },
    [persist, pushToast],
  );

  const deleteSubject = useCallback(
    async (id: string) => {
      await persist((prev) => ({ ...prev, subjects: prev.subjects.filter((s) => s.id !== id) }));
      pushToast('საგანი წაიშალა.', 'info');
    },
    [persist, pushToast],
  );

  const addTeacher = useCallback(
    async (item: {
      full_name: string;
      email: string;
      phone: string;
      building_id: string;
      max_hours_per_week: number;
      subjects: string[];
    }) => {
      const profileId = `prof_t_${Date.now()}`;
      const teacherId = `t_${Date.now()}`;
      const newProfile: Profile = {
        id: profileId,
        full_name: item.full_name,
        role: 'teacher',
        email: item.email,
        phone: item.phone,
        approved: true,
      };
      const newTeacher: Teacher = {
        id: teacherId,
        profile_id: profileId,
        subjects: item.subjects,
        max_hours_per_week: item.max_hours_per_week,
        building_id: item.building_id,
      };
      const availSlots: TeacherAvailability[] = [];
      for (let day = 0; day < 5; day++) {
        for (let period = 1; period <= 7; period++) {
          availSlots.push({ teacher_id: teacherId, day, period, is_available: true });
        }
      }
      await persist((prev) => ({
        ...prev,
        profiles: [...prev.profiles, newProfile],
        teachers: [...prev.teachers, newTeacher],
        teacher_availability: [...prev.teacher_availability, ...availSlots],
      }));
      pushToast(`მასწავლებელი ${item.full_name} დაემატა.`, 'success');
    },
    [persist, pushToast],
  );

  const deleteTeacher = useCallback(
    async (teacherId: string) => {
      await persist((prev) => ({
        ...prev,
        teachers: prev.teachers.filter((t) => t.id !== teacherId),
        lessons: prev.lessons.filter((l) => l.teacher_id !== teacherId),
      }));
      pushToast('მასწავლებელი წაიშალა.', 'info');
    },
    [persist, pushToast],
  );

  const toggleTeacherAvailability = useCallback(
    async (teacherId: string, day: number, period: number) => {
      await persist((prev) => {
        const exists = prev.teacher_availability.some(
          (a) => a.teacher_id === teacherId && a.day === day && a.period === period,
        );
        const nextAvail = exists
          ? prev.teacher_availability.map((a) =>
              a.teacher_id === teacherId && a.day === day && a.period === period
                ? { ...a, is_available: !a.is_available }
                : a,
            )
          : [...prev.teacher_availability, { teacher_id: teacherId, day, period, is_available: false }];
        return { ...prev, teacher_availability: nextAvail };
      });
    },
    [persist],
  );

  const resetDemoData = useCallback(async () => {
    const apiReset = await apiFetch<{ dataset?: TimetableDataset }>('/api/timetable/reset', {
      method: 'POST',
    });
    const fresh =
      apiReset.ok && apiReset.data?.dataset
        ? apiReset.data.dataset
        : await repository.resetDemoData();
    commitDataset(fresh);
    if (currentUser) {
      const refreshedUser = fresh.profiles.find((p) => p.role === currentUser.role && p.approved);
      setCurrentUser(refreshedUser ?? null);
    }
    pushToast('დემო მონაცემები განულდა და საწყის მდგომარეობაზე დაბრუნდა.', 'success');
  }, [commitDataset, currentUser, pushToast, repository]);

  const value = useMemo<AppContextValue>(
    () => ({
      dataset,
      loading,
      repoMode: repository.mode,
      theme,
      toggleTheme,
      currentUser,
      login,
      loginAsRole,
      registerParentOrStudent,
      logout,
      conflictsMap,
      toasts,
      pushToast,
      moveLesson,
      updateLessonDirect,
      addLesson,
      deleteLesson,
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
      toggleTeacherAvailability,
      resetDemoData,
    }),
    [
      addClass,
      addLesson,
      addRoom,
      addSubject,
      addTeacher,
      approveProfile,
      conflictsMap,
      currentUser,
      dataset,
      decideAbsence,
      decideSubstitution,
      deleteClass,
      deleteLesson,
      deleteRoom,
      deleteSubject,
      deleteTeacher,
      loading,
      login,
      loginAsRole,
      logout,
      moveLesson,
      pushToast,
      registerAbsenceAndPropose,
      registerParentOrStudent,
      repository.mode,
      resetDemoData,
      theme,
      toasts,
      toggleTeacherAvailability,
      toggleTheme,
      undoChange,
      updateLessonDirect,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
