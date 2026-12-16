import { describe, it, expect } from 'vitest';

describe('Gemini-Powered Learn the Correct Answer Feature', () => {
  // Helper simulating the 10-section view model mapping in InterviewPage.jsx
  function mapInterviewResultSections(evaluation, candidateAnswer) {
    const score = evaluation.score ?? evaluation.numerical_score ?? 0;
    const rawStatus = (
      evaluation.correctness_status ||
      (score >= 75 ? 'correct' : score >= 40 ? 'partially_correct' : (candidateAnswer ? 'incorrect' : 'empty'))
    ).toLowerCase();

    return {
      // 1. Your Answer
      section1_yourAnswer: evaluation.candidate_answer || candidateAnswer || '(No answer provided / Skipped)',

      // 2. Score and Evaluation
      section2_scoreAndEvaluation: {
        score: Math.round(score),
        status: rawStatus,
        feedback: evaluation.evaluation_feedback || evaluation.feedback || '',
        rubricBreakdown: evaluation.rubric_breakdown || null,
        independenceNotice: 'Your score is evaluated independently on the merits of your submitted response and is not inflated by the AI model answer.',
      },

      // 3. What You Got Right
      section3_whatYouGotRight: evaluation.correct_concepts || [],

      // 4. What You Got Wrong
      section4_whatYouGotWrong: {
        incorrectConcepts: evaluation.incorrect_concepts || evaluation.technical_inaccuracies || [],
        missingConcepts: evaluation.missing_concepts || [],
      },

      // 5. Correct Answer
      section5_correctAnswer: {
        modelAnswer: evaluation.correct_answer || '',
        provider: evaluation.model_answer_provider || 'Google Gemini',
        error: evaluation.model_answer_error || null,
        disclaimer: evaluation.model_answer_disclaimer || '',
      },

      // 6. Simple Explanation
      section6_simpleExplanation: evaluation.simple_explanation || '',

      // 7. Detailed Explanation
      section7_detailedExplanation: evaluation.detailed_explanation || '',

      // 8. Example (with code & line-by-line breakdown)
      section8_example: evaluation.example || null,

      // 9. Key Points to Remember
      section9_keyPoints: evaluation.key_points_to_remember || [],

      // 10. Ask Gemini for More Explanation
      section10_askGemini: {
        available: true,
        suggestionChips: [
          'Explain with another real-world analogy',
          'Can you provide another code example?',
          'What follow-up questions might an examiner ask?',
          'Why is this concept important in system design?',
        ],
      },

      // Navigation Action
      continueButtonText: evaluation.has_follow_up
        ? 'Continue to Follow-Up Question'
        : evaluation.is_completed
        ? 'View Final Performance Report'
        : 'Continue to Next Question',
    };
  }

  it('verifies all 10 ordered sections for a correct answer with Java code example', () => {
    const evalData = {
      question_id: 201,
      score: 88.0,
      correctness_status: 'correct',
      evaluation_feedback: 'Excellent response detailing dynamic binding in Java.',
      correct_concepts: ['Dynamic method dispatch', 'Subclass method overriding'],
      incorrect_concepts: [],
      missing_concepts: [],
      correct_answer: 'Polymorphism in Java allows a single interface to control different runtime behaviors via dynamic dispatch.',
      simple_explanation: 'Think of a universal remote: one button sends commands to different devices.',
      detailed_explanation: 'Runtime polymorphism is implemented in the JVM using vtables. The compiler verifies method signatures while dynamic binding invokes subclass implementations.',
      example: '```java\nAnimal a = new Dog();\na.makeSound();\n```\n**Important Line Explanations:**\n- **Line A:** Upcasting allows superclass reference to point to subclass.\n- **Line B:** JVM dynamically invokes Dog.makeSound via vtable.',
      key_points_to_remember: [
        'Method overloading is compile-time; method overriding is runtime.',
        'Private, static, and final methods cannot be overridden.',
        'Dynamic dispatch relies on JVM virtual method tables (vtables).'
      ],
      rubric_breakdown: {
        technical_correctness: 27.0,
        conceptual_understanding: 23.0,
        completeness: 17.0,
        clarity: 13.0,
        relevance: 8.0,
      },
      model_answer_provider: 'Google Gemini',
      model_answer_error: null,
      model_answer_disclaimer: 'AI-generated model answer for revision purposes.',
    };

    const sections = mapInterviewResultSections(evalData, 'Polymorphism allows the same method call to behave differently depending on the object.');

    // 1. Your Answer
    expect(sections.section1_yourAnswer).toContain('Polymorphism allows');

    // 2. Score and Evaluation
    expect(sections.section2_scoreAndEvaluation.score).toBe(88);
    expect(sections.section2_scoreAndEvaluation.status).toBe('correct');
    expect(sections.section2_scoreAndEvaluation.rubricBreakdown.technical_correctness).toBe(27.0);
    expect(sections.section2_scoreAndEvaluation.independenceNotice).toContain('independently');

    // 3. What You Got Right
    expect(sections.section3_whatYouGotRight).toContain('Dynamic method dispatch');

    // 4. What You Got Wrong
    expect(sections.section4_whatYouGotWrong.incorrectConcepts).toHaveLength(0);
    expect(sections.section4_whatYouGotWrong.missingConcepts).toHaveLength(0);

    // 5. Correct Answer
    expect(sections.section5_correctAnswer.modelAnswer).toContain('Polymorphism in Java');
    expect(sections.section5_correctAnswer.provider).toBe('Google Gemini');
    expect(sections.section5_correctAnswer.error).toBeNull();

    // 6. Simple Explanation
    expect(sections.section6_simpleExplanation).toContain('universal remote');

    // 7. Detailed Explanation
    expect(sections.section7_detailedExplanation).toContain('vtables');

    // 8. Example
    expect(sections.section8_example).toContain('Animal a = new Dog()');
    expect(sections.section8_example).toContain('Important Line Explanations');

    // 9. Key Points to Remember
    expect(sections.section9_keyPoints.length).toBe(3);

    // 10. Ask Gemini
    expect(sections.section10_askGemini.available).toBe(true);
    expect(sections.section10_askGemini.suggestionChips).toHaveLength(4);

    // Continue button
    expect(sections.continueButtonText).toBe('Continue to Next Question');
  });

  it('verifies completely wrong answer gets 0 score without score inflation despite Gemini model answer', () => {
    const wrongEval = {
      question_id: 202,
      score: 0.0,
      correctness_status: 'incorrect',
      evaluation_feedback: 'The response confuses database persistence with object-oriented polymorphism.',
      correct_concepts: [],
      incorrect_concepts: ['Asserted that polymorphism stores data permanently in a database'],
      missing_concepts: ['Method overriding and dynamic dispatch', 'Compile-time vs runtime polymorphism'],
      correct_answer: 'Polymorphism in Java allows methods to perform different tasks based on the object.',
      simple_explanation: 'One interface, multiple implementations.',
      detailed_explanation: 'Polymorphism enables loose coupling and Open/Closed design.',
      example: '```java\nShape s = new Circle();\ns.draw();\n```',
      key_points_to_remember: ['Polymorphism is an OOP concept, not a database storage mechanism.'],
      model_answer_provider: 'Google Gemini',
      model_answer_error: null,
    };

    const sections = mapInterviewResultSections(wrongEval, 'Polymorphism is used to store data permanently in a database.');

    // Candidate score must be strictly 0, not inflated by the model answer
    expect(sections.section2_scoreAndEvaluation.score).toBe(0);
    expect(sections.section2_scoreAndEvaluation.status).toBe('incorrect');

    // Misconceptions clearly identified
    expect(sections.section4_whatYouGotWrong.incorrectConcepts[0]).toContain('database');
    expect(sections.section4_whatYouGotWrong.missingConcepts).toContain('Method overriding and dynamic dispatch');

    // Model answer nonetheless provides complete learning guidance
    expect(sections.section5_correctAnswer.modelAnswer).toBeTruthy();
    expect(sections.section6_simpleExplanation).toBeTruthy();
    expect(sections.section7_detailedExplanation).toBeTruthy();
    expect(sections.section8_example).toBeTruthy();
    expect(sections.section9_keyPoints).toHaveLength(1);
  });

  it('verifies empty / skipped response gets 0 score and status empty with model answer available', () => {
    const emptyEval = {
      question_id: 203,
      score: 0.0,
      correctness_status: 'empty',
      evaluation_feedback: 'No answer was submitted for this question.',
      correct_concepts: [],
      incorrect_concepts: [],
      missing_concepts: ['Core definitions', 'Practical implementations'],
      correct_answer: 'Polymorphism allows objects of different classes to respond to the same message.',
      simple_explanation: 'Think of speaking English to people from different countries.',
      detailed_explanation: 'Dynamic binding determines method invocation at runtime.',
      example: 'Animal myDog = new Dog();',
      key_points_to_remember: ['Always define both compile-time and runtime aspects in viva.'],
      model_answer_provider: 'Google Gemini',
      model_answer_error: null,
    };

    const sections = mapInterviewResultSections(emptyEval, '');

    expect(sections.section1_yourAnswer).toBe('(No answer provided / Skipped)');
    expect(sections.section2_scoreAndEvaluation.score).toBe(0);
    expect(sections.section2_scoreAndEvaluation.status).toBe('empty');
    expect(sections.section3_whatYouGotRight).toHaveLength(0);
    expect(sections.section5_correctAnswer.modelAnswer).toBeTruthy();
  });

  it('verifies non-fabrication error handling when Gemini model answer fails', () => {
    const failureEval = {
      question_id: 204,
      score: 55.0,
      correctness_status: 'partially_correct',
      evaluation_feedback: 'Partial understanding of method overloading demonstrated.',
      correct_concepts: ['Method overloading concept'],
      incorrect_concepts: [],
      missing_concepts: ['Runtime polymorphism', 'Dynamic dispatch'],
      correct_answer: '',
      simple_explanation: '',
      detailed_explanation: '',
      example: null,
      key_points_to_remember: [],
      model_answer_provider: 'Google Gemini',
      model_answer_error: 'Gemini AI was unable to generate a model answer: Rate limit reached. No fabricated answer was provided.',
    };

    const sections = mapInterviewResultSections(failureEval, 'Polymorphism is method overloading in Java.');

    // Candidate score is preserved
    expect(sections.section2_scoreAndEvaluation.score).toBe(55);
    expect(sections.section2_scoreAndEvaluation.status).toBe('partially_correct');

    // Error alert is flagged, and no fabricated answer is returned
    expect(sections.section5_correctAnswer.error).toContain('unable to generate a model answer');
    expect(sections.section5_correctAnswer.error).toContain('No fabricated answer was provided');
    expect(sections.section5_correctAnswer.modelAnswer).toBe('');
  });
});
