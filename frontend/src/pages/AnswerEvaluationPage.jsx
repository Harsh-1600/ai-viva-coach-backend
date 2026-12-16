import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  HelpCircle,
  Zap,
  GraduationCap,
  Scale,
  RefreshCw,
} from 'lucide-react';
import { evaluateStandaloneAnswer } from '../api/interview';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import Select from '../components/ui/Select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import ScoreBadge from '../components/ui/ScoreBadge';

const SAMPLE_PRESETS = [
  {
    topic: 'Virtual Memory',
    difficulty: 'medium',
    target_level: 'Undergraduate',
    interview_type: 'Academic Viva',
    question: 'Explain how paging and the Translation Lookaside Buffer (TLB) work together to manage virtual memory.',
    answer: 'Virtual memory divides memory into fixed-size pages mapped to physical frames via a page table. The TLB is a high-speed hardware cache in the MMU that stores recent virtual-to-physical address translations. When a CPU accesses memory, it checks the TLB first; a hit avoids querying RAM for the page table entry, while a miss requires walking the page table and updating the TLB.',
  },
  {
    topic: 'Relational Databases',
    difficulty: 'medium',
    target_level: 'Junior SDE',
    interview_type: 'Technical Interview',
    question: 'What are the ACID properties in database management systems, and why is Isolation critical?',
    answer: 'ACID stands for Atomicity, Consistency, Isolation, and Durability. Atomicity ensures all or nothing. Consistency ensures validity constraints. Isolation prevents concurrent transactions from interfering with each other, preventing dirty reads and phantom reads. Durability guarantees committed data persists even during a system crash.',
  },
  {
    topic: 'Operating Systems',
    difficulty: 'hard',
    target_level: 'Master’s Candidate',
    interview_type: 'Academic Viva',
    question: 'Describe the four necessary conditions for a deadlock to occur and how Banker\'s algorithm prevents it.',
    answer: 'The four conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Banker\'s algorithm prevents deadlock by simulating resource allocation for maximum possible claims to ensure the system always remains in a safe state where at least one execution sequence finishes without deadlock.',
  },
];

