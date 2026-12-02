import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_QUESTIONS, TOPICS } from '../src/engine/questionBank.js';
import {
  generateQuizFromNotes,
  generateSmartQuiz,
  shuffleQuestionOptions
} from '../src/engine/smartGenerator.js';
import { gradeQuizSubmission } from '../src/engine/scorer.js';

test('builtin question bank integrity check', () => {
  assert.ok(BUILTIN_QUESTIONS.length >= 72, 'Expected at least 72 curated questions');
  const ids = new Set();
  for (const q of BUILTIN_QUESTIONS) {
    assert.ok(!ids.has(q.id), `Duplicate ID: ${q.id}`);
    ids.add(q.id);
    assert.ok(TOPICS.includes(q.topic), `Unknown topic: ${q.topic}`);
    assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3, `Invalid correctIndex in ${q.id}`);
    assert.ok(q.explanation && q.explanation.length > 15, `Missing explanation in ${q.id}`);
  }
});

test('shuffleQuestionOptions preserves correct answer mapping', () => {
  const original = BUILTIN_QUESTIONS[0];
  const expectedText = original.options[original.correctIndex];
  for (let i = 0; i < 10; i += 1) {
    const shuffled = shuffleQuestionOptions(original);
    assert.equal(shuffled.options.length, 4);
    assert.equal(shuffled.options[shuffled.correctIndex], expectedText);
  }
});

test('generateSmartQuiz filters by topics and difficulty and computes time limit', () => {
  const quiz = generateSmartQuiz({
    allQuestions: BUILTIN_QUESTIONS,
    attempts: [],
    topics: ['Databases & SQL'],
    difficulty: 'medium',
    questionCount: 4,
    timePerQuestionSeconds: 60,
    mode: 'exam'
  });

  assert.equal(quiz.totalQuestions, 4);
  assert.equal(quiz.timeLimitSeconds, 240);
  assert.equal(quiz.mode, 'exam');
  for (const q of quiz.questions) {
    assert.equal(q.topic, 'Databases & SQL');
    assert.equal(q.difficulty, 'medium');
  }
});

test('generateSmartQuiz adaptive strategy prioritizes weakest topic', () => {
  const dbQs = BUILTIN_QUESTIONS.filter((q) => q.topic === 'Databases & SQL').slice(0, 3);
  const jsQs = BUILTIN_QUESTIONS.filter((q) => q.topic === 'JavaScript & Web').slice(0, 3);

  // User got 100% on JS and 0% on Databases
  const pastAttempt = gradeQuizSubmission({
    questions: [...dbQs, ...jsQs],
    answers: {
      [dbQs[0].id]: (dbQs[0].correctIndex + 1) % 4,
      [dbQs[1].id]: (dbQs[1].correctIndex + 1) % 4,
      [dbQs[2].id]: (dbQs[2].correctIndex + 1) % 4,
      [jsQs[0].id]: jsQs[0].correctIndex,
      [jsQs[1].id]: jsQs[1].correctIndex,
      [jsQs[2].id]: jsQs[2].correctIndex
    },
    timeLimitSeconds: 300,
    timeSpentSeconds: 120
  });

  const adaptiveQuiz = generateSmartQuiz({
    allQuestions: [...dbQs, ...jsQs],
    attempts: [pastAttempt],
    topics: ['Databases & SQL', 'JavaScript & Web'],
    strategy: 'adaptive',
    questionCount: 3
  });

  const dbCount = adaptiveQuiz.questions.filter((q) => q.topic === 'Databases & SQL').length;
  assert.equal(dbCount, 3, 'Adaptive quiz should prioritize the 0% accuracy topic');
});

test('generateQuizFromNotes extracts definitions, Q&A, and declarative facts', () => {
  const notes = `
    Sharding: Splitting a large database horizontally across multiple independent nodes.
    Replication: Maintaining redundant copies of data across servers for fault tolerance.
    Q: What does CAP stand for?
    A: Consistency, Availability, and Partition Tolerance.
    Exp: Distributed stores must trade off C and A during a network partition.
    Memcached is an in-memory key-value cache used to speed up dynamic web applications.
  `;

  const quiz = generateQuizFromNotes({
    notesText: notes,
    topic: 'Distributed Systems',
    maxQuestions: 10,
    timePerQuestionSeconds: 30
  });

  assert.equal(quiz.totalQuestions, 4);
  assert.equal(quiz.timeLimitSeconds, 120);
  for (const q of quiz.questions) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.ok(q.explanation.length > 5);
  }
});
