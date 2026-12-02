import { api } from './api.js';
import { renderHorizontalBars, renderScoreTrendChart } from './charts.js';
import {
  appState,
  escapeHtml,
  formatDateShort,
  formatDurationHuman,
  showModal,
  showToast
} from './state.js';

let historySearch = '';
let historyTopicFilter = '';

export function renderDashboardView() {
  const container = document.getElementById('view-dashboard');
  if (!container) return;

  const analytics = appState.analytics;
  if (!analytics) {
    container.innerHTML = '<div class="card empty-state">Loading analytics...</div>';
    return;
  }

  const {
    summary,
    weakestTopic,
    strongestTopic,
    topicMastery,
    difficultyPerformance,
    scoreTrend,
    recentAttempts
  } = analytics;

  const allAttemptTopics = Array.from(
    new Set(recentAttempts.flatMap((a) => a.topics || []))
  );

  const filteredAttempts = recentAttempts.filter((a) => {
    const matchesSearch =
      !historySearch ||
      a.title.toLowerCase().includes(historySearch.toLowerCase()) ||
      (a.topics || []).some((t) => t.toLowerCase().includes(historySearch.toLowerCase()));
    const matchesTopic =
      !historyTopicFilter || (a.topics || []).includes(historyTopicFilter);
    return matchesSearch && matchesTopic;
  });

  const trendText =
    summary.trendDirection === 'improving'
      ? `Trending up (+${summary.trendDelta}% recently)`
      : summary.trendDirection === 'declining'
        ? `Trending down (${summary.trendDelta}% recently)`
        : 'Steady performance';

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Performance Dashboard</h1>
        <p>Track past quiz scores, inspect topic mastery, and target weak areas.</p>
      </div>
      <div class="row">
        <button class="btn btn-primary" id="dashNewQuizBtn">+ Generate New Assessment</button>
      </div>
    </div>

    ${
      summary.totalAttempts > 0
        ? `
        <div class="insight-banner">
          <div>
            <div style="font-weight:700; font-size:0.98rem;">Smart Study Insights · ${escapeHtml(trendText)}</div>
            <div class="soft" style="margin-top:0.2rem;">
              ${strongestTopic ? `Strongest: <strong>${escapeHtml(strongestTopic.topic)}</strong> (${strongestTopic.accuracy}%)` : ''}
              ${strongestTopic && weakestTopic ? ' · ' : ''}
              ${weakestTopic ? `Needs Focus: <strong>${escapeHtml(weakestTopic.topic)}</strong> (${weakestTopic.accuracy}%)` : ''}
            </div>
          </div>
          ${
            weakestTopic
              ? `<button class="btn btn-primary btn-sm" id="btnPracticeWeakest">Practice ${escapeHtml(weakestTopic.topic)}</button>`
              : ''
          }
        </div>
      `
        : ''
    }

    <div class="grid-4" style="margin-bottom:1.25rem;">
      <div class="kpi-card">
        <div class="kpi-label">Assessments Taken</div>
        <div class="kpi-value">${summary.totalAttempts}</div>
        <div class="kpi-sub">${summary.totalQuestionsAnswered} questions answered</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Average Score</div>
        <div class="kpi-value">${summary.averageScore}%</div>
        <div class="kpi-sub">Overall accuracy: ${summary.overallAccuracy}%</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Best Score</div>
        <div class="kpi-value" style="color:var(--success);">${summary.bestScore}%</div>
        <div class="kpi-sub">Pass rate: ${summary.passRate}% · Streak: ${summary.passStreak}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Study Time</div>
        <div class="kpi-value">${formatDurationHuman(summary.totalTimeSeconds)}</div>
        <div class="kpi-sub">${summary.bankSize} questions in bank</div>
      </div>
    </div>

    <div class="builder-layout" style="margin-bottom:1.25rem;">
      <div class="card">
        <h2 class="card-title">
          <span>Score Trend Over Time</span>
          <span class="soft">Dashed green = 70% pass threshold</span>
        </h2>
        <div id="trendChartMount"></div>
        <div id="trendChartTooltip" class="chart-tooltip"></div>
      </div>

      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="card">
          <h2 class="card-title">Topic Mastery</h2>
          ${renderHorizontalBars(topicMastery, 'topic', 'Take a quiz to unlock topic mastery analytics.')}
        </div>
        <div class="card">
          <h2 class="card-title">Difficulty Accuracy</h2>
          ${renderHorizontalBars(
            difficultyPerformance.filter((d) => d.total > 0),
            'difficulty',
            'No difficulty data recorded yet.'
          )}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="row between" style="margin-bottom:0.9rem;">
        <h2 class="card-title" style="margin:0;">Past Assessment History (${filteredAttempts.length})</h2>
        <div class="row">
          <input class="input" id="historySearchInput" type="search" placeholder="Search title or topic..."
            value="${escapeHtml(historySearch)}" style="width:210px;" />
          <select class="select" id="historyTopicSelect" style="width:200px;">
            <option value="">All Topics</option>
            ${allAttemptTopics
              .map(
                (t) =>
                  `<option value="${escapeHtml(t)}" ${historyTopicFilter === t ? 'selected' : ''}>${escapeHtml(t)}</option>`
              )
              .join('')}
          </select>
        </div>
      </div>

      ${
        filteredAttempts.length === 0
          ? `<div class="empty-state">
              ${
                recentAttempts.length === 0
                  ? 'No past results yet. Launch your first timed assessment to start tracking progress!'
                  : 'No past attempts match your current search/topic filter.'
              }
            </div>`
          : `<div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Assessment</th>
                    <th>Topics</th>
                    <th>Mode</th>
                    <th>Score</th>
                    <th>Time</th>
                    <th>Completed</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredAttempts
                    .map(
                      (a) => `
                    <tr>
                      <td><strong>${escapeHtml(a.title)}</strong></td>
                      <td>
                        <div class="row" style="gap:0.25rem;">
                          ${(a.topics || [])
                            .slice(0, 2)
                            .map((t) => `<span class="badge badge-neutral">${escapeHtml(t)}</span>`)
                            .join('')}
                          ${(a.topics || []).length > 2 ? `<span class="soft">+${a.topics.length - 2}</span>` : ''}
                        </div>
                      </td>
                      <td><span class="badge badge-primary">${escapeHtml(a.mode)}</span></td>
                      <td>
                        <span class="badge ${a.passed ? 'badge-easy' : 'badge-hard'}">
                          ${a.scorePercent}% (${escapeHtml(a.grade)})
                        </span>
                        <span class="soft">${a.correctCount}/${a.totalQuestions}</span>
                      </td>
                      <td>${formatDurationHuman(a.timeSpentSeconds)}</td>
                      <td class="soft">${formatDateShort(a.completedAt)}</td>
                      <td>
                        <div class="row" style="gap:0.35rem;">
                          <button class="btn btn-sm btn-primary" data-review-id="${escapeHtml(a.id)}">Review</button>
                          <button class="btn btn-sm" data-retake-id="${escapeHtml(a.id)}">Retake</button>
                          <button class="btn btn-sm btn-danger" data-del-att="${escapeHtml(a.id)}">Delete</button>
                        </div>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>`
      }
    </div>
  `;

  renderScoreTrendChart(
    container.querySelector('#trendChartMount'),
    scoreTrend,
    container.querySelector('#trendChartTooltip')
  );

  container.querySelector('#dashNewQuizBtn').addEventListener('click', () => {
    appState.callbacks.navigate('generator');
  });

  const btnWeak = container.querySelector('#btnPracticeWeakest');
  if (btnWeak && weakestTopic) {
    btnWeak.addEventListener('click', async () => {
      try {
        const { quiz } = await api.generateQuiz({
          topics: [weakestTopic.topic],
          difficulty: 'adaptive',
          strategy: 'adaptive',
          questionCount: 8,
          timePerQuestionSeconds: 45,
          mode: 'practice',
          title: `Targeted Practice: ${weakestTopic.topic}`
        });
        appState.callbacks.startQuiz(quiz);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  container.querySelector('#historySearchInput').addEventListener('input', (e) => {
    historySearch = e.target.value;
    renderDashboardView();
  });

  container.querySelector('#historyTopicSelect').addEventListener('change', (e) => {
    historyTopicFilter = e.target.value;
    renderDashboardView();
  });

  container.querySelectorAll('[data-review-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const { attempt } = await api.getAttempt(btn.dataset.reviewId);
        appState.callbacks.openAttemptResult(attempt);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  container.querySelectorAll('[data-retake-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const { attempt } = await api.getAttempt(btn.dataset.retakeId);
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
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  container.querySelectorAll('[data-del-att]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delAtt;
      showModal({
        title: 'Delete Assessment Attempt?',
        bodyHtml: 'This will permanently remove this attempt from your dashboard history and analytics.',
        actions: [
          { label: 'Cancel', className: '' },
          {
            label: 'Delete',
            className: 'btn-danger',
            onClick: async () => {
              try {
                await api.deleteAttempt(id);
                if (appState.latestAttempt?.id === id) {
                  appState.latestAttempt = null;
                  const navRes = document.getElementById('navResults');
                  if (navRes) navRes.hidden = true;
                }
                await appState.callbacks.refreshMetaAndAnalytics();
                renderDashboardView();
                showToast('Attempt deleted.', 'info');
              } catch (err) {
                showToast(err.message, 'error');
              }
            }
          }
        ]
      });
    });
  });
}
