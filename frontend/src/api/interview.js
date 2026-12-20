import { getBackendBaseUrl } from './baseUrl';
/**
 * API service for interview sessions, questions, answers, and evaluations.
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

/**
 * Starts a new interview session and retrieves the first question.
 * @param {object} setupData - Session setup parameters
 */
export async function startInterviewSession(setupData) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions/start`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(setupData)
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to start session (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error starting interview.' };
  }
}

/**
 * Extracts text from an uploaded resume or study notes file (.pdf, .txt, .md).
 * @param {File} file
 */
export async function extractDocumentText(file) {
  try {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/extract-document`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: formData
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to extract document (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error uploading document.' };
  }
}

/**
 * Retrieves the current active unanswered question for a session.
 * @param {number|string} sessionId
 */
export async function getCurrentQuestion(sessionId) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions/${sessionId}/current-question`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to fetch question (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error loading question.' };
  }
}

/**
 * Submits an answer for the active question and receives evaluation & follow-up.
 * @param {number|string} sessionId
 * @param {number} questionId
 * @param {string} answerText
 */
export async function submitAnswer(sessionId, questionId, answerText) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions/${sessionId}/answers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        question_id: questionId,
        answer_text: answerText
      })
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to submit answer (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error submitting answer.' };
  }
}

/**
 * Concludes an interview session early or marks it finished.
 * @param {number|string} sessionId
 */
export async function endInterviewSession(sessionId) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions/${sessionId}/end`, {
      method: 'POST',
      headers: getAuthHeaders()
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to end session (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error ending interview.' };
  }
}

/**
 * Retrieves all previous interview sessions for the authenticated user.
 */
export async function getUserSessions() {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to fetch sessions (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error fetching sessions.' };
  }
}

/**
 * Retrieves full details for a session including questions.
 * @param {number|string} sessionId
 */
export async function getSessionDetails(sessionId) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions/${sessionId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to fetch session (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error fetching details.' };
  }
}

/**
 * Directly evaluates a candidate answer against a question using the 100-point rubric.
 * @param {object} evalData - { question_text, topic, difficulty, target_level, interview_type, candidate_answer }
 */
export async function evaluateStandaloneAnswer(evalData) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/evaluate-answer`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(evalData),
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Evaluation failed (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error during evaluation.' };
  }
}

/**
 * Retrieves the saved detailed evaluation and model answer for a specific question.
 * @param {number|string} sessionId
 * @param {number|string} questionId
 */
export async function getQuestionResult(sessionId, questionId) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions/${sessionId}/questions/${questionId}/result`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to fetch question result (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error loading question result.' };
  }
}

/**
 * Retrieves all saved detailed evaluations and model answers for a session.
 * @param {number|string} sessionId
 */
export async function getSessionResults(sessionId) {
  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/interviews/sessions/${sessionId}/results`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.detail || `Failed to fetch session results (${response.status})` };
    }
    return { success: true, data: body };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error loading session results.' };
  }
}


