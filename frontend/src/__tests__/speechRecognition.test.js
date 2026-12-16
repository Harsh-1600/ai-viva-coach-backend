import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  SpeechToTextController,
  formatCombinedTranscript,
  SUPPORTED_SPEECH_LANGUAGES,
} from '../hooks/useSpeechToText';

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
    if (this.onstart) {
      this.onstart();
    }
  }

  stop() {
    MockSpeechRecognition.stoppedCount++;
    if (this.onend) {
      this.onend();
    }
  }

  abort() {
    MockSpeechRecognition.abortedCount++;
    if (this.onend) {
      this.onend();
    }
  }

  // Test helper to simulate SpeechRecognitionEvent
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

  simulateError(errorType) {
    if (this.onerror) {
      this.onerror({ error: errorType });
    }
  }

  simulateEnd() {
    if (this.onend) {
      this.onend();
    }
  }
}

MockSpeechRecognition.instances = [];
MockSpeechRecognition.activeInstance = null;
MockSpeechRecognition.abortedCount = 0;
MockSpeechRecognition.stoppedCount = 0;

describe('Speech Recognition & Voice Input Fixes', () => {
  beforeEach(() => {
    if (typeof globalThis.window === 'undefined') {
      globalThis.window = globalThis;
    }
    MockSpeechRecognition.instances = [];
    MockSpeechRecognition.activeInstance = null;
    MockSpeechRecognition.abortedCount = 0;
    MockSpeechRecognition.stoppedCount = 0;
    globalThis.window.SpeechRecognition = MockSpeechRecognition;
    globalThis.window.webkitSpeechRecognition = MockSpeechRecognition;
  });

  afterEach(() => {
    if (globalThis.window) {
      delete globalThis.window.SpeechRecognition;
      delete globalThis.window.webkitSpeechRecognition;
    }
    vi.restoreAllMocks();
  });

  it('1. Speak a short sentence: accurately transcribes without duplicate words or AI replacement', () => {
    const onTranscriptUpdate = vi.fn();
    const controller = new SpeechToTextController({
      onTranscriptUpdate,
      defaultLanguage: 'en-US',
    });

    expect(controller.isSupported()).toBe(true);

    // Start Recording
    controller.start();
    expect(controller.isListening).toBe(true);

    const activeRec = MockSpeechRecognition.activeInstance;
    expect(activeRec).not.toBeNull();
    expect(activeRec.lang).toBe('en-US');

    // Simulate short speech in real-time
    activeRec.simulateResult([
      { transcript: 'Polymorphism allows dynamic method dispatch.', isFinal: true },
    ]);

    expect(controller.finalTranscript).toBe('Polymorphism allows dynamic method dispatch.');
    expect(onTranscriptUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        fullText: 'Polymorphism allows dynamic method dispatch.',
        finalText: 'Polymorphism allows dynamic method dispatch.',
      })
    );

    // Stop recording
    controller.stop();
    expect(controller.isListening).toBe(false);
  });

  it('2. Speak a long technical answer: handles multiple consecutive phrases without losing or repeating text', () => {
    const onTranscriptUpdate = vi.fn();
    const controller = new SpeechToTextController({
      onTranscriptUpdate,
      defaultLanguage: 'en-US',
    });

    controller.start();
    const activeRec = MockSpeechRecognition.activeInstance;

    // Simulate progressive technical answer
    activeRec.simulateResult([
      { transcript: 'In Java, runtime polymorphism is achieved via method overriding.', isFinal: true },
      { transcript: 'The Java Virtual Machine dynamically resolves invocations using vtables.', isFinal: true },
      { transcript: 'Method overloading on the other hand is resolved at compile time.', isFinal: true },
    ]);

    const expectedFull =
      'In Java, runtime polymorphism is achieved via method overriding. ' +
      'The Java Virtual Machine dynamically resolves invocations using vtables. ' +
      'Method overloading on the other hand is resolved at compile time.';

    expect(controller.finalTranscript).toBe(expectedFull);
    expect(onTranscriptUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fullText: expectedFull,
        finalText: expectedFull,
      })
    );
  });

  it('3. Pause while speaking: auto-restarts continuous recognition without losing previously spoken words', () => {
    const onTranscriptUpdate = vi.fn();
    const controller = new SpeechToTextController({
      onTranscriptUpdate,
      defaultLanguage: 'en-US',
    });

    controller.start();
    const firstInstance = MockSpeechRecognition.activeInstance;

    // First sentence spoken
    firstInstance.simulateResult([
      { transcript: 'Virtual memory maps virtual pages to physical frames.', isFinal: true },
    ]);
    expect(controller.finalTranscript).toBe('Virtual memory maps virtual pages to physical frames.');

    // User pauses for 2 seconds -> browser triggers onend
    firstInstance.simulateEnd();

    // Recognition automatically restarted for continuous listening
    expect(controller.isListening).toBe(true);
    const secondInstance = MockSpeechRecognition.activeInstance;

    // User resumes speaking second sentence
    secondInstance.simulateResult([
      { transcript: 'A page fault trap occurs when a page is absent from RAM.', isFinal: true },
    ]);

    const combinedExpected =
      'Virtual memory maps virtual pages to physical frames. ' +
      'A page fault trap occurs when a page is absent from RAM.';

    expect(controller.finalTranscript).toBe(combinedExpected);
  });

  it('4. Stop and restart recording: merges newly spoken sentences with existing text cleanly', () => {
    const onTranscriptUpdate = vi.fn();
    const controller = new SpeechToTextController({ onTranscriptUpdate });

    // Initial recording session with base text
    controller.start('Existing base answer:');

    const firstRec = MockSpeechRecognition.activeInstance;
    firstRec.simulateResult([
      { transcript: 'Deadlock happens when processes block waiting for resources.', isFinal: true },
    ]);

    // Explicit stop
    controller.stop();
    expect(controller.isListening).toBe(false);

    const transcriptAfterFirst = controller.finalTranscript;
    expect(transcriptAfterFirst).toBe('Deadlock happens when processes block waiting for resources.');

    // Restart recording, passing existing text as base
    controller.start(
      'Existing base answer: Deadlock happens when processes block waiting for resources.'
    );

    const secondRec = MockSpeechRecognition.activeInstance;
    secondRec.simulateResult([
      { transcript: 'All four Coffman conditions must hold simultaneously.', isFinal: true },
    ]);

    controller.stop();

    expect(onTranscriptUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fullText:
          'Existing base answer: Deadlock happens when processes block waiting for resources. ' +
          'All four Coffman conditions must hold simultaneously.',
      })
    );
  });

  it('5. Deny microphone permission: sets informative error message and shuts down cleanly', () => {
    const controller = new SpeechToTextController();

    controller.start();
    expect(controller.isListening).toBe(true);

    const rec = MockSpeechRecognition.activeInstance;
    rec.simulateError('not-allowed');

    expect(controller.isListening).toBe(false);
    expect(controller.errorMessage).toContain('Microphone access was denied');
    expect(controller.errorMessage).toContain('allow microphone permissions');
  });

  it('6. Submit an empty transcript / no speech: clears cleanly without error crash', () => {
    const onTranscriptUpdate = vi.fn();
    const controller = new SpeechToTextController({ onTranscriptUpdate });

    controller.start();

    const rec = MockSpeechRecognition.activeInstance;
    rec.simulateError('no-speech');
    controller.stop();

    expect(controller.isListening).toBe(false);
    expect(controller.finalTranscript).toBe('');
    expect(controller.interimTranscript).toBe('');
  });

  it('7. Edit the transcript manually: formatCombinedTranscript maintains manual edits and spacing', () => {
    const formatted = formatCombinedTranscript(
      'TCP uses a three-way handshake: SYN, SYN-ACK, ACK.',
      'It provides reliable ordered delivery.',
      ''
    );
    expect(formatted).toBe(
      'TCP uses a three-way handshake: SYN, SYN-ACK, ACK. It provides reliable ordered delivery.'
    );

    // Empty bases
    expect(formatCombinedTranscript('', 'Hello', '')).toBe('Hello');
    expect(formatCombinedTranscript('Hello', '', '')).toBe('Hello');
  });

  it('8. Language selection: correctly updates recognition.lang across English variants', () => {
    const controller = new SpeechToTextController({ defaultLanguage: 'en-US' });

    expect(controller.language).toBe('en-US');
    expect(SUPPORTED_SPEECH_LANGUAGES.length).toBeGreaterThanOrEqual(4);

    // Switch to English (India)
    controller.setLanguage('en-IN');
    expect(controller.language).toBe('en-IN');

    controller.start();
    expect(MockSpeechRecognition.activeInstance.lang).toBe('en-IN');

    // Switch to English (UK) while active
    controller.setLanguage('en-GB');
    expect(MockSpeechRecognition.activeInstance.lang).toBe('en-GB');
  });

  it('9. Preserves interim transcript when stopping recording abruptly (Requirement 14)', () => {
    const onTranscriptUpdate = vi.fn();
    const controller = new SpeechToTextController({ onTranscriptUpdate });

    controller.start();
    const rec = MockSpeechRecognition.activeInstance;

    // Words spoken as interim that haven't been finalized yet by browser engine
    rec.simulateResult([
      { transcript: 'Thread pools optimize resource allocation', isFinal: false },
    ]);
    expect(controller.interimTranscript).toBe('Thread pools optimize resource allocation');

    // User stops recording immediately
    controller.stop();

    // The interim words must be preserved in the final transcript!
    expect(controller.finalTranscript).toBe('Thread pools optimize resource allocation');
    expect(controller.interimTranscript).toBe('');
    expect(onTranscriptUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fullText: 'Thread pools optimize resource allocation',
        finalText: 'Thread pools optimize resource allocation',
      })
    );
  });

  it('10. Prevents multiple simultaneous recognition sessions (Requirement 16)', () => {
    const controller = new SpeechToTextController();

    controller.start();
    const firstInstance = MockSpeechRecognition.activeInstance;

    // Start again while active
    controller.start();

    expect(MockSpeechRecognition.abortedCount).toBeGreaterThanOrEqual(1);
    expect(MockSpeechRecognition.activeInstance).not.toBe(firstInstance);

    controller.destroy();
    expect(controller.isListening).toBe(false);
  });
});
