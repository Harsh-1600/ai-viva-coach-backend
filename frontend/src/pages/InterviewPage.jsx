import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Brain,
  Mic,
  MicOff,
  RotateCcw,
  Globe,
  Volume2,
  Send,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  LogOut,
  Award,
  BookOpen,
  HelpCircle,
  Loader2,
  Flame,
  Zap,
  Bot,
  MessageSquare,
  Copy,
  Check,
} from 'lucide-react';
import {
  getCurrentQuestion,
  submitAnswer,
  endInterviewSession,
  getSessionDetails,
} from '../api/interview';
import { explainEvaluatedQuestion } from '../api/assistant';
import { useSpeechToText, SUPPORTED_SPEECH_LANGUAGES } from '../hooks/useSpeechToText';
import ConfirmationModal from '../components/ui/ConfirmationModal';

function renderFormattedExample(exampleText) {
  if (!exampleText) return null;
  const match = exampleText.match(/```(?:[a-zA-Z]+)?\s*([\s\S]*?)```/);
  if (match) {
    const parts = exampleText.split(/```(?:[a-zA-Z]+)?\s*[\s\S]*?```/);
    const beforeCode = parts[0]?.trim();
    const codeContent = match[1].trim();
    const afterCode = parts[1]?.trim();

    return (
      <div className="space-y-3">
        {beforeCode && <p className="text-xs text-slate-200 leading-relaxed">{beforeCode}</p>}
        <div className="relative">
          <div className="text-[10px] font-mono uppercase px-3 py-1 bg-slate-950 text-slate-400 border border-b-0 border-slate-800 rounded-t-lg">
            Code Example
          </div>
          <pre className="p-3.5 bg-slate-950 border border-slate-800 rounded-b-lg text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
            <code>{codeContent}</code>
          </pre>
        </div>
        {afterCode && (
          <div className="p-3 bg-slate-900/70 border border-slate-800/80 rounded-lg text-xs text-slate-200 space-y-1.5 whitespace-pre-line leading-relaxed">
            {afterCode}
          </div>
        )}
      </div>
    );
  }
  return <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">{exampleText}</p>;
}

