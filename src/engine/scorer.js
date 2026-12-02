export function getGradeInfo(scorePercent) {
  if (scorePercent >= 95) return { grade: 'A+', label: 'Mastery', tier: 'mastery' };
  if (scorePercent >= 90) return { grade: 'A', label: 'Excellent', tier: 'excellent' };
  if (scorePercent >= 85) return { grade: 'B+', label: 'Strong', tier: 'proficient' };
  if (scorePercent >= 80) return { grade: 'B', label: 'Proficient', tier: 'proficient' };
  if (scorePercent >= 70) return { grade: 'C', label: 'Passing', tier: 'passing' };
  if (scorePercent >= 60) return { grade: 'D', label: 'Developing', tier: 'developing' };
  return { grade: 'F', label: 'Needs Review', tier: 'review' };
}

function aggregateByField(reviewItems, field) {
  const map = new Map();
  for (const item of reviewItems) {
    const key = item[field] || 'General';
    if (!map.has(key)) {
      map.set(key, { key, total: 0, correct: 0, skipped: 0 });
    }
    const bucket = map.get(key);
    bucket.total += 1;
    if (item.isCorrect) bucket.correct += 1;
    if (item.isSkipped) bucket.skipped += 1;
  }
  return Array.from(map.values()).map((b) => ({
    [field]: b.key,
    total: b.total,
    correct: b.correct,
    skipped: b.skipped,
    accuracy: b.total > 0 ? Math.round((b.correct / b.total) * 1000) / 10 : 0
  }));
}

export function gradeQuizSubmission({
  quizId,
  title = 'Custom Assessment',
  mode = 'exam',
  source = 'bank',
  topics = [],
  difficulty = 'mixed',
  questions = [],
  answers = {},
  flaggedIds = [],
  timeLimitSeconds = 0,
  timeSpentSeconds = 0,
  timedOut = false
}) {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('Cannot grade a submission with zero questions.');
  }

  const flaggedSet = new Set(Array.isArray(flaggedIds) ? flaggedIds : []);
  let correctCount = 0;
  let skippedCount = 0;

  const review = questions.map((q) => {
    const rawSelection = answers?.[q.id];
    const selectedIndex =
      typeof rawSelection === 'number' && Number.isInteger(rawSelection) && rawSelection >= 0 && rawSelection < q.options.length
        ? rawSelection
        : null;
    const isSkipped = selectedIndex === null;
    const isCorrect = !isSkipped && selectedIndex === q.correctIndex;

    if (isSkipped) skippedCount += 1;
    if (isCorrect) correctCount += 1;

    return {
      id: q.id,
      topic: q.topic || 'General',
      difficulty: q.difficulty || 'medium',
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      selectedIndex,
      isCorrect,
      isSkipped,
      isFlagged: flaggedSet.has(q.id),
      explanation: q.explanation || 'Review the highlighted correct option above.',
      tags: Array.isArray(q.tags) ? q.tags : []
    };
  });

  const totalQuestions = review.length;
  const incorrectCount = totalQuestions - correctCount - skippedCount;
  const scorePercent = Math.round((correctCount / totalQuestions) * 1000) / 10;
  const gradeInfo = getGradeInfo(scorePercent);
  const clampedTimeSpent = Math.max(
    0,
    Math.min(
      Number.isFinite(timeSpentSeconds) ? Math.round(timeSpentSeconds) : 0,
      timeLimitSeconds > 0 ? timeLimitSeconds : Number.MAX_SAFE_INTEGER
    )
  );
  const avgSecondsPerQuestion =
    totalQuestions > 0 ? Math.round((clampedTimeSpent / totalQuestions) * 10) / 10 : 0;

  const derivedTopics =
    topics.length > 0 ? topics : Array.from(new Set(review.map((r) => r.topic)));

  return {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    quizId: quizId || `quiz-${Date.now()}`,
    title,
    mode,
    source,
    topics: derivedTopics,
    difficulty,
    totalQuestions,
    correctCount,
    incorrectCount,
    skippedCount,
    scorePercent,
    passed: scorePercent >= 70,
    grade: gradeInfo.grade,
    gradeLabel: gradeInfo.label,
    gradeTier: gradeInfo.tier,
    timeLimitSeconds,
    timeSpentSeconds: clampedTimeSpent,
    avgSecondsPerQuestion,
    timedOut: Boolean(timedOut),
    completedAt: new Date().toISOString(),
    topicBreakdown: aggregateByField(review, 'topic'),
    difficultyBreakdown: aggregateByField(review, 'difficulty'),
    review
  };
}

export function computeQuestionStats(attempts) {
  const stats = new Map();
  for (const att of attempts) {
    for (const item of att.review || []) {
      if (!stats.has(item.id)) {
        stats.set(item.id, { attempts: 0, correct: 0, lastAttemptedAt: att.completedAt });
      }
      const entry = stats.get(item.id);
      entry.attempts += 1;
      if (item.isCorrect) entry.correct += 1;
      if (new Date(att.completedAt) > new Date(entry.lastAttemptedAt)) {
        entry.lastAttemptedAt = att.completedAt;
      }
    }
  }
  return stats;
}

