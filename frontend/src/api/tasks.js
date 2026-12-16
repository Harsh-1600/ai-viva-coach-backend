import { getBackendBaseUrl } from './baseUrl';
import { getToken } from './auth';
import { extractErrorMessage } from './teacher';

/**
 * Student Tasks and In-App Notifications API Service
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

/**
 * Retrieves all tasks assigned to the authenticated student.
 */
export async function getMyTasks() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/tasks/my-tasks`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ([]));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to fetch assigned tasks') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error fetching tasks' };
  }
}

/**
 * Submits student work with optional submission text and file upload attachment.
 * Uses multipart/form-data.
 */
export async function submitTaskWork(assignmentId, { submissionText, file }) {
  try {
    const token = getToken();
    const formData = new FormData();
    if (submissionText) {
      formData.append('submission_text', submissionText);
    }
    if (file) {
      formData.append('file', file);
    }

    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${getBackendBaseUrl()}/api/tasks/${assignmentId}/submit`, {
      method: 'POST',
      headers,
      body: formData,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to submit task work') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error submitting work' };
  }
}

/**
 * Retrieves the logged-in user's recent in-app notifications.
 */
export async function getUserNotifications() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/notifications`, {
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ([]));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to fetch notifications') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error fetching notifications' };
  }
}

/**
 * Marks a single in-app notification as read.
 */
export async function markNotificationRead(notificationId) {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to update notification') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error updating notification' };
  }
}

/**
 * Marks all pending in-app notifications as read.
 */
export async function markAllNotificationsRead() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/notifications/read-all`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: extractErrorMessage(body.detail, 'Failed to mark notifications read') };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err.message || 'Network error updating notifications' };
  }
}
