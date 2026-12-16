import { getBackendBaseUrl } from './baseUrl';
/**
 * Authentication API Service and Token Management
 */


const TOKEN_KEY = 'viva_auth_token';
const USER_KEY = 'viva_auth_user';

/**
 * Retrieves the stored JWT token from localStorage.
 * @returns {string | null}
 */
export function getToken() {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Saves the JWT token to localStorage.
 * @param {string} token
 */
export function setToken(token) {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

/**
 * Retrieves the cached user object from localStorage.
 * @returns {any | null}
 */
export function getStoredUser() {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Saves the user object to localStorage.
 * @param {any} user
 */
export function setStoredUser(user) {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

/**
 * Clears authentication token and cached user data.
 */
export function clearAuthSession() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

/**
 * Registers a new candidate account.
 * @param {{ name: string, email: string, password: string }} data
 * @returns {Promise<{ success: boolean, data?: any, error?: string }>}
 */
export async function registerUser({ name, email, password }) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = body.detail || (body.errors ? JSON.stringify(body.errors) : `Registration failed (${response.status})`);
      return { success: false, error: typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg) };
    }

    return { success: true, data: body };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error occurred during registration.',
    };
  }
}

/**
 * Authenticates user and stores JWT token and user info.
 * @param {{ email: string, password: string }} data
 * @returns {Promise<{ success: boolean, token?: string, user?: any, error?: string }>}
 */
/**
 * Authenticates user using verified Google ID token credential.
 * @param {string} credential - Google JWT ID Token
 * @returns {Promise<{ success: boolean, token?: string, user?: any, error?: string, conflict?: boolean }>}
 */
export async function loginWithGoogle(credential) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/auth/google`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ credential }),
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = body.detail || `Google authentication failed (${response.status})`;
      return {
        success: false,
        conflict: response.status === 409,
        error: typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg),
      };
    }

    const { access_token, user } = body;
    if (access_token) {
      setToken(access_token);
      if (user) {
        setStoredUser(user);
      }
    }

    return { success: true, token: access_token, user };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error during Google authentication.',
    };
  }
}

/**
 * Registers an authorized teacher account using an invitation code.
 * @param {{ name: string, email: string, password: string, invitation_code: string }} data
 * @returns {Promise<{ success: boolean, data?: any, error?: string }>}
 */
export async function registerTeacher({ name, email, password, invitation_code }) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/auth/register-teacher`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ name, email, password, invitation_code }),
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = body.detail || (body.errors ? JSON.stringify(body.errors) : `Teacher registration failed (${response.status})`);
      return { success: false, error: typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg) };
    }

    return { success: true, data: body };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error occurred during teacher registration.',
    };
  }
}

export async function loginUser({ email, password, role }) {
  try {
    const payload = { email, password };
    if (role) {
      payload.role = role;
    }
    const response = await fetch(`${getBackendBaseUrl()}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = body.detail || `Login failed (${response.status})`;
      return { success: false, error: typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg) };
    }

    const { access_token, user } = body;
    if (access_token) {
      setToken(access_token);
      if (user) {
        setStoredUser(user);
      }
    }

    return { success: true, token: access_token, user };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error occurred during login.',
    };
  }
}

/**
 * Fetches current authenticated user profile from GET /api/auth/me.
 * @returns {Promise<{ success: boolean, user?: any, error?: string }>}
 */
export async function fetchCurrentUser() {
  const token = getToken();
  if (!token) {
    return { success: false, error: 'No token found' };
  }

  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      clearAuthSession();
      return { success: false, error: 'Session expired or invalid token.' };
    }

    if (!response.ok) {
      return { success: false, error: `Failed to load profile (${response.status})` };
    }

    const user = await response.json();
    setStoredUser(user);
    return { success: true, user };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error while fetching profile.',
    };
  }
}

/**
 * Generic authenticated API fetch wrapper.
 * Automatically attaches Bearer token, JSON headers, and parses response or throws Error.
 * @param {string} endpoint
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
export async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const url = endpoint.startsWith('http') ? endpoint : `${getBackendBaseUrl()}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = body.detail || body.message || `Request failed with status ${response.status}`;
    throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
  }

  return body;
}

/**
 * Updates candidate profile details.
 * @param {{ name?: string }} profileData
 */
export async function updateUserProfile(profileData) {
  const updatedUser = await apiFetch('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
  setStoredUser(updatedUser);
  return updatedUser;
}

/**
 * Changes candidate password.
 * @param {{ current_password: string, new_password: string }} passwordData
 */
export async function changePassword(passwordData) {
  return apiFetch('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(passwordData),
  });
}

/**
 * Fetches rich user profile summary with Viva, Interview, AI Chat stats, and recent activity.
 */
export async function fetchUserProfileSummary() {
  return apiFetch('/api/auth/profile-summary', {
    method: 'GET',
  });
}
/**
 * Fetches the authenticated candidate's learning goals.
 */
export async function fetchLearningGoals() {
  return apiFetch('/api/auth/goals', {
    method: 'GET',
  });
}

/**
 * Adds a new learning goal for the candidate.
 * @param {{ title: string, target_date?: string }} goalData
 */
export async function addLearningGoal(goalData) {
  return apiFetch('/api/auth/goals', {
    method: 'POST',
    body: JSON.stringify(goalData),
  });
}

/**
 * Deletes a learning goal.
 * @param {string} goalId
 */
export async function deleteLearningGoal(goalId) {
  return apiFetch(`/api/auth/goals/${goalId}`, {
    method: 'DELETE',
  });
}

/**
 * Toggles a learning goal's completed status.
 * @param {string} goalId
 */
export async function toggleLearningGoal(goalId) {
  return apiFetch(`/api/auth/goals/${goalId}/toggle`, {
    method: 'PATCH',
  });
}

/**
 * Uploads an avatar image file from device/gallery.
 * @param {File} file
 * @returns {Promise<any>}
 */
export async function uploadUserAvatar(file) {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  const formData = new FormData();
  formData.append('file', file);

  const baseUrl = getBackendBaseUrl();
  const response = await fetch(`${baseUrl}/api/auth/avatar`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMsg = body.detail || body.message || `Upload failed with status ${response.status}`;
    throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
  }

  setStoredUser(body);
  return body;
}

