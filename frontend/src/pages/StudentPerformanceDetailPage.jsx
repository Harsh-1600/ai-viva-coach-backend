import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  GraduationCap,
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  AlertCircle,
  FileText,
  Printer,
  ClipboardList,
  Sparkles,
  ExternalLink,
  MessageSquare,
  Send,
  CheckCircle2,
  X,
} from 'lucide-react';
import Button from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import { getStudentPerformance, sendTeacherMessage } from '../api/teacher';

export default function StudentPerformanceDetailPage() {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const [dossier, setDossier] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Message Modal State
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [messageSuccess, setMessageSuccess] = useState('');
  const [messageModalError, setMessageModalError] = useState('');

  useEffect(() => {
    async function loadStudent() {
      setIsLoading(true);
      setError('');
      const res = await getStudentPerformance(studentId);
      if (res.success) {
        setDossier(res.data);
      } else {
        setError(res.error || 'Failed to load student performance dossier.');
      }
      setIsLoading(false);
    }
    loadStudent();
  }, [studentId]);

  const handlePrint = () => {
    window.print();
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
      student_id: Number(studentId),
      title: trimmedTitle,
      message: trimmedBody,
      notification_type: 'teacher_message',
    });

    setIsSendingMessage(false);
    if (res.success) {
      const successMsg = typeof res.data?.message === 'string' ? res.data.message : 'Message delivered to student!';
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


  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-400">Loading student performance dossier...</p>
        </div>
      </div>
    );
  }

  if (error || !dossier) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
        <div className="max-w-3xl mx-auto">
          <Link
            to="/teacher/dashboard"
            className="inline-flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300 font-medium mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Teacher Dashboard</span>
          </Link>
          <Alert variant="error">{error || 'Student not found.'}</Alert>
        </div>
      </div>
    );
  }

  const {
    profile,
    viva_stats,
    interview_stats,
    overall_average_score,
    subject_breakdown,
    recent_sessions,
    strengths,
    improvement_areas,
    completed_tasks_count,
    pending_tasks_count,
    previous_reports,
  } = dossier;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16 print:bg-white print:text-black print:pb-0">
      {/* Non-print Top Bar */}
      <div className="print:hidden border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link
            to="/teacher/dashboard"
            className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-white font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-400" />
            <span>Back to Teacher Dashboard</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              variant="outline"
              size="sm"
              icon={MessageSquare}
              onClick={() => {
                setMessageTitle('');
                setMessageBody('');
                setMessageSuccess('');
                setMessageModalError('');
                setShowMessageModal(true);
              }}
              className="text-xs border-sky-500/40 text-sky-300 hover:bg-sky-500/10"
            >
              Send Message
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={Printer}
              onClick={handlePrint}
              className="text-xs border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10"
            >
              Print / Save PDF Dossier
            </Button>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 print:pt-2 print:px-0">
        {/* Printable Header / Profile Summary */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-slate-800 p-6 sm:p-8 mb-8 shadow-xl print:border-black print:bg-white print:p-4 print:shadow-none">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center font-bold text-white text-2xl shadow-lg print:border print:border-black">
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-white print:text-black tracking-tight">
                    {profile.name}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20 print:border-black print:text-black">
                    Student Candidate
                  </span>
                </div>
                <p className="text-xs text-slate-400 print:text-gray-700 font-mono mt-0.5">{profile.email}</p>
                <p className="text-[11px] text-slate-500 print:text-gray-600 mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Enrolled: {new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 print:border-l print:border-black print:pl-4">
              <div className="text-right sm:text-center">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 print:text-gray-700 font-semibold block mb-1">
                  Overall Score
                </span>
                <div className="text-3xl font-extrabold text-indigo-400 print:text-black">
                  {overall_average_score !== null ? `${overall_average_score}%` : 'N/A'}
                </div>
                <span className="text-[10px] text-slate-400 print:text-gray-600">
                  Across all sessions
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Overview Stat Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Viva Sessions */}
          <Card className="border-slate-800 bg-slate-900/60 print:bg-white print:border-gray-300">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 print:text-gray-700 uppercase tracking-wider">Academic Viva Voce</span>
                <GraduationCap className="w-4 h-4 text-sky-400" />
              </div>
              <p className="text-2xl font-bold text-white print:text-black">
                {viva_stats.completed_sessions} <span className="text-xs text-slate-400 font-normal">/ {viva_stats.total_sessions} completed</span>
              </p>
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 print:text-gray-600">Average Viva Score:</span>
                <span className="font-bold text-sky-400 print:text-black">
                  {viva_stats.average_score !== null ? `${viva_stats.average_score}%` : 'No scores'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Technical Interviews */}
          <Card className="border-slate-800 bg-slate-900/60 print:bg-white print:border-gray-300">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 print:text-gray-700 uppercase tracking-wider">Technical Interviews</span>
                <Award className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="text-2xl font-bold text-white print:text-black">
                {interview_stats.completed_sessions} <span className="text-xs text-slate-400 font-normal">/ {interview_stats.total_sessions} completed</span>
              </p>
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 print:text-gray-600">Average Interview Score:</span>
                <span className="font-bold text-indigo-400 print:text-black">
                  {interview_stats.average_score !== null ? `${interview_stats.average_score}%` : 'No scores'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Tasks & Assignments */}
          <Card className="border-slate-800 bg-slate-900/60 print:bg-white print:border-gray-300">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 print:text-gray-700 uppercase tracking-wider">Assigned Tasks</span>
                <ClipboardList className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-emerald-400 print:text-black">
                {completed_tasks_count} <span className="text-xs text-slate-400 font-normal">completed</span>
              </p>
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 print:text-gray-600">Pending Tasks:</span>
                <span className={`font-bold ${pending_tasks_count > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                  {pending_tasks_count} pending
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Subject-Wise Performance Breakdown */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 mb-8 shadow-xl print:bg-white print:border-gray-300 print:shadow-none">
          <h2 className="text-base font-bold text-white print:text-black mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <span>Subject-Wise Performance Breakdown</span>
          </h2>

          {subject_breakdown.length === 0 ? (
            <p className="text-xs text-slate-400 print:text-gray-600">No subject practice sessions recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {subject_breakdown.map((sb) => (
                <div key={sb.subject} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200 print:text-black">{sb.subject}</span>
                    <span className="text-slate-400 print:text-gray-600">
                      {sb.session_count} session{sb.session_count > 1 ? 's' : ''} •{' '}
                      <strong className="text-white print:text-black">{sb.average_score}%</strong>
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 print:border print:border-gray-400">
                    <div
                      className={`h-2 rounded-full ${
                        sb.average_score >= 80
                          ? 'bg-emerald-500'
                          : sb.average_score >= 60
                          ? 'bg-indigo-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(sb.average_score, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Strengths & Improvement Areas Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Strengths */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 print:bg-white print:border-gray-300">
            <h3 className="text-sm font-bold text-emerald-400 print:text-black mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Demonstrated Strengths</span>
            </h3>
            {strengths.length === 0 ? (
              <p className="text-xs text-slate-400 print:text-gray-600">No strengths recorded yet.</p>
            ) : (
              <ul className="space-y-2 text-xs text-slate-300 print:text-black">
                {strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Critical Improvement Areas */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 print:bg-white print:border-gray-300">
            <h3 className="text-sm font-bold text-amber-400 print:text-black mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span>Areas for Improvement</span>
            </h3>
            {improvement_areas.length === 0 ? (
              <p className="text-xs text-slate-400 print:text-gray-600">No weaknesses or misconceptions recorded yet.</p>
            ) : (
              <ul className="space-y-2 text-xs text-slate-300 print:text-black">
                {improvement_areas.map((weak, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-400 shrink-0 mt-0.5">•</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Sessions Table */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 mb-8 print:bg-white print:border-gray-300">
          <h2 className="text-base font-bold text-white print:text-black mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Recent Viva & Interview Sessions</span>
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 print:bg-gray-100 text-slate-400 print:text-gray-700 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800 print:border-gray-300">
                <tr>
                  <th className="py-2.5 px-3">Subject / Topic</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-center">Score</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 print:divide-gray-200 text-slate-300 print:text-black">
                {recent_sessions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-500">
                      No sessions recorded.
                    </td>
                  </tr>
                ) : (
                  recent_sessions.map((s) => (
                    <tr key={s.session_id} className="hover:bg-slate-800/30">
                      <td className="py-3 px-3">
                        <p className="font-semibold text-white print:text-black">{s.subject}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{s.topic}</p>
                      </td>
                      <td className="py-3 px-3 capitalize">
                        {s.mode.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-3 text-slate-400 print:text-gray-600">
                        {new Date(s.started_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 text-center font-bold">
                        {s.score !== null ? (
                          <span className={s.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}>
                            {s.score}%
                          </span>
                        ) : (
                          <span className="text-slate-500">--</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center capitalize">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                          s.status === 'completed'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Direct Message to Student Modal */}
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
                <h3 className="text-base font-bold text-white">Message {profile.name}</h3>
                <p className="text-xs text-slate-400">
                  Send constructive feedback, study guidance, or interview preparation tips directly to this candidate.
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
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                  <span className="font-semibold text-white">{profile.name}</span>
                  <span className="text-slate-500 font-mono">({profile.email})</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Subject / Title <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={messageTitle}
                  onChange={(e) => setMessageTitle(e.target.value)}
                  placeholder="e.g. Feedback on Data Structures Viva"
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
                  placeholder="Provide personalized advice, strengths, or recommendations for next viva..."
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
