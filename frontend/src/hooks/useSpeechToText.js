import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Supported speech recognition languages with English variants.
 */
export const SUPPORTED_SPEECH_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-AU', label: 'English (Australia)' },
  { code: 'en-CA', label: 'English (Canada)' },
];

/**
 * Combines base text, finalized speech transcript, and interim speech words
 * cleanly with proper single-space boundaries and zero duplication.
 */
export function formatCombinedTranscript(baseText = '', finalText = '', interimText = '') {
  const parts = [];
  const cleanBase = (baseText || '').trim();
  const cleanFinal = (finalText || '').trim();
  const cleanInterim = (interimText || '').trim();

  if (cleanBase) parts.push(cleanBase);
  if (cleanFinal) parts.push(cleanFinal);
  if (cleanInterim) parts.push(cleanInterim);

  return parts.join(' ');
}

/**
 * Dedicated Controller managing the Web Speech Recognition lifecycle,
 * state machine, silence recovery, language switching, and deduplication.
 */
export class SpeechToTextController {
  constructor({
    onTranscriptUpdate,
    onTextReceived,
    defaultLanguage = 'en-US',
    onStateChange,
  } = {}) {
    this.onTranscriptUpdate = onTranscriptUpdate;
    this.onTextReceived = onTextReceived;
    this.onStateChange = onStateChange;
    this.language = defaultLanguage;
    this.isListening = false;
    this.errorMessage = null;
    this.interimTranscript = '';
    this.finalTranscript = '';

    this.recognition = null;
    this.isExplicitStop = false;
    this.baseText = '';
    this.accumulatedFinal = '';
  }

  isSupported() {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
    );
  }

  setLanguage(newLang) {
    this.language = newLang;
    if (this.recognition && this.isListening) {
      try {
        this.recognition.lang = newLang;
      } catch (err) {
        console.warn('Could not update recognition language dynamically:', err);
      }
    }
    this._emitState();
  }

  start(existingBaseText = '') {
    this.errorMessage = null;
    const SpeechRecognition =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      this.errorMessage =
        'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari, or type your answer manually.';
      this._emitState();
      return;
    }

    // Abort previous session if any (Requirement 16)
    this._cleanupRecognition();

    this.baseText = typeof existingBaseText === 'string' ? existingBaseText.trim() : '';
    this.accumulatedFinal = '';
    this.interimTranscript = '';
    this.finalTranscript = '';
    this.isExplicitStop = false;

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = this.language || 'en-US';

      recognition.onstart = () => {
        this.isListening = true;
        this.errorMessage = null;
        this._emitState();
      };

      recognition.onresult = (event) => {
        let currentInstanceFinal = '';
        let currentInstanceInterim = '';

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result && result[0]) {
            const transcript = result[0].transcript || '';
            if (result.isFinal) {
              currentInstanceFinal += transcript + ' ';
            } else {
              currentInstanceInterim += transcript;
            }
          }
        }

        const cleanFinal = currentInstanceFinal.replace(/\s+/g, ' ');
        const cleanInterim = currentInstanceInterim.replace(/\s+/g, ' ');

        this.interimTranscript = cleanInterim;
        this.finalTranscript = formatCombinedTranscript(
          this.accumulatedFinal,
          cleanFinal,
          ''
        );
        this._emitState();

        this._notifyUpdate(this.finalTranscript, cleanInterim, cleanFinal.length > 0);
      };

      recognition.onerror = (event) => {
        const errorType = event.error;

        if (errorType === 'not-allowed' || errorType === 'permission-denied') {
          this.errorMessage =
            'Microphone access was denied. Please allow microphone permissions in your browser address bar to use voice input.';
          this.isListening = false;
          this.interimTranscript = '';
        } else if (errorType === 'audio-capture') {
          this.errorMessage =
            'No microphone was detected. Please ensure a microphone is connected and configured in system settings.';
          this.isListening = false;
          this.interimTranscript = '';
        } else if (errorType === 'network') {
          this.errorMessage =
            'Network connection error during speech recognition. Please check your internet connection or type your answer.';
          this.isListening = false;
          this.interimTranscript = '';
        } else if (errorType === 'no-speech') {
          // Pause silence, keep listening
        } else if (errorType !== 'aborted') {
          this.errorMessage = `Speech recognition notice: ${errorType}. You can continue by typing.`;
          this.isListening = false;
          this.interimTranscript = '';
        }
        this._emitState();
      };

      recognition.onend = () => {
        if (this.isExplicitStop) {
          this.isListening = false;
          this.interimTranscript = '';
          this._emitState();
          return;
        }

        // Automatic silence pause recovery: restart continuous recognition
        if (this.isListening) {
          const currentFinal = (this.finalTranscript || '').trim();
          const pending = (this.interimTranscript || '').trim();
          this.accumulatedFinal = formatCombinedTranscript(
            currentFinal || this.accumulatedFinal,
            pending,
            ''
          );
          this.interimTranscript = '';

          try {
            recognition.start();
          } catch (e) {
            this.isListening = false;
            this.interimTranscript = '';
            this._emitState();
          }
        }
      };

      this.recognition = recognition;
      recognition.start();
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Could not initialize speech recognition.';
      this.isListening = false;
      this._emitState();
    }
  }

  stop() {
    this.isExplicitStop = true;
    this.isListening = false;

    // Preserve any trailing interim words spoken right before stopping (Requirement 14)
    const trailingInterim = (this.interimTranscript || '').trim();
    const currentFinal = (this.finalTranscript || '').trim();

    const mergedFinal = formatCombinedTranscript(
      currentFinal || this.accumulatedFinal,
      trailingInterim,
      ''
    );

    this.accumulatedFinal = mergedFinal;
    this.finalTranscript = mergedFinal;
    this.interimTranscript = '';

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (err) {
        // Recognition may already be stopped
      }
    }

    this._emitState();
    this._notifyUpdate(this.finalTranscript, '', true);
  }

  toggle(existingBaseText = '') {
    if (this.isListening) {
      this.stop();
    } else {
      this.start(existingBaseText);
    }
  }

  clear() {
    this.baseText = '';
    this.accumulatedFinal = '';
    this.interimTranscript = '';
    this.finalTranscript = '';
    this._emitState();

    if (this.onTranscriptUpdate) {
      this.onTranscriptUpdate({
        fullText: '',
        finalText: '',
        interimText: '',
        baseText: '',
        isFinal: true,
      });
    }
    if (this.onTextReceived) {
      this.onTextReceived('');
    }
  }

  clearError() {
    this.errorMessage = null;
    this._emitState();
  }

  destroy() {
    this.isExplicitStop = true;
    this.isListening = false;
    this._cleanupRecognition();
  }

  _cleanupRecognition() {
    if (this.recognition) {
      try {
        this.recognition.onresult = null;
        this.recognition.onerror = null;
        this.recognition.onend = null;
        this.recognition.onstart = null;
        this.recognition.abort();
      } catch (e) {
        // Ignore abort errors during cleanup
      }
      this.recognition = null;
    }
  }

  _notifyUpdate(finalText, interimText, isFinalChunk = false) {
    const full = formatCombinedTranscript(this.baseText, finalText, interimText);
    if (this.onTranscriptUpdate) {
      this.onTranscriptUpdate({
        fullText: full,
        finalText: finalText.trim(),
        interimText: interimText.trim(),
        baseText: this.baseText,
        isFinal: isFinalChunk,
      });
    }
    if (this.onTextReceived && isFinalChunk && finalText.trim()) {
      this.onTextReceived(full);
    }
  }

  _emitState() {
    if (this.onStateChange) {
      this.onStateChange({
        isListening: this.isListening,
        errorMessage: this.errorMessage,
        interimTranscript: this.interimTranscript,
        finalTranscript: this.finalTranscript,
        language: this.language,
      });
    }
  }
}

