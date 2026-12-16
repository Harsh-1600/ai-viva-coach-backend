import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Mail,
  ShieldCheck,
  LogOut,
  Calendar,
  Sparkles,
  BookOpen,
  Award,
  Clock,
  ArrowRight,
  CheckCircle2,
  History,
  PlayCircle,
  BarChart3,
  TrendingUp,
  Compass,
  Layers,
  RefreshCw,
  MessageSquare,
  Bot,
  ClipboardList,
  UploadCloud,
  FileText,
  X,
  Bell,
  BellRing,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { getPerformanceStatistics, getSessionHistory } from '../api/reports';
import { getMyTasks, submitTaskWork, getUserNotifications, markNotificationRead } from '../api/tasks';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Task Submission Modal State
  const [selectedTaskToSubmit, setSelectedTaskToSubmit] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  const [taskSubmitError, setTaskSubmitError] = useState('');
  const [taskSubmitSuccess, setTaskSubmitSuccess] = useState('');

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsData, historyData, myTasksRes, notifRes] = await Promise.all([
        getPerformanceStatistics(),
        getSessionHistory(),
        getMyTasks(),
        getUserNotifications(),
      ]);
      setStats(statsData);
      setSessions(historyData);
      if (myTasksRes && myTasksRes.success) {
        setTasks(myTasksRes.data);
      }
      if (notifRes && notifRes.success && Array.isArray(notifRes.data)) {
        setNotifications(notifRes.data);
      }
    } catch (err) {
      console.error('Error loading dashboard analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkSingleRead = async (id) => {
    const res = await markNotificationRead(id);
    if (res.success) {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    }
  };

  const handleOpenSubmitModal = (task) => {
    setSelectedTaskToSubmit(task);
    setSubmissionText(task.submission_text || '');
    setSubmissionFile(null);
    setTaskSubmitError('');
    setTaskSubmitSuccess('');
  };

  const handleSubmitTaskWork = async (e) => {
    e.preventDefault();
    if (!submissionText.trim() && !submissionFile) {
      setTaskSubmitError('Please enter submission text or attach a file.');
      return;
    }
    setIsSubmittingTask(true);
    setTaskSubmitError('');
    const res = await submitTaskWork(selectedTaskToSubmit.assignment_id, {
      submissionText: submissionText.trim(),
      file: submissionFile,
    });
    setIsSubmittingTask(false);
    if (res.success) {
      setTaskSubmitSuccess('Work submitted successfully! Your teacher has been notified.');
      setTimeout(() => {
        setSelectedTaskToSubmit(null);
        loadDashboardData();
      }, 1200);
    } else {
      setTaskSubmitError(res.error || 'Failed to submit task work.');
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const completedSessions = sessions.filter((s) => s.status === 'completed');
  const inProgressSessions = sessions.filter((s) => s.status === 'in_progress');

  // Prepare chart data for session-over-session progress
  const progressData = (stats?.progress_timeline || []).map((pt, idx) => ({
    name: pt.date || `S#${pt.session_id}`,
    score: Math.round(pt.score),
    topic: pt.topic,
    session_id: pt.session_id,
  }));

  // Prepare chart data for rubric competency profile
  const rubricProfileData = stats?.rubric_profile
    ? [
        { dimension: 'Correctness', score: stats.rubric_profile.technical_correctness, max: 30, scaled: Math.round((stats.rubric_profile.technical_correctness / 30) * 100) },
        { dimension: 'Concepts', score: stats.rubric_profile.conceptual_understanding, max: 25, scaled: Math.round((stats.rubric_profile.conceptual_understanding / 25) * 100) },
        { dimension: 'Completeness', score: stats.rubric_profile.completeness, max: 20, scaled: Math.round((stats.rubric_profile.completeness / 20) * 100) },
        { dimension: 'Clarity', score: stats.rubric_profile.clarity, max: 15, scaled: Math.round((stats.rubric_profile.clarity / 15) * 100) },
        { dimension: 'Relevance', score: stats.rubric_profile.relevance, max: 10, scaled: Math.round((stats.rubric_profile.relevance / 10) * 100) },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      {/* Header Profile Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-sky-500/20 shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  Welcome back, {user?.name || 'Candidate'}!
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Authenticated
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span>{user?.email}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Interactive Viva Ready</span>
                </div>
              </div>

              {/* Quick Actions & Options placed directly on the left */}
              <div className="flex flex-wrap items-center gap-2.5 mt-4">
                <Link
                  to="/interview/setup"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-sky-500/20 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Start New Viva</span>
                </Link>
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800 text-xs font-semibold transition-all"
                >
                  <Bot className="w-3.5 h-3.5 text-sky-400" />
                  <span>Ask AI Assistant</span>
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-xs font-semibold transition-all"
                >
                  <User className="w-3.5 h-3.5 text-sky-400" />
                  <span>View Profile</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-xs font-semibold transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Unread In-App Teacher Notice Banner */}
      {notifications.filter((n) => !n.is_read).length > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-slate-900 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
              <BellRing className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  Teacher Notice ({notifications.filter((n) => !n.is_read).length} Unread)
                </span>
              </div>
              <p className="text-sm font-semibold text-white mt-0.5">
                {notifications.filter((n) => !n.is_read)[0].title}
              </p>
              <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                {notifications.filter((n) => !n.is_read)[0].message}
              </p>
            </div>
          </div>
          <button
            onClick={() => handleMarkSingleRead(notifications.filter((n) => !n.is_read)[0].id)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 shrink-0 transition-colors"
          >
            Mark as Read
          </button>
        </div>
      )}

      {/* Metrics Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Completed Vivas */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed Vivas</span>
            <BookOpen className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {stats?.completed_sessions || completedSessions.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Archived evaluation reports</p>
        </div>

        {/* Questions Answered */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Questions Answered</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {stats?.total_questions_answered || 0}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Evaluated candidate responses</p>
        </div>

        {/* Cumulative Average Score */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Cumulative Average</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-3xl font-extrabold text-emerald-400">
              {stats?.cumulative_average_score !== null && stats?.cumulative_average_score !== undefined
                ? Math.round(stats.cumulative_average_score)
                : 'N/A'}
            </span>
            {stats?.cumulative_average_score && (
              <span className="text-xs text-slate-400 font-medium">/ 100</span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across all completed interviews</p>
        </div>

        {/* Strongest Subject Area */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Top Proficiency</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-base font-bold text-white truncate mt-1.5" title={stats?.strongest_topics?.[0] || 'Exploring Topics'}>
            {stats?.strongest_topics?.[0] || (sessions.length > 0 ? sessions[0].topic : 'No vivas completed')}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Highest proficiency topic</p>
        </div>
      </div>

      {/* Ask AI Assistant Feature Banner */}
      <div className="bg-gradient-to-r from-sky-950/60 via-slate-900 to-indigo-950/60 border border-sky-500/20 rounded-2xl p-6 sm:p-7 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-sky-500/20">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Ask AI Assistant (GPT Tutor)</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  New
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Stuck on a tricky programming concept or preparing for a viva question?
                Ask our patient OpenAI GPT-powered tutor for step-by-step explanations, analogies, and code snippets.
              </p>
            </div>
          </div>
          <Link
            to="/assistant"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold shadow-md shadow-sky-500/20 transition-all shrink-0"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Open Doubt Chat</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Visualizations Section */}
      {completedSessions.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Session-over-Session Progress */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-sky-400" />
                  Session-over-Session Progress
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Overall score trend across completed sessions</p>
              </div>
              <span className="text-xs text-slate-500">Score / 100</span>
            </div>

            {progressData.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={progressData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl shadow-xl text-xs space-y-1">
                              <p className="font-bold text-white">{data.topic}</p>
                              <p className="text-sky-400 font-semibold">Score: {data.score} / 100</p>
                              <p className="text-slate-400">{data.name}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#38bdf8"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#scoreGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
                No timeline data available yet.
              </div>
            )}
          </div>

          {/* Chart 2: 5-Dimension Rubric Skill Profile */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-indigo-400" />
                  Rubric Skill Profile
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Cumulative proficiency across evaluation dimensions</p>
              </div>
              <span className="text-xs text-slate-500">% of Max Score</span>
            </div>

            {rubricProfileData.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rubricProfileData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" domain={[0, 100]} stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis type="category" dataKey="dimension" stroke="#64748b" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                              <p className="font-bold text-white">{data.dimension}</p>
                              <p className="text-indigo-400 font-semibold">Proficiency: {data.scaled}%</p>
                              <p className="text-slate-400">Score: {data.score} / {data.max} pts</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="scaled" radius={[0, 6, 6, 0]}>
                      {rubricProfileData.map((entry, index) => (
                        <Cell
                          key={`dashboard-cell-${index}`}
                          fill={entry.scaled >= 80 ? '#10b981' : entry.scaled >= 60 ? '#6366f1' : '#f59e0b'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
                Complete a session to reveal your skill profile.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Helpful Empty State when no completed interviews exist */
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto text-sky-400">
            <BarChart3 className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white">Visual Analytics Ready</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Complete your first mock interview session to unlock interactive Recharts analytics, 
            score-by-question breakdowns, and cross-session progress tracking.
          </p>
          <div className="pt-2">
            <Link
              to="/interview/setup"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold text-xs shadow-md shadow-sky-500/20 transition-all"
            >
              <span>Start Mock Interview</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* My Assigned Tasks Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">My Assigned Academic Tasks</h2>
            {tasks.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                {tasks.length} Assigned
              </span>
            )}
          </div>
        </div>

        {tasks.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">
            No academic tasks have been assigned by your teachers yet.
          </p>
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => {
              const isDone = t.status === 'completed';
              const isSubmitted = t.status === 'submitted';
              return (
                <div
                  key={t.assignment_id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-white">{t.title}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            t.status === 'completed'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : t.status === 'submitted'
                              ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                              : t.status === 'overdue'
                              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                              : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                          }`}
                        >
                          {t.status}
                        </span>
                        {t.is_overdue && t.status !== 'completed' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/20 text-rose-300">
                            Deadline Expired
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {t.subject} {t.topic ? `• ${t.topic}` : ''} • Instructor: {t.teacher_name}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        Due: {new Date(t.due_date).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenSubmitModal(t)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isDone
                            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isDone ? 'View Evaluation' : isSubmitted ? 'Update Submission' : 'Submit Work'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Instructions */}
                  {t.instructions && (
                    <div className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                      <strong className="text-slate-400 block text-[11px] mb-0.5">Instructions:</strong>
                      {t.instructions}
                    </div>
                  )}

                  {/* Teacher Feedback / Score Banner if completed */}
                  {t.teacher_feedback && (
                    <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-500/30 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-indigo-300">Teacher Evaluation Feedback:</span>
                        {t.grade_score !== null && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                            Score: {t.grade_score}%
                          </span>
                        )}
                      </div>
                      <p className="text-slate-200">{t.teacher_feedback}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Sessions List */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" />
            <h2 className="text-base font-bold text-white">Recent Examination Sessions</h2>
          </div>
          <Link
            to="/history"
            className="text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors"
          >
            View All History →
          </Link>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No interview sessions created yet. Click "Start New Viva" above to begin.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {sessions.slice(0, 5).map((sess) => {
              const isFinished = sess.status === 'completed';
              return (
                <div
                  key={sess.session_id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-white group-hover:text-sky-300 transition-colors">
                        {sess.topic}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-semibold uppercase tracking-wider ${
                          isFinished
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {sess.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span>{sess.subject}</span>
                      <span>•</span>
                      <span>{sess.target_level}</span>
                      {sess.overall_score !== null && (
                        <>
                          <span>•</span>
                          <span className="font-semibold text-emerald-400">
                            Score: {Math.round(sess.overall_score)}/100
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isFinished ? (
                      <Link
                        to={`/report/${sess.session_id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors"
                      >
                        <span>View Report</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <Link
                        to={`/interview/${sess.session_id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30 hover:bg-sky-500/30 transition-colors"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {/* Student Work Submission Modal */}
      {selectedTaskToSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400" />
                <span>Submit Task: {selectedTaskToSubmit.title}</span>
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTaskToSubmit(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {taskSubmitError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
                {taskSubmitError}
              </div>
            )}
            {taskSubmitSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                {taskSubmitSuccess}
              </div>
            )}

            {selectedTaskToSubmit.instructions && (
              <div className="mb-4 p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-300">
                <strong className="text-slate-400 block mb-0.5">Instructions:</strong>
                {selectedTaskToSubmit.instructions}
              </div>
            )}

            <form onSubmit={handleSubmitTaskWork} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Written Submission / Notes
                </label>
                <textarea
                  rows={4}
                  placeholder="Type your explanation, answers, or solution notes here..."
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Attach File (Optional: .pdf, .zip, .png, .txt)
                </label>
                <input
                  type="file"
                  onChange={(e) => setSubmissionFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-500/10 file:text-sky-300 hover:file:bg-sky-500/20 file:cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedTaskToSubmit(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTask}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-sky-500/20 transition-all disabled:opacity-50"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{isSubmittingTask ? 'Submitting...' : 'Confirm Submission'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
