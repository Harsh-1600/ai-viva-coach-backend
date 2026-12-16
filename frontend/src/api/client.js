import { getBackendBaseUrl } from './baseUrl';

/**
 * API client configuration and health check helper.
 */

/**
 * Fetches the backend health check endpoint.
 * @returns {Promise<{healthy: boolean, data?: any, error?: string}>}
 */
export async function checkBackendHealth() {
  try {
    const baseUrl = getBackendBaseUrl();
    const response = await fetch(`${baseUrl}/api/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return {
        healthy: false,
        error: `HTTP Error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();
    return {
      healthy: data.status === 'healthy',
      data,
    };
  } catch (err) {
    return {
      healthy: false,
      error: err instanceof Error ? err.message : 'Unable to connect to backend',
    };
  }
}
