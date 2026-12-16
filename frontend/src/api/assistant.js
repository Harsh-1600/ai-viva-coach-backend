import { getBackendBaseUrl } from './baseUrl';
/**
 * API client module for Gemini Student Doubt-Clearing Assistant.
 */

import { getToken } from './auth';



function getAuthHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

function extractErrorMessage(detail, fallback) {
  if (!detail) return fallback;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => (typeof item === 'object' && item?.msg ? item.msg : JSON.stringify(item))).join('; ');
  }
  if (typeof detail === 'object' && detail.message) {
    return String(detail.message);
  }
  return fallback;
}

/**
 * Sends a doubt, question, or follow-up to the Gemini AI Academic Tutor.
 *
 * @param {object} params
 * @param {string} params.message - The student's question or doubt.
 * @param {Array<{role: string, content: string}>} [params.history] - Prior conversation messages.
 * @param {string} [params.context] - Optional academic viva topic or question context.
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function askAssistantDoubt({ message, history = [], context = null }) {
  if (!message || !message.trim()) {
    return {
      success: false,
      error: 'Please enter a question or doubt before sending.'
    };
  }

  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/assistant/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        message: message.trim(),
        history,
        context
      })
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const fallback =
        response.status === 429
          ? 'Gemini rate limit exceeded. Please wait a moment and try again.'
          : response.status === 503
          ? 'Gemini assistant is not configured with an API key.'
          : response.status === 504
          ? 'Gemini assistant request timed out. Please try again.'
          : `Assistant error (${response.status})`;
      const errorMsg = extractErrorMessage(body.detail, fallback);
      return { success: false, error: errorMsg };
    }

    return { success: true, data: body };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error communicating with AI Assistant.'
    };
  }
}

/**
 * Fetches the configuration and readiness status of the Gemini assistant.
 *
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getAssistantStatus() {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/assistant/status`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        success: false,
        error: extractErrorMessage(body.detail, `Failed to fetch assistant status (${response.status})`)
      };
    }

    return { success: true, data: body };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error checking assistant status.'
    };
  }
}

/**
 * Asks Gemini for further explanation regarding a specific question and model answer.
 *
 * @param {object} params
 * @param {string} params.question_text
 * @param {string} [params.topic]
 * @param {string} [params.candidate_answer]
 * @param {string} [params.correct_answer]
 * @param {string} [params.doubt_query]
 * @param {Array} [params.history]
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function explainEvaluatedQuestion({
  question_text,
  topic = '',
  candidate_answer = '',
  correct_answer = '',
  doubt_query = '',
  history = []
}) {
  if (!question_text || !question_text.trim()) {
    return { success: false, error: 'Question text is required.' };
  }

  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/assistant/explain-question`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        question_text: question_text.trim(),
        topic,
        candidate_answer,
        correct_answer,
        doubt_query,
        history
      })
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        success: false,
        error: extractErrorMessage(body.detail, `Failed to get explanation (${response.status})`)
      };
    }

    return { success: true, data: body };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error communicating with AI Assistant.'
    };
  }
}

