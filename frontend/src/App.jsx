import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { checkBackendHealth } from './api/client';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { Menu, Bell } from 'lucide-react';

const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const InterviewSetupPage = lazy(() => import('./pages/InterviewSetupPage'));
const InterviewPage = lazy(() => import('./pages/InterviewPage'));
const InterviewReportPage = lazy(() => import('./pages/InterviewReportPage'));
const SessionHistoryPage = lazy(() => import('./pages/SessionHistoryPage'));
const AnswerEvaluationPage = lazy(() => import('./pages/AnswerEvaluationPage'));
const ProfileSettingsPage = lazy(() => import('./pages/ProfileSettingsPage'));
const DoubtClearingPage = lazy(() => import('./pages/DoubtClearingPage'));
const TeacherRegisterPage = lazy(() => import('./pages/TeacherRegisterPage'));
const TeacherDashboardPage = lazy(() => import('./pages/TeacherDashboardPage'));
const StudentPerformanceDetailPage = lazy(() => import('./pages/StudentPerformanceDetailPage'));
const TeacherTaskManagementPage = lazy(() => import('./pages/TeacherTaskManagementPage'));

function AppContent() {
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Pre-warm cloud backend silently as soon as the app loads
  useEffect(() => {
    checkBackendHealth().catch(() => {});
  }, []);

  // Close mobile drawer on route navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const isProfileRoute = location.pathname === '/profile' || location.pathname === '/settings';
  const isTeacherRoute = location.pathname.startsWith('/teacher');
  const isExamSession = location.pathname.startsWith('/interview/') && location.pathname !== '/interview/setup';
  const isPublicRoute =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/signin' ||
    location.pathname === '/register' ||
    location.pathname === '/register-teacher';
  const hideStandardNav = isProfileRoute || isTeacherRoute;

  // Show desktop Left Sidebar for authenticated dashboard, setup, history, evaluator, assistant views
  const showSidebar = isAuthenticated && !isPublicRoute && !isProfileRoute && !isExamSession;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {!hideStandardNav && !showSidebar && (
        <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
      )}
      <div className={showSidebar ? 'flex' : 'flex flex-col'}>
        {showSidebar && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Mobile-only toggle bar when sidebar is enabled (zero top bar on desktop) */}
          {showSidebar && (
            <div className="md:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-slate-200 sticky top-0 z-20">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="font-semibold text-sm text-slate-900">Viva Coach</span>
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
                title="Notifications & Menu"
              >
                <Bell className="w-4 h-4 text-blue-700" />
              </button>
            </div>
          )}
          <main className="flex-1">
          <Suspense
            fallback={
              <div className="flex items-center justify-center min-h-[50vh]">
                <div className="w-6 h-6 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
              </div>
            }
          >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signin" element={<Navigate to="/login" replace />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register-teacher" element={<TeacherRegisterPage />} />
            <Route
              path="/teacher/dashboard"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <TeacherDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/students/:studentId"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <StudentPerformanceDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/tasks"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <TeacherTaskManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview/setup"
              element={
                <ProtectedRoute>
                  <InterviewSetupPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview/:sessionId"
              element={
                <ProtectedRoute>
                  <InterviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report/:sessionId"
              element={
                <ProtectedRoute>
                  <InterviewReportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <SessionHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/evaluations/demo"
              element={
                <ProtectedRoute>
                  <AnswerEvaluationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/evaluation"
              element={
                <ProtectedRoute>
                  <AnswerEvaluationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assistant"
              element={
                <ProtectedRoute>
                  <DoubtClearingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doubts"
              element={
                <ProtectedRoute>
                  <DoubtClearingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
          </main>
          {!hideStandardNav && !isExamSession && <Footer />}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
