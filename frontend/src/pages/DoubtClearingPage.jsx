import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  Trash2,
  Sparkles,
  Bot,
  User,
  Copy,
  Check,
  AlertCircle,
  RefreshCw,
  Lightbulb,
  GraduationCap,
  BookOpen,
  ArrowLeft,
  Mic,
  MicOff,
  RotateCcw,
  Plus,
  Globe,
} from 'lucide-react';
import { askAssistantDoubt, getAssistantStatus } from '../api/assistant';
import { useSpeechToText, SUPPORTED_SPEECH_LANGUAGES } from '../hooks/useSpeechToText';
import { useAuth } from '../context/AuthContext';

// Topic contexts students can select or toggle
const TOPIC_PRESETS = [
  'General Learning & Education (All Topics)',
  'Programming & Computer Science',
  'Mathematics & Science',
  'Study Planning & Exam Preparation',
  'Placements & Career Guidance',
  'Language & Communication',
  'Technical Viva & Mock Interview',
];

// Starter prompt inspirations
const STARTER_PROMPTS = [
  {
    topic: 'Programming',
    title: 'Java Inheritance & OOP',
    prompt: 'Explain Java inheritance. How do subclassing, the super keyword, and method overriding work with a code example?',
  },
  {
    topic: 'Communication',
    title: 'Improving English Speaking',
    prompt: 'How can I improve my English speaking, vocabulary, and communication confidence for daily studies and interviews?',
  },
  {
    topic: 'Exam Strategy',
    title: 'Custom Study Timetable',
    prompt: 'Create a balanced daily study timetable for my upcoming exams using the Pomodoro technique and active recall.',
  },
  {
    topic: 'General Science',
    title: 'Photosynthesis in Simple English',
    prompt: 'Explain photosynthesis in simple English with a clear analogy and why it is crucial for life on Earth.',
  },
];

/**
 * Formats a block of text into structured elements (headings, code blocks, lists, bold).
 */
