import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPICS, DIFFICULTIES } from './src/engine/questionBank.js';
import { QuizStore } from './src/engine/store.js';
import { generateSmartQuiz, generateQuizFromNotes } from './src/engine/smartGenerator.js';
import { gradeQuizSubmission, computeDashboardAnalytics } from './src/engine/scorer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'src', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Request payload too large.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', reject);
  });
}

function validateCustomQuestion(q) {
  if (!q || typeof q !== 'object') return 'Question payload must be an object.';
  if (typeof q.question !== 'string' || q.question.trim().length < 5) {
    return 'Question text must be at least 5 characters.';
  }
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    return 'Each question must have exactly 4 options.';
  }
  if (q.options.some((opt) => typeof opt !== 'string' || !opt.trim())) {
    return 'All 4 options must be non-empty strings.';
  }
  if (
    typeof q.correctIndex !== 'number' ||
    !Number.isInteger(q.correctIndex) ||
    q.correctIndex < 0 ||
    q.correctIndex > 3
  ) {
    return 'correctIndex must be an integer between 0 and 3.';
  }
  return null;
}

function serveStatic(reqPath, res) {
  const cleanPath = reqPath === '/' ? '/index.html' : reqPath;
  const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
  if (!resolved.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  let filePath = resolved;
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, content) => {
    if (err) {
      sendJson(res, 500, { error: 'Failed to load static resource.' });
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

export function createAppServer({ dataDir } = {}) {
  const store = new QuizStore(dataDir);

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    try {
      // API Routes
      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          bankSize: store.getAllQuestions().length
        });
      }

      if (pathname === '/api/meta' && method === 'GET') {
        const allQuestions = store.getAllQuestions();
        const topicCounts = {};
        for (const q of allQuestions) {
          topicCounts[q.topic] = (topicCounts[q.topic] || 0) + 1;
        }
        const allTopics = Array.from(new Set([...TOPICS, ...Object.keys(topicCounts)]));
        return sendJson(res, 200, {
          topics: allTopics,
          topicCounts,
          difficulties: DIFFICULTIES,
          totalQuestions: allQuestions.length,
          customCount: store.getCustomQuestions().length
        });
      }

      if (pathname === '/api/questions' && method === 'GET') {
        const topic = url.searchParams.get('topic');
        const difficulty = url.searchParams.get('difficulty');
        let questions = store.getAllQuestions();
        if (topic) questions = questions.filter((q) => q.topic === topic);
        if (difficulty && difficulty !== 'mixed') {
          questions = questions.filter((q) => q.difficulty === difficulty);
        }
        return sendJson(res, 200, { questions });
      }

      if (pathname === '/api/questions' && method === 'POST') {
        const body = await readJsonBody(req);
        const list = Array.isArray(body.questions) ? body.questions : [body];
        if (list.length === 0) {
          return sendJson(res, 400, { error: 'No questions provided.' });
        }
        const normalized = [];
        for (const item of list) {
          const err = validateCustomQuestion(item);
          if (err) return sendJson(res, 400, { error: err });
          normalized.push({
            topic: (item.topic || 'Custom Topics').trim(),
            difficulty: DIFFICULTIES.includes(item.difficulty) ? item.difficulty : 'medium',
            question: item.question.trim(),
            options: item.options.map((o) => o.trim()),
            correctIndex: item.correctIndex,
            explanation:
              typeof item.explanation === 'string' && item.explanation.trim()
                ? item.explanation.trim()
                : 'Custom question added to your bank.',
            tags: Array.isArray(item.tags) ? item.tags : ['custom']
          });
        }
        const added = store.addCustomQuestions(normalized);
        return sendJson(res, 201, { added });
      }

      if (pathname.startsWith('/api/questions/') && method === 'DELETE') {
        const id = decodeURIComponent(pathname.slice('/api/questions/'.length));
        const deleted = store.deleteCustomQuestion(id);
        if (!deleted) {
          return sendJson(res, 404, { error: 'Custom question not found.' });
        }
        return sendJson(res, 200, { deleted: true, id });
      }

      if (pathname === '/api/quizzes/generate' && method === 'POST') {
        const body = await readJsonBody(req);
        const quiz = generateSmartQuiz({
          allQuestions: store.getAllQuestions(),
          attempts: store.getAttempts(),
          topics: body.topics,
          difficulty: body.difficulty,
          questionCount: body.questionCount,
          timePerQuestionSeconds: body.timePerQuestionSeconds,
          totalTimeSeconds: body.totalTimeSeconds,
          mode: body.mode,
          strategy: body.strategy,
          shuffleQuestions: body.shuffleQuestions !== false,
          shuffleOptions: body.shuffleOptions !== false,
          title: body.title
        });
        return sendJson(res, 200, { quiz });
      }

      if (pathname === '/api/quizzes/from-notes' && method === 'POST') {
        const body = await readJsonBody(req);
        const quiz = generateQuizFromNotes({
          notesText: body.notesText,
          topic: body.topic,
          difficulty: body.difficulty,
          maxQuestions: body.maxQuestions,
          timePerQuestionSeconds: body.timePerQuestionSeconds,
          mode: body.mode,
          title: body.title
        });
        return sendJson(res, 200, { quiz });
      }

      if (pathname === '/api/saved-quizzes' && method === 'GET') {
        return sendJson(res, 200, { quizzes: store.getSavedQuizzes() });
      }

      if (pathname === '/api/saved-quizzes' && method === 'POST') {
        const body = await readJsonBody(req);
        if (!body || !Array.isArray(body.questions) || body.questions.length === 0) {
          return sendJson(res, 400, { error: 'Saved quiz must include at least one question.' });
        }
        const saved = store.saveQuizTemplate({
          title: (body.title || 'Saved Assessment').trim(),
          mode: body.mode === 'practice' ? 'practice' : 'exam',
          source: body.source || 'custom',
          topics: Array.isArray(body.topics) ? body.topics : [],
          difficulty: body.difficulty || 'mixed',
          timeLimitSeconds: Number(body.timeLimitSeconds) || body.questions.length * 45,
          totalQuestions: body.questions.length,
          questions: body.questions
        });
        return sendJson(res, 201, { quiz: saved });
      }

      if (pathname.startsWith('/api/saved-quizzes/') && method === 'DELETE') {
        const id = decodeURIComponent(pathname.slice('/api/saved-quizzes/'.length));
        const deleted = store.deleteSavedQuiz(id);
        if (!deleted) return sendJson(res, 404, { error: 'Saved quiz not found.' });
        return sendJson(res, 200, { deleted: true, id });
      }

      if (pathname === '/api/attempts/submit' && method === 'POST') {
        const body = await readJsonBody(req);
        const attempt = gradeQuizSubmission({
          quizId: body.quizId,
          title: body.title,
          mode: body.mode,
          source: body.source,
          topics: body.topics,
          difficulty: body.difficulty,
          questions: body.questions,
          answers: body.answers,
          flaggedIds: body.flaggedIds,
          timeLimitSeconds: body.timeLimitSeconds,
          timeSpentSeconds: body.timeSpentSeconds,
          timedOut: body.timedOut
        });
        store.saveAttempt(attempt);
        return sendJson(res, 201, { attempt });
      }

      if (pathname === '/api/attempts' && method === 'GET') {
        const analytics = computeDashboardAnalytics(
          store.getAttempts(),
          store.getAllQuestions()
        );
        return sendJson(res, 200, { attempts: analytics.recentAttempts });
      }

      if (pathname.startsWith('/api/attempts/') && method === 'GET') {
        const id = decodeURIComponent(pathname.slice('/api/attempts/'.length));
        const attempt = store.getAttemptById(id);
        if (!attempt) return sendJson(res, 404, { error: 'Attempt not found.' });
        return sendJson(res, 200, { attempt });
      }

      if (pathname.startsWith('/api/attempts/') && method === 'DELETE') {
        const id = decodeURIComponent(pathname.slice('/api/attempts/'.length));
        const deleted = store.deleteAttempt(id);
        if (!deleted) return sendJson(res, 404, { error: 'Attempt not found.' });
        return sendJson(res, 200, { deleted: true, id });
      }

      if (pathname === '/api/analytics' && method === 'GET') {
        const analytics = computeDashboardAnalytics(
          store.getAttempts(),
          store.getAllQuestions()
        );
        return sendJson(res, 200, analytics);
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API route not found.' });
      }

      return serveStatic(pathname, res);
    } catch (err) {
      const status = err.message && /Invalid|Cannot|Please|No questions|too large|Could not/i.test(err.message)
        ? 400
        : 500;
      return sendJson(res, status, { error: err.message || 'Internal server error.' });
    }
  });

  return { server, store };
}

// Start server when run directly
const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const port = Number(process.env.PORT) || 3456;
  const { server } = createAppServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Smart Quiz & Assessment Generator running at http://127.0.0.1:${port}`);
  });
}
