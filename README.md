# QuizForge — Smart Quiz & Assessment Generator

A full-stack timed multiple-choice quiz & assessment generator with instant scoring, detailed explanations, notes-to-MCQ synthesis, and a persistent analytics dashboard.

## Features

- **Smart Quiz Builder**: Filter by 6 domains (`JavaScript & Web`, `Python & Algorithms`, `Databases & SQL`, `System Design`, `AI & Machine Learning`, `Cybersecurity & Networking`), difficulty (`Easy`, `Medium`, `Hard`, `Mixed`, `Adaptive`), question count, and timer pace.
- **Adaptive Weak-Area Targeting**: Analyzes past attempts to prioritize unseen questions, previously missed questions, and topics with lower accuracy.
- **Study-Notes-to-Quiz Generator**: Paste `Term: Definition` lines, `Q:/A:` pairs, or factual sentences to synthesize multiple-choice questions with distractors and explanations.
- **Timed MCQ Runner**: Wall-clock countdown timer with visual urgency states, auto-submit on timeout, question palette, flag-for-review, keyboard shortcuts (`1-4`/`A-D`, `N`/`P`, `F`), and both **Timed Exam** and **Practice Mode** (instant hints).
- **Instant Scores & Explanations**: Immediate grading with letter grade, topic/difficulty breakdowns, filterable review (`All`, `Missed`, `Correct`, `Flagged`, `Skipped`), **Retry Missed Questions**, and JSON export.
- **Persistent Analytics Dashboard**: Tracks KPIs, score progression chart, topic mastery bars, difficulty accuracy, smart study insights, and full attempt history stored in `data/db.json`.

## Running Locally

```bash
npm.cmd start
# or
node server.js
```

Open `http://127.0.0.1:3456` in your browser.

## Running Tests

```bash
npm.cmd test
# or
node --test tests/*.test.js
```