export function computeDashboardAnalytics(attempts = [], availableQuestions = []) {
  const sortedDesc = [...attempts].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
  const sortedAsc = [...sortedDesc].reverse();

  const totalAttempts = sortedDesc.length;
  const totalQuestionsAnswered = sortedDesc.reduce((sum, a) => sum + (a.totalQuestions || 0), 0);
  const totalCorrect = sortedDesc.reduce((sum, a) => sum + (a.correctCount || 0), 0);
  const totalTimeSeconds = sortedDesc.reduce((sum, a) => sum + (a.timeSpentSeconds || 0), 0);

  const averageScore =
    totalAttempts > 0
      ? Math.round((sortedDesc.reduce((sum, a) => sum + (a.scorePercent || 0), 0) / totalAttempts) * 10) / 10
      : 0;

  const bestScore =
    totalAttempts > 0 ? Math.max(...sortedDesc.map((a) => a.scorePercent || 0)) : 0;

  const passCount = sortedDesc.filter((a) => a.passed).length;
  const passRate = totalAttempts > 0 ? Math.round((passCount / totalAttempts) * 1000) / 10 : 0;

  // Consecutive passing streak from most recent attempt
  let passStreak = 0;
  for (const att of sortedDesc) {
    if (att.passed) passStreak += 1;
    else break;
  }

  // Score trend delta comparing last 3 attempts vs prior attempts
  let trendDirection = 'neutral';
  let trendDelta = 0;
  if (sortedAsc.length >= 2) {
    const splitIdx = Math.max(1, Math.floor(sortedAsc.length / 2));
    const earlier = sortedAsc.slice(0, splitIdx);
    const recent = sortedAsc.slice(splitIdx);
    const earlierAvg = earlier.reduce((s, a) => s + a.scorePercent, 0) / earlier.length;
    const recentAvg = recent.reduce((s, a) => s + a.scorePercent, 0) / recent.length;
    trendDelta = Math.round((recentAvg - earlierAvg) * 10) / 10;
    if (trendDelta >= 3) trendDirection = 'improving';
    else if (trendDelta <= -3) trendDirection = 'declining';
    else trendDirection = 'steady';
  }

  // Aggregate topic performance
  const topicMap = new Map();
  const difficultyMap = new Map([
    ['easy', { difficulty: 'easy', total: 0, correct: 0 }],
    ['medium', { difficulty: 'medium', total: 0, correct: 0 }],
    ['hard', { difficulty: 'hard', total: 0, correct: 0 }]
  ]);

  for (const att of sortedDesc) {
    for (const item of att.review || []) {
      const topic = item.topic || 'General';
      if (!topicMap.has(topic)) {
        topicMap.set(topic, { topic, total: 0, correct: 0, skipped: 0 });
      }
      const t = topicMap.get(topic);
      t.total += 1;
      if (item.isCorrect) t.correct += 1;
      if (item.isSkipped) t.skipped += 1;

      const diff = item.difficulty || 'medium';
      if (!difficultyMap.has(diff)) {
        difficultyMap.set(diff, { difficulty: diff, total: 0, correct: 0 });
      }
      const d = difficultyMap.get(diff);
      d.total += 1;
      if (item.isCorrect) d.correct += 1;
    }
  }

  const topicMastery = Array.from(topicMap.values())
    .map((t) => ({
      ...t,
      accuracy: t.total > 0 ? Math.round((t.correct / t.total) * 1000) / 10 : 0
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);

  const difficultyPerformance = Array.from(difficultyMap.values()).map((d) => ({
    ...d,
    accuracy: d.total > 0 ? Math.round((d.correct / d.total) * 1000) / 10 : 0
  }));

  const weakestTopic = topicMastery.length > 0 ? topicMastery[0] : null;
  const strongestTopic =
    topicMastery.length > 0
      ? [...topicMastery].sort((a, b) => b.accuracy - a.accuracy || b.total - a.total)[0]
      : null;

  const scoreTrend = sortedAsc.map((a, idx) => ({
    index: idx + 1,
    id: a.id,
    title: a.title,
    scorePercent: a.scorePercent,
    totalQuestions: a.totalQuestions,
    timeSpentSeconds: a.timeSpentSeconds,
    completedAt: a.completedAt
  }));

  const recentAttempts = sortedDesc.map((a) => ({
    id: a.id,
    title: a.title,
    mode: a.mode,
    source: a.source,
    topics: a.topics,
    difficulty: a.difficulty,
    totalQuestions: a.totalQuestions,
    correctCount: a.correctCount,
    scorePercent: a.scorePercent,
    grade: a.grade,
    gradeLabel: a.gradeLabel,
    gradeTier: a.gradeTier,
    passed: a.passed,
    timeLimitSeconds: a.timeLimitSeconds,
    timeSpentSeconds: a.timeSpentSeconds,
    timedOut: a.timedOut,
    completedAt: a.completedAt
  }));

  return {
    summary: {
      totalAttempts,
      totalQuestionsAnswered,
      totalCorrect,
      overallAccuracy:
        totalQuestionsAnswered > 0
          ? Math.round((totalCorrect / totalQuestionsAnswered) * 1000) / 10
          : 0,
      averageScore,
      bestScore,
      passRate,
      passStreak,
      totalTimeSeconds,
      trendDirection,
      trendDelta,
      bankSize: availableQuestions.length
    },
    weakestTopic,
    strongestTopic,
    topicMastery,
    difficultyPerformance,
    scoreTrend,
    recentAttempts
  };
}
