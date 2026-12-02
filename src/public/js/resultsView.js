import { renderHorizontalBars } from './charts.js';
import {
  appState,
  escapeHtml,
  formatDateShort,
  formatDurationHuman,
  formatInlineCode,
  showToast
} from './state.js';

let reviewFilter = 'all';

export function resetResultsFilter() {
  reviewFilter = 'all';
}

export function renderResultsView() {
  const container = document.getElementById('view-results');
  if (!container) return;

  const attempt = appState.latestAttempt;
  if (!attempt) {
    container.innerHTML =
      '<div class="card empty-state">Complete an assessment to view your instant score report and detailed explanations.</div>';
    return;
  }

  const missedItems = attempt.review.filter((r) => !r.isCorrect);
  const flaggedItems = attempt.review.filter((r) => r.isFlagged);
  const skippedItems = attempt.review.filter((r) => r.isSkipped);
  const correctItems = attempt.review.filter((r) => r.isCorrect);

  let visibleItems = attempt.review;
  if (reviewFilter === 'incorrect') visibleItems = missedItems;
  else if (reviewFilter === 'correct') visibleItems = correctItems;
  else if (reviewFilter === 'flagged') visibleItems = flaggedItems;
  else if (reviewFilter === 'skipped') visibleItems = skippedItems;

  const letters = ['A', 'B', 'C', 'D'];

  container.innerHTML = `
    <div class="score-hero">
      <div class="grade-ring ${attempt.passed ? 'passed' : 'failed'}">
        <div class="grade-pct">${attempt.scorePercent}%</div>
        <div class="grade-letter">Grade ${escapeHtml(attempt.grade)}</div>
      </div>

      <div>
        <div class="row">
          <span class="badge ${attempt.passed ? 'badge-easy' : 'badge-hard'}">
            ${attempt.passed ? '✓ Passed (≥70%)' : 'Needs Review (<70%)'}
          </span>
          <span class="badge badge-primary">${escapeHtml(attempt.gradeLabel)}</span>
          ${attempt.timedOut ? '<span class="badge badge-medium">⏱ Auto-Submitted on Timeout</span>' : ''}
        </div>
        <h1 style="margin:0.45rem 0 0.2rem; font-size:1.45rem;">${escapeHtml(attempt.title)}</h1>
        <div class="soft">
          Completed ${formatDateShort(attempt.completedAt)} ·
          ${attempt.correctCount}/${attempt.totalQuestions} correct ·
          Time: ${formatDurationHuman(attempt.timeSpentSeconds)} (${attempt.avgSecondsPerQuestion}s/q)
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:0.5rem;">
        ${
          missedItems.length > 0
            ? `<button class="btn btn-primary" id="btnRetryMissed">Retry ${missedItems.length} Missed Qs</button>`
            : ''
        }
        <button class="btn" id="btnRetakeSame">Retake Full Quiz</button>
        <button class="btn" id="btnExportJson">Export JSON Report</button>
        <button class="btn" id="btnGoDashboard">View Dashboard</button>
      </div>
    </div>

    <div class="grid-4" style="margin-bottom:1.25rem;">
      <div class="kpi-card">
        <div class="kpi-label">Correct</div>
        <div class="kpi-value" style="color:var(--success);">${attempt.correctCount}</div>
        <div class="kpi-sub">of ${attempt.totalQuestions} questions</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Incorrect</div>
        <div class="kpi-value" style="color:var(--danger);">${attempt.incorrectCount}</div>
        <div class="kpi-sub">wrong selections</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Skipped</div>
        <div class="kpi-value" style="color:var(--warning);">${attempt.skippedCount}</div>
        <div class="kpi-sub">unanswered</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pace</div>
        <div class="kpi-value">${attempt.avgSecondsPerQuestion}s</div>
        <div class="kpi-sub">avg per question</div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:1.25rem;">
      <div class="card">
        <h2 class="card-title">Topic Breakdown</h2>
        ${renderHorizontalBars(attempt.topicBreakdown, 'topic')}
      </div>
      <div class="card">
        <h2 class="card-title">Difficulty Breakdown</h2>
        ${renderHorizontalBars(attempt.difficultyBreakdown, 'difficulty')}
      </div>
    </div>

    <div class="card">
      <div class="row between" style="margin-bottom:1rem;">
        <h2 class="card-title" style="margin:0;">Detailed Review &amp; Explanations</h2>
        <div class="chip-group">
          <button class="chip ${reviewFilter === 'all' ? 'selected' : ''}" data-rev-filter="all">All (${attempt.review.length})</button>
          <button class="chip ${reviewFilter === 'incorrect' ? 'selected' : ''}" data-rev-filter="incorrect">Missed (${missedItems.length})</button>
          <button class="chip ${reviewFilter === 'correct' ? 'selected' : ''}" data-rev-filter="correct">Correct (${correctItems.length})</button>
          <button class="chip ${reviewFilter === 'flagged' ? 'selected' : ''}" data-rev-filter="flagged">Flagged (${flaggedItems.length})</button>
          <button class="chip ${reviewFilter === 'skipped' ? 'selected' : ''}" data-rev-filter="skipped">Skipped (${skippedItems.length})</button>
        </div>
      </div>

      ${
        visibleItems.length === 0
          ? '<div class="empty-state">No questions match this filter.</div>'
          : visibleItems
              .map((item, idx) => {
                const statusBadge = item.isCorrect
                  ? '<span class="badge badge-easy">✓ Correct</span>'
                  : item.isSkipped
                    ? '<span class="badge badge-medium">Skipped</span>'
                    : '<span class="badge badge-hard">✕ Incorrect</span>';

                return `
                  <div class="review-card">
                    <div class="row between">
                      <div class="row">
                        <strong>#${idx + 1}</strong>
                        ${statusBadge}
                        <span class="badge badge-neutral">${escapeHtml(item.topic)}</span>
                        <span class="badge badge-${escapeHtml(item.difficulty)}">${escapeHtml(item.difficulty)}</span>
                        ${item.isFlagged ? '<span class="badge badge-medium">⚑ Flagged</span>' : ''}
                      </div>
                    </div>

                    <div class="question-prompt" style="font-size:1.03rem; margin:0.65rem 0;">${formatInlineCode(item.question)}</div>

                    <div class="review-options">
                      ${item.options
                        .map((opt, optIdx) => {
                          const isCorrectOpt = optIdx === item.correctIndex;
                          const isUserChoice = optIdx === item.selectedIndex;
                          let cls = '';
                          let tag = '';
                          if (isCorrectOpt) {
                            cls = 'is-correct-opt';
                            tag = isUserChoice ? '✓ Your Answer' : '✓ Correct';
                          } else if (isUserChoice) {
                            cls = 'is-wrong-selected';
                            tag = '✕ Your Answer';
                          }
                          return `
                            <div class="review-opt ${cls}">
                              <span><strong>${letters[optIdx]}.</strong> ${formatInlineCode(opt)}</span>
                              ${tag ? `<span class="soft" style="font-weight:700;">${tag}</span>` : ''}
                            </div>
                          `;
                        })
                        .join('')}
                    </div>

                    <div class="explanation-box ${item.isCorrect ? 'is-correct' : 'is-wrong'}">
                      <div class="explanation-title">Explanation</div>
                      <div>${formatInlineCode(item.explanation)}</div>
                    </div>
                  </div>
                `;
              })
              .join('')
      }
    </div>
  `;

  container.querySelectorAll('[data-rev-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      reviewFilter = btn.dataset.revFilter;
      renderResultsView();
    });
  });

  const btnRetryMissed = container.querySelector('#btnRetryMissed');
  if (btnRetryMissed) {
    btnRetryMissed.addEventListener('click', () => {
      const retryQuestions = missedItems.map((item) => ({
        id: item.id,
        topic: item.topic,
        difficulty: item.difficulty,
        question: item.question,
        options: [...item.options],
        correctIndex: item.correctIndex,
        explanation: item.explanation,
        tags: item.tags || []
      }));
      appState.callbacks.startQuiz({
        id: `retry-${Date.now()}`,
        title: `Missed Questions Retry: ${attempt.title}`,
        mode: 'practice',
        source: 'retry',
        topics: attempt.topics,
        difficulty: 'mixed',
        totalQuestions: retryQuestions.length,
        timeLimitSeconds: retryQuestions.length * 45,
        questions: retryQuestions
      });
    });
  }

  container.querySelector('#btnRetakeSame').addEventListener('click', () => {
    const questions = attempt.review.map((item) => ({
      id: item.id,
      topic: item.topic,
      difficulty: item.difficulty,
      question: item.question,
      options: [...item.options],
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      tags: item.tags || []
    }));
    appState.callbacks.startQuiz({
      id: `retake-${Date.now()}`,
      title: attempt.title,
      mode: attempt.mode || 'exam',
      source: attempt.source || 'retake',
      topics: attempt.topics,
      difficulty: attempt.difficulty || 'mixed',
      totalQuestions: questions.length,
      timeLimitSeconds: attempt.timeLimitSeconds || questions.length * 45,
      questions
    });
  });

  container.querySelector('#btnExportJson').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(attempt, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${attempt.id}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded JSON score report.', 'success');
  });

  container.querySelector('#btnGoDashboard').addEventListener('click', () => {
    appState.callbacks.navigate('dashboard');
  });
}
