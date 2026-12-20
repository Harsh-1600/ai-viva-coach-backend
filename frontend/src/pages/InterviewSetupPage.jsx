import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  Clock,
  Sliders,
  HelpCircle,
  ArrowRight,
  AlertCircle,
  Layers,
  CheckCircle2,
  UploadCloud,
  FileText,
  X,
} from 'lucide-react';
import { startInterviewSession, extractDocumentText } from '../api/interview';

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

  const [uploadedDoc, setUploadedDoc] = useState(null);
  const [isExtractingDoc, setIsExtractingDoc] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage('');
    setIsExtractingDoc(true);
    const res = await extractDocumentText(file);
    setIsExtractingDoc(false);
    if (!res.success) {
      setErrorMessage(res.error || 'Could not extract text from uploaded file.');
      return;
    }
    setUploadedDoc(res.data);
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

    const combinedInstructions = [
      formData.custom_instructions.trim(),
      uploadedDoc?.extracted_text ? `Uploaded Document Context: ${uploadedDoc.extracted_text}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setIsSubmitting(true);
    const result = await startInterviewSession({
      subject: formData.subject.trim(),
      topic: formData.topic.trim(),
      target_level: formData.target_level,
      interview_type: formData.interview_type,
      num_questions: parseInt(formData.num_questions, 10),
      session_duration: parseInt(formData.session_duration, 10),
      difficulty: formData.difficulty,
      custom_instructions: combinedInstructions || undefined,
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
          <span>Interactive Viva Configuration</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Configure Your Viva Session
        </h1>
        <p className="text-slate-600 text-sm max-w-xl mx-auto">
          Customize your examination topic, difficulty, or upload your resume and study notes for personalized oral questions.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-700 text-sm">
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="difficulty">
                Preferred Difficulty
              </label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Resume / Notes PDF Upload */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-semibold text-slate-700">
              Upload Resume or Study Notes <span className="text-slate-400 font-normal">(Optional &mdash; PDF, TXT, MD)</span>
            </label>

            {!uploadedDoc ? (
              <label className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50/40 hover:border-blue-400 cursor-pointer transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
                    <UploadCloud className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-slate-800">
                      {isExtractingDoc ? 'Extracting text from document...' : 'Click to upload Resume or Notes'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Questions will be tailored directly to your projects, skills, or syllabus (Max 5 MB)
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 shrink-0">
                  {isExtractingDoc ? 'Reading...' : 'Choose File'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={handleDocumentUpload}
                  disabled={isExtractingDoc}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="text-xs font-semibold text-emerald-900 truncate">
                      {uploadedDoc.filename}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium shrink-0">
                      {uploadedDoc.char_count} chars extracted
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedDoc(null)}
                    className="p-1 rounded-md text-emerald-700 hover:bg-emerald-100 transition-colors"
                    title="Remove uploaded document"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-emerald-800/80 line-clamp-2">
                  {uploadedDoc.preview}
                </p>
              </div>
            )}
          </div>

          {/* Optional Instructions */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="custom_instructions">
              Custom Examiner Instructions <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              id="custom_instructions"
              name="custom_instructions"
              rows={2}
              value={formData.custom_instructions}
              onChange={handleChange}
              placeholder="e.g. Focus specifically on concurrency issues and edge cases; ask about TLB shootdown."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || isExtractingDoc}
          className="w-full py-3.5 px-6 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600/40 disabled:opacity-50 flex items-center justify-center gap-2.5 transition-colors"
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
