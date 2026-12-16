import { getBackendBaseUrl } from './baseUrl';
import { apiFetch } from './auth';

/**
 * Generates or regenerates a comprehensive performance report for an interview session.
 * @param {number|string} sessionId
 * @returns {Promise<Object>}
 */
export async function generateSessionReport(sessionId) {
  return apiFetch(`/api/reports/sessions/${sessionId}`, {
    method: 'POST',
  });
}

/**
 * Retrieves the performance report for a specific session.
 * @param {number|string} sessionId
 * @returns {Promise<Object>}
 */
export async function getSessionReport(sessionId) {
  return apiFetch(`/api/reports/sessions/${sessionId}`, {
    method: 'GET',
  });
}

/**
 * Retrieves the authenticated candidate's interview session history.
 * @returns {Promise<Array>}
 */
export async function getSessionHistory() {
  return apiFetch('/api/reports/history', {
    method: 'GET',
  });
}

/**
 * Retrieves the candidate's cross-session performance statistics and progression timeline.
 * @returns {Promise<Object>}
 */
export async function getPerformanceStatistics() {
  return apiFetch('/api/reports/statistics', {
    method: 'GET',
  });
}
