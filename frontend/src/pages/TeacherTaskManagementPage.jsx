import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  ClipboardList,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Eye,
  Calendar,
  User,
  FileText,
  Download,
  Award,
  Sparkles,
  X,
  Bot,
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Alert from '../components/ui/Alert';
import { Card, CardContent } from '../components/ui/Card';
import {
  getTeacherTasks,
  getTeacherTaskDetail,
  createTeacherTask,
  reviewStudentAssignment,
  getStudentsList,
  triggerEmailReminders,
} from '../api/teacher';
import { getBackendBaseUrl } from '../api/baseUrl';

export default function TeacherTaskManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Create Task Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    subject: '',
    topic: '',
    priority: 'medium',
    instructions: '',
    dueDate: '',
    assignedStudentIds: [],
  });

  // Review Submissions Modal State
  const [selectedTaskDetail, setSelectedTaskDetail] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [reviewFormData, setReviewFormData] = useState({});
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Trigger Reminders state
  const [isReminderRunning, setIsReminderRunning] = useState(false);

  const fetchTasksAndStudents = async () => {
    setIsLoading(true);
    setError('');
    const [tasksRes, studentsRes] = await Promise.all([
      getTeacherTasks(),
      getStudentsList(),
    ]);

    if (tasksRes.success) {
      setTasks(tasksRes.data);
    } else {
      setError(tasksRes.error || 'Failed to load teacher tasks.');
    }

    if (studentsRes.success) {
      setStudents(studentsRes.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchTasksAndStudents();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!createForm.title.trim() || !createForm.subject.trim() || !createForm.dueDate) {
      setError('Please provide task title, subject, and a valid due date.');
      return;
    }
    if (createForm.assignedStudentIds.length === 0) {
      setError('Please assign at least one student to this task.');
      return;
    }

    setIsCreating(true);
    setError('');
    const res = await createTeacherTask({
      title: createForm.title.trim(),
      subject: createForm.subject.trim(),
      topic: createForm.topic.trim() || null,
      priority: createForm.priority,
      instructions: createForm.instructions.trim() || null,
      due_date: new Date(createForm.dueDate).toISOString(),
      assigned_student_ids: createForm.assignedStudentIds,
    });
    setIsCreating(false);

    if (res.success) {
      setSuccessMessage('Task successfully created and assigned to students!');
      setShowCreateModal(false);
      setCreateForm({
        title: '',
        subject: '',
        topic: '',
        priority: 'medium',
        instructions: '',
        dueDate: '',
        assignedStudentIds: [],
      });
      fetchTasksAndStudents();
    } else {
      setError(res.error || 'Failed to create task.');
    }
  };

  const handleOpenReview = async (taskId) => {
    setIsLoadingDetail(true);
    setSelectedTaskDetail(null);
    const res = await getTeacherTaskDetail(taskId);
    setIsLoadingDetail(false);
    if (res.success) {
      setSelectedTaskDetail(res.data);
      // Initialize review forms for each assignment
      const initialForm = {};
      res.data.assignments.forEach((a) => {
        initialForm[a.id] = {
          feedback: a.teacher_feedback || '',
          score: a.grade_score ?? '',
          status: a.status === 'completed' ? 'completed' : 'completed',
        };
      });
      setReviewFormData(initialForm);
    } else {
      setError(res.error || 'Failed to load task submission details.');
    }
  };

  const handleSaveReview = async (assignmentId) => {
    const data = reviewFormData[assignmentId] || {};
    setIsSubmittingReview(true);
    setError('');

    const res = await reviewStudentAssignment(assignmentId, {
      teacher_feedback: data.feedback || '',
      grade_score: data.score !== '' ? Number(data.score) : null,
      status: data.status || 'completed',
    });
    setIsSubmittingReview(false);

    if (res.success) {
      setSuccessMessage('Submission review and grade score saved successfully!');
      // Refresh current task detail
      if (selectedTaskDetail) {
        handleOpenReview(selectedTaskDetail.task.id);
      }
      fetchTasksAndStudents();
    } else {
      setError(res.error || 'Failed to save submission review.');
    }
  };

  const handleTriggerReminders = async () => {
    setIsReminderRunning(true);
    const res = await triggerEmailReminders();
    setIsReminderRunning(false);
    if (res.success) {
      setSuccessMessage(
        `Dispatched ${res.data.reminders_dispatched} reminders (${res.data.skipped_due_to_cooldown} skipped on cooldown).`
      );
      fetchTasksAndStudents();
    } else {
      setError(res.error || 'Failed to trigger reminders.');
    }
  };

  const toggleStudentSelection = (studentId) => {
    setCreateForm((prev) => {
      const exists = prev.assignedStudentIds.includes(studentId);
      return {
        ...prev,
        assignedStudentIds: exists
          ? prev.assignedStudentIds.filter((id) => id !== studentId)
          : [...prev.assignedStudentIds, studentId],
      };
    });
  };

  const toggleSelectAllStudents = () => {
    if (createForm.assignedStudentIds.length === students.length) {
      setCreateForm((prev) => ({ ...prev, assignedStudentIds: [] }));
    } else {
      setCreateForm((prev) => ({
        ...prev,
        assignedStudentIds: students.map((s) => s.id),
      }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/teacher/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white font-medium mr-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-indigo-400" />
              <span>Back to Dashboard</span>
            </Link>
            <span className="font-bold text-white tracking-tight text-base sm:text-lg">
              VivaCoach <span className="text-indigo-400 font-semibold">Task Management</span>
            </span>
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
            <Button
              variant="outline"
              size="sm"
              icon={Send}
              onClick={handleTriggerReminders}
              isLoading={isReminderRunning}
              className="text-xs border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10"
            >
              Trigger Reminders
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={PlusCircle}
              onClick={() => setShowCreateModal(true)}
              className="text-xs bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
            >
              Create New Task
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Alerts */}
        {error && (
          <Alert variant="error" onDismiss={() => setError('')} className="mb-6">
            {error}
          </Alert>
        )}
        {successMessage && (
          <Alert variant="success" onDismiss={() => setSuccessMessage('')} className="mb-6">
            {successMessage}
          </Alert>
        )}

        {/* Assigned Tasks Table */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-indigo-400" />
                <span>Assigned Tasks & Assignments</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Track assigned academic tasks, student submission rates, and grade responses.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Task Title & Subject</th>
                  <th className="py-3 px-4 text-center">Priority</th>
                  <th className="py-3 px-4">Deadline</th>
                  <th className="py-3 px-4 text-center">Assigned</th>
                  <th className="py-3 px-4 text-center">Completed</th>
                  <th className="py-3 px-4 text-center">Submitted</th>
                  <th className="py-3 px-4 text-center">Pending</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {isLoading ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-slate-500">
                      Loading assignments...
                    </td>
                  </tr>
                ) : tasks.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-slate-500">
                      No tasks created yet. Click "Create New Task" to assign work to students.
                    </td>
                  </tr>
                ) : (
                  tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-white">{task.title}</p>
                        <p className="text-[11px] text-slate-400">
                          {task.subject} {task.topic ? `• ${task.topic}` : ''}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            task.priority === 'urgent'
                              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                              : task.priority === 'high'
                              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                              : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{new Date(task.due_date).toLocaleDateString()}</span>
                        </div>
                        {task.is_overdue && (
                          <span className="text-[10px] text-rose-400 font-semibold block mt-0.5">
                            Overdue
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold text-white">
                        {task.total_assigned}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold text-emerald-400">
                        {task.completed_count}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold text-sky-400">
                        {task.submitted_count}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold text-amber-400">
                        {task.pending_count}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenReview(task.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-medium transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review Work</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* CREATE TASK MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-400" />
                <span>Create & Assign Academic Task</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Task Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operating Systems Synchronization Viva Practice"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Subject / Course <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Networks"
                    value={createForm.subject}
                    onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Topic / Unit</label>
                  <input
                    type="text"
                    placeholder="e.g. TCP Handshake & Congestion Control"
                    value={createForm.topic}
                    onChange={(e) => setCreateForm({ ...createForm, topic: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Priority</label>
                  <select
                    value={createForm.priority}
                    onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Due Date & Time <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={createForm.dueDate}
                    onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Submission Instructions & Guidelines
                </label>
                <textarea
                  rows={3}
                  placeholder="Detail instructions, expectations, and reference requirements..."
                  value={createForm.instructions}
                  onChange={(e) => setCreateForm({ ...createForm, instructions: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Student Multi-Select Checkboxes */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Assign to Students ({createForm.assignedStudentIds.length} selected){' '}
                    <span className="text-rose-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={toggleSelectAllStudents}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold underline"
                  >
                    {createForm.assignedStudentIds.length === students.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl p-2 space-y-1 divide-y divide-slate-900">
                  {students.map((st) => (
                    <label
                      key={st.id}
                      className="flex items-center gap-2 p-1.5 hover:bg-slate-900 rounded-lg cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={createForm.assignedStudentIds.includes(st.id)}
                        onChange={() => toggleStudentSelection(st.id)}
                        className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="font-medium text-white">{st.name}</span>
                      <span className="text-[11px] text-slate-400 font-mono">({st.email})</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isCreating}
                  className="bg-indigo-600 hover:bg-indigo-500"
                >
                  Publish & Assign Task
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REVIEW SUBMISSIONS MODAL */}
      {selectedTaskDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-400" />
                  <span>Submissions: {selectedTaskDetail.task.title}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Due: {new Date(selectedTaskDetail.task.due_date).toLocaleString()} • {selectedTaskDetail.assignments.length} enrolled student(s)
                </p>
              </div>
              <button
                onClick={() => setSelectedTaskDetail(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {selectedTaskDetail.assignments.map((assignment) => {
                const formData = reviewFormData[assignment.id] || {};
                const isSubmitted = assignment.status === 'submitted' || assignment.status === 'completed';

                return (
                  <div
                    key={assignment.id}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-600/30 text-indigo-300 font-bold flex items-center justify-center text-xs">
                          {assignment.student_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white text-xs">{assignment.student_name}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{assignment.student_email}</p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          assignment.status === 'completed'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : assignment.status === 'submitted'
                            ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                            : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {assignment.status}
                      </span>
                    </div>

                    {/* Student Submission Contents */}
                    {isSubmitted ? (
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 text-xs text-slate-200 space-y-2">
                        <p className="text-[11px] text-slate-400 font-semibold flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-sky-400" />
                          <span>Student Submission ({new Date(assignment.submission_date).toLocaleString()}):</span>
                        </p>
                        {assignment.submission_text && (
                          <p className="whitespace-pre-wrap text-slate-200 bg-slate-950 p-2.5 rounded border border-slate-800">
                            {assignment.submission_text}
                          </p>
                        )}
                        {assignment.submission_file_url && (
                          <a
                            href={`${getBackendBaseUrl()}${assignment.submission_file_url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 underline font-semibold mt-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download / View Submitted File Attachment</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">Work has not been submitted yet.</p>
                    )}

                    {/* Review & Grading Controls */}
                    <div className="pt-2 border-t border-slate-900 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Teacher Evaluation Feedback
                        </label>
                        <input
                          type="text"
                          placeholder="Constructive feedback..."
                          value={formData.feedback || ''}
                          onChange={(e) =>
                            setReviewFormData({
                              ...reviewFormData,
                              [assignment.id]: { ...formData, feedback: e.target.value },
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Score (0-100)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          placeholder="Grade %"
                          value={formData.score ?? ''}
                          onChange={(e) =>
                            setReviewFormData({
                              ...reviewFormData,
                              [assignment.id]: { ...formData, score: e.target.value },
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          isLoading={isSubmittingReview}
                          onClick={() => handleSaveReview(assignment.id)}
                          className="w-full text-xs bg-indigo-600 hover:bg-indigo-500"
                        >
                          Save Grade
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