export default function AnswerEvaluationPage() {
  const [topic, setTopic] = useState('Operating Systems');
  const [difficulty, setDifficulty] = useState('medium');
  const [targetLevel, setTargetLevel] = useState('Undergraduate');
  const [interviewType, setInterviewType] = useState('Academic Viva');
  const [questionText, setQuestionText] = useState(SAMPLE_PRESETS[0].question);
  const [candidateAnswer, setCandidateAnswer] = useState(SAMPLE_PRESETS[0].answer);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handlePresetSelect = (preset) => {
    setTopic(preset.topic);
    setDifficulty(preset.difficulty);
    setTargetLevel(preset.target_level);
    setInterviewType(preset.interview_type);
    setQuestionText(preset.question);
    setCandidateAnswer(preset.answer);
    setResult(null);
    setErrorMessage('');
  };

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!questionText.trim()) {
      setErrorMessage('Please provide a question to evaluate against.');
      return;
    }
    if (!candidateAnswer.trim()) {
      setErrorMessage('Please enter an answer to evaluate.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await evaluateStandaloneAnswer({
        question_text: questionText.trim(),
        topic: topic.trim() || 'General Viva',
        difficulty,
        target_level: targetLevel,
        interview_type: interviewType,
        candidate_answer: candidateAnswer.trim(),
      });

      if (!res.success) {
        setErrorMessage(res.error || 'Evaluation failed. Please try again.');
      } else {
        setResult(res.data);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Network error occurred during evaluation.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
            Interactive AI Evaluator
          </span>
          <span className="text-xs text-slate-500">•</span>
          <span className="text-xs text-slate-400">100-Point Rubric Sandbox</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1 flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-sky-400" />
          Answer Evaluation Sandbox
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Test any technical interview question and candidate answer against our strict 5-dimension viva rubric.
          Evaluates technical correctness, conceptual depth, clarity, and completeness with actionable feedback.
        </p>
      </div>

      {/* Preset Quick-Picks */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-400 mr-1">Sample Scenarios:</span>
        {SAMPLE_PRESETS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handlePresetSelect(p)}
            className="px-3 py-1 rounded-xl text-xs bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            {p.topic} ({p.difficulty})
          </button>
        ))}
      </div>

      {errorMessage && (
        <Alert variant="error" onDismiss={() => setErrorMessage('')}>
          {errorMessage}
        </Alert>
      )}

      {/* Input Form and Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Input Form Column */}
        <div className="lg:col-span-6 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Evaluation Parameters</CardTitle>
              <CardDescription>
                Configure the question, expected candidate caliber, and candidate response.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleEvaluate} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Topic / Subject"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Operating Systems"
                    required
                  />
                  <Select
                    label="Target Level"
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value)}
                    options={[
                      'Undergraduate',
                      'Master’s Candidate',
                      'Junior SDE',
                      'Senior SDE',
                      'Principal Engineer',
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Interview Mode"
                    value={interviewType}
                    onChange={(e) => setInterviewType(e.target.value)}
                    options={['Academic Viva', 'Technical Interview', 'System Design']}
                  />
                  <Select
                    label="Difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    options={[
                      { value: 'easy', label: 'Easy' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'hard', label: 'Hard' },
                    ]}
                  />
                </div>

                <Textarea
                  label="Question"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Enter the interviewer's technical question..."
                  rows={3}
                  required
                />

                <Textarea
                  label="Candidate Answer"
                  value={candidateAnswer}
                  onChange={(e) => setCandidateAnswer(e.target.value)}
                  placeholder="Type or paste the candidate's response..."
                  rows={6}
                  required
                  helperText="Evaluated for conceptual understanding, accuracy, completeness, and clarity."
                />

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isLoading}
                    className="w-full"
                    icon={Zap}
                  >
                    Evaluate Answer Now
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Evaluation Output Column */}
        <div className="lg:col-span-6 space-y-5">
          {result ? (
            <div className="space-y-5 animate-fade-in">
              {/* Score Header Card */}
              <Card className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border-slate-800">
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        AI Rubric Score
                      </span>
                      <div className="mt-1 flex items-baseline gap-2">
                        <ScoreBadge score={result.numerical_score} size="lg" />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 italic">
                        *AI-generated estimate based on 100-point viva rubric.
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] text-slate-400">Next Question Recommendation</span>
                      <p className="text-xs font-semibold text-sky-400 capitalize mt-0.5">
                        {result.difficulty_recommendation} Difficulty
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed border-t border-slate-800 pt-3">
                    {result.brief_explanation}
                  </p>
                </CardContent>
              </Card>

              {/* Rubric Dimensions Grid */}
              {result.rubric_breakdown && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Correctness</p>
                    <p className="text-sm font-bold text-sky-400 mt-1">
                      {result.rubric_breakdown.technical_correctness}/30
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Concepts</p>
                    <p className="text-sm font-bold text-sky-400 mt-1">
                      {result.rubric_breakdown.conceptual_understanding}/25
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Completeness</p>
                    <p className="text-sm font-bold text-sky-400 mt-1">
                      {result.rubric_breakdown.completeness}/20
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Clarity</p>
                    <p className="text-sm font-bold text-sky-400 mt-1">
                      {result.rubric_breakdown.clarity}/15
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 col-span-2 sm:col-span-1">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Relevance</p>
                    <p className="text-sm font-bold text-sky-400 mt-1">
                      {result.rubric_breakdown.relevance}/10
                    </p>
                  </div>
                </div>
              )}

              {/* Concept Diagnostics */}
              <Card>
                <CardContent className="space-y-4">
                  {/* Correct Concepts */}
                  {result.correct_concepts_identified?.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Correct Concepts Identified
                      </span>
                      <ul className="space-y-1.5 pl-2">
                        {result.correct_concepts_identified.map((concept, i) => (
                          <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-emerald-400 mt-0.5">•</span>
                            <span>{concept}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Missing Concepts */}
                  {result.missing_concepts?.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Missing Concepts / Gaps
                      </span>
                      <ul className="space-y-1.5 pl-2">
                        {result.missing_concepts.map((concept, i) => (
                          <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-amber-400 mt-0.5">•</span>
                            <span>{concept}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Technical Inaccuracies */}
                  {result.technical_inaccuracies?.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <span className="text-xs font-semibold text-rose-400 flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Technical Inaccuracies Identified
                      </span>
                      <ul className="space-y-1.5 pl-2">
                        {result.technical_inaccuracies.map((item, i) => (
                          <li key={i} className="text-xs text-rose-300 flex items-start gap-2">
                            <span className="text-rose-400 mt-0.5">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Improvement Suggestions */}
                  {result.improvement_suggestions?.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <span className="text-xs font-semibold text-sky-400 flex items-center gap-1.5 mb-2">
                        <Zap className="w-3.5 h-3.5" />
                        Specific Improvement Suggestions
                      </span>
                      <ul className="space-y-1.5 pl-2">
                        {result.improvement_suggestions.map((sugg, i) => (
                          <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-sky-400 mt-0.5">•</span>
                            <span>{sugg}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Ideal Outline */}
                  {result.suggested_ideal_outline?.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5 mb-2">
                        <BookOpen className="w-3.5 h-3.5" />
                        Suggested Ideal Answer Outline
                      </span>
                      <ol className="space-y-1.5 pl-2 list-decimal list-inside text-xs text-slate-300">
                        {result.suggested_ideal_outline.map((step, i) => (
                          <li key={i} className="leading-relaxed">
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Authoritative Reference Answer & Improved Viva Answer */}
              {(result.correct_answer || result.improved_answer) && (
                <Card className="border-indigo-500/30 bg-slate-950/80">
                  <CardHeader className="pb-3 border-b border-slate-800">
                    <CardTitle className="text-sm font-semibold text-indigo-400 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      Authoritative Reference Answer &amp; Model Articulation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    {result.correct_answer && (
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                          Technical Model Answer
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                          {result.correct_answer}
                        </p>
                      </div>
                    )}
                    {result.improved_answer && (
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          Improved Viva Answer (Model Articulation)
                        </span>
                        <p className="text-xs text-emerald-100 font-medium leading-relaxed bg-emerald-950/20 p-3 rounded-lg border border-emerald-500/20">
                          {result.improved_answer}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card className="border-dashed border-slate-800 bg-slate-950/20 text-center py-16 px-6">
              <Scale className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-300">No Evaluation Rendered Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
                Click <strong>Evaluate Answer Now</strong> or select a sample scenario above to see the AI rubric evaluation in action.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
