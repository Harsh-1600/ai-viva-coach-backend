import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Clock,
  BarChart3,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  Zap,
  GraduationCap,
  Check,
  X,
  Lightbulb,
  FileText,
  Code,
  ListChecks,
  Bot,
  MessageSquare,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts';
import { getSessionReport, generateSessionReport } from '../api/reports';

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

export default function InterviewReportPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [expandedQuestionIds, setExpandedQuestionIds] = useState(new Set());
  const [filterMode, setFilterMode] = useState('all');

  useEffect(() => {
    async function loadReport() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const data = await getSessionReport(sessionId);
        setReport(data);
        if (data && data.score_by_question) {
          // Default expand all questions so the candidate can immediately review every question
          setExpandedQuestionIds(new Set(data.score_by_question.map((q) => q.question_id)));
        }
      } catch (err) {
        setErrorMessage(err.message || 'Failed to load session report.');
      } finally {
        setIsLoading(false);
      }
    }
    loadReport();
  }, [sessionId]);

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const data = await generateSessionReport(sessionId);
      setReport(data);
      if (data && data.score_by_question) {
        setExpandedQuestionIds(new Set(data.score_by_question.map((q) => q.question_id)));
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to refresh report.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const toggleQuestionAccordion = (qId) => {
    setExpandedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) {
        next.delete(qId);
      } else {
        next.add(qId);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    if (!report || !report.score_by_question) return;
    setExpandedQuestionIds(new Set(report.score_by_question.map((q) => q.question_id)));
  };

  const handleCollapseAll = () => {
    setExpandedQuestionIds(new Set());
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-slate-300 text-sm font-medium">Compiling personalized performance report...</p>
      </div>
    );
  }

  if (errorMessage || !report) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Report Unavailable</h2>
        <p className="text-slate-400 text-sm">{errorMessage || 'Could not find a report for this interview session.'}</p>
        <div className="flex justify-center gap-4 pt-2">
          <Link
            to="/history"
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition-colors"
          >
            Session History
          </Link>
          <Link
            to="/dashboard"
            className="px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-400 transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Prepare chart data for Score by Question
  const scoreByQuestionData = (report.score_by_question || []).map((q, idx) => ({
    name: `Q${q.question_order}`,
    fullName: `Question ${q.question_order}`,
    score: q.score !== null ? Math.round(q.score) : 0,
    topic: q.topic,
    difficulty: q.difficulty,
    questionText: q.question_text,
    isAnswered: q.is_answered,
  }));

  // Prepare chart data for Rubric Dimensions Breakdown
  const rubricData = report.rubric_breakdown_averages
    ? [
        { dimension: 'Correctness', score: report.rubric_breakdown_averages.technical_correctness, max: 30, scaled: Math.round((report.rubric_breakdown_averages.technical_correctness / 30) * 100) },
        { dimension: 'Concepts', score: report.rubric_breakdown_averages.conceptual_understanding, max: 25, scaled: Math.round((report.rubric_breakdown_averages.conceptual_understanding / 25) * 100) },
        { dimension: 'Completeness', score: report.rubric_breakdown_averages.completeness, max: 20, scaled: Math.round((report.rubric_breakdown_averages.completeness / 20) * 100) },
        { dimension: 'Clarity', score: report.rubric_breakdown_averages.clarity, max: 15, scaled: Math.round((report.rubric_breakdown_averages.clarity / 15) * 100) },
        { dimension: 'Relevance', score: report.rubric_breakdown_averages.relevance, max: 10, scaled: Math.round((report.rubric_breakdown_averages.relevance / 10) * 100) },
      ]
    : [];

  // Prepare chart data for Performance by Topic
  const topicData = (report.performance_by_topic || []).map((t) => ({
    topic: t.topic,
    score: Math.round(t.average_score),
    count: t.question_count,
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Link
            to="/history"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
            title="Back to Session History"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                {report.target_level}
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400">{report.subject}</span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 capitalize">{report.interview_mode.replace('_', ' ')}</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
              Performance Report: {report.topic}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
            <span>Refresh Report</span>
          </button>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold shadow-md shadow-sky-500/20 transition-all"
          >
            <span>Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Hero Metrics Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Score */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Score</span>
            <Award className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white tracking-tight">
              {Math.round(report.overall_score)}
            </span>
            <span className="text-sm text-slate-400 font-medium">/ 100</span>
          </div>
          <span className="inline-block mt-2 text-[11px] text-slate-400">
            Formula: mean of evaluated answers
          </span>
        </div>

        {/* Questions Answered */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Questions Answered</span>
            <BookOpen className="w-5 h-5 text-sky-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {report.questions_answered}
            </span>
            <span className="text-sm text-slate-400">of {report.total_questions}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-sky-500 rounded-full"
              style={{
                width: `${report.total_questions > 0 ? (report.questions_answered / report.total_questions) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        {/* Average Answer Score */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Answer</span>
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-400">
              {Math.round(report.average_score)}
            </span>
            <span className="text-sm text-slate-400">/ 100</span>
          </div>
          <span className="inline-block mt-2 text-[11px] text-emerald-400/80">
            {report.overall_score >= 80 ? 'Proficient' : report.overall_score >= 60 ? 'Developing' : 'Needs Practice'}
          </span>
        </div>

        {/* Strongest Domain */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Topic</span>
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-base font-bold text-white mt-3 truncate" title={report.strongest_topics?.[0] || report.topic}>
            {report.strongest_topics?.[0] || report.topic}
          </p>
          <span className="inline-block mt-2 text-[11px] text-slate-400">
            Highest scoring concept area
          </span>
        </div>
      </div>

      {/* Executive Summary Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-sky-400" />
          Executive Examiner Summary
        </h2>
        <p className="text-sm text-slate-200 leading-relaxed">
          {report.summary}
        </p>
      </div>

      {/* Recharts Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Score by Question */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              Score by Question
            </h3>
            <span className="text-xs text-slate-400">0 - 100 Rubric</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreByQuestionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl shadow-xl text-xs space-y-1">
                          <p className="font-bold text-white">{data.fullName}: {data.topic}</p>
                          <p className="text-slate-300 truncate max-w-xs">{data.questionText}</p>
                          <p className="font-semibold text-emerald-400">Score: {data.score} / 100</p>
                          <p className="text-slate-400 capitalize">Difficulty: {data.difficulty}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {scoreByQuestionData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.score >= 80 ? '#10b981' : entry.score >= 60 ? '#0284c7' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: 5-Dimension Rubric Scoring Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-400" />
              Rubric Competency Profile
            </h3>
            <span className="text-xs text-slate-400">Percentage of max score</span>
          </div>

          {rubricData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rubricData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis type="category" dataKey="dimension" stroke="#64748b" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                            <p className="font-bold text-white">{data.dimension}</p>
                            <p className="text-sky-400">Score: {data.score} / {data.max} pts ({data.scaled}%)</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="scaled" fill="#6366f1" radius={[0, 6, 6, 0]}>
                    {rubricData.map((entry, index) => (
                      <Cell
                        key={`rubric-cell-${index}`}
                        fill={entry.scaled >= 80 ? '#10b981' : entry.scaled >= 60 ? '#6366f1' : '#f59e0b'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
              No rubric evaluations recorded.
            </div>
          )}
        </div>
      </div>

      {/* Qualitative In-Depth Assessments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Technical Assessment */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            Technical Knowledge Assessment
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed">
            {report.technical_assessment}
          </p>
        </div>

        {/* Communication & Clarity Feedback */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            Communication &amp; Clarity Feedback
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed">
            {report.communication_feedback}
          </p>
        </div>
      </div>

      {/* Repeated Mistakes Banner (if any) */}
      {report.repeated_mistakes && report.repeated_mistakes.length > 0 && (
        <div className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-2xl space-y-2.5">
          <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Repeated Mistakes &amp; Critical Omissions
          </span>
          <p className="text-xs text-slate-300">
            The examiner detected the following recurring misconceptions or missed concepts across questions:
          </p>
          <ul className="space-y-1.5 text-xs text-rose-200">
            {report.repeated_mistakes.map((mistake, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-rose-400 mt-0.5">✕</span>
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Strongest vs Areas Requiring Improvement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strongest Areas */}
        <div className="p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl space-y-3">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Strongest Competency Areas
          </span>
          {report.strongest_topics && report.strongest_topics.length > 0 ? (
            <ul className="space-y-2 text-xs text-slate-200">
              {report.strongest_topics.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400 whitespace-pre-line">{report.strengths || 'No specific areas recorded.'}</p>
          )}
        </div>

        {/* Topics Requiring Improvement */}
        <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-2xl space-y-3">
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Topics Requiring Improvement
          </span>
          {report.weakest_topics && report.weakest_topics.length > 0 ? (
            <ul className="space-y-2 text-xs text-slate-200">
              {report.weakest_topics.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-400 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400 whitespace-pre-line">{report.improvement_areas || 'Consistently strong performance throughout.'}</p>
          )}
        </div>
      </div>

      {/* Personalized Recommendations & Suggested Practice Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Actionable Recommendations */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-sky-400" />
            Personalized Study Recommendations
          </h3>
          <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
            {report.recommendations || 'Continue practicing with varied interview questions and timed drills.'}
          </p>
        </div>

        {/* Suggested Next Practice Topics */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Compass className="w-4 h-4 text-indigo-400" />
            Suggested Next Practice Topics
          </h3>
          {report.suggested_next_topics && report.suggested_next_topics.length > 0 ? (
            <div className="space-y-2">
              {report.suggested_next_topics.map((topicStr, idx) => (
                <Link
                  key={idx}
                  to={`/interview/setup`}
                  state={{ prefillTopic: topicStr, prefillSubject: report.subject }}
                  className="flex items-center justify-between p-2.5 bg-slate-800/60 hover:bg-slate-800 rounded-xl border border-slate-700/60 text-xs text-slate-200 hover:text-white transition-colors group"
                >
                  <span className="truncate">{topicStr}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition-colors shrink-0 ml-2" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Ready to explore advanced topics.</p>
          )}
        </div>
      </div>

      {/* Review Correct Answers Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Gemini-Powered Learning
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400">Post-Viva Revision</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 mt-1">
              <BookOpen className="w-5 h-5 text-sky-400" />
              Review Correct Answers ({report.score_by_question?.length || 0} Questions)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Review every viva question, candidate response, examiner rubric evaluation, and authoritative Gemini model answers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter buttons */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  filterMode === 'all'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({report.score_by_question?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('needs_review')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  filterMode === 'needs_review'
                    ? 'bg-amber-500/20 text-amber-300 shadow-sm border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Needs Review ({
                  (report.score_by_question || []).filter(
                    (q) => (q.score === null || q.score < 75 || !q.is_answered)
                  ).length
                })
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('correct')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  filterMode === 'correct'
                    ? 'bg-emerald-500/20 text-emerald-300 shadow-sm border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Correct ({
                  (report.score_by_question || []).filter(
                    (q) => q.score !== null && q.score >= 75
                  ).length
                })
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleExpandAll}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={handleCollapseAll}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
              >
                Collapse All
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-1">
          {(() => {
            const allItems = report.score_by_question || [];
            const filteredItems = allItems.filter((q) => {
              if (filterMode === 'needs_review') {
                return q.score === null || q.score < 75 || !q.is_answered;
              }
              if (filterMode === 'correct') {
                return q.score !== null && q.score >= 75;
              }
              return true;
            });

            if (filteredItems.length === 0) {
              return (
                <div className="p-8 text-center bg-slate-950/40 border border-dashed border-slate-800 rounded-xl space-y-2">
                  <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-300 font-medium">No questions match the "{filterMode.replace('_', ' ')}" filter.</p>
                  <button
                    type="button"
                    onClick={() => setFilterMode('all')}
                    className="text-xs text-sky-400 hover:underline"
                  >
                    View all questions ({allItems.length})
                  </button>
                </div>
              );
            }

            return filteredItems.map((q) => {
              const isExpanded = expandedQuestionIds.has(q.question_id);
              const scoreDisplay = q.score !== null ? `${Math.round(q.score)} / 100` : 'Not Evaluated';
              const rawStatus = (q.correctness_status || (q.score !== null ? (q.score >= 75 ? 'correct' : q.score >= 40 ? 'partially_correct' : 'incorrect') : 'unanswered')).toLowerCase();

            return (
              <div
                key={q.question_id}
                className="border border-slate-800 rounded-xl bg-slate-950/40 overflow-hidden transition-all shadow-sm"
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleQuestionAccordion(q.question_id)}
                  className="w-full p-4 flex flex-col sm:flex-row sm:items-center justify-between text-left gap-3 hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold text-sky-400 border border-slate-700 shrink-0 mt-0.5 sm:mt-0">
                      Q{q.question_order}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-1">{q.question_text}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="capitalize">{q.topic}</span>
                        <span>•</span>
                        <span className="capitalize">{q.difficulty}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
                    {/* Status Badge */}
                    {rawStatus === 'correct' ? (
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Correct
                      </span>
                    ) : rawStatus === 'partially_correct' ? (
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Partially Correct
                      </span>
                    ) : rawStatus === 'unanswered' || !q.is_answered ? (
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-slate-800 text-slate-400 border border-slate-700">
                        Unanswered
                      </span>
                    ) : (
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Incorrect
                      </span>
                    )}

                    {/* Score Badge */}
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                        q.score !== null && q.score >= 80
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : q.score !== null && q.score >= 50
                          ? 'bg-sky-500/10 border-sky-500/30 text-sky-400'
                          : q.score !== null
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {scoreDisplay}
                    </span>

                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Expanded Detailed Question Review */}
                {isExpanded && (
                  <div className="p-4 sm:p-6 border-t border-slate-800/80 bg-slate-900/40 space-y-5 text-xs">
                    {/* 1 & 2. Question Number and Original Question Prompt */}
                    <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                        Question #{q.question_order} Prompt
                      </span>
                      <p className="text-sm text-slate-100 font-medium leading-relaxed">{q.question_text}</p>
                    </div>

                    {/* 3. User's Submitted Answer */}
                    <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        Your Submitted Answer
                      </span>
                      {q.candidate_answer ? (
                        <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans">{q.candidate_answer}</p>
                      ) : q.is_answered ? (
                        <p className="text-xs text-rose-400/90 italic font-mono">(Empty answer submitted)</p>
                      ) : (
                        <p className="text-xs text-slate-400 italic font-mono">(Question was not answered during this session)</p>
                      )}
                    </div>

                    {/* 4 & 5. Score and Correctness Status Bar */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-xl flex items-center justify-between">
                        <span className="text-slate-400 text-xs font-medium">Evaluation Score:</span>
                        <span className="font-bold text-sm text-white">
                          {q.score !== null ? (
                            <span className={q.score >= 75 ? 'text-emerald-400' : q.score >= 50 ? 'text-sky-400' : 'text-rose-400'}>
                              {Math.round(q.score)} / 100
                            </span>
                          ) : (
                            <span className="text-slate-500">Not Evaluated</span>
                          )}
                        </span>
                      </div>

                      <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-xl flex items-center justify-between">
                        <span className="text-slate-400 text-xs font-medium">Correctness Assessment:</span>
                        <span className="font-semibold text-xs capitalize text-slate-200">
                          {q.correctness_status ? q.correctness_status.replace('_', ' ') : (q.is_answered ? 'Evaluated' : 'Unanswered')}
                        </span>
                      </div>
                    </div>

                    {/* 6. Evaluation Feedback */}
                    {(q.evaluation_feedback || q.feedback) && (
                      <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
                          Examiner Evaluation Feedback
                        </span>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {q.evaluation_feedback || q.feedback}
                        </p>
                      </div>
                    )}

                    {/* 7, 8, 9. Concept Breakdown: Correct, Incorrect, Missing */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {/* 7. Correct Concepts */}
                      <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-1.5">
                        <span className="text-emerald-400 font-semibold block flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Correct Concepts
                        </span>
                        {q.correct_concepts && q.correct_concepts.length > 0 ? (
                          <ul className="space-y-1.5 text-slate-300">
                            {q.correct_concepts.map((c, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <span className="text-emerald-400 shrink-0">✓</span>
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500 italic">None identified.</p>
                        )}
                      </div>

                      {/* 8. Incorrect Concepts */}
                      <div className="p-3.5 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-1.5">
                        <span className="text-rose-400 font-semibold block flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                          Incorrect Concepts
                        </span>
                        {q.incorrect_concepts && q.incorrect_concepts.length > 0 ? (
                          <ul className="space-y-1.5 text-slate-300">
                            {q.incorrect_concepts.map((inacc, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <span className="text-rose-400 shrink-0">✕</span>
                                <span>{inacc}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500 italic">No misconceptions identified.</p>
                        )}
                      </div>

                      {/* 9. Missing Concepts */}
                      <div className="p-3.5 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-1.5">
                        <span className="text-amber-400 font-semibold block flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          Missing Concepts
                        </span>
                        {q.missing_concepts && q.missing_concepts.length > 0 ? (
                          <ul className="space-y-1.5 text-slate-300">
                            {q.missing_concepts.map((m, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <span className="text-amber-400 shrink-0">•</span>
                                <span>{m}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500 italic">Complete answer coverage.</p>
                        )}
                      </div>
                    </div>

                    {/* SECTION: "Learn the Correct Answer" */}
                    <div className="p-4 sm:p-5 bg-gradient-to-br from-indigo-950/30 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-2xl space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-500/20">
                        <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-indigo-400" />
                          Learn the Correct Answer
                        </h4>
                        <span className="text-[11px] font-semibold text-indigo-300 bg-indigo-500/20 px-2.5 py-0.5 rounded-full border border-indigo-500/30 flex items-center gap-1">
                          <Bot className="w-3 h-3 text-indigo-400" />
                          {q.model_answer_provider ? `Powered by ${q.model_answer_provider}` : 'Google Gemini Model Solution'}
                        </span>
                      </div>

                      {q.model_answer_error ? (
                        <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs">
                          <div className="font-semibold mb-0.5">Model Answer Notice:</div>
                          <div>{q.model_answer_error}</div>
                        </div>
                      ) : q.correct_answer ? (
                        <div className="space-y-4">
                          {/* 10. Detailed Correct Answer */}
                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300 block mb-1.5">
                              Authoritative Model Answer
                            </span>
                            <div className="p-4 bg-slate-950/90 border border-indigo-500/20 rounded-xl text-xs text-slate-100 whitespace-pre-line leading-relaxed shadow-inner font-medium">
                              {q.correct_answer}
                            </div>
                          </div>

                          {/* Improved Viva Answer */}
                          {q.improved_answer && (
                            <div>
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 block mb-1.5 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                                Improved Viva Answer (Model Articulation)
                              </span>
                              <div className="p-3.5 bg-emerald-950/20 border border-emerald-500/30 rounded-xl text-xs text-emerald-100 font-medium leading-relaxed">
                                {q.improved_answer}
                              </div>
                            </div>
                          )}

                          {/* 11. Simple Explanation */}
                          {q.simple_explanation && (
                            <div>
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 block mb-1.5 flex items-center gap-1.5">
                                <Lightbulb className="w-3.5 h-3.5 text-sky-400" />
                                Simple Explanation (Plain Language &amp; Analogy)
                              </span>
                              <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl text-xs text-slate-200 leading-relaxed">
                                {q.simple_explanation}
                              </div>
                            </div>
                          )}

                          {/* Detailed Technical Explanation */}
                          {q.detailed_explanation && (
                            <div>
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-300 block mb-1.5 flex items-center gap-1.5">
                                <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                                Detailed Technical Explanation
                              </span>
                              <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                                {q.detailed_explanation}
                              </div>
                            </div>
                          )}

                          {/* 12. Example with Code & Line Breakdown */}
                          {q.example && (
                            <div>
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 block mb-1.5 flex items-center gap-1.5">
                                <Code className="w-3.5 h-3.5 text-emerald-400" />
                                Practical Example &amp; Code Demonstration
                              </span>
                              <div className="mt-1">
                                {renderFormattedExample(q.example)}
                              </div>
                            </div>
                          )}

                          {/* 13. Key Points to Remember */}
                          {q.key_points_to_remember && q.key_points_to_remember.length > 0 && (
                            <div>
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-400 block mb-1.5 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                                Key Points to Remember for Viva
                              </span>
                              <ul className="space-y-1.5 pl-1">
                                {q.key_points_to_remember.map((kp, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                                    <span className="text-purple-400 mt-0.5">★</span>
                                    <span>{kp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Disclaimer */}
                          {q.model_answer_disclaimer && (
                            <p className="text-[11px] text-slate-500 italic pt-1">
                              {q.model_answer_disclaimer}
                            </p>
                          )}

                          {/* Quick Action: Ask AI Assistant */}
                          <div className="pt-2 border-t border-slate-800 flex justify-end">
                            <Link
                              to="/doubt-assistant"
                              state={{
                                initialTopic: q.topic,
                                prefillMessage: `I want to clarify Question #${q.question_order} from my viva: "${q.question_text}". Can you explain it in more detail?`
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-medium transition-colors"
                            >
                              <Bot className="w-3.5 h-3.5" />
                              <span>Ask AI Assistant About This Question →</span>
                            </Link>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-400 italic">
                          This question was not reached or evaluated during the interview session, so no model answer was generated.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          });
        })()}
        </div>
      </div>

      {/* Footer Bottom Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <Link
          to="/history"
          className="text-xs text-slate-400 hover:text-white transition-colors"
        >
          ← Return to All Sessions
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/interview/setup"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-sky-500/20 transition-all"
          >
            Start Another Viva
          </Link>
        </div>
      </div>
    </div>
  );
}
