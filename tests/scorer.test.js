import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_QUESTIONS } from '../src/engine/questionBank.js';
import { computeDashboardAnalytics, gradeQuizSubmission } from '../src/engine/scorer.js';

test('gradeQuizSubmission computes score, breakdown, grade, and explanations accurately', () => {
  const sample = BUILTIN_QUESTIONS.slice(0, 4);
  const answers = {
    [sample[0].id]: sample[0].correctIndex, // correct
    [sample[1].id]: sample[1].correctIndex, // correct
    [sample[2].id]: (sample[2].correctIndex + 1) % 4 // incorrect
    // sample[3] omitted -> skipped
  };

  const result = gradeQuizSubmission({
    title: 'JS Check',
    mode: 'exam',
    questions: sample,
    answers,
    flaggedIds: [sample[2].id],
    timeLimitSeconds: 180,
    timeSpentSeconds: 92
  });

  assert.equal(result.totalQuestions, 4);
  assert.equal(result.correctCount, 2);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.skippedCount, 1);
  assert.equal(result.scorePercent, 50);
  assert.equal(result.passed, false);
  assert.equal(result.grade, 'F');
  assert.equal(result.avgSecondsPerQuestion, 23);
  assert.equal(result.review[2].isFlagged, true);
  assert.equal(result.review[3].isSkipped, true);
  assert.equal(result.review[0].explanation, sample[0].explanation);
});

test('computeDashboardAnalytics aggregates KPIs, weakest/strongest topics, and improving trend', () => {
  const jsQs = BUILTIN_QUESTIONS.filter((q) => q.topic === 'JavaScript & Web').slice(0, 2);
  const pyQs = BUILTIN_QUESTIONS.filter((q) => q.topic === 'Python & Algorithms').slice(0, 2);

  const attempt1 = gradeQuizSubmission({
    title: 'Attempt 1',
    questions: [...jsQs, ...pyQs],
    answers: {
      [jsQs[0].id]: jsQs[0].correctIndex,
      [jsQs[1].id]: (jsQs[1].correctIndex + 1) % 4,
      [pyQs[0].id]: (pyQs[0].correctIndex + 1) % 4,
      [pyQs[1].id]: (pyQs[1].correctIndex + 1) % 4
    },
    timeLimitSeconds: 200,
    timeSpentSeconds: 100
  });
  attempt1.completedAt = '2026-12-01T10:00:00.000Z';

  const attempt2 = gradeQuizSubmission({
    title: 'Attempt 2',
    questions: [...jsQs, ...pyQs],
    answers: {
      [jsQs[0].id]: jsQs[0].correctIndex,
      [jsQs[1].id]: jsQs[1].correctIndex,
      [pyQs[0].id]: pyQs[0].correctIndex,
      [pyQs[1].id]: (pyQs[1].correctIndex + 1) % 4
    },
    timeLimitSeconds: 200,
    timeSpentSeconds: 80
  });
  attempt2.completedAt = '2026-12-02T10:00:00.000Z';

  const analytics = computeDashboardAnalytics([attempt1, attempt2], BUILTIN_QUESTIONS);

  assert.equal(analytics.summary.totalAttempts, 2);
  assert.equal(analytics.summary.totalQuestionsAnswered, 8);
  assert.equal(analytics.summary.averageScore, 50);
  assert.equal(analytics.summary.bestScore, 75);
  assert.equal(analytics.summary.passRate, 50);
  assert.equal(analytics.summary.passStreak, 1);
  assert.equal(analytics.summary.trendDirection, 'improving');
  assert.equal(analytics.strongestTopic.topic, 'JavaScript & Web');
  assert.equal(analytics.weakestTopic.topic, 'Python & Algorithms');
  assert.equal(analytics.scoreTrend.length, 2);
});
