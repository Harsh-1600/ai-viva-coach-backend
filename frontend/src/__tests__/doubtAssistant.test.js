import { describe, it, expect, vi, beforeEach } from 'vitest';
import { askAssistantDoubt, getAssistantStatus } from '../api/assistant';

describe('Gemini Student Doubt-Clearing Assistant', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Rejects empty or whitespace-only questions without making an API call', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch');
    const res1 = await askAssistantDoubt({ message: '' });
    expect(res1.success).toBe(false);
    expect(res1.error).toContain('Please enter a question');

    const res2 = await askAssistantDoubt({ message: '     ' });
    expect(res2.success).toBe(false);
    expect(res2.error).toContain('Please enter a question');

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('2. Successfully sends student doubt and receives Gemini tutor answer', async () => {
    const mockResponse = {
      success: true,
      answer: '### Polymorphism in Java\nPolymorphism allows objects to be treated as instances of their parent class.',
      model: 'gemini-2.5-flash',
      timestamp: '2026-10-15T12:00:00Z',
    };

    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockResponse,
    });

    const res = await askAssistantDoubt({
      message: 'What is polymorphism in Java?',
      context: 'Java OOP',
    });

    expect(res.success).toBe(true);
    expect(res.data.answer).toContain('Polymorphism in Java');
    expect(res.data.model).toBe('gemini-2.5-flash');
  });

  it('3. Appropriately handles rate limit error (HTTP 429)', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({ detail: 'Gemini service rate limit reached. Please wait a moment.' }),
    });

    const res = await askAssistantDoubt({
      message: 'Explain deadlock conditions again.',
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain('rate limit');
  });

  it('4. Appropriately handles unconfigured service (HTTP 503)', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ detail: 'Google Gemini API key is not configured.' }),
    });

    const res = await askAssistantDoubt({
      message: 'Explain QuickSort time complexity.',
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain('Google Gemini API key is not configured');
  });

  it('5. Handles network disconnection / fetch rejection gracefully', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Failed to fetch'));

    const res = await askAssistantDoubt({
      message: 'How does indexing work in SQL databases?',
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe('Failed to fetch');
  });

  it('6. Sends multi-turn conversation history correctly', async () => {
    let capturedBody = null;
    vi.spyOn(global, 'fetch').mockImplementationOnce(async (url, options) => {
      capturedBody = JSON.parse(options.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          answer: 'Sure! Here is a code example demonstrating that.',
          model: 'gemini-2.5-flash',
          timestamp: '2026-10-15T12:00:00Z',
        }),
      };
    });

    const history = [
      { role: 'user', content: 'What is runtime polymorphism?' },
      { role: 'assistant', content: 'Runtime polymorphism is method overriding resolved dynamically.' },
    ];

    const res = await askAssistantDoubt({
      message: 'Can you give a Java code snippet for this?',
      history,
      context: 'Java Viva',
    });

    expect(res.success).toBe(true);
    expect(capturedBody).not.toBeNull();
    expect(capturedBody.message).toBe('Can you give a Java code snippet for this?');
    expect(capturedBody.history).toHaveLength(2);
    expect(capturedBody.context).toBe('Java Viva');
  });

  it('7. Fetches assistant status successfully', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        status: 'ready',
        provider: 'Google Gemini',
        model: 'gemini-2.5-flash',
        mode: 'simulation',
      }),
    });

    const res = await getAssistantStatus();
    expect(res.success).toBe(true);
    expect(res.data.status).toBe('ready');
    expect(res.data.provider).toBe('Google Gemini');
  });
});
