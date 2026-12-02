import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createAppServer } from '../server.js';

async function startTestServer() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quizforge-test-'));
  const { server } = createAppServer({ dataDir: tempDir });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    cleanup: async () => {
      await new Promise((resolve) => server.close(resolve));
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  };
}

test('full end-to-end API flow: meta, generate, submit, analytics, custom questions, delete', async () => {
  const { baseUrl, cleanup } = await startTestServer();
  try {
    // 1. Health & HTML shell
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('QuizForge'));

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.ok(health.bankSize >= 72);

    // 2. Meta
    const metaRes = await fetch(`${baseUrl}/api/meta`);
    const meta = await metaRes.json();
    assert.equal(meta.topics.length, 6);

    // 3. Add custom question & reject invalid custom question
    const badQRes = await fetch(`${baseUrl}/api/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'Too short', options: ['a', 'b'], correctIndex: 0 })
    });
    assert.equal(badQRes.status, 400);

    const addQRes = await fetch(`${baseUrl}/api/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: 'System Design',
        difficulty: 'medium',
        question: 'What is backpressure in streaming pipelines?',
        options: [
          'A mechanism allowing slow consumers to signal upstream producers to slow down',
          'A CSS layout property for flexbox',
          'A method to disable TLS certificates',
          'A type of SQL primary key'
        ],
        correctIndex: 0,
        explanation: 'Backpressure prevents buffer exhaustion when consumers lag behind producers.'
      })
    });
    assert.equal(addQRes.status, 201);
    const { added } = await addQRes.json();
    assert.equal(added.length, 1);

    // 4. Generate quiz
    const genRes = await fetch(`${baseUrl}/api/quizzes/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topics: ['System Design'],
        questionCount: 5,
        timePerQuestionSeconds: 45,
        mode: 'exam'
      })
    });
    assert.equal(genRes.status, 200);
    const { quiz } = await genRes.json();
    assert.equal(quiz.questions.length, 5);

    // 5. Submit quiz with 4 correct & 1 wrong
    const answers = {};
    quiz.questions.forEach((q, idx) => {
      answers[q.id] = idx < 4 ? q.correctIndex : (q.correctIndex + 1) % 4;
    });

    const submitRes = await fetch(`${baseUrl}/api/attempts/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quizId: quiz.id,
        title: quiz.title,
        mode: quiz.mode,
        topics: quiz.topics,
        questions: quiz.questions,
        answers,
        timeLimitSeconds: quiz.timeLimitSeconds,
        timeSpentSeconds: 95
      })
    });
    assert.equal(submitRes.status, 201);
    const { attempt } = await submitRes.json();
    assert.equal(attempt.scorePercent, 80);
    assert.equal(attempt.passed, true);
    assert.equal(attempt.review.length, 5);
    assert.ok(attempt.review[4].explanation.length > 5);

    // 6. Verify dashboard analytics reflects attempt
    const analyticsRes = await fetch(`${baseUrl}/api/analytics`);
    const analytics = await analyticsRes.json();
    assert.equal(analytics.summary.totalAttempts, 1);
    assert.equal(analytics.summary.averageScore, 80);
    assert.equal(analytics.recentAttempts[0].id, attempt.id);

    // 7. Generate from notes
    const notesRes = await fetch(`${baseUrl}/api/quizzes/from-notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notesText:
          'Idempotency: Repeated identical requests yield the same state.\nCanary Release: Routing a small subset of traffic to a new version first.',
        topic: 'DevOps'
      })
    });
    assert.equal(notesRes.status, 200);
    const notesPayload = await notesRes.json();
    assert.equal(notesPayload.quiz.questions.length, 2);

    // 8. Cleanup attempt & custom question
    const delAtt = await fetch(`${baseUrl}/api/attempts/${encodeURIComponent(attempt.id)}`, {
      method: 'DELETE'
    });
    assert.equal(delAtt.status, 200);

    const delQ = await fetch(`${baseUrl}/api/questions/${encodeURIComponent(added[0].id)}`, {
      method: 'DELETE'
    });
    assert.equal(delQ.status, 200);
  } finally {
    await cleanup();
  }
});
