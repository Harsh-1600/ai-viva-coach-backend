import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  PlayCircle,
  History,
  CheckCircle2,
  Settings,
  LogOut,
  X,
  User,
  GraduationCap,
  Sparkles,
  Bot,
  ShieldCheck,
  ClipboardList,
  Server,
  FileCode,
  Bell,
  BellRing,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ServerConfigModal from './ServerConfigModal';
import { getUserNotifications, markNotificationRead, markAllNotificationsRead } from '../api/tasks';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showServerModal, setShowServerModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Fetch in-app notifications
  useEffect(() => {
    if (user) {
      getUserNotifications().then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setNotifications(res.data);
        }
      });
    }
  }, [user, location.pathname]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkNotificationRead = async (id, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const res = await markNotificationRead(id);
    if (res.success) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    }
  };

  const handleMarkAllRead = async () => {
    const res = await markAllNotificationsRead();
    if (res.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    if (onClose) onClose();
  };

  const isTeacher = user?.role === 'teacher';

  const navItems = isTeacher
    ? [
        { name: 'Teacher Dashboard', path: '/teacher/dashboard', icon: ShieldCheck },
        { name: 'Task Management', path: '/teacher/tasks', icon: ClipboardList },
        { name: 'Candidate Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Start Viva Session', path: '/interview/setup', icon: PlayCircle },
        { name: 'Doubt Assistant', path: '/assistant', icon: Bot },
        { name: 'Session History', path: '/history', icon: History },
        { name: 'Answer Evaluator', path: '/evaluations/demo', icon: CheckCircle2 },
        { name: 'Profile & Settings', path: '/profile', icon: User },
      ]
    : [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Start Viva Session', path: '/interview/setup', icon: PlayCircle },
        { name: 'Doubt Assistant', path: '/assistant', icon: Bot },
        { name: 'Session History', path: '/history', icon: History },
        { name: 'Answer Evaluator', path: '/evaluations/demo', icon: CheckCircle2 },
        { name: 'Profile & Settings', path: '/profile', icon: User },
      ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64 select-none relative">
      {/* Brand Header with Notification Bell */}
      <div className="flex items-center justify-between p-4 px-5 border-b border-slate-200">
        <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-blue-700 flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-semibold text-sm text-slate-900 tracking-tight block">
              Viva Coach
            </span>
            <p className="text-[11px] text-slate-500">Oral Assessment</p>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          {/* Top Quick Bell Icon */}
          <button
            type="button"
            onClick={() => setShowNotifModal(!showNotifModal)}
            title="Notifications"
            className="relative p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            {unreadCount > 0 ? (
              <BellRing className="w-4 h-4 text-amber-600" />
            ) : (
              <Bell className="w-4 h-4 text-slate-500" />
            )}
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Nav Links */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Workspace
        </p>

        {/* 1. Notifications Menu Item with Unread Counter */}
        <button
          type="button"
          onClick={() => setShowNotifModal(!showNotifModal)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
            showNotifModal
              ? 'bg-blue-50 text-blue-700 font-semibold'
              : unreadCount > 0
              ? 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {unreadCount > 0 ? (
              <BellRing className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <Bell className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="truncate">Notifications</span>
          </div>
          {unreadCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold bg-rose-100 text-rose-700 border border-rose-200">
              {unreadCount}
            </span>
          )}
        </button>

        {/* 2. Main Navigation Links */}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-700' : 'text-slate-400'}`} />
              <span className="truncate">{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* User Info & Logout Footer */}
      <div className="p-3 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-blue-700 text-white flex items-center justify-center shrink-0 font-semibold text-xs uppercase">
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{user?.name || 'User'}</p>
              <p className="text-[11px] text-slate-500 truncate capitalize">
                {user?.role || 'student'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* In-App Notifications Flyout / Modal */}
      {showNotifModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center sm:items-start sm:justify-start sm:left-64 sm:top-12 p-4 bg-slate-900/30 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-xl bg-white border border-slate-200 shadow-xl p-4 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-semibold text-slate-900">Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-700 font-semibold border border-rose-200">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-[11px] text-blue-700 hover:text-blue-800 font-medium"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowNotifModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  <Bell className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                  <p>No notifications yet.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={(e) => handleMarkNotificationRead(n.id, e)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                      !n.is_read
                        ? 'bg-blue-50/60 border-blue-200 hover:border-blue-300'
                        : 'bg-slate-50 border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                      {!n.is_read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-snug">
                      {n.message}
                    </p>
                    <span className="text-[10px] text-slate-400 mt-2 block font-mono">
                      {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Server Config Modal */}
      <ServerConfigModal isOpen={showServerModal} onClose={() => setShowServerModal(false)} />
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar (Full height) */}
      <aside className="hidden md:block shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={onClose}
        >
          <div
            className="w-64 max-w-[80vw] h-full shadow-2xl animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
