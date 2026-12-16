import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-slate-400 text-sm">Authenticating session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect unauthenticated user to login with return path
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Enforce role-based access control if allowedRoles is specified
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = (user?.role || 'student').toLowerCase();
    const isAuthorized = allowedRoles.map((r) => r.toLowerCase()).includes(userRole);

    if (!isAuthorized) {
      // Redirect student trying to view teacher portal to student dashboard
      if (userRole === 'student') {
        return <Navigate to="/dashboard" replace />;
      }
      // Redirect teacher trying to view student-specific paths to teacher dashboard
      if (userRole === 'teacher') {
        return <Navigate to="/teacher/dashboard" replace />;
      }
      return <Navigate to="/" replace />;
    }
  }

  return children ? children : <Outlet />;
}