export function FormattedMessage({ content }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopy = (codeText, idx) => {
    try {
      navigator.clipboard.writeText(codeText);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      // Clipboard write fallback
    }
  };

  if (!content) return null;

  // Split on code fences ```lang ... ```
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-xs leading-relaxed text-slate-200">
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          // Parse code fence safely without swallowing first code line
          const match = part.match(/^```([a-zA-Z0-9_+-]*)\r?\n([\s\S]*?)```$/);
          let lang = '';
          let code = '';

          if (match) {
            lang = (match[1] || '').trim();
            code = match[2];
          } else {
            const inner = part.slice(3, -3);
            const firstNewline = inner.indexOf('\n');
            if (firstNewline !== -1) {
              const possibleLang = inner.slice(0, firstNewline).trim();
              if (/^[a-zA-Z0-9_+-]+$/.test(possibleLang)) {
                lang = possibleLang;
                code = inner.slice(firstNewline + 1);
              } else {
                code = inner;
              }
            } else {
              code = inner;
            }
          }

          return (
            <div
              key={index}
              className="my-3 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 font-mono text-[11px]"
            >
              <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-slate-400">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                  {lang || 'code'}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(code, index)}
                  className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-white transition-colors"
                  title="Copy code to clipboard"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 overflow-x-auto text-sky-200 leading-snug font-mono whitespace-pre">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        // Regular text block: split by newlines and parse markdown elements
        const lines = part.split('\n');
        return (
          <div key={index} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1.5" />;

              // Horizontal divider
              if (trimmed === '---' || trimmed === '***') {
                return <hr key={lIdx} className="my-2 border-slate-800/80" />;
              }

              // Blockquotes
              if (trimmed.startsWith('> ')) {
                return (
                  <div
                    key={lIdx}
                    className="border-l-2 border-sky-400 pl-3 py-1 bg-sky-950/20 text-slate-300 italic text-[11px] rounded-r my-1"
                  >
                    {parseInlineMarkdown(trimmed.slice(2))}
                  </div>
                );
              }

              // Headings
              if (trimmed.startsWith('#### ')) {
                return (
                  <h4 key={lIdx} className="text-xs font-bold text-sky-300 pt-2 pb-0.5">
                    {parseInlineMarkdown(trimmed.replace('#### ', ''))}
                  </h4>
                );
              }
              if (trimmed.startsWith('### ')) {
                const headingText = trimmed.replace('### ', '');
                // Check if this matches one of the 5 educational pillars
                const isEducationalPillar = /^\d+\.\s+(Direct Answer|Simple Explanation|Detailed Explanation|Practical Example|Important Points)/i.test(headingText);
                return (
                  <div key={lIdx} className="pt-3 pb-1 border-b border-slate-800/80">
                    <h3 className={`text-sm font-bold flex items-center gap-2 ${isEducationalPillar ? 'text-sky-300' : 'text-white'}`}>
                      {parseInlineMarkdown(headingText)}
                    </h3>
                  </div>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h2 key={lIdx} className="text-sm font-extrabold text-white pt-3 pb-1">
                    {parseInlineMarkdown(trimmed.replace('## ', ''))}
                  </h2>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h1 key={lIdx} className="text-base font-extrabold text-white pt-3 pb-1">
                    {parseInlineMarkdown(trimmed.replace('# ', ''))}
                  </h1>
                );
              }

              // Bullet points
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-2">
                    <span className="text-sky-400 text-sm leading-none mt-0.5">•</span>
                    <span className="text-slate-200">{parseInlineMarkdown(trimmed.slice(2))}</span>
                  </div>
                );
              }

              // Numbered lists
              const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
              if (numMatch) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-2">
                    <span className="text-indigo-400 font-bold text-[11px] min-w-[16px]">{numMatch[1]}.</span>
                    <span className="text-slate-200">{parseInlineMarkdown(numMatch[2])}</span>
                  </div>
                );
              }

              // Normal paragraph line
              return (
                <p key={lIdx} className="text-slate-200">
                  {parseInlineMarkdown(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Inline markdown parser: **bold**, *italic*, `inline code`.
 */
export function parseInlineMarkdown(text) {
  if (!text) return '';
  const parts = [];
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={match.index} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={match.index} className="italic text-slate-300">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={match.index}
          className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-mono text-[11px] border border-slate-700/60"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}


function recordAiChatActivity(userId, topic, queryText) {
  try {
    const key = `viva_ai_chat_activity_${userId || 'guest'}`;
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : { count: 0, topics: [], queries: [] };
    data.count = (data.count || 0) + 1;
    const cleanTopic = topic || 'General Education';
    if (!data.topics) data.topics = [];
    if (!data.topics.includes(cleanTopic)) {
      data.topics.unshift(cleanTopic);
      if (data.topics.length > 6) data.topics.pop();
    }
    data.queries = data.queries || [];
    data.queries.unshift({
      text: (queryText || '').slice(0, 120),
      topic: cleanTopic,
      timestamp: new Date().toISOString(),
    });
    if (data.queries.length > 25) data.queries.pop();
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

export default function DoubtClearingPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedContext, setSelectedContext] = useState(TOPIC_PRESETS[0]);
  const [customContext, setCustomContext] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [assistantStatus, setAssistantStatus] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [lastFailedRequest, setLastFailedRequest] = useState(null);
  const [preferredSpeechLang, setPreferredSpeechLang] = useState('en-US');

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const isSubmittingRef = useRef(false);

  // Speech to text integration
  const handleTranscriptUpdate = useCallback(({ fullText }) => {
    setInputValue(fullText);
  }, []);

  const {
    isListening,
    isSupported: isSpeechSupported,
    errorMessage: speechError,
    language: activeSpeechLanguage,
    setLanguage: setActiveSpeechLanguage,
    supportedLanguages,
    startListening,
    stopListening,
    toggleListening,
    clearTranscript: clearSpeechTranscript,
    clearError: clearSpeechError,
  } = useSpeechToText({
    onTranscriptUpdate: handleTranscriptUpdate,
    defaultLanguage: preferredSpeechLang,
  });

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  // Load assistant configuration status on mount
  useEffect(() => {
    let isMounted = true;
    async function checkStatus() {
      const res = await getAssistantStatus();
      if (isMounted && res.success) {
        setAssistantStatus(res.data);
      }
    }
    checkStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync speech language change
  const handleSpeechLanguageChange = (e) => {
    const newLang = e.target.value;
    setPreferredSpeechLang(newLang);
    setActiveSpeechLanguage(newLang);
  };

  // Toggle voice recognition
  const handleToggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      clearSpeechError();
      toggleListening(inputValue);
    }
  };

  /**
   * Submits a question (either typed or voice-transcribed).
   * Prevents duplicate requests and guards against stale state closures.
   */
  const handleSendMessage = async (textToSend) => {
    if (isSubmittingRef.current || isSending) return;

    const text = (typeof textToSend === 'string' ? textToSend : inputValue).trim();
    if (!text) return;

    // If microphone is actively listening, stop recording now
    if (isListening) {
      stopListening();
    }

    isSubmittingRef.current = true;
    setIsSending(true);
    setErrorMessage(null);

    const userMsgId = `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const userMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'success',
    };

    // Functional state update avoids stale message closures
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    clearSpeechTranscript();

    // Active context string
    const activeContext =
      customContext.trim() ||
      (selectedContext !== 'General Learning & Education (All Topics)' &&
       selectedContext !== 'General Viva & Concepts'
        ? selectedContext
        : null);

    // Build sanitized history payload from successfully completed turns (up to 10)
    const historyPayload = messages
      .filter((m) => m.status !== 'error')
      .slice(-10)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    try {
      const res = await askAssistantDoubt({
        message: text,
        history: historyPayload,
        context: activeContext,
      });

      if (!res.success) {
        const errText = res.error || 'Failed to get a response from AI Assistant.';
        setErrorMessage(errText);
        setLastFailedRequest({
          message: text,
          context: activeContext,
          userMsgId,
        });
        // Flag failed message
        setMessages((prev) =>
          prev.map((m) => (m.id === userMsgId ? { ...m, status: 'error', error: errText } : m))
        );
      } else {
        const assistantMessage = {
          id: `asst-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          role: 'assistant',
          content: res.data.answer || res.data.reply || '',
          model: res.data.model || assistantStatus?.model || 'gpt-4o-mini',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'success',
        };
        // Use functional state updater to safely append response
        setMessages((prev) => [...prev, assistantMessage]);
        setLastFailedRequest(null);
        recordAiChatActivity(user?.id, activeContext, text);
      }
    } catch (err) {
      const errText = err instanceof Error ? err.message : 'Unexpected communication error.';
      setErrorMessage(errText);
      setLastFailedRequest({
        message: text,
        context: activeContext,
        userMsgId,
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === userMsgId ? { ...m, status: 'error', error: errText } : m))
      );
    } finally {
      setIsSending(false);
      isSubmittingRef.current = false;
      textareaRef.current?.focus();
    }
  };

  /**
   * Retries a failed question without duplicating the user message in the thread.
   */
  const handleRetry = async () => {
    if (isSubmittingRef.current || isSending || !lastFailedRequest) return;

    const { message: retryText, context: retryContext, userMsgId } = lastFailedRequest;
    if (!retryText) return;

    isSubmittingRef.current = true;
    setIsSending(true);
    setErrorMessage(null);

    // Revert user message to active status
    setMessages((prev) =>
      prev.map((m) => (m.id === userMsgId ? { ...m, status: 'sending', error: null } : m))
    );

    // History payload excluding the failing message
    const historyPayload = messages
      .filter((m) => m.id !== userMsgId && m.status !== 'error')
      .slice(-10)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    try {
      const res = await askAssistantDoubt({
        message: retryText,
        history: historyPayload,
        context: retryContext,
      });

      if (!res.success) {
        const errText = res.error || 'Retry attempt failed. Please check connection and try again.';
        setErrorMessage(errText);
        setMessages((prev) =>
          prev.map((m) => (m.id === userMsgId ? { ...m, status: 'error', error: errText } : m))
        );
      } else {
        const assistantMessage = {
          id: `asst-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          role: 'assistant',
          content: res.data.answer || res.data.reply || '',
          model: res.data.model || assistantStatus?.model || 'gpt-4o-mini',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'success',
        };
        // Update user message to success and append assistant response without duplication
        setMessages((prev) => [
          ...prev.map((m) => (m.id === userMsgId ? { ...m, status: 'success', error: null } : m)),
          assistantMessage,
        ]);
        setLastFailedRequest(null);
        recordAiChatActivity(user?.id, retryContext, retryText);
      }
    } catch (err) {
      const errText = err instanceof Error ? err.message : 'Unexpected communication error during retry.';
      setErrorMessage(errText);
      setMessages((prev) =>
        prev.map((m) => (m.id === userMsgId ? { ...m, status: 'error', error: errText } : m))
      );
    } finally {
      setIsSending(false);
      isSubmittingRef.current = false;
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Full reset / New Chat
  const handleResetConversation = () => {
    if (isListening) {
      stopListening();
    }
    clearSpeechTranscript();
    setMessages([]);
    setInputValue('');
    setErrorMessage(null);
    
    setShowClearConfirm(false);
  };

  const handleFollowUpClick = (prompt) => {
    handleSendMessage(prompt);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Breadcrumb & Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Return to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-400" />
                AI Education & Learning Assistant (GPT)
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                {assistantStatus?.model || 'gemini-1.5-flash'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Ask any academic doubt, get study timetables, placement guidance, and friendly explanations in simple English.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* New Chat / Reset Conversation button */}
          <button
            type="button"
            onClick={() => {
              if (messages.length > 0) {
                setShowClearConfirm(true);
              } else {
                handleResetConversation();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-600 hover:bg-slate-800 text-xs font-semibold transition-all"
            title="Start a fresh conversation"
          >
            <Plus className="w-3.5 h-3.5 text-sky-400" />
            <span>New Chat</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 text-xs font-semibold transition-all"
              title="Clear chat history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          )}

          <Link
            to="/interview/setup"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-sky-500/20 transition-all"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Practice Viva</span>
          </Link>
        </div>
      </div>

      {/* Clear Chat / Reset Confirmation Modal */}
      {showClearConfirm && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-2 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Are you sure you want to reset and clear this conversation?</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              className="px-3 py-1 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleResetConversation}
              className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-500 hover:bg-rose-600 text-white transition-colors"
            >
              Yes, Reset
            </button>
          </div>
        </div>
      )}

      {/* Topic Context & Voice Settings Bar */}
      <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-400">
          <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="font-semibold text-slate-300">Context:</span>
          <select
            value={selectedContext}
            onChange={(e) => setSelectedContext(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none focus:border-sky-500 text-xs"
          >
            {TOPIC_PRESETS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 flex-1 md:max-w-md justify-end">
          <input
            type="text"
            placeholder="Custom context (e.g. Tree Traversal, ACID)..."
            value={customContext}
            onChange={(e) => setCustomContext(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 text-xs"
          />

          {/* Speech Language selector */}
          <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={activeSpeechLanguage}
              onChange={handleSpeechLanguageChange}
              title="Voice recognition language"
              className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-300 focus:outline-none focus:border-sky-500 text-[11px]"
            >
              {supportedLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Chat Conversation Container */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col min-h-[520px] h-[65vh] overflow-hidden">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {messages.length === 0 ? (
            /* Empty State: Starter Inspirations */
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-6 py-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500/20 to-indigo-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/10">
                <Bot className="w-7 h-7" />
              </div>

              <div>
                <h3 className="text-base font-bold text-white">How can I help your learning today?</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Ask any subject doubt, coding question, study timetable request, or placement tip. Type your question or use the microphone to speak naturally.
                </p>
              </div>

              {/* Starter Question Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
                {STARTER_PROMPTS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(item.prompt)}
                    className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-sky-500/40 hover:bg-slate-900 transition-all text-xs group"
                  >
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-[10px] uppercase tracking-wider font-semibold text-sky-400">
                        {item.topic}
                      </span>
                      <Sparkles className="w-3 h-3 text-slate-500 group-hover:text-sky-400 transition-colors" />
                    </div>
                    <p className="font-semibold text-slate-200 group-hover:text-white line-clamp-1">{item.title}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{item.prompt}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Active Message List */
            <>
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const hasError = msg.status === 'error';
                return (
                  <div
                    key={msg.id || `${msg.role}-${msg.timestamp}`}
                    className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-sky-500/20 mt-1">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                        isUser
                          ? hasError
                            ? 'bg-rose-950/40 border border-rose-500/50 text-white rounded-tr-none'
                            : 'bg-sky-600 text-white rounded-tr-none'
                          : 'bg-slate-950 border border-slate-800/90 rounded-tl-none'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-white/10 text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300">
                          {isUser ? user?.name || 'You' : (assistantStatus?.provider || 'GPT AI Assistant')}
                        </span>
                        <div className="flex items-center gap-2">
                          {hasError && (
                            <span className="text-rose-400 font-medium">Failed to send</span>
                          )}
                          <span>{msg.timestamp}</span>
                        </div>
                      </div>

                      {isUser ? (
                        <div>
                          <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          {hasError && (
                            <div className="mt-2 pt-2 border-t border-rose-500/30 flex items-center justify-between gap-2">
                              <span className="text-[11px] text-rose-300">
                                {msg.error || 'Message failed to deliver'}
                              </span>
                              <button
                                type="button"
                                onClick={handleRetry}
                                disabled={isSending}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 text-[10px] font-semibold transition-colors"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Retry</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <FormattedMessage content={msg.content} />

                          {/* Quick Follow-up Action Chips */}
                          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 mr-1">
                              <Lightbulb className="w-3 h-3 text-amber-400" />
                              Quick follow-up:
                            </span>
                            <button
                              type="button"
                              onClick={() => handleFollowUpClick('Can you give a practical code example for this?')}
                              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700/80 text-[10px] text-slate-300 hover:text-sky-300 hover:border-sky-500/40 transition-colors"
                            >
                              + Code Example
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFollowUpClick('Explain this in simpler terms with an analogy.')}
                              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700/80 text-[10px] text-slate-300 hover:text-sky-300 hover:border-sky-500/40 transition-colors"
                            >
                              + Simpler Analogy
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFollowUpClick('What are typical viva questions an examiner might ask about this?')}
                              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700/80 text-[10px] text-slate-300 hover:text-sky-300 hover:border-sky-500/40 transition-colors"
                            >
                              + Viva Exam Questions
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-1">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Waiting Indicator */}
              {isSending && (
                <div className="flex items-start gap-3 justify-start animate-fade-in">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-sky-500/20">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-slate-950 border border-slate-800/90 rounded-2xl rounded-tl-none p-4 max-w-sm space-y-2">
                    <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Formulating a detailed explanation...</span>
                    </div>
                    <div className="space-y-1.5 opacity-60">
                      <div className="h-2 bg-slate-800 rounded w-48 animate-pulse" />
                      <div className="h-2 bg-slate-800 rounded w-36 animate-pulse" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Speech Error Banner */}
        {speechError && (
          <div className="px-4 py-2 bg-amber-500/10 border-t border-amber-500/20 flex items-center justify-between gap-3 text-xs text-amber-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{speechError}</span>
            </div>
            <button
              type="button"
              onClick={clearSpeechError}
              className="text-slate-400 hover:text-white text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Global Error Notification Banner with Retry action */}
        {errorMessage && (
          <div className="px-4 py-2.5 bg-rose-500/10 border-t border-rose-500/20 flex items-center justify-between gap-3 text-xs text-rose-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
            <div className="flex items-center gap-2">
              {lastFailedRequest && (
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={isSending}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500 text-white font-semibold text-xs hover:bg-rose-600 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Listening Indicator Bar */}
        {isListening && (
          <div className="px-4 py-2 bg-sky-950/60 border-t border-sky-800/40 flex items-center justify-between gap-3 text-xs text-sky-300">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
              </span>
              <span className="font-semibold text-white">Listening to speech...</span>
              <span className="text-slate-400 text-[11px]">(Click mic or Stop to finalize)</span>
            </div>
            <button
              type="button"
              onClick={stopListening}
              className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-200 hover:text-white text-[11px] font-medium border border-slate-700"
            >
              Done Speaking
            </button>
          </div>
        )}

        {/* Chat Input Bar */}
        <div className="p-3.5 sm:p-4 bg-slate-950 border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-end gap-2.5"
          >
            {/* Microphone Button */}
            <button
              type="button"
              onClick={handleToggleVoice}
              disabled={isSending}
              title={
                !isSpeechSupported
                  ? 'Speech recognition is not supported in this browser'
                  : isListening
                  ? 'Stop voice recording'
                  : 'Start voice recording'
              }
              className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-all shrink-0 ${
                isListening
                  ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/30 animate-pulse'
                  : 'bg-slate-900 border-slate-700/80 text-slate-300 hover:text-sky-400 hover:border-sky-500/50'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                rows={2}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask any programming doubt or viva question... (Press Enter to send, Shift+Enter for new line)"
                disabled={isSending}
                className="w-full resize-none rounded-xl bg-slate-900 border border-slate-700/80 px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/50 disabled:opacity-50 transition-all font-sans leading-relaxed"
                maxLength={5000}
              />
              <div className="absolute right-2.5 bottom-2 text-[10px] text-slate-500 pointer-events-none">
                {inputValue.length}/5000
              </div>
            </div>

            <button
              type="submit"
              disabled={isSending || !inputValue.trim()}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-sky-500/20 transition-all shrink-0"
              title="Send question (Enter)"
            >
              {isSending ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 px-1">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-sky-400" />
              Powered by OpenAI GPT AI Academic Tutor
            </span>
            <span className="hidden sm:inline text-slate-500">
              Shift + Enter for new line • Enter to submit
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
