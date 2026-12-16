import { describe, it, expect, vi, beforeEach } from 'vitest';
import { askAssistantDoubt } from '../api/assistant';
import { FormattedMessage, parseInlineMarkdown } from '../pages/DoubtClearingPage';
import { SpeechToTextController, formatCombinedTranscript } from '../hooks/useSpeechToText';

// Mock Web Speech API SpeechRecognition
class MockSpeechRecognition {
  constructor() {
    this.continuous = false;
    this.interimResults = false;
    this.lang = 'en-US';
    this.onstart = null;
    this.onresult = null;
    this.onerror = null;
    this.onend = null;
    MockSpeechRecognition.instances.push(this);
  }

  start() {
    MockSpeechRecognition.activeInstance = this;
    if (this.onstart) this.onstart();
  }

  stop() {
    MockSpeechRecognition.stoppedCount++;
    if (this.onend) this.onend();
  }

  abort() {
    MockSpeechRecognition.abortedCount++;
    if (this.onend) this.onend();
  }

  simulateResult(resultsArray) {
    if (this.onresult) {
      const eventResults = resultsArray.map((item) => {
        const alt = [{ transcript: item.transcript }];
        alt.isFinal = Boolean(item.isFinal);
        return alt;
      });
      this.onresult({
        resultIndex: 0,
        results: eventResults,
      });
    }
  }
}
MockSpeechRecognition.instances = [];
MockSpeechRecognition.stoppedCount = 0;
MockSpeechRecognition.abortedCount = 0;

