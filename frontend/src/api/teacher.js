import { getBackendBaseUrl } from './baseUrl';
import { getToken } from './auth';

/**
 * Teacher Management API Service
 */

function getAuthHeaders(isJson = true) {
  const token = getToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (isJson) {
    headers['Content-Type'] = 'application/json';
    headers['Accept'] = 'application/json';
  }
  return headers;
}

export function extractErrorMessage(detail, fallback = 'Operation failed') {
  if (!detail) return fallback;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => (typeof item === 'object' && item?.msg ? item.msg : JSON.stringify(item)))
      .join('; ');
  }
  if (typeof detail === 'object') {
    return detail.message || detail.error || detail.detail || JSON.stringify(detail);
  }
  return String(detail);
}

/**
 * Retrieves high-level teacher dashboard metrics.
 */
export async function getTeacherStats() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/dashboard/stats`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to fetch dashboard metrics') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error fetching stats' };
  }
}

/**
 * Retrieves the enrolled students list with optional search and sort filters.
 */
export async function getStudentsList(search = '', sortBy = '') {
  try {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (sortBy) params.append('sort_by', sortBy);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/students${qs}`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ([]));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to fetch students') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error fetching students' };
  }
}

/**
 * Retrieves complete detailed performance dossier for a student.
 */
export async function getStudentPerformance(studentId) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/students/${studentId}`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to fetch student details') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error fetching student dossier' };
  }
}

/**
 * Retrieves printable evaluation report payload for a student.
 */
export async function getStudentPrintableReport(studentId) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/students/${studentId}/report`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to generate report') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error generating printable report' };
  }
}

/**
 * Creates an assignment and distributes it to specified students.
 */
export async function createTeacherTask(taskData) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/tasks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(taskData),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to create task') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error creating task' };
  }
}

/**
 * Lists all tasks created by the logged-in teacher.
 */
export async function getTeacherTasks() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/tasks`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ([]));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to fetch tasks') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error fetching tasks' };
  }
}

/**
 * Retrieves task metadata and all assigned student submission statuses.
 */
export async function getTeacherTaskDetail(taskId) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/tasks/${taskId}`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to fetch task details') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error fetching task details' };
  }
}

/**
 * Updates task properties (deadline, priority, instructions).
 */
export async function updateTeacherTask(taskId, updateData) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/tasks/${taskId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to update task') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error updating task' };
  }
}

/**
 * Reviews, scores, and provides feedback for a student assignment.
 */
export async function reviewStudentAssignment(assignmentId, { teacher_feedback, grade_score, status = 'completed' }) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/tasks/assignments/${assignmentId}/review`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ teacher_feedback, grade_score, status }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to submit review') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error submitting review' };
  }
}

/**
 * Triggers automated deadline checks and pending task email reminders.
 */
export async function triggerEmailReminders() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/reminders/run`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to run reminders') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error running reminders' };
  }
}

/**
 * Sends a direct message or general announcement from the teacher to one or all students.
 */
export async function sendTeacherMessage({ student_id = null, title = '', message, notification_type = 'teacher_message' }) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/teacher/messages/send`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        student_id: student_id ? Number(student_id) : null,
        title: title || 'Teacher Notice',
        message,
        notification_type,
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to send message') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error sending message' };
  }
}

