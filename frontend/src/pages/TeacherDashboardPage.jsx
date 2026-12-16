import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  Users,
  UserCheck,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  LogOut,
  Mail,
  Send,
  Eye,
  RefreshCw,
  PlusCircle,
  GraduationCap,
  Sparkles,
  MessageSquare,
  Bot,
  X,
} from 'lucide-react';
import Button from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import { getTeacherStats, getStudentsList, triggerEmailReminders, sendTeacherMessage } from '../api/teacher';

export default function TeacherDashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isReminderRunning, setIsReminderRunning] = useState(false);
  const [reminderResult, setReminderResult] = useState(null);
  const [error, setError] = useState('');

  // Messaging Modal State
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageRecipientId, setMessageRecipientId] = useState('');
  const [messageTitle, setMessageTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [messageType, setMessageType] = useState('teacher_message');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [messageSuccess, setMessageSuccess] = useState('');
  const [messageModalError, setMessageModalError] = useState('');

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError('');
    const [statsRes, studentsRes] = await Promise.all([
      getTeacherStats(),
      getStudentsList(searchQuery, sortBy),
    ]);

    if (statsRes.success) {
      setStats(statsRes.data);
    } else {
      setError(statsRes.error || 'Failed to load teacher stats.');
    }

    if (studentsRes.success) {
      setStudents(studentsRes.data);
    } else {
      setError(studentsRes.error || 'Failed to load students list.');
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, [sortBy]);

  // Handle Search Debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      getStudentsList(searchQuery, sortBy).then((res) => {
        if (res.success) {
          setStudents(res.data);
        }
      });
    }, 300);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleTriggerReminders = async () => {
    setIsReminderRunning(true);
    setReminderResult(null);
    const res = await triggerEmailReminders();
    setIsReminderRunning(false);
    if (res.success) {
      setReminderResult(res.data);
      // Refresh stats
      const statsRes = await getTeacherStats();
      if (statsRes.success) setStats(statsRes.data);
    } else {
      setError(res.error || 'Failed to trigger email reminders.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleOpenMessageModal = (targetStudent = null) => {
    setMessageRecipientId(targetStudent ? String(targetStudent.id) : '');
    setMessageTitle('');
    setMessageBody('');
    setMessageType('teacher_message');
    setMessageSuccess('');
    setMessageModalError('');
    setShowMessageModal(true);
  };

  const handleSendMessageSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = messageTitle.trim() || 'Notice from Educator';
    const trimmedBody = messageBody.trim();

    if (!trimmedBody) {
      setMessageModalError('Please enter the message content.');
      return;
    }

    setIsSendingMessage(true);
    setMessageModalError('');
    setMessageSuccess('');

    const res = await sendTeacherMessage({
      student_id: messageRecipientId ? Number(messageRecipientId) : null,
      title: trimmedTitle,
      message: trimmedBody,
      notification_type: messageType || 'teacher_message',
    });

    setIsSendingMessage(false);
    if (res.success) {
      const successMsg = typeof res.data?.message === 'string' ? res.data.message : 'Message sent successfully!';
      setMessageSuccess(successMsg);
      setTimeout(() => {
        setShowMessageModal(false);
        setMessageSuccess('');
        setMessageTitle('');
        setMessageBody('');
      }, 1500);
    } else {
      const errMsg = typeof res.error === 'string' ? res.error : (res.error?.message || 'Failed to dispatch message.');
      setMessageModalError(errMsg);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight text-base sm:text-lg">
                VivaCoach <span className="text-indigo-400 font-semibold">Teacher Portal</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                Educator Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/assistant"
              className="px-3 py-1.5 rounded-lg bg-sky-950/40 hover:bg-sky-900/60 text-xs font-semibold text-sky-300 border border-sky-500/30 transition-colors flex items-center gap-1.5"
              title="Open AI Academic Doubt Assistant"
            >
              <Bot className="w-3.5 h-3.5 text-sky-400" />
              <span>AI Assistant</span>
            </Link>
            <Link
              to="/teacher/tasks"
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <ClipboardList className="w-3.5 h-3.5 text-indigo-400" />
              <span>Task Management</span>
            </Link>
            <span className="text-xs text-slate-400 hidden md:inline-block">
              Educator: <strong className="text-slate-200">{user?.name}</strong>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              icon={LogOut}
              className="text-xs border-slate-700 hover:bg-slate-800"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Welcome & Quick Action Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <span>Teacher Dashboard</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Monitor student viva performance, assign tasks, and review automated reminder logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenMessageModal(null)}
              icon={MessageSquare}
              className="text-xs border-sky-500/40 text-sky-300 hover:bg-sky-500/10"
            >
              Send Message / Notice
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleTriggerReminders}
              isLoading={isReminderRunning}
              icon={Send}
              className="text-xs border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10"
            >
              Trigger Overdue Reminders
            </Button>

            <Link to="/teacher/tasks">
              <Button
                variant="primary"
                size="sm"
                icon={PlusCircle}
                className="text-xs bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-600/20"
              >
                Assign New Task
              </Button>
            </Link>
          </div>
        </div>

        {error && (
          <Alert variant="error" onDismiss={() => setError('')} className="mb-6">
            {error}
          </Alert>
        )}

        {/* Reminder Result Toast Alert */}
        {reminderResult && (
          <div className="mb-6 p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200 flex items-start justify-between gap-3 animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-indigo-100">
                  Reminder Dispatch Run Complete
                </p>
                <p className="text-slate-300 mt-0.5">
                  Found <strong className="text-white">{reminderResult.overdue_tasks_found}</strong> overdue task assignments.{' '}
                  Dispatched <strong className="text-emerald-400">{reminderResult.reminders_dispatched}</strong> email & in-app reminders.{' '}
                  Skipped <strong className="text-amber-300">{reminderResult.skipped_due_to_cooldown}</strong> (active 24h cooldown).
                </p>
              </div>
            </div>
            <button
              onClick={() => setReminderResult(null)}
              className="text-slate-400 hover:text-white text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* 6 Metric Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4 mb-8">
          {/* Total Students */}
          <Card className="border-slate-800 bg-slate-900/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Students</span>
                <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                  <Users className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white tracking-tight">
                {isLoading ? '...' : (stats?.total_students ?? 0)}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Enrolled candidates</p>
            </CardContent>
          </Card>

          {/* Active Students */}
          <Card className="border-slate-800 bg-slate-900/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Active Students</span>
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <UserCheck className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white tracking-tight">
                {isLoading ? '...' : (stats?.active_students ?? 0)}
              </p>
              <p className="text-[10px] text-emerald-400/90 mt-1">Tested / active this week</p>
            </CardContent>
          </Card>

          {/* Total Tasks */}
          <Card className="border-slate-800 bg-slate-900/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Tasks</span>
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                  <ClipboardList className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white tracking-tight">
                {isLoading ? '...' : (stats?.total_assigned_tasks ?? 0)}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Assignments created</p>
            </CardContent>
          </Card>

          {/* Completed Tasks */}
          <Card className="border-slate-800 bg-slate-900/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Completed</span>
                <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-emerald-400 tracking-tight">
                {isLoading ? '...' : (stats?.completed_tasks ?? 0)}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Reviewed & finalized</p>
            </CardContent>
          </Card>

          {/* Pending Tasks */}
          <Card className="border-slate-800 bg-slate-900/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Pending</span>
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-amber-400 tracking-tight">
                {isLoading ? '...' : (stats?.pending_tasks ?? 0)}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Awaiting completion</p>
            </CardContent>
          </Card>

          {/* Overdue Tasks */}
          <Card className="border-slate-800 bg-slate-900/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Overdue</span>
                <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-rose-400 tracking-tight">
                {isLoading ? '...' : (stats?.overdue_tasks ?? 0)}
              </p>
              <p className="text-[10px] text-rose-400/90 mt-1">Past deadline</p>
            </CardContent>
          </Card>
        </div>

        {/* Students Performance Monitoring Section */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-400" />
                <span>Student Performance Monitoring</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Overview of enrolled students, viva practice activity, and average proficiency scores.
              </p>
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="py-1.5 px-3 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="">Sort By: Default</option>
                <option value="score">Highest Score</option>
                <option value="recent">Recently Registered</option>
                <option value="tasks">Most Tasks Completed</option>
              </select>

              <button
                onClick={fetchDashboardData}
                title="Refresh table"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Student Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Registered</th>
                  <th className="py-3 px-4 text-center">Viva Sessions</th>
                  <th className="py-3 px-4 text-center">Interviews</th>
                  <th className="py-3 px-4 text-center">Avg. Score</th>
                  <th className="py-3 px-4 text-center">Tasks Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {isLoading ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-slate-500">
                      Loading students list...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-slate-500">
                      No students found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  students.map((st) => {
                    const score = st.average_performance_score;
                    let scoreBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400">
                        No tests yet
                      </span>
                    );
                    if (score !== null && score !== undefined) {
                      if (score >= 80) {
                        scoreBadge = (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            {score}%
                          </span>
                        );
                      } else if (score >= 60) {
                        scoreBadge = (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                            {score}%
                          </span>
                        );
                      } else {
                        scoreBadge = (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            {score}%
                          </span>
                        );
                      }
                    }

                    return (
                      <tr key={st.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-sm">
                              {st.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{st.name}</p>
                              <p className="text-[11px] text-slate-400 font-mono">{st.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-slate-400">
                          {new Date(st.registered_at).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>

                        <td className="py-3.5 px-4 text-center font-semibold text-white">
                          {st.total_viva_sessions}
                        </td>

                        <td className="py-3.5 px-4 text-center font-semibold text-white">
                          {st.total_interview_sessions}
                        </td>

                        <td className="py-3.5 px-4 text-center">{scoreBadge}</td>

                        <td className="py-3.5 px-4 text-center">
                          <span className="text-[11px]">
                            <strong className="text-emerald-400">{st.completed_tasks}</strong> done{' '}
                            {st.pending_tasks > 0 && (
                              <span className="text-amber-400 font-medium">/ {st.pending_tasks} pending</span>
                            )}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenMessageModal(st)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600/10 hover:bg-sky-600/20 text-sky-400 hover:text-sky-300 border border-sky-500/30 font-medium transition-colors text-xs mr-2"
                            title={`Send message to ${st.name}`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Message</span>
                          </button>
                          <Link
                            to={`/teacher/students/${st.id}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 font-medium transition-colors text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Dossier</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Send Message Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-slate-100">
            <button
              onClick={() => setShowMessageModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Send Message / Notice</h3>
                <p className="text-xs text-slate-400">
                  Dispatch in-app notifications and announcements directly to student accounts.
                </p>
              </div>
            </div>

            {messageModalError && (
              <Alert variant="error" onDismiss={() => setMessageModalError('')} className="mb-4">
                {messageModalError}
              </Alert>
            )}

            {messageSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{messageSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSendMessageSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Recipient
                </label>
                <select
                  value={messageRecipientId}
                  onChange={(e) => setMessageRecipientId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="">📢 All Enrolled Students (Broadcast Announcement)</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      👤 {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Subject / Title <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={messageTitle}
                  onChange={(e) => setMessageTitle(e.target.value)}
                  placeholder="e.g. Next Viva Topic or Weekly Instructions"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Message Content <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={4}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Type your message, instructions, or viva feedback here..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowMessageModal(false)}
                  className="text-xs border-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSendingMessage}
                  icon={Send}
                  className="text-xs bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500"
                >
                  Send Message
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
