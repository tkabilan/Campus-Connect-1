import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { ConfirmDialog, ToastContainer } from './components/ui/Primitives';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OverviewPage } from './pages/OverviewPage';
import { EducationPage } from './pages/EducationPage';
import { SportsPage } from './pages/SportsPage';
import { SkillsPage } from './pages/SkillsPage';
import { TransportationPage } from './pages/TransportationPage';
import { CareerPage } from './pages/CareerPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F6F8FC] dark:bg-[#060B18] text-slate-900 dark:text-slate-100">
          <div className="max-w-md w-full p-6 rounded-xl bg-white dark:bg-[#0E1730] border border-slate-200 dark:border-slate-800 space-y-4">
            <h1 className="text-lg font-bold">Something went wrong</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProtectedShell({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <AppShell>{children}</AppShell>;
}

function AppRoutes() {
  const { currentUser } = useApp();

  return (
    <Routes>
      {/* Flagship public landing page */}
      <Route path="/" element={<LandingPage />} />

      {/* Demo authentication */}
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/dashboard" replace /> : <AuthPage />}
      />

      {/* Authenticated student workspace */}
      <Route
        path="/dashboard"
        element={
          <ProtectedShell>
            <OverviewPage />
          </ProtectedShell>
        }
      />
      <Route path="/overview" element={<Navigate to="/dashboard" replace />} />
      <Route
        path="/education"
        element={
          <ProtectedShell>
            <EducationPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/sports"
        element={
          <ProtectedShell>
            <SportsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/skills"
        element={
          <ProtectedShell>
            <SkillsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/transportation"
        element={
          <ProtectedShell>
            <TransportationPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/career"
        element={
          <ProtectedShell>
            <CareerPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/achievements"
        element={
          <ProtectedShell>
            <AchievementsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedShell>
            <SettingsPage />
          </ProtectedShell>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <AppRoutes />
          <ConfirmDialog />
          <ToastContainer />
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
