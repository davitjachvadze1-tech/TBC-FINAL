import type { Role } from '../types/timetable';

let authPromise: ReturnType<typeof importAuthPageRaw> | null = null;
let adminPromise: ReturnType<typeof importAdminRaw> | null = null;
let teacherPromise: ReturnType<typeof importTeacherRaw> | null = null;
let studentPromise: ReturnType<typeof importStudentRaw> | null = null;
let notFoundPromise: ReturnType<typeof importNotFoundRaw> | null = null;

function importAuthPageRaw() {
  return import('../pages/AuthPage').then((m) => ({ default: m.AuthPage }));
}

function importAdminRaw() {
  return import('../pages/AdminWorkspace').then((m) => ({ default: m.AdminWorkspace }));
}

function importTeacherRaw() {
  return import('../pages/TeacherPortal').then((m) => ({ default: m.TeacherPortal }));
}

function importStudentRaw() {
  return import('../pages/StudentPortal').then((m) => ({ default: m.StudentPortal }));
}

function importNotFoundRaw() {
  return import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }));
}

export function loadAuthPage() {
  if (!authPromise) authPromise = importAuthPageRaw();
  return authPromise;
}

export function loadAdminWorkspace() {
  if (!adminPromise) adminPromise = importAdminRaw();
  return adminPromise;
}

export function loadTeacherPortal() {
  if (!teacherPromise) teacherPromise = importTeacherRaw();
  return teacherPromise;
}

export function loadStudentPortal() {
  if (!studentPromise) studentPromise = importStudentRaw();
  return studentPromise;
}

export function loadNotFoundPage() {
  if (!notFoundPromise) notFoundPromise = importNotFoundRaw();
  return notFoundPromise;
}

export function preloadAuthPage(): void {
  void loadAuthPage();
}

export function preloadPortalByRole(role?: Role): void {
  if (role === 'admin') {
    void loadAdminWorkspace();
    return;
  }
  if (role === 'teacher') {
    void loadTeacherPortal();
    return;
  }
  if (role === 'student_parent') {
    void loadStudentPortal();
    return;
  }
  void loadAdminWorkspace();
  void loadTeacherPortal();
  void loadStudentPortal();
}

let idlePrefetchScheduled = false;

export function preloadAuthAndPortalsOnIdle(): void {
  if (idlePrefetchScheduled || typeof window === 'undefined') return;
  idlePrefetchScheduled = true;

  void loadAuthPage();

  const runPortals = () => {
    preloadPortalByRole();
  };

  if ('requestIdleCallback' in window && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(runPortals, { timeout: 250 });
  } else {
    window.setTimeout(runPortals, 80);
  }
}

export const preloadAllRoutesOnIdle = preloadAuthAndPortalsOnIdle;
