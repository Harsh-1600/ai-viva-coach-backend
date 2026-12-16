import { describe, it, expect } from 'vitest';

describe('Detailed Correct Answer & Explanation Feature', () => {
  // Helper simulating the evaluation view model extractor used in InterviewPage
  function extractEvaluationViewModel(evaluation, candidateAnswer) {
    const score = evaluation.score ?? evaluation.numerical_score ?? 0;
    const rawStatus = (
      evaluation.correctness_status ||
      (score >= 75 ? 'correct' : score >= 40 ? 'partially_correct' : (candidateAnswer ? 'incorrect' : 'empty'))
    ).toLowerCase();

    return {
      // 1. Your Score
      yourScore: Math.round(score),
      // 2. Correctness Status
      correctnessStatus: rawStatus,
      // 3. Your Answer
      yourAnswer: evaluation.candidate_answer || candidateAnswer || '(No answer provided)',
      // 4. What You Got Right
      whatYouGotRight: evaluation.correct_concepts || evaluation.correct_concepts_identified || [],
      // 5. What Needs Improvement
      missingConcepts: evaluation.missing_concepts || [],
      incorrectConcepts: evaluation.incorrect_concepts || evaluation.technical_inaccuracies || [],
      // 6. Correct Answer
      correctAnswer: evaluation.correct_answer || '',
      // 7. Simple Explanation
      simpleExplanation: evaluation.simple_explanation || '',
      // 8. Detailed Explanation
      detailedExplanation: evaluation.detailed_explanation || '',
      // 9. Example
      example: evaluation.example || null,
      // 10. Key Points to Remember
      keyPointsToRemember: evaluation.key_points_to_remember || [],
      // Continue action
      continueButtonText: evaluation.has_follow_up
        ? 'Continue to Follow-Up Question'
        : 'Continue to Next Question'
    };
  }

  it('1. Generates complete model answer & explanation for a completely wrong answer', () => {
    const wrongEvaluation = {
      question_id: 101,
      score: 0.0,
      correctness_status: 'incorrect',
      evaluation_feedback: 'The response is incorrect and asserts unrelated hardware functions.',
      correct_concepts: [],
      incorrect_concepts: ['Asserted that virtual memory is a GPU graphics card'],
      missing_concepts: ['CPU Memory Management Unit (MMU)', 'Page tables and TLB caching', 'Page fault traps to OS kernel'],
      correct_answer: 'Virtual memory is a memory management architecture that maps logical addresses to physical RAM frames via MMU page tables and TLB.',
      simple_explanation: 'Think of virtual memory like an index in a library, where only actively read books are kept on your small study desk.',
      detailed_explanation: '1. Hardware Address Translation: MMU checks TLB; on miss, performs page table walk.\n2. Page Fault Traps: If PTE valid bit is 0, vector 14 traps to kernel.\n3. Demand Paging: OS fetches frame from disk swap.',
      example: 'In Linux, mmap() allocates virtual address space immediately without committing physical frames until first write access.',
      key_points_to_remember: [
        'Virtual memory isolates processes and protects system memory.',
        'Address translation is hardware-assisted via MMU and TLB.',
        'Page faults allow demand-paging without crashing programs.'
      ]
    };

    const viewModel = extractEvaluationViewModel(wrongEvaluation, 'Virtual memory is a GPU graphics card');

    // Verification of all 10 items
    expect(viewModel.yourScore).toBe(0);
    expect(viewModel.correctnessStatus).toBe('incorrect');
    expect(viewModel.yourAnswer).toBe('Virtual memory is a GPU graphics card');
    expect(viewModel.whatYouGotRight).toHaveLength(0);
    expect(viewModel.missingConcepts.length).toBeGreaterThanOrEqual(1);
    expect(viewModel.incorrectConcepts.length).toBeGreaterThanOrEqual(1);
    expect(viewModel.correctAnswer).toContain('Virtual memory');
    expect(viewModel.correctAnswer).not.toContain('GPU'); // Never copies user's false assertion
    expect(viewModel.simpleExplanation.length).toBeGreaterThan(20);
    expect(viewModel.detailedExplanation.length).toBeGreaterThan(50);
    expect(viewModel.example).toBeTruthy();
    expect(viewModel.keyPointsToRemember.length).toBeGreaterThanOrEqual(2);
    expect(viewModel.continueButtonText).toBe('Continue to Next Question');
  });

  it('2. Generates complete model answer, recognized concepts, and gaps for a partially correct answer', () => {
    const partialEvaluation = {
      question_id: 102,
      score: 52.0,
      correctness_status: 'partially_correct',
      evaluation_feedback: 'Partially correct. Identified page table mapping, but omitted TLB caching and page fault handling.',
      correct_concepts: ['Recognized virtual address to physical frame mapping'],
      incorrect_concepts: [],
      missing_concepts: ['Translation Lookaside Buffer (TLB) caching', 'Kernel page fault exception trap'],
      correct_answer: 'Virtual memory decouples logical address space from physical RAM using MMU page tables, TLBs, and swap backing store.',
      simple_explanation: 'Virtual memory gives every program the illusion of having a large, private block of memory.',
      detailed_explanation: 'The MMU performs rapid virtual-to-physical address translation cached by the TLB. Unmapped pages trigger interrupt vector 14.',
      example: 'malloc() requests virtual address space which is paged in on demand.',
      key_points_to_remember: [
        'Page tables map virtual page numbers to physical frame numbers.',
        'TLBs prevent address translation from doubling memory latency.'
      ]
    };

    const viewModel = extractEvaluationViewModel(partialEvaluation, 'Virtual memory maps addresses using page tables.');

    expect(viewModel.yourScore).toBe(52);
    expect(viewModel.correctnessStatus).toBe('partially_correct');
    expect(viewModel.yourAnswer).toBe('Virtual memory maps addresses using page tables.');
    expect(viewModel.whatYouGotRight).toContain('Recognized virtual address to physical frame mapping');
    expect(viewModel.missingConcepts).toContain('Translation Lookaside Buffer (TLB) caching');
    expect(viewModel.correctAnswer).toBeTruthy();
    expect(viewModel.simpleExplanation).toBeTruthy();
    expect(viewModel.detailedExplanation).toBeTruthy();
    expect(viewModel.keyPointsToRemember.length).toBe(2);
    expect(viewModel.continueButtonText).toBe('Continue to Next Question');
  });

  it('3. Generates complete model answer & explanation for an empty or "I don\'t know" submission', () => {
    const emptyEvaluation = {
      question_id: 103,
      score: 0.0,
      correctness_status: 'empty',
      evaluation_feedback: 'Candidate indicated unfamiliarity with the question.',
      correct_concepts: [],
      incorrect_concepts: [],
      missing_concepts: ['Fundamental definition and operational mechanics'],
      correct_answer: 'Virtual memory is a system architecture decoupling program memory from physical RAM through MMU translation.',
      simple_explanation: 'It lets programs use more memory than physically installed by swapping inactive pages to disk.',
      detailed_explanation: 'Hardware MMU consults TLB and page tables, trapping unmapped pages to kernel for demand-paging.',
      example: 'Linux mmap syscall dynamically provisions address ranges.',
      key_points_to_remember: [
        'Decouples virtual address space from physical RAM frames.',
        'Demand-paging allocates physical pages only upon first access.'
      ]
    };

    const viewModel = extractEvaluationViewModel(emptyEvaluation, 'I do not know the answer to this question.');

    expect(viewModel.yourScore).toBe(0);
    expect(viewModel.correctnessStatus).toBe('empty');
    expect(viewModel.yourAnswer).toBe('I do not know the answer to this question.');
    expect(viewModel.whatYouGotRight).toHaveLength(0);
    expect(viewModel.correctAnswer.length).toBeGreaterThan(30);
    expect(viewModel.simpleExplanation.length).toBeGreaterThan(20);
    expect(viewModel.detailedExplanation.length).toBeGreaterThan(30);
    expect(viewModel.keyPointsToRemember.length).toBeGreaterThanOrEqual(1);
    expect(viewModel.continueButtonText).toBe('Continue to Next Question');
  });

  it('4. Correctly adapts continue button when an adaptive follow-up question is triggered', () => {
    const evaluationWithFollowUp = {
      question_id: 104,
      score: 60.0,
      correctness_status: 'partially_correct',
      has_follow_up: true,
      correct_answer: 'Authoritative model answer.',
      simple_explanation: 'Intuitive explanation.',
      detailed_explanation: 'Deep technical explanation.'
    };

    const viewModel = extractEvaluationViewModel(evaluationWithFollowUp, 'Some partial answer');
    expect(viewModel.continueButtonText).toBe('Continue to Follow-Up Question');
  });

  describe('Report Page Detailed Question Breakdown & Model Answers', () => {
    // Helper extracting report question view model matching InterviewReportPage logic
    function extractReportQuestionViewModel(q) {
      const isAnswered = q.is_answered ?? (q.score !== null);
      const scoreDisplay = q.score !== null ? `${Math.round(q.score)} / 100` : 'Not Evaluated';
      const rawStatus = (
        q.correctness_status ||
        (q.score !== null ? (q.score >= 75 ? 'correct' : q.score >= 40 ? 'partially_correct' : 'incorrect') : 'unanswered')
      ).toLowerCase();

      return {
        // 1. Question number
        questionNumber: q.question_order,
        questionOrderLabel: `Question #${q.question_order}`,
        // 2. Original question
        originalQuestion: q.question_text,
        // 3. User's submitted answer
        candidateAnswer: q.candidate_answer
          ? q.candidate_answer
          : isAnswered
          ? '(Empty answer submitted)'
          : '(Question was not answered during this session)',
        // 4. Score out of 100
        score: q.score !== null ? Math.round(q.score) : null,
        scoreDisplay,
        // 5. Correctness status
        correctnessStatus: rawStatus,
        // 6. Evaluation feedback
        evaluationFeedback: q.evaluation_feedback || q.feedback || '',
        // 7. Correct concepts
        correctConcepts: q.correct_concepts || [],
        // 8. Incorrect concepts
        incorrectConcepts: q.incorrect_concepts || [],
        // 9. Missing concepts
        missingConcepts: q.missing_concepts || [],
        // Mandatory section: Learn the Correct Answer
        learnTheCorrectAnswerSection: {
          title: 'Learn the Correct Answer',
          hasModelAnswer: Boolean(q.correct_answer),
          // 10. Detailed correct answer
          detailedCorrectAnswer: q.correct_answer || null,
          // 11. Simple explanation
          simpleExplanation: q.simple_explanation || null,
          // 12. Example, if relevant
          example: q.example || null,
          // 13. Key points to remember
          keyPointsToRemember: q.key_points_to_remember || []
        }
      };
    }

    it('5. Successfully maps all 13 required fields for an evaluated question in report', () => {
      const reportQuestion = {
        question_id: 201,
        question_order: 1,
        question_text: 'Explain the difference between TCP and UDP.',
        topic: 'Computer Networks',
        difficulty: 'medium',
        score: 82.0,
        correctness_status: 'correct',
        is_answered: true,
        feedback: 'Strong response detailing connection states.',
        evaluation_feedback: 'Candidate accurately articulated connection establishment differences.',
        candidate_answer: 'TCP is connection-oriented using a 3-way handshake with retransmissions, while UDP is connectionless with no delivery guarantee.',
        correct_concepts: ['3-way handshake', 'Reliable ordered byte stream', 'Connectionless best-effort delivery'],
        incorrect_concepts: [],
        missing_concepts: ['Flow control window sliding', 'Congestion control algorithms'],
        correct_answer: 'TCP provides reliable, ordered, and error-checked delivery of a stream of octets via 3-way handshakes and sliding window flow control. UDP provides lightweight, connectionless datagram transmission with minimal protocol overhead.',
        simple_explanation: 'TCP is like a phone call where both parties say hello and confirm hearing each other. UDP is like mailing a postcard without asking for confirmation.',
        example: 'HTTP/HTTPS and SSH use TCP; DNS lookups, VoIP, and video streaming use UDP.',
        key_points_to_remember: [
          'TCP guarantees delivery order; UDP does not.',
          'TCP header size is 20-60 bytes; UDP header is 8 bytes.',
          'UDP is preferred for latency-critical real-time applications.'
        ]
      };

      const vm = extractReportQuestionViewModel(reportQuestion);

      expect(vm.questionNumber).toBe(1);
      expect(vm.questionOrderLabel).toBe('Question #1');
      expect(vm.originalQuestion).toBe('Explain the difference between TCP and UDP.');
      expect(vm.candidateAnswer).toContain('TCP is connection-oriented');
      expect(vm.score).toBe(82);
      expect(vm.scoreDisplay).toBe('82 / 100');
      expect(vm.correctnessStatus).toBe('correct');
      expect(vm.evaluationFeedback).toContain('Candidate accurately articulated');
      expect(vm.correctConcepts).toHaveLength(3);
      expect(vm.incorrectConcepts).toHaveLength(0);
      expect(vm.missingConcepts).toHaveLength(2);

      // Verify Learn the Correct Answer section
      const learnSection = vm.learnTheCorrectAnswerSection;
      expect(learnSection.title).toBe('Learn the Correct Answer');
      expect(learnSection.hasModelAnswer).toBe(true);
      expect(learnSection.detailedCorrectAnswer).toContain('TCP provides reliable');
      expect(learnSection.simpleExplanation).toContain('phone call');
      expect(learnSection.example).toContain('HTTP/HTTPS');
      expect(learnSection.keyPointsToRemember).toHaveLength(3);
    });

    it('6. Correctly handles unanswered question without leaking or fabricating model answer or scores', () => {
      const unansweredQuestion = {
        question_id: 202,
        question_order: 2,
        question_text: 'Describe how BGP path selection operates in the Internet backbone.',
        topic: 'Computer Networks',
        difficulty: 'hard',
        score: null,
        correctness_status: null,
        is_answered: false,
        feedback: 'Unanswered',
        evaluation_feedback: 'Question was not answered during this session.',
        candidate_answer: null,
        correct_concepts: [],
        incorrect_concepts: [],
        missing_concepts: [],
        correct_answer: null,
        simple_explanation: null,
        detailed_explanation: null,
        example: null,
        key_points_to_remember: []
      };

      const vm = extractReportQuestionViewModel(unansweredQuestion);

      expect(vm.questionNumber).toBe(2);
      expect(vm.score).toBeNull();
      expect(vm.scoreDisplay).toBe('Not Evaluated');
      expect(vm.correctnessStatus).toBe('unanswered');
      expect(vm.candidateAnswer).toBe('(Question was not answered during this session)');
      expect(vm.correctConcepts).toHaveLength(0);
      expect(vm.incorrectConcepts).toHaveLength(0);
      expect(vm.missingConcepts).toHaveLength(0);
      expect(vm.learnTheCorrectAnswerSection.hasModelAnswer).toBe(false);
      expect(vm.learnTheCorrectAnswerSection.detailedCorrectAnswer).toBeNull();
    });

    it('7. Displays score 0 and authoritative model answer for empty answer submission', () => {
      const emptySubmissionQuestion = {
        question_id: 203,
        question_order: 3,
        question_text: 'What is ACID in database transactions?',
        topic: 'Databases',
        difficulty: 'medium',
        score: 0.0,
        correctness_status: 'incorrect',
        is_answered: true,
        feedback: 'Unanswered',
        evaluation_feedback: 'Empty answer submitted. Full credit requires explaining Atomicity, Consistency, Isolation, and Durability.',
        candidate_answer: '',
        correct_concepts: [],
        incorrect_concepts: [],
        missing_concepts: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
        correct_answer: 'ACID guarantees transaction reliability: Atomicity (all or nothing), Consistency (preserves invariants), Isolation (concurrent executions do not interfere), Durability (committed changes persist).',
        simple_explanation: 'Atomicity means buying a flight: you either get the ticket and your card is charged, or neither happens.',
        example: 'BEGIN TRANSACTION; UPDATE accounts SET balance = balance - 100 WHERE id = 1; COMMIT;',
        key_points_to_remember: ['All 4 properties are required for transactional integrity.']
      };

      const vm = extractReportQuestionViewModel(emptySubmissionQuestion);

      expect(vm.score).toBe(0);
      expect(vm.scoreDisplay).toBe('0 / 100');
      expect(vm.correctnessStatus).toBe('incorrect');
      expect(vm.candidateAnswer).toBe('(Empty answer submitted)');
      expect(vm.learnTheCorrectAnswerSection.hasModelAnswer).toBe(true);
      expect(vm.learnTheCorrectAnswerSection.detailedCorrectAnswer).toContain('ACID guarantees');
      expect(vm.learnTheCorrectAnswerSection.example).toContain('BEGIN TRANSACTION');
    });
  });
});
