import React, { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AppErrorBoundary } from './components/DesignPrimitives';
import { LandingPage } from './pages/LandingPage';
import type { Role } from './types/timetable';

const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })),
);
const AdminWorkspace = lazy(() =>
  import('./pages/AdminWorkspace').then((m) => ({ default: m.AdminWorkspace })),
);
const TeacherPortal = lazy(() =>
  import('./pages/TeacherPortal').then((m) => ({ default: m.TeacherPortal })),
);
const StudentPortal = lazy(() =>
  import('./pages/StudentPortal').then((m) => ({ default: m.StudentPortal })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function getRoleHomePath(role: Role): string {
  if (role === 'admin') return '/admin';
  if (role === 'teacher') return '/teacher';
  return '/student';
}

const ProtectedRoute: React.FC<{
  allowedRoles: Role[];
  children: React.ReactElement;
}> = ({ allowedRoles, children }) => {
  const { currentUser, loading } = useApp();

  if (loading) {
    return null;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getRoleHomePath(currentUser.role)} replace />;
  }

  return children;
};

function LandingRouteWrapper() {
  const { currentUser, loginAsRole } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      navigate(getRoleHomePath(currentUser.role), { replace: true });
    }
  }, [currentUser, navigate]);

  return (
    <LandingPage
      onNavigateAuth={(mode = 'login') => navigate(mode === 'signup' ? '/signup' : '/login')}
      onQuickDemo={async (role) => {
        const ok = await loginAsRole(role);
        if (ok) {
          navigate(getRoleHomePath(role), { replace: true });
        }
      }}
    />
  );
}

function AuthRouteWrapper({ initialMode }: { initialMode: 'login' | 'signup' }) {
  const { currentUser } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      navigate(getRoleHomePath(currentUser.role), { replace: true });
    }
  }, [currentUser, navigate]);

  return (
    <AuthPage
      initialMode={initialMode}
      onBackLanding={() => navigate('/')}
    />
  );
}

function NotFoundRouteWrapper() {
  const navigate = useNavigate();
  return <NotFoundPage onGoHome={() => navigate('/')} />;
}

function GlobalToastContainer() {
  const { toasts, currentUser } = useApp();
  return (
    <div
      className={`fixed left-3 right-3 sm:left-auto sm:right-5 z-[60] space-y-2 sm:max-w-sm sm:w-full pointer-events-none no-print ${
        currentUser ? 'bottom-20 md:bottom-6' : 'top-16 sm:top-auto sm:bottom-6'
      }`}
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className={`pointer-events-auto p-3.5 rounded-xl border shadow-2xl text-sm font-medium backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-emerald-950/92 border-emerald-500/45 text-emerald-100'
                : toast.type === 'error'
                  ? 'bg-rose-950/92 border-rose-500/45 text-rose-100'
                  : 'bg-[#21133D]/95 border-[#8B5CF6]/45 text-[#F8F7FF]'
            }`}
          >
            {toast.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const { loading } = useApp();

  useEffect(() => {
    const el = document.getElementById('boot-loader');
    if (!el) return;

    if (loading) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let removeTimer = 0;
    const fadeTimer = window.setTimeout(() => {
      el.classList.add('boot-hide');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      removeTimer = window.setTimeout(() => {
        el.remove();
      }, 420);
    }, prefersReduced ? 80 : 620);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [loading]);

  return (
    <>
      <ScrollToTopOnRoute />
      {!loading && (
        <Suspense
          fallback={
            <div className="min-h-dvh smart-canvas-bg flex items-center justify-center">
              <div
                className="w-8 h-8 rounded-full border-2 border-[#8B5CF6]/25 border-t-[#A855F7] animate-spin"
                aria-label="იტვირთება..."
              />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<LandingRouteWrapper />} />
            <Route path="/login" element={<AuthRouteWrapper initialMode="login" />} />
            <Route path="/signup" element={<AuthRouteWrapper initialMode="signup" />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminWorkspace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <TeacherPortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student_parent']}>
                  <StudentPortal />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundRouteWrapper />} />
          </Routes>
        </Suspense>
      )}
      <GlobalToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </AppErrorBoundary>
  );
}
