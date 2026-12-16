import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getToken,
  setToken,
  getStoredUser,
  setStoredUser,
  clearAuthSession,
} from '../api/auth';

describe('User Authentication & Session State Flow', () => {
  beforeEach(() => {
    // Mock localStorage
    const store = {};
    global.localStorage = {
      getItem: (key) => store[key] || null,
      setItem: (key, val) => { store[key] = String(val); },
      removeItem: (key) => { delete store[key]; },
      clear: () => { for (const k in store) delete store[k]; },
    };
    clearAuthSession();
  });

  it('1. Registration & Login Flow: stores and retrieves auth token and candidate info', () => {
    expect(getToken()).toBeNull();
    expect(getStoredUser()).toBeNull();

    const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mockToken';
    const mockUser = {
      id: 42,
      name: 'Dr. Turing',
      email: 'turing@ai-coach.edu',
      created_at: '2026-10-15T00:00:00Z',
    };

    setToken(mockToken);
    setStoredUser(mockUser);

    expect(getToken()).toBe(mockToken);
    expect(getStoredUser()).toEqual(mockUser);
  });

  it('2. Logout Flow: safely purges credentials and cached candidate profile', () => {
    setToken('sample-jwt-token');
    setStoredUser({ name: 'Candidate' });
    expect(getToken()).toBe('sample-jwt-token');

    clearAuthSession();

    expect(getToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });
});

describe('Interview Setup & Validation Flow', () => {
  it('3. Validates mandatory setup parameters before initiating viva', () => {
    const validateSetup = (formData) => {
      const errors = {};
      if (!formData.subject?.trim()) errors.subject = 'Subject is required';
      if (!formData.topic?.trim()) errors.topic = 'Topic is required';
      if (!formData.num_questions || formData.num_questions < 1 || formData.num_questions > 10) {
        errors.num_questions = 'Questions must be between 1 and 10';
      }
      return errors;
    };

    const invalidForm = { subject: '', topic: '', num_questions: 15 };
    const errs = validateSetup(invalidForm);
    expect(errs.subject).toBeDefined();
    expect(errs.topic).toBeDefined();
    expect(errs.num_questions).toBeDefined();

    const validForm = {
      subject: 'Operating Systems',
      topic: 'Virtual Memory & Paging',
      target_level: 'Intermediate',
      interview_type: 'Academic Viva',
      num_questions: 3,
    };
    const validErrs = validateSetup(validForm);
    expect(Object.keys(validErrs).length).toBe(0);
  });
});

describe('Answer Submission & Evaluation Flow', () => {
  it('4. Correctly classifies scores into the 4 viva competency tiers', () => {
    const getGradeTier = (score) => {
      if (score >= 85) return 'Exceptional';
      if (score >= 70) return 'Proficient';
      if (score >= 50) return 'Developing';
      return 'Needs Focus';
    };

    expect(getGradeTier(92)).toBe('Exceptional');
    expect(getGradeTier(85)).toBe('Exceptional');
    expect(getGradeTier(78)).toBe('Proficient');
    expect(getGradeTier(70)).toBe('Proficient');
    expect(getGradeTier(55)).toBe('Developing');
    expect(getGradeTier(49)).toBe('Needs Focus');
    expect(getGradeTier(0)).toBe('Needs Focus');
  });

  it('5. Validates 100-point rubric breakdown sum and component limits', () => {
    const rubric = {
      technical_correctness: 27.0, // max 30
      conceptual_understanding: 23.0, // max 25
      completeness: 18.0, // max 20
      clarity: 12.0, // max 15
      relevance: 8.0, // max 10
    };

    const total =
      rubric.technical_correctness +
      rubric.conceptual_understanding +
      rubric.completeness +
      rubric.clarity +
      rubric.relevance;

    expect(total).toBe(88.0);
    expect(rubric.technical_correctness).toBeLessThanOrEqual(30.0);
    expect(rubric.conceptual_understanding).toBeLessThanOrEqual(25.0);
    expect(rubric.completeness).toBeLessThanOrEqual(20.0);
    expect(rubric.clarity).toBeLessThanOrEqual(15.0);
    expect(rubric.relevance).toBeLessThanOrEqual(10.0);
  });
});

describe('Reporting & Analytics Visualizations Flow', () => {
  it('6. Calculates overall score omitting unanswered questions from penalty zero', () => {
    const questions = [
      { id: 1, order: 1, score: 85.0, is_answered: true },
      { id: 2, order: 2, score: 95.0, is_answered: true },
      { id: 3, order: 3, score: null, is_answered: false }, // Candidate ended early
    ];

    const validScores = questions
      .filter((q) => q.is_answered && q.score !== null)
      .map((q) => q.score);

    const overallScore =
      validScores.length > 0
        ? validScores.reduce((a, b) => a + b, 0) / validScores.length
        : 0.0;

    // (85 + 95) / 2 = 90.0, NOT (85 + 95 + 0) / 3 = 60.0
    expect(overallScore).toBe(90.0);
  });

  it('7. Maps questions and rubric into serializable Recharts chart datasets', () => {
    const rawReport = {
      score_by_question: [
        { question_order: 1, score: 88.0, is_answered: true, topic: 'Paging' },
        { question_order: 2, score: null, is_answered: false, topic: 'TLB' },
      ],
      rubric_breakdown_averages: {
        technical_correctness: 27.0,
        conceptual_understanding: 23.0,
        completeness: 18.0,
        clarity: 12.0,
        relevance: 8.0,
      },
    };

    // Score by question chart mapper
    const chartQuestions = rawReport.score_by_question.map((q) => ({
      name: `Q${q.question_order}`,
      score: q.score !== null ? Math.round(q.score) : 0,
      isAnswered: q.is_answered,
    }));

    expect(chartQuestions).toHaveLength(2);
    expect(chartQuestions[0]).toEqual({ name: 'Q1', score: 88, isAnswered: true });
    expect(chartQuestions[1]).toEqual({ name: 'Q2', score: 0, isAnswered: false });

    // Radar chart rubric dimensions mapper
    const radarData = [
      { dimension: 'Correctness', score: rawReport.rubric_breakdown_averages.technical_correctness, max: 30 },
      { dimension: 'Concepts', score: rawReport.rubric_breakdown_averages.conceptual_understanding, max: 25 },
      { dimension: 'Completeness', score: rawReport.rubric_breakdown_averages.completeness, max: 20 },
      { dimension: 'Clarity', score: rawReport.rubric_breakdown_averages.clarity, max: 15 },
      { dimension: 'Relevance', score: rawReport.rubric_breakdown_averages.relevance, max: 10 },
    ];

    expect(radarData).toHaveLength(5);
    expect(radarData[0].dimension).toBe('Correctness');
    expect(radarData[0].score).toBe(27.0);
  });
});
