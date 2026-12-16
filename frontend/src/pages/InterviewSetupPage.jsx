import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  Clock,
  Sliders,
  HelpCircle,
  ArrowRight,
  AlertCircle,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { startInterviewSession } from '../api/interview';

const SUBJECT_SUGGESTIONS = [
  'Operating Systems',
  'Computer Networks',
  'Database Management Systems',
  'Data Structures & Algorithms',
  'System Design',
  'Software Engineering Principles',
  'Object-Oriented Programming',
  'Machine Learning & AI',
];

const TARGET_LEVELS = [
  { id: 'Beginner', title: 'Beginner', desc: 'Foundations & core definitions' },
  { id: 'Intermediate', title: 'Intermediate', desc: 'Conceptual depth & trade-offs' },
  { id: 'Advanced', title: 'Advanced', desc: 'Edge cases, scale & internals' },
];

const INTERVIEW_TYPES = [
  { id: 'Academic Viva', title: 'Academic Viva', desc: 'Rigorous oral thesis or course defense' },
  { id: 'Technical Interview', title: 'Technical Interview', desc: 'Industry software engineering interview' },
  { id: 'General Interview', title: 'General Interview', desc: 'Broad conceptual assessment' },
];

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Adaptive'];

export default function InterviewSetupPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    subject: 'Operating Systems',
    topic: 'Virtual Memory & Paging',
    target_level: 'Intermediate',
    interview_type: 'Academic Viva',
    num_questions: 4,
    session_duration: 30,
    difficulty: 'Medium',
    custom_instructions: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleStartInterview = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.subject.trim()) {
      setErrorMessage('Please provide or select a subject.');
      return;
    }
    if (!formData.topic.trim()) {
      setErrorMessage('Please enter a specific topic.');
      return;
    }

    setIsSubmitting(true);
    const result = await startInterviewSession({
      subject: formData.subject.trim(),
      topic: formData.topic.trim(),
      target_level: formData.target_level,
      interview_type: formData.interview_type,
      num_questions: parseInt(formData.num_questions, 10),
      session_duration: parseInt(formData.session_duration, 10),
      difficulty: formData.difficulty,
      custom_instructions: formData.custom_instructions.trim() || undefined,
    });

    setIsSubmitting(false);

    if (!result.success || !result.data?.session_id) {
      setErrorMessage(result.error || 'Failed to initialize viva session. Please try again.');
      return;
    }

    // Navigate directly into active interview room
    navigate(`/interview/${result.data.session_id}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Page Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive Viva Configuration</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Configure Your Viva Session
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Customize your examination topic, difficulty, and format. Claude AI will act as your examiner,
          posing targeted questions and adaptive follow-up probes.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleStartInterview} className="space-y-6">
        {/* Subject & Topic Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5 backdrop-blur-sm">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-400" />
            <span>Subject &amp; Technical Topic</span>
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="subject">
              Subject Domain
            </label>
            <input
              id="subject"
              name="subject"
              type="text"
              value={formData.subject}
              onChange={handleChange}
              placeholder="e.g. Operating Systems"
              className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
            />
            {/* Quick subject pills */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SUBJECT_SUGGESTIONS.map((subj) => (
                <button
                  type="button"
                  key={subj}
                  onClick={() => setFormData((prev) => ({ ...prev, subject: subj }))}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                    formData.subject === subj
                      ? 'bg-sky-500/20 border-sky-500/40 text-sky-300 font-medium'
                      : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="topic">
              Specific Topic / Focus Area
            </label>
            <input
              id="topic"
              name="topic"
              type="text"
              value={formData.topic}
              onChange={handleChange}
              placeholder="e.g. Virtual Memory, Page Faults, TLB, and Page Replacement"
              className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
            />
          </div>
        </div>

        {/* Level and Format Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 backdrop-blur-sm">
          {/* Target Level */}
          <div>
            <h2 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              <span>Target Candidate Level</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TARGET_LEVELS.map((lvl) => (
                <button
                  type="button"
                  key={lvl.id}
                  onClick={() => setFormData((prev) => ({ ...prev, target_level: lvl.id }))}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    formData.target_level === lvl.id
                      ? 'bg-indigo-500/10 border-indigo-500/40 ring-1 ring-indigo-500/20'
                      : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-white">{lvl.title}</span>
                    {formData.target_level === lvl.id && (
                      <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-snug">{lvl.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Interview Format */}
          <div>
            <h2 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <span>Interview Format</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {INTERVIEW_TYPES.map((fmt) => (
                <button
                  type="button"
                  key={fmt.id}
                  onClick={() => setFormData((prev) => ({ ...prev, interview_type: fmt.id }))}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    formData.interview_type === fmt.id
                      ? 'bg-purple-500/10 border-purple-500/40 ring-1 ring-purple-500/20'
                      : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-white">{fmt.title}</span>
                    {formData.interview_type === fmt.id && (
                      <CheckCircle2 className="w-4 h-4 text-purple-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-snug">{fmt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Session Limits & Controls */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5 backdrop-blur-sm">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Parameters &amp; Duration</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Number of Questions */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="num_questions">
                Primary Questions
              </label>
              <select
                id="num_questions"
                name="num_questions"
                value={formData.num_questions}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-sky-500"
              >
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} Main Questions
                  </option>
                ))}
              </select>
            </div>

            {/* Session Duration */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="session_duration">
                Target Duration
              </label>
              <select
                id="session_duration"
                name="session_duration"
                value={formData.session_duration}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-sky-500"
              >
                {[15, 30, 45, 60].map((d) => (
                  <option key={d} value={d}>
                    {d} Minutes
                  </option>
                ))}
              </select>
            </div>

            {/* Preferred Difficulty */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="difficulty">
                Preferred Difficulty
              </label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-sky-500"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Instructions */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="custom_instructions">
              Custom Examiner Instructions <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="custom_instructions"
              name="custom_instructions"
              rows={2}
              value={formData.custom_instructions}
              onChange={handleChange}
              placeholder="e.g. Focus specifically on concurrency issues and edge cases; ask about TLB shootdown."
              className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 hover:from-sky-400 hover:via-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-xl shadow-sky-500/25 focus:outline-none focus:ring-2 focus:ring-sky-500/40 disabled:opacity-50 flex items-center justify-center gap-2.5 transition-all"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Initializing Examiner &amp; Generating Questions...
            </span>
          ) : (
            <>
              <span>Begin Viva Examination</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
