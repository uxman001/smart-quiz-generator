import { api } from './api.js';
import { appState, showToast } from './state.js';
import { renderGeneratorView } from './generatorView.js';
import { initQuizRunner, isQuizRunning, renderRunnerView } from './runnerView.js';
import { renderResultsView, resetResultsFilter } from './resultsView.js';
import { renderDashboardView } from './dashboardView.js';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('quizforge-theme', theme);
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function initTheme() {
  const saved = localStorage.getItem('quizforge-theme');
  const preferred =
    saved || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(preferred);

  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

async function refreshMetaAndAnalytics() {
  const [meta, analytics] = await Promise.all([api.getMeta(), api.getAnalytics()]);
  appState.meta = meta;
  appState.analytics = analytics;

  const badge = document.getElementById('navAttemptCount');
  if (badge) badge.textContent = String(analytics.summary.totalAttempts);
}

function navigate(viewName) {
  appState.activeView = viewName;

  document.querySelectorAll('.view').forEach((sec) => {
    const match = sec.id === `view-${viewName}`;
    sec.hidden = !match;
    sec.classList.toggle('active', match);
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  if (viewName === 'generator') renderGeneratorView();
  else if (viewName === 'runner') renderRunnerView();
  else if (viewName === 'results') renderResultsView();
  else if (viewName === 'dashboard') renderDashboardView();
}

function startQuiz(quiz) {
  appState.activeQuiz = quiz;
  initQuizRunner(quiz);
  navigate('runner');
}

function openAttemptResult(attempt) {
  appState.latestAttempt = attempt;
  resetResultsFilter();
  const navResults = document.getElementById('navResults');
  if (navResults) navResults.hidden = false;
  navigate('results');
}

async function bootstrap() {
  initTheme();

  appState.callbacks.navigate = navigate;
  appState.callbacks.refreshMetaAndAnalytics = refreshMetaAndAnalytics;
  appState.callbacks.startQuiz = startQuiz;
  appState.callbacks.openAttemptResult = openAttemptResult;

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.view;
      if (target !== 'runner' && isQuizRunning()) {
        showToast('Your timed test is still running in the Active Test tab.', 'info');
      }
      navigate(target);
    });
  });

  document.getElementById('brandHome')?.addEventListener('click', () => navigate('generator'));

  try {
    await refreshMetaAndAnalytics();
    navigate('generator');
  } catch (err) {
    showToast(`Failed to connect to backend: ${err.message}`, 'error');
  }
}

bootstrap();