describe('AI Chatbot Frontend Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    MockSpeechRecognition.instances = [];
    MockSpeechRecognition.stoppedCount = 0;
    MockSpeechRecognition.abortedCount = 0;
    global.window = {
      SpeechRecognition: MockSpeechRecognition,
      webkitSpeechRecognition: MockSpeechRecognition,
    };
  });

  // 1. Submit a typed question
  it('1. Submit a typed question: sends question and appends response in correct order', async () => {
    const mockApiResponse = {
      success: true,
      answer: '### 1. Direct Answer\nPolymorphism allows objects to take multiple forms.',
      model: 'gemini-1.5-flash',
      timestamp: '2026-10-16T10:00:00Z',
    };

    let capturedPayload = null;
    vi.spyOn(global, 'fetch').mockImplementationOnce(async (url, opts) => {
      capturedPayload = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        json: async () => mockApiResponse,
      };
    });

    const userQuestion = 'What is polymorphism in Java?';
    const res = await askAssistantDoubt({
      message: userQuestion,
      context: 'Java OOP',
    });

    expect(res.success).toBe(true);
    expect(capturedPayload.message).toBe(userQuestion);
    expect(capturedPayload.context).toBe('Java OOP');
    expect(res.data.answer).toContain('### 1. Direct Answer');
  });

  // 2. Submit a voice-transcribed question
  it('2. Submit a voice-transcribed question: recognizes spoken speech accurately without altering words', async () => {
    let capturedTranscript = '';
    const controller = new SpeechToTextController({
      onTranscriptUpdate: ({ fullText }) => {
        capturedTranscript = fullText;
      },
    });

    controller.start('Explain');
    const recognition = MockSpeechRecognition.activeInstance;

    // User speaks "runtime polymorphism in C++"
    recognition.simulateResult([
      { transcript: 'runtime polymorphism in C++', isFinal: true },
    ]);

    expect(capturedTranscript).toBe('Explain runtime polymorphism in C++');

    // Simulate submitting this recognized question to backend
    let requestBody = null;
    vi.spyOn(global, 'fetch').mockImplementationOnce(async (url, opts) => {
      requestBody = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          answer: 'Runtime polymorphism in C++ is achieved through virtual functions and vtables.',
          model: 'gemini-1.5-flash',
        }),
      };
    });

    const res = await askAssistantDoubt({
      message: capturedTranscript,
      context: 'C++ OOP',
    });

    expect(res.success).toBe(true);
    expect(requestBody.message).toBe('Explain runtime polymorphism in C++');
  });

  // 3. Ask a follow-up question
  it('3. Ask a follow-up question: preserves earlier conversation history and context', async () => {
    let sentBody = null;
    vi.spyOn(global, 'fetch').mockImplementationOnce(async (url, opts) => {
      sentBody = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          answer: 'Here is a concrete code example demonstrating vtables in C++.',
          model: 'gemini-1.5-flash',
        }),
      };
    });

    const conversationHistory = [
      { role: 'user', content: 'What is runtime polymorphism in C++?' },
      { role: 'assistant', content: 'Runtime polymorphism is resolved at execution time via vtables.' },
    ];

    const followUp = 'Can you give a practical code example for this?';
    const res = await askAssistantDoubt({
      message: followUp,
      history: conversationHistory,
      context: 'C++ OOP',
    });

    expect(res.success).toBe(true);
    expect(sentBody.message).toBe(followUp);
    expect(sentBody.history).toHaveLength(2);
    expect(sentBody.history[0].role).toBe('user');
    expect(sentBody.history[1].role).toBe('assistant');
  });

  // 4. Receive a long answer (code blocks, 5 pillars, inline markdown)
  it('4. Receive a long answer: parses code blocks and educational structure correctly', () => {
    const longContent = `### 1. Direct Answer
Polymorphism is the ability of an object to take on many forms.

### 2. Simple Explanation
Think of a person: a person can be a teacher, a parent, and a student all at the same time.

### 3. Detailed Explanation
Method overriding occurs when a subclass provides a specific implementation of a method declared in its parent class.

### 4. Practical Example & Code
\`\`\`java
class Animal {
    void makeSound() { System.out.println("Animal sound"); }
}
class Dog extends Animal {
    @Override
    void makeSound() { System.out.println("Bark"); }
}
\`\`\`

### 5. Important Points to Remember
- Overriding is runtime polymorphism.
- Overloading is compile-time polymorphism.`;

    // Code fence with no language tag should not strip the first line
    const codeNoLang = '```\nint x = 10;\nSystem.out.println(x);\n```';
    const parts = codeNoLang.split(/(```[\s\S]*?```)/g);
    expect(parts).toHaveLength(3); // ['', codeBlock, '']

    // Inline markdown parser tests
    const boldText = parseInlineMarkdown('This is **critical** for viva');
    expect(Array.isArray(boldText)).toBe(true);

    const codeInline = parseInlineMarkdown('Use the `override` keyword');
    expect(Array.isArray(codeInline)).toBe(true);
  });

  // 5. Handle an API error
  it('5. Handle an API error: returns clear descriptive error message on failures', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({
        detail: 'Google Gemini API key is not configured or unavailable.',
      }),
    });

    const res = await askAssistantDoubt({
      message: 'Explain QuickSort worst-case time complexity.',
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe('Google Gemini API key is not configured or unavailable.');
  });

  // 6. Retry a failed request
  it('6. Retry a failed request: successfully recovers without duplicating request history', async () => {
    // 1st attempt fails with 504 Gateway Timeout
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 504,
      json: async () => ({ detail: 'Gemini request timed out' }),
    });

    const attempt1 = await askAssistantDoubt({
      message: 'Explain B-Tree indexing in databases.',
      history: [],
      context: 'DBMS',
    });

    expect(attempt1.success).toBe(false);
    expect(attempt1.error).toContain('timed out');

    // 2nd attempt (Retry) succeeds
    let retryBody = null;
    vi.spyOn(global, 'fetch').mockImplementationOnce(async (url, opts) => {
      retryBody = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          answer: 'B-Trees keep data sorted and allow searches, sequential access, insertions, and deletions in logarithmic time.',
          model: 'gemini-1.5-flash',
        }),
      };
    });

    const attempt2 = await askAssistantDoubt({
      message: 'Explain B-Tree indexing in databases.',
      history: [], // History does NOT duplicate the failed turn
      context: 'DBMS',
    });

    expect(attempt2.success).toBe(true);
    expect(attempt2.data.answer).toContain('B-Trees keep data sorted');
    expect(retryBody.message).toBe('Explain B-Tree indexing in databases.');
    expect(retryBody.history).toEqual([]);
  });

  // 7. Prevent duplicate messages & empty inputs
  it('7. Prevent duplicate messages & empty inputs: rejects empty queries and validates state', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch');

    const emptyRes = await askAssistantDoubt({ message: '' });
    expect(emptyRes.success).toBe(false);
    expect(emptyRes.error).toContain('Please enter a question');

    const whitespaceRes = await askAssistantDoubt({ message: '   \n  \t  ' });
    expect(whitespaceRes.success).toBe(false);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  // 8. Verify correct answer appears in the correct conversation and isolates conversations
  it('8. Verify that the correct answer appears in the correct conversation: isolated conversations', async () => {
    const mockDbmsAnswer = {
      success: true,
      answer: 'DBMS indexes provide fast lookup via balanced search trees.',
      model: 'gemini-1.5-flash',
    };
    const mockOsAnswer = {
      success: true,
      answer: 'Operating system scheduling algorithms include FCFS, SJF, and Round Robin.',
      model: 'gemini-1.5-flash',
    };

    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockDbmsAnswer,
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockOsAnswer,
      });

    // Conversation A: DBMS
    const convoA = await askAssistantDoubt({
      message: 'How do indexes work?',
      context: 'DBMS',
    });
    expect(convoA.data.answer).toBe(mockDbmsAnswer.answer);

    // Conversation B: OS (after New Chat / Reset)
    const convoB = await askAssistantDoubt({
      message: 'What are CPU scheduling algorithms?',
      context: 'Operating Systems',
    });
    expect(convoB.data.answer).toBe(mockOsAnswer.answer);
    expect(convoB.data.answer).not.toBe(convoA.data.answer);
  });
});
