import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AppErrorBoundary, LoadingSkeleton } from './components/DesignPrimitives';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { AdminWorkspace } from './pages/AdminWorkspace';
import { TeacherPortal } from './pages/TeacherPortal';
import { StudentPortal } from './pages/StudentPortal';
import { NotFoundPage } from './pages/NotFoundPage';
import type { Role } from './types/timetable';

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
    return (
      <div className="min-h-screen smart-canvas-bg p-8 flex items-center justify-center">
        <div className="max-w-xl w-full">
          <LoadingSkeleton rows={6} />
        </div>
      </div>
    );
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

function AppRoutes() {
  const { loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen smart-canvas-bg p-8 flex items-center justify-center">
        <div className="max-w-xl w-full">
          <LoadingSkeleton rows={6} />
        </div>
      </div>
    );
  }

  return (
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