export default function InterviewPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(1);
  const [progressPercent, setProgressPercent] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Input & Evaluation State
  const [answerText, setAnswerText] = useState('');
  const [submittedAnswerText, setSubmittedAnswerText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [hasFollowUp, setHasFollowUp] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState(null);
  const [showOutline, setShowOutline] = useState(true);

  // Overall session summary on finish
  const [completionSummary, setCompletionSummary] = useState(null);

  // Gemini explanation state
  const [geminiQuery, setGeminiQuery] = useState('');
  const [geminiExplanation, setGeminiExplanation] = useState(null);
  const [isAskingGemini, setIsAskingGemini] = useState(false);
  const [geminiError, setGeminiError] = useState(null);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  // Speech to Text hook with language selection & transcript handling
  const [speechLanguage, setSpeechLanguage] = useState(() => {
    try {
      return localStorage.getItem('preferred_speech_language') || 'en-US';
    } catch {
      return 'en-US';
    }
  });

  const handleTranscriptUpdate = useCallback(({ fullText }) => {
    setAnswerText(fullText);
  }, []);

  const {
    isListening,
    isSupported: isSpeechSupported,
    errorMessage: speechError,
    language: activeLanguage,
    setLanguage: setActiveLanguage,
    supportedLanguages,
    interimTranscript,
    startListening,
    stopListening,
    toggleListening,
    clearTranscript: clearSpeechTranscript,
    clearError: clearSpeechError,
  } = useSpeechToText({
    onTranscriptUpdate: handleTranscriptUpdate,
    defaultLanguage: speechLanguage,
  });

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSpeechLanguage(newLang);
    setActiveLanguage(newLang);
    try {
      localStorage.setItem('preferred_speech_language', newLang);
    } catch {}
  };

  const handleClearAnswer = () => {
    if (isListening) {
      stopListening();
    }
    clearSpeechTranscript();
    setAnswerText('');
  };

  // Load active question from backend
  const loadActiveQuestion = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    // Fetch session details
    const sessionRes = await getSessionDetails(sessionId);
    if (sessionRes.success && sessionRes.data) {
      setSession(sessionRes.data);
    }

    // Fetch current unanswered question
    const res = await getCurrentQuestion(sessionId);
    setIsLoading(false);

    if (!res.success) {
      setErrorMessage(res.error || 'Unable to load interview question.');
      return;
    }

    const data = res.data;
    if (data.is_completed) {
      setIsCompleted(true);
      await endInterviewSession(sessionId);
      navigate(`/report/${sessionId}`, { replace: true });
    } else {
      setCurrentQuestion(data.current_question);
      setQuestionNumber(data.question_number);
      setTotalQuestions(data.total_questions);
      setProgressPercent(data.progress_percent);
      setAnswerText('');
      setEvaluationResult(null);
      setHasFollowUp(data.current_question?.question_type === 'follow_up');
      setFollowUpQuestion(null);
    }
  }, [sessionId, navigate]);

  useEffect(() => {
    loadActiveQuestion();
  }, [loadActiveQuestion]);

  // Handle candidate answer submission (supports typed submission or I don't know skip)
  const handleSubmitAnswer = async (e, forcedText = null) => {
    if (e && e.preventDefault) e.preventDefault();
    const textToSubmit = forcedText !== null ? forcedText : answerText;
    if (!currentQuestion) return;

    // Validate non-empty submission unless explicitly using "I Don't Know / Skip"
    if (forcedText === null && !textToSubmit.trim()) {
      setErrorMessage(
        'Your answer is currently empty. Please speak or type your response, or click "I Don\'t Know / Skip" to proceed.'
      );
      return;
    }

    // Stop recording if active, preserving all finalized transcript words
    if (isListening) {
      stopListening();
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSubmittedAnswerText(textToSubmit);

    const res = await submitAnswer(sessionId, currentQuestion.id, textToSubmit);
    setIsSubmitting(false);

    if (!res.success) {
      setErrorMessage(res.error || 'Failed to submit answer. Please try again.');
      return;
    }

    const { has_follow_up, follow_up_question: followUpQ, is_session_completed } = res.data;

    // When all questions have been answered, end session and go straight to the comprehensive report
    if (is_session_completed && !has_follow_up) {
      setIsCompleted(true);
      await endInterviewSession(sessionId);
      navigate(`/report/${sessionId}`, { replace: true });
      return;
    }

    // Immediately advance to next question without interrupting with intermediate report
    clearSpeechTranscript();
    setAnswerText('');
    setSubmittedAnswerText('');
    setEvaluationResult(null);
    setHasFollowUp(has_follow_up);
    setFollowUpQuestion(followUpQ);

    await loadActiveQuestion();
  };

  // Ask Gemini for further explanation regarding this question & model answer
  const handleAskGemini = async (queryText) => {
    const query = (queryText || geminiQuery).trim();
    if (!query || isAskingGemini || !currentQuestion) return;

    setIsAskingGemini(true);
    setGeminiError(null);

    try {
      const res = await explainEvaluatedQuestion({
        question_text: currentQuestion.question_text,
        topic: session?.topic || '',
        candidate_answer: evaluationResult?.candidate_answer || submittedAnswerText || '',
        correct_answer: evaluationResult?.correct_answer || '',
        doubt_query: query,
      });

      if (!res.success) {
        setGeminiError(res.error || 'Failed to get explanation from Gemini AI.');
      } else {
        setGeminiExplanation(res.data.answer);
      }
    } catch (err) {
      setGeminiError(err instanceof Error ? err.message : 'Unexpected communication error.');
    } finally {
      setIsAskingGemini(false);
    }
  };

  // Proceed to next question or follow-up question
  const handleProceedNext = () => {
    if (isListening) {
      stopListening();
    }
    clearSpeechTranscript();
    setEvaluationResult(null);
    setAnswerText('');
    setSubmittedAnswerText('');
    setGeminiExplanation(null);
    setGeminiError(null);
    setGeminiQuery('');
    loadActiveQuestion();
  };

  // End interview early
  const handleConfirmEndSession = async () => {
    setShowEndConfirm(false);
    setIsLoading(true);
    const res = await endInterviewSession(sessionId);
    setIsLoading(false);
    if (res.success && res.data) {
      navigate(`/report/${sessionId}`, { replace: true });
    } else {
      setErrorMessage(res.error || 'Could not end session.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-9 h-9 text-sky-400 animate-spin" />
        <p className="text-slate-300 text-sm font-medium">Entering viva examination room...</p>
      </div>
    );
  }

  // ==============================================================================
  // Finished / Completed Screen
  // ==============================================================================
  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
          <Award className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Viva Examination Concluded
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            You have completed this viva session on <span className="text-white font-medium">{session?.topic || 'your chosen topic'}</span>.
          </p>
        </div>

        {completionSummary && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-left space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Examination Summary
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800/60 rounded-xl">
                <span className="text-xs text-slate-400">Questions Answered</span>
                <p className="text-2xl font-bold text-white mt-1">
                  {completionSummary.questions_answered} of {completionSummary.total_questions}
                </p>
              </div>
              <div className="p-4 bg-slate-800/60 rounded-xl">
                <span className="text-xs text-slate-400">Average Score</span>
                <p className="text-2xl font-bold text-emerald-400 mt-1">
                  {completionSummary.average_score !== null ? `${Math.round(completionSummary.average_score)} / 100` : 'N/A'}
                </p>
              </div>
            </div>
            {completionSummary.summary && (
              <p className="text-xs text-slate-300 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                {completionSummary.summary}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            to={`/report/${sessionId}`}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
          >
            <Award className="w-4 h-4" />
            <span>View Detailed Performance Report</span>
          </Link>
          <Link
            to="/dashboard"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition-colors"
          >
            Candidate Dashboard
          </Link>
          <Link
            to="/interview/setup"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition-colors"
          >
            Start Another Viva
          </Link>
        </div>
      </div>
    );
  }

  // ==============================================================================
  // Active Question & Interactive Room
  // ==============================================================================
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Session Header */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
              {session?.target_level || 'Viva Session'}
            </span>
            <span className="text-xs text-slate-500">•</span>
            <span className="text-xs text-slate-400">{session?.subject || 'Technical Topic'}</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight mt-1">
            {session?.topic || 'Interactive Oral Examination'}
          </h1>
        </div>

        <button
          onClick={() => setShowEndConfirm(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-xs font-medium transition-all"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>End Viva</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-medium text-slate-300">
            Question {questionNumber} of {totalQuestions}
          </span>
          <span>{Math.round(progressPercent)}% Completed</span>
        </div>
        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all duration-500"
            style={{ width: `${Math.max(progressPercent, 5)}%` }}
          />
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Examiner Question Box */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-500/30 text-sky-400 flex items-center justify-center">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-200">Examiner's Question</span>
              <p className="text-[11px] text-slate-400">Listen carefully and articulate a reasoned answer.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentQuestion?.question_type === 'follow_up' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Flame className="w-3 h-3" /> Adaptive Follow-Up
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <BookOpen className="w-3 h-3" /> Primary Question
              </span>
            )}
            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 capitalize">
              {currentQuestion?.difficulty || 'Medium'}
            </span>
          </div>
        </div>

        {/* The Question Prompt */}
        <div className="pt-2">
          <h2 className="text-lg sm:text-xl font-medium text-slate-100 leading-relaxed">
            {currentQuestion?.question_text}
          </h2>
        </div>
      </div>

      {/* Adaptive Follow-Up Probe Banner */}
      {hasFollowUp && (
        <div className="p-3.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl flex items-start gap-3 text-indigo-300 text-xs animate-in fade-in">
          <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-white">Adaptive Follow-Up Probe Triggered:</span>{' '}
            Based on your previous answer, the AI examiner has prepared a targeted follow-up question to probe deeper.
          </div>
        </div>
      )}

      {/* Candidate Answer Input Form */}
        <form onSubmit={handleSubmitAnswer} className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <label htmlFor="answerText" className="font-medium text-slate-200 flex items-center gap-1.5">
                <span>Your Articulated Answer</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  (Type or use Speech-to-Text)
                </span>
              </label>

              {/* Speech Controls & Language Selector */}
              <div className="flex flex-wrap items-center gap-2">
                {isSpeechSupported ? (
                  <>
                    {/* Language Selector */}
                    <div className="flex items-center gap-1 bg-slate-800/90 border border-slate-700/80 rounded-lg px-2 py-1 text-slate-300">
                      <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <select
                        value={speechLanguage}
                        onChange={handleLanguageChange}
                        aria-label="Speech recognition language"
                        className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer pr-1"
                      >
                        {supportedLanguages.map((lang) => (
                          <option key={lang.code} value={lang.code} className="bg-slate-900 text-slate-100">
                            {lang.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Start / Stop Recording Control */}
                    {isListening ? (
                      <button
                        type="button"
                        onClick={stopListening}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold bg-rose-500/20 border-rose-500/50 text-rose-300 hover:bg-rose-500/30 transition-all shadow-sm shadow-rose-950"
                        title="Stop speech recognition and preserve transcript"
                      >
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                        <MicOff className="w-3.5 h-3.5 text-rose-400" />
                        <span>Stop Recording</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startListening(answerText)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium bg-slate-800/90 border-slate-700 text-slate-200 hover:text-white hover:border-sky-500/50 hover:bg-slate-800 transition-all"
                        title="Activate microphone to transcribe your viva answer"
                      >
                        <Mic className="w-3.5 h-3.5 text-sky-400" />
                        <span>Start Recording</span>
                      </button>
                    )}

                    {/* Clear Transcript Control */}
                    <button
                      type="button"
                      onClick={handleClearAnswer}
                      disabled={!answerText && !interimTranscript}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 text-slate-400 hover:text-rose-300 hover:border-rose-500/30 hover:bg-rose-500/10 text-xs transition-colors disabled:opacity-40 disabled:pointer-events-none"
                      title="Clear answer transcript"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  </>
                ) : (
                  <span className="text-[11px] text-amber-400/90 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20" title="Web Speech API not supported in this browser">
                    Voice input unavailable (browser unsupported) — type answer below
                  </span>
                )}

                <span className="text-[11px] text-slate-400 font-mono ml-1">
                  {answerText.length} chars
                </span>
              </div>
            </div>

            {/* Live Listening Banner with Real-time Interim Transcript Preview */}
            {isListening && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl space-y-1.5 text-xs text-rose-200 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span className="font-semibold text-rose-300 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5" />
                      Listening active ({supportedLanguages.find((l) => l.code === activeLanguage)?.label || activeLanguage})
                    </span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold bg-rose-950/80 text-rose-400 px-2 py-0.5 rounded border border-rose-800/60">
                    Live Recognition
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Speak clearly into your microphone. Words are transcribed into the answer box below in real-time. Pausing is supported.
                </p>
                {interimTranscript && (
                  <div className="mt-1.5 p-2 rounded-lg bg-slate-950/60 border border-rose-500/20 text-sky-300 font-mono text-xs">
                    <span className="text-slate-400 text-[10px] block not-italic uppercase tracking-wide">
                      Interim Speech:
                    </span>
                    "{interimTranscript}"
                  </div>
                )}
              </div>
            )}

            {/* Speech Recognition Error Notice */}
            {speechError && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start justify-between gap-3 text-xs text-amber-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-amber-300 block">Speech Recognition Notice</span>
                    <p className="text-[11px] text-amber-200/90 mt-0.5">{speechError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearSpeechError}
                  className="text-[11px] text-amber-400 hover:text-amber-200 underline shrink-0 mt-0.5 font-medium"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Editable Textarea for Transcript & Typed Answers */}
            <textarea
              id="answerText"
              rows={6}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Structure your answer with clear conceptual definitions, internal mechanics, and trade-offs. You can speak or type your answer..."
              className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20 resize-y"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Answers are evaluated for correctness, depth, and reasoning.
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSubmitAnswer(null, "I do not know the answer to this question.")}
                disabled={isSubmitting}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition-colors disabled:opacity-50"
              >
                I Don't Know / Skip
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Evaluating Answer...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {questionNumber >= totalQuestions && !hasFollowUp
                        ? 'Submit Final Answer & View Report'
                        : 'Submit & Next Question'}
                    </span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

      {/* Reusable Confirmation Modal to End Session Early */}
      <ConfirmationModal
        isOpen={showEndConfirm}
        onClose={() => setShowEndConfirm(false)}
        onConfirm={handleConfirmEndSession}
        title="End Interview Early?"
        message="Are you sure you want to end this examination now? Your answered questions will be scored, and the session report will be compiled based on your submitted answers."
        confirmText="Yes, End Interview"
        cancelText="Continue Viva"
        isDangerous={true}
        isLoading={isLoading}
      />
    </div>
  );
}
