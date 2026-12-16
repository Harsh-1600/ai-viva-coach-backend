import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { checkBackendHealth } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Brain,
  MessageSquare,
  ShieldCheck,
  Activity,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Sparkles,
  Server,
  Layers,
  ArrowRight,
  UserPlus,
  LayoutDashboard,
  PlayCircle,
  GraduationCap,
  Briefcase,
  Award,
  Zap,
  Mic,
  TrendingUp,
  Scale,
} from 'lucide-react';
import Button from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [healthStatus, setHealthStatus] = useState({
    loading: true,
    healthy: false,
    data: null,
    error: null,
  });

  const testHealth = async () => {
    setHealthStatus((prev) => ({ ...prev, loading: true }));
    const result = await checkBackendHealth();
    setHealthStatus({
      loading: false,
      healthy: result.healthy,
      data: result.data || null,
      error: result.error || null,
    });
  };

  useEffect(() => {
    testHealth();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-20 animate-in fade-in duration-300">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
          <span>Oral Examination &amp; Technical Assessment Platform</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-[1.15]">
          Master Your Oral Defense &amp; <br className="hidden sm:inline" />
          <span className="text-blue-700">Technical Examinations</span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 leading-relaxed">
          Practice realistic oral examinations with adaptive follow-up questioning, voice-to-text responses,
          and structured 100-point rubric evaluations across correctness, depth, and clarity.
        </p>

        {/* CTA Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {isAuthenticated ? (
            <>
              <Link
                to="/interview/setup"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Start Viva Session</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-sm font-medium border border-slate-300 shadow-sm transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-blue-700" />
                <span>Candidate Dashboard</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-sm font-medium border border-slate-300 shadow-sm transition-colors"
              >
                <span>Sign In</span>
              </Link>
            </>
          )}
          <Link
            to="/evaluations/demo"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-900 text-sm font-medium border border-slate-200 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4 text-blue-700" />
            <span>Answer Evaluator</span>
          </Link>
        </div>
      </section>

      {/* Target Audiences */}
      <section className="space-y-6">
        <div className="text-center space-y-1.5">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Built for Academic &amp; Technical Rigor</h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">
            Designed for university viva voce defenses, technical interviews, and educator-led cohorts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card hoverEffect>
            <CardContent className="space-y-3 p-6">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">University Students</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Practice oral viva voce examinations for Operating Systems, Computer Networks, DBMS, and Computer Architecture
                with structured follow-up probes.
              </p>
              <p className="text-[11px] text-blue-700 font-medium pt-1">Academic viva &bull; Conceptual depth</p>
            </CardContent>
          </Card>

          <Card hoverEffect>
            <CardContent className="space-y-3 p-6">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Engineering Candidates</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Prepare for technical screens by verbalizing algorithmic trade-offs, time-space complexity,
                and edge-case reasoning in real time.
              </p>
              <p className="text-[11px] text-blue-700 font-medium pt-1">Technical interviews &bull; Trade-off drills</p>
            </CardContent>
          </Card>

          <Card hoverEffect>
            <CardContent className="space-y-3 p-6">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Educators &amp; Faculty</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Assign subject-specific viva tasks, monitor class proficiency analytics, and review printable
                student performance dossiers.
              </p>
              <p className="text-[11px] text-blue-700 font-medium pt-1">Cohort analytics &bull; Task grading</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 100-Point Rubric Showcase */}
      <section className="rounded-xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">
              <Scale className="w-3.5 h-3.5" />
              <span>Evaluation Rubric</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              100-Point Multi-Dimensional Assessment
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Every submitted response is graded across five weighted dimensions for consistent, transparent feedback.
            </p>
          </div>
          <Link
            to="/evaluations/demo"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-300 transition-colors shrink-0"
          >
            <span>Open Evaluator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-center">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xl font-bold text-blue-700">30 pts</span>
            <p className="text-xs font-semibold text-slate-900 mt-1">Technical Correctness</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Accurate mechanisms without misconceptions.</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xl font-bold text-blue-700">25 pts</span>
            <p className="text-xs font-semibold text-slate-900 mt-1">Conceptual Depth</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Understanding underlying system principles.</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xl font-bold text-blue-700">20 pts</span>
            <p className="text-xs font-semibold text-slate-900 mt-1">Completeness</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Covering core trade-offs and edge cases.</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xl font-bold text-blue-700">15 pts</span>
            <p className="text-xs font-semibold text-slate-900 mt-1">Clarity &amp; Structure</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Clear articulation with precise vocabulary.</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-xl font-bold text-blue-700">10 pts</span>
            <p className="text-xs font-semibold text-slate-900 mt-1">Relevance</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Direct answers without unnecessary tangents.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
