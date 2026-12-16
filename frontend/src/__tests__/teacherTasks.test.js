import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getTeacherStats,
  getStudentsList,
  getStudentPerformance,
  createTeacherTask,
  getTeacherTasks,
  reviewStudentAssignment,
  triggerEmailReminders,
} from '../api/teacher';
import {
  getMyTasks,
  submitTaskWork,
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../api/tasks';
import { setToken, clearAuthSession } from '../api/auth';

describe('Teacher Management System & Task APIs', () => {
  beforeEach(() => {
    const store = {};
    global.localStorage = {
      getItem: (key) => store[key] || null,
      setItem: (key, val) => {
        store[key] = String(val);
      },
      removeItem: (key) => {
        delete store[key];
      },
      clear: () => {
        for (const k in store) delete store[k];
      },
    };
    clearAuthSession();
    setToken('mock-jwt-token-789');
    vi.restoreAllMocks();
  });

  it('1. Fetches teacher dashboard stats', async () => {
    const mockStats = {
      total_students: 15,
      active_students: 12,
      total_assigned_tasks: 8,
      completed_tasks: 20,
      pending_tasks: 5,
      overdue_tasks: 2,
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockStats,
    });

    const res = await getTeacherStats();
    expect(res.success).toBe(true);
    expect(res.data.total_students).toBe(15);
    expect(res.data.active_students).toBe(12);
  });

  it('2. Lists students with search query', async () => {
    const mockStudents = [
      { id: 1, name: 'Alice Student', email: 'alice@viva.com', completed_tasks: 3 },
    ];

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockStudents,
    });

    const res = await getStudentsList('Alice', 'score');
    expect(res.success).toBe(true);
    expect(res.data).toHaveLength(1);
    expect(res.data[0].name).toBe('Alice Student');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('search=Alice&sort_by=score'),
      expect.any(Object)
    );
  });

  it('3. Fetches student detailed performance dossier', async () => {
    const mockDossier = {
      profile: { id: 5, name: 'Bob Candidate', email: 'bob@candidate.com' },
      overall_average_score: 88.5,
      subject_breakdown: [{ subject: 'Operating Systems', average_score: 92 }],
      strengths: ['Deadlock handling', 'Virtual memory'],
      improvement_areas: ['Page replacement policies'],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockDossier,
    });

    const res = await getStudentPerformance(5);
    expect(res.success).toBe(true);
    expect(res.data.profile.name).toBe('Bob Candidate');
    expect(res.data.overall_average_score).toBe(88.5);
  });

  it('4. Creates and assigns a new task', async () => {
    const taskPayload = {
      title: 'Memory Management Viva',
      subject: 'Operating Systems',
      due_date: '2026-12-01T12:00:00Z',
      assigned_student_ids: [1, 2],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 42, ...taskPayload, total_assigned: 2 }),
    });

    const res = await createTeacherTask(taskPayload);
    expect(res.success).toBe(true);
    expect(res.data.id).toBe(42);
    expect(res.data.total_assigned).toBe(2);
  });

  it('5. Reviews and scores a student submission', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: 10,
        status: 'completed',
        grade_score: 95.0,
        teacher_feedback: 'Well reasoned answers.',
      }),
    });

    const res = await reviewStudentAssignment(10, {
      teacher_feedback: 'Well reasoned answers.',
      grade_score: 95.0,
      status: 'completed',
    });
    expect(res.success).toBe(true);
    expect(res.data.status).toBe('completed');
    expect(res.data.grade_score).toBe(95.0);
  });

  it('6. Triggers automatic email reminders', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        overdue_tasks_found: 3,
        reminders_dispatched: 3,
        skipped_due_to_cooldown: 0,
      }),
    });

    const res = await triggerEmailReminders();
    expect(res.success).toBe(true);
    expect(res.data.reminders_dispatched).toBe(3);
  });

  it('7. Student retrieves assigned tasks via getMyTasks', async () => {
    const mockTasks = [
      {
        assignment_id: 101,
        task_id: 42,
        title: 'Memory Management Viva',
        status: 'assigned',
      },
    ];

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockTasks,
    });

    const res = await getMyTasks();
    expect(res.success).toBe(true);
    expect(res.data).toHaveLength(1);
    expect(res.data[0].assignment_id).toBe(101);
  });

  it('8. Student submits task work with text and file attachment', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: 101,
        status: 'submitted',
        submission_text: 'My solution notes',
      }),
    });

    const mockFile = new Blob(['sample content'], { type: 'text/plain' });
    const res = await submitTaskWork(101, {
      submissionText: 'My solution notes',
      file: mockFile,
    });
    expect(res.success).toBe(true);
    expect(res.data.status).toBe('submitted');
  });

  it('9. Fetches and marks in-app notifications', async () => {
    const mockNotifs = [
      { id: 1, title: 'Task Assigned', is_read: false },
      { id: 2, title: 'Teacher Feedback', is_read: true },
    ];

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockNotifs,
    });

    const res = await getUserNotifications();
    expect(res.success).toBe(true);
    expect(res.data).toHaveLength(2);

    // Mark single notification read
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ message: 'Notification marked as read.' }),
    });

    const markRes = await markNotificationRead(1);
    expect(markRes.success).toBe(true);

    // Mark all read
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ message: 'Marked 1 notifications as read.' }),
    });

    const markAllRes = await markAllNotificationsRead();
    expect(markAllRes.success).toBe(true);
  });
});
