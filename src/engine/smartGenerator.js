import { computeDashboardAnalytics, computeQuestionStats } from './scorer.js';

export function shuffleArray(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleQuestionOptions(question, rng = Math.random) {
  const indexed = question.options.map((opt, idx) => ({
    text: opt,
    isCorrect: idx === question.correctIndex
  }));
  const shuffled = shuffleArray(indexed, rng);
  return {
    ...question,
    options: shuffled.map((item) => item.text),
    correctIndex: shuffled.findIndex((item) => item.isCorrect)
  };
}

function scoreQuestionPriority({
  question,
  qStats,
  topicAccuracyMap,
  targetDifficultyWeights,
  strategy,
  rng
}) {
  const stat = qStats.get(question.id);
  const attempts = stat ? stat.attempts : 0;
  const accuracy = stat && stat.attempts > 0 ? stat.correct / stat.attempts : null;
  const topicAcc = topicAccuracyMap.has(question.topic)
    ? topicAccuracyMap.get(question.topic)
    : 50;

  let weight = 10;

  // Prefer unseen or previously missed questions
  if (attempts === 0) {
    weight += 14;
  } else if (accuracy !== null && accuracy < 1) {
    weight += Math.round((1 - accuracy) * 28);
  } else {
    // Already mastered: lower weight so fresh/missed items surface first
    weight -= 6;
  }

  // Strategy-specific scoring
  if (strategy === 'adaptive') {
    // Boost topics where historical accuracy is lower
    weight += Math.max(0, Math.round((100 - topicAcc) * 0.35));
    const diffBoost = targetDifficultyWeights[question.difficulty] ?? 1;
    weight *= diffBoost;
  } else if (strategy === 'challenge') {
    if (question.difficulty === 'hard') weight += 22;
    else if (question.difficulty === 'medium') weight += 10;
    else weight -= 5;
  }

  // Slight stochastic jitter so repeated generations feel fresh
  weight += rng() * 6;
  return weight;
}

function selectEvenlyAcrossTopics(scoredPool, count) {
  if (scoredPool.length <= count) {
    return scoredPool.map((item) => item.question);
  }

  const byTopic = new Map();
  for (const entry of scoredPool) {
    const t = entry.question.topic || 'General';
    if (!byTopic.has(t)) byTopic.set(t, []);
    byTopic.get(t).push(entry);
  }

  // Sort each topic bucket descending by score
  for (const bucket of byTopic.values()) {
    bucket.sort((a, b) => b.score - a.score);
  }

  // Round-robin across topics ordered by their top candidate's score
  const topicQueues = Array.from(byTopic.values()).sort(
    (a, b) => b[0].score - a[0].score
  );

  const selected = [];
  const usedIds = new Set();

  while (selected.length < count) {
    let addedInRound = false;
    for (const queue of topicQueues) {
      if (selected.length >= count) break;
      while (queue.length > 0 && usedIds.has(queue[0].question.id)) {
        queue.shift();
      }
      if (queue.length > 0) {
        const next = queue.shift();
        selected.push(next.question);
        usedIds.add(next.question.id);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
  }

  return selected;
}

export function generateSmartQuiz({
  allQuestions = [],
  attempts = [],
  topics = [],
  difficulty = 'mixed',
  questionCount = 10,
  timePerQuestionSeconds = 45,
  totalTimeSeconds = null,
  mode = 'exam',
  strategy = 'balanced',
  shuffleQuestions = true,
  shuffleOptions = true,
  title = '',
  rng = Math.random
}) {
  const normalizedTopics = Array.isArray(topics)
    ? topics.filter((t) => typeof t === 'string' && t.trim().length > 0)
    : [];

  let pool = allQuestions.filter((q) => {
    const topicMatch =
      normalizedTopics.length === 0 || normalizedTopics.includes(q.topic);
    const diffMatch =
      !difficulty ||
      difficulty === 'mixed' ||
      difficulty === 'adaptive' ||
      q.difficulty === difficulty;
    return topicMatch && diffMatch;
  });

  if (pool.length === 0) {
    throw new Error('No questions matched your selected topic and difficulty filters.');
  }

  const requestedCount = Math.max(1, Math.min(Number(questionCount) || 10, 50));
  const qStats = computeQuestionStats(attempts);
  const analytics = computeDashboardAnalytics(attempts, allQuestions);

  const topicAccuracyMap = new Map(
    analytics.topicMastery.map((t) => [t.topic, t.accuracy])
  );

  // Calibrate difficulty weights based on overall accuracy when adaptive
  const avg = analytics.summary.overallAccuracy;
  let targetDifficultyWeights = { easy: 1, medium: 1, hard: 1 };
  if (strategy === 'adaptive' || difficulty === 'adaptive') {
    if (analytics.summary.totalAttempts === 0 || avg < 60) {
      targetDifficultyWeights = { easy: 1.4, medium: 1.2, hard: 0.7 };
    } else if (avg <= 82) {
      targetDifficultyWeights = { easy: 0.85, medium: 1.35, hard: 1.25 };
    } else {
      targetDifficultyWeights = { easy: 0.65, medium: 1.1, hard: 1.5 };
    }
  }

  const scoredPool = pool.map((question) => ({
    question,
    score: scoreQuestionPriority({
      question,
      qStats,
      topicAccuracyMap,
      targetDifficultyWeights,
      strategy: difficulty === 'adaptive' ? 'adaptive' : strategy,
      rng
    })
  }));

  let selected;
  if (strategy === 'balanced' && normalizedTopics.length !== 1) {
    selected = selectEvenlyAcrossTopics(scoredPool, requestedCount);
  } else {
    scoredPool.sort((a, b) => b.score - a.score);
    selected = scoredPool.slice(0, requestedCount).map((entry) => entry.question);
  }

  if (shuffleQuestions) {
    selected = shuffleArray(selected, rng);
  }

  if (shuffleOptions) {
    selected = selected.map((q) => shuffleQuestionOptions(q, rng));
  }

  const perQ = Math.max(10, Math.min(Number(timePerQuestionSeconds) || 45, 300));
  const computedTimeLimit =
    Number.isFinite(Number(totalTimeSeconds)) && Number(totalTimeSeconds) > 0
      ? Math.round(Number(totalTimeSeconds))
      : selected.length * perQ;

  const activeTopics = Array.from(new Set(selected.map((q) => q.topic)));
  const generatedTitle =
    title && title.trim()
      ? title.trim()
      : strategy === 'adaptive'
        ? `Smart Adaptive Assessment${activeTopics.length === 1 ? `: ${activeTopics[0]}` : ''}`
        : activeTopics.length === 1
          ? `${activeTopics[0]} Assessment`
          : `Multi-Topic Assessment (${activeTopics.length} domains)`;

  return {
    id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: generatedTitle,
    mode: mode === 'practice' ? 'practice' : 'exam',
    source: 'bank',
    strategy,
    topics: activeTopics,
    difficulty,
    requestedCount,
    totalQuestions: selected.length,
    timeLimitSeconds: computedTimeLimit,
    createdAt: new Date().toISOString(),
    questions: selected
  };
}

const FALLBACK_DISTRACTORS = [
  'A deprecated configuration used only for offline archival backups',
  'An optional UI styling rule that does not affect runtime behavior',
  'A manual polling loop that blocks all concurrent execution threads',
  'A hardware-specific instruction available only on single-core CPUs'
];

function cleanText(s) {
  return s.replace(/\s+/g, ' ').trim();
}

function truncateClause(text, maxLen = 140) {
  const cleaned = cleanText(text).replace(/[.;,]+$/, '');
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

function extractFactsFromNotes(notesText) {
  const lines = notesText
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)]+\s*/, '').trim())
    .filter(Boolean);

  const facts = [];
  const seenPrompts = new Set();

  // 1. Parse explicit Q: / A: pairs
  for (let i = 0; i < lines.length; i += 1) {
    const qMatch = lines[i].match(/^(?:Q|Question)\s*:\s*(.+)$/i);
    if (qMatch && i + 1 < lines.length) {
      const aMatch = lines[i + 1].match(/^(?:A|Answer)\s*:\s*(.+)$/i);
      if (aMatch) {
        let explanation = '';
        if (i + 2 < lines.length) {
          const expMatch = lines[i + 2].match(/^(?:E|Exp|Explanation)\s*:\s*(.+)$/i);
          if (expMatch) {
            explanation = cleanText(expMatch[1]);
          }
        }
        const prompt = cleanText(qMatch[1]);
        const answer = truncateClause(aMatch[1], 150);
        if (prompt.length >= 6 && answer.length >= 2 && !seenPrompts.has(prompt.toLowerCase())) {
          seenPrompts.add(prompt.toLowerCase());
          facts.push({
            kind: 'qa',
            subject: prompt,
            definition: answer,
            question: prompt.endsWith('?') ? prompt : `${prompt}?`,
            correctAnswer: answer,
            explanation: explanation || `From your study notes: "${answer}".`
          });
        }
      }
    }
  }

  // 2. Parse Term: Definition or Term - Definition lines, and declarative sentences
  const sentences = [];
  for (const line of lines) {
    if (/^(?:Q|Question|A|Answer|E|Exp|Explanation)\s*:/i.test(line)) continue;
    const colonMatch = line.match(/^([^:]{2,70}?)\s*(?::|—|–|\s+-\s+)\s*(.{8,})$/);
    if (colonMatch) {
      const term = cleanText(colonMatch[1]);
      const def = truncateClause(colonMatch[2], 150);
      const qKey = term.toLowerCase();
      if (!seenPrompts.has(qKey) && !/^https?$/i.test(term)) {
        seenPrompts.add(qKey);
        facts.push({
          kind: 'term-def',
          subject: term,
          definition: def,
          question: `Which description accurately defines "${term}"?`,
          correctAnswer: def,
          explanation: `According to your notes, ${term}: ${def}.`
        });
        continue;
      }
    }

    // Split paragraph lines into sentences for declarative extraction
    for (const part of line.split(/(?<=[.!?])\s+/)) {
      if (part.trim().length >= 20) sentences.push(part.trim());
    }
  }

  // 3. Parse declarative "X is/are/refers to/uses/provides..." sentences
  const relationRegex =
    /^([A-Z0-9`"][^,.;:]{1,65}?)\s+(is defined as|refers to|stands for|is|are|uses|provides|prevents|guarantees|enables|reduces|stores)\s+(.{10,})$/;

  for (const sentence of sentences) {
    const match = sentence.match(relationRegex);
    if (!match) continue;
    const subject = cleanText(match[1]);
    const verb = match[2].toLowerCase();
    const predicate = truncateClause(match[3], 145);

    if (subject.split(/\s+/).length > 7) continue;
    const key = subject.toLowerCase();
    if (seenPrompts.has(key)) continue;
    seenPrompts.add(key);

    const question =
      verb === 'stands for'
        ? `What does "${subject}" stand for?`
        : verb === 'is' || verb === 'are' || verb === 'is defined as' || verb === 'refers to'
          ? `What best describes "${subject}"?`
          : `What does "${subject}" do (${verb})?`;

    facts.push({
      kind: 'declarative',
      subject,
      definition: predicate,
      question,
      correctAnswer: predicate,
      explanation: `From your notes: "${cleanText(sentence)}"`
    });
  }

  return facts;
}

export function generateQuizFromNotes({
  notesText,
  topic = 'Custom Study Notes',
  difficulty = 'medium',
  maxQuestions = 10,
  timePerQuestionSeconds = 45,
  mode = 'exam',
  title = 'Smart Notes Assessment',
  rng = Math.random
}) {
  if (typeof notesText !== 'string' || notesText.trim().length < 15) {
    throw new Error(
      'Please paste at least a few lines of study notes, definitions (Term: Definition), or Q&A pairs.'
    );
  }

  const facts = extractFactsFromNotes(notesText);
  if (facts.length === 0) {
    throw new Error(
      'Could not extract structured concepts from the notes. Try using "Term: Definition", "Q: ... / A: ...", or clear factual sentences like "X is Y".'
    );
  }

  const targetCount = Math.max(1, Math.min(Number(maxQuestions) || 10, facts.length, 30));
  const selectedFacts = facts.slice(0, targetCount);
  const allDefinitions = facts.map((f) => f.correctAnswer);

  const questions = selectedFacts.map((fact, idx) => {
    const candidateDistractors = shuffleArray(
      allDefinitions.filter((d) => d.toLowerCase() !== fact.correctAnswer.toLowerCase()),
      rng
    );

    const distractors = [];
    for (const d of candidateDistractors) {
      if (distractors.length >= 3) break;
      if (!distractors.includes(d)) distractors.push(d);
    }

    let fallbackIdx = 0;
    while (distractors.length < 3 && fallbackIdx < FALLBACK_DISTRACTORS.length) {
      const candidate = FALLBACK_DISTRACTORS[fallbackIdx];
      fallbackIdx += 1;
      if (
        candidate.toLowerCase() !== fact.correctAnswer.toLowerCase() &&
        !distractors.includes(candidate)
      ) {
        distractors.push(candidate);
      }
    }

    const rawQuestion = {
      id: `note-${Date.now()}-${idx + 1}-${Math.random().toString(36).slice(2, 5)}`,
      topic: topic.trim() || 'Custom Study Notes',
      difficulty,
      question: fact.question,
      options: [fact.correctAnswer, ...distractors.slice(0, 3)],
      correctIndex: 0,
      explanation: fact.explanation,
      tags: ['generated-from-notes']
    };

    return shuffleQuestionOptions(rawQuestion, rng);
  });

  const perQ = Math.max(10, Math.min(Number(timePerQuestionSeconds) || 45, 300));
  return {
    id: `quiz-notes-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim() || 'Smart Notes Assessment',
    mode: mode === 'practice' ? 'practice' : 'exam',
    source: 'notes',
    strategy: 'notes-extraction',
    topics: [topic.trim() || 'Custom Study Notes'],
    difficulty,
    requestedCount: targetCount,
    totalQuestions: questions.length,
    timeLimitSeconds: questions.length * perQ,
    createdAt: new Date().toISOString(),
    questions
  };
}