/**
 * Custom React Hook exposing the SpeechToTextController to React components.
 */
export function useSpeechToText({
  onTranscriptUpdate,
  onTextReceived,
  defaultLanguage = 'en-US',
} = {}) {
  const [state, setState] = useState({
    isListening: false,
    errorMessage: null,
    interimTranscript: '',
    finalTranscript: '',
    language: defaultLanguage,
  });

  const [isSupported, setIsSupported] = useState(false);
  const controllerRef = useRef(null);

  if (!controllerRef.current) {
    controllerRef.current = new SpeechToTextController({
      onTranscriptUpdate,
      onTextReceived,
      defaultLanguage,
      onStateChange: (newState) => {
        setState((prev) => ({ ...prev, ...newState }));
      },
    });
  }

  useEffect(() => {
    controllerRef.current.onTranscriptUpdate = onTranscriptUpdate;
    controllerRef.current.onTextReceived = onTextReceived;
  }, [onTranscriptUpdate, onTextReceived]);

  useEffect(() => {
    setIsSupported(controllerRef.current.isSupported());
    return () => {
      if (controllerRef.current) {
        controllerRef.current.destroy();
      }
    };
  }, []);

  const startListening = useCallback((existingBaseText) => {
    controllerRef.current.start(existingBaseText);
  }, []);

  const stopListening = useCallback(() => {
    controllerRef.current.stop();
  }, []);

  const toggleListening = useCallback((existingBaseText) => {
    controllerRef.current.toggle(existingBaseText);
  }, []);

  const clearTranscript = useCallback(() => {
    controllerRef.current.clear();
  }, []);

  const clearError = useCallback(() => {
    controllerRef.current.clearError();
  }, []);

  const setLanguage = useCallback((newLang) => {
    controllerRef.current.setLanguage(newLang);
  }, []);

  return {
    isListening: state.isListening,
    isSupported,
    errorMessage: state.errorMessage,
    language: state.language,
    setLanguage,
    supportedLanguages: SUPPORTED_SPEECH_LANGUAGES,
    interimTranscript: state.interimTranscript,
    finalTranscript: state.finalTranscript,
    startListening,
    stopListening,
    toggleListening,
    clearTranscript,
    clearError,
  };
}
