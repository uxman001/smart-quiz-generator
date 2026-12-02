import fs from 'node:fs';
import path from 'node:path';
import { BUILTIN_QUESTIONS } from './questionBank.js';

const DEFAULT_DB = {
  attempts: [],
  customQuestions: [],
  savedQuizzes: []
};

export class QuizStore {
  constructor(dataDir = path.resolve(process.cwd(), 'data')) {
    this.dataDir = dataDir;
    this.dbPath = path.join(this.dataDir, 'db.json');
    this.#ensureInitialized();
  }

  #ensureInitialized() {
    fs.mkdirSync(this.dataDir, { recursive: true });
    if (!fs.existsSync(this.dbPath)) {
      this.#writeDb(structuredClone(DEFAULT_DB));
    }
  }

  #readDb() {
    this.#ensureInitialized();
    try {
      const raw = fs.readFileSync(this.dbPath, 'utf8');
      const parsed = JSON.parse(raw);
      return {
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
        savedQuizzes: Array.isArray(parsed.savedQuizzes) ? parsed.savedQuizzes : []
      };
    } catch {
      return structuredClone(DEFAULT_DB);
    }
  }

  #writeDb(db) {
    fs.mkdirSync(this.dataDir, { recursive: true });
    const tmpPath = `${this.dbPath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.dbPath);
  }

  getAllQuestions() {
    const db = this.#readDb();
    return [...BUILTIN_QUESTIONS, ...db.customQuestions];
  }

  getCustomQuestions() {
    return this.#readDb().customQuestions;
  }

  addCustomQuestions(questions) {
    const db = this.#readDb();
    const added = [];
    for (const q of questions) {
      const item = {
        ...q,
        id: q.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        isCustom: true,
        createdAt: q.createdAt || new Date().toISOString()
      };
      db.customQuestions.push(item);
      added.push(item);
    }
    this.#writeDb(db);
    return added;
  }

  deleteCustomQuestion(id) {
    const db = this.#readDb();
    const before = db.customQuestions.length;
    db.customQuestions = db.customQuestions.filter((q) => q.id !== id);
    if (db.customQuestions.length === before) return false;
    this.#writeDb(db);
    return true;
  }

  getAttempts() {
    const db = this.#readDb();
    return [...db.attempts].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  }

  getAttemptById(id) {
    return this.#readDb().attempts.find((a) => a.id === id) || null;
  }

  saveAttempt(attempt) {
    const db = this.#readDb();
    db.attempts.push(attempt);
    this.#writeDb(db);
    return attempt;
  }

  deleteAttempt(id) {
    const db = this.#readDb();
    const before = db.attempts.length;
    db.attempts = db.attempts.filter((a) => a.id !== id);
    if (db.attempts.length === before) return false;
    this.#writeDb(db);
    return true;
  }

  getSavedQuizzes() {
    const db = this.#readDb();
    return [...db.savedQuizzes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  saveQuizTemplate(quiz) {
    const db = this.#readDb();
    const entry = {
      ...quiz,
      id: quiz.id || `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: quiz.createdAt || new Date().toISOString()
    };
    db.savedQuizzes.push(entry);
    this.#writeDb(db);
    return entry;
  }

  deleteSavedQuiz(id) {
    const db = this.#readDb();
    const before = db.savedQuizzes.length;
    db.savedQuizzes = db.savedQuizzes.filter((q) => q.id !== id);
    if (db.savedQuizzes.length === before) return false;
    this.#writeDb(db);
    return true;
  }
}
