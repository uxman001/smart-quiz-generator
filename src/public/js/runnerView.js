import { api } from './api.js';
import {
  appState,
  escapeHtml,
  formatDuration,
  formatInlineCode,
  showModal,
  showToast
} from './state.js';

let runnerState = null;
let timerInterval = null;
let keyHandlerBound = null;

function stopTimerAndListeners() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (keyHandlerBound) {
    window.removeEventListener('keydown', keyHandlerBound);
    keyHandlerBound = null;
  }
}

export function isQuizRunning() {
  return Boolean(runnerState && !runnerState.submitted);
}

export function initQuizRunner(quiz) {
  stopTimerAndListeners();

  runnerState = {
    quiz,
    currentIndex: 0,
    answers: {},
    checkedIds: new Set(),
    flaggedIds: new Set(),
    startedAtMs: Date.now(),
    deadlineMs: Date.now() + quiz.timeLimitSeconds * 1000,
    remainingSeconds: quiz.timeLimitSeconds,
    submitted: false
  };

  const navRunner = document.getElementById('navRunner');
  if (navRunner) navRunner.hidden = false;

  timerInterval = setInterval(() => {
    if (!runnerState || runnerState.submitted) return;
    const rem = Math.max(0, Math.ceil((runnerState.deadlineMs - Date.now()) / 1000));
    runnerState.remainingSeconds = rem;
    updateTimerDisplay();

    if (rem <= 0) {
      submitRunnerQuiz(true);
    }
  }, 250);

  keyHandlerBound = (e) => {
    if (appState.activeView !== 'runner' || !runnerState || runnerState.submitted) return;
    if (!document.getElementById('modalRoot').hidden) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    const key = e.key.toLowerCase();
    const currentQ = runnerState.quiz.questions[runnerState.currentIndex];
    if (!currentQ) return;

    if (['1', '2', '3', '4'].includes(key)) {
      selectOption(currentQ.id, Number(key) - 1);
    } else if (['a', 'b', 'c', 'd'].includes(key)) {
      selectOption(currentQ.id, key.charCodeAt(0) - 97);
    } else if (key === 'arrowright' || key === 'n') {
      if (runnerState.currentIndex < runnerState.quiz.questions.length - 1) {
        runnerState.currentIndex += 1;
        renderRunnerView();
      }
    } else if (key === 'arrowleft' || key === 'p') {
      if (runnerState.currentIndex > 0) {
        runnerState.currentIndex -= 1;
        renderRunnerView();
      }
    } else if (key === 'f') {
      toggleFlag(currentQ.id);
    }
  };
  window.addEventListener('keydown', keyHandlerBound);

  renderRunnerView();
}

function updateTimerDisplay() {
  if (!runnerState) return;
  const rem = runnerState.remainingSeconds;
  const total = runnerState.quiz.timeLimitSeconds || 1;
  const ratio = rem / total;
  const formatted = formatDuration(rem);

  const navPill = document.getElementById('navTimerPill');
  if (navPill) navPill.textContent = formatted;

  const timerBox = document.getElementById('runnerTimerBox');
  const timerValue = document.getElementById('runnerTimerValue');
  if (timerValue) timerValue.textContent = formatted;
  if (timerBox) {
    timerBox.classList.remove('warning', 'critical');
    if (rem <= 15) timerBox.classList.add('critical');
    else if (rem <= 60 || ratio <= 0.25) timerBox.classList.add('warning');
  }
}

function selectOption(questionId, optionIdx) {
  if (!runnerState || runnerState.submitted) return;
  const isPractice = runnerState.quiz.mode === 'practice';
  if (isPractice && runnerState.checkedIds.has(questionId)) return;

  runnerState.answers[questionId] = optionIdx;
  if (isPractice) {
    runnerState.checkedIds.add(questionId);
  }
  renderRunnerView();
}

function toggleFlag(questionId) {
  if (!runnerState || runnerState.submitted) return;
  if (runnerState.flaggedIds.has(questionId)) {
    runnerState.flaggedIds.delete(questionId);
  } else {
    runnerState.flaggedIds.add(questionId);
  }
  renderRunnerView();
}

async function submitRunnerQuiz(timedOut = false) {
  if (!runnerState || runnerState.submitted) return;
  runnerState.submitted = true;
  stopTimerAndListeners();

  const elapsedSeconds = timedOut
    ? runnerState.quiz.timeLimitSeconds
    : Math.max(1, Math.round((Date.now() - runnerState.startedAtMs) / 1000));

  try {
    const { attempt } = await api.submitAttempt({
      quizId: runnerState.quiz.id,
      title: runnerState.quiz.title,
      mode: runnerState.quiz.mode,
      source: runnerState.quiz.source,
      topics: runnerState.quiz.topics,
      difficulty: runnerState.quiz.difficulty,
      questions: runnerState.quiz.questions,
      answers: runnerState.answers,
      flaggedIds: Array.from(runnerState.flaggedIds),
      timeLimitSeconds: runnerState.quiz.timeLimitSeconds,
      timeSpentSeconds: elapsedSeconds,
      timedOut
    });

    const navRunner = document.getElementById('navRunner');
    if (navRunner) navRunner.hidden = true;
    runnerState = null;

    await appState.callbacks.refreshMetaAndAnalytics();
    if (timedOut) {
      showToast('Time expired! Your assessment was automatically submitted.', 'info');
    } else {
      showToast('Assessment graded! View your score and explanations.', 'success');
    }
    appState.callbacks.openAttemptResult(attempt);
  } catch (err) {
    runnerState.submitted = false;
    showToast(err.message, 'error');
  }
}

function handleSubmitClick() {
  if (!runnerState) return;
  const total = runnerState.quiz.questions.length;
  const answered = Object.keys(runnerState.answers).length;
  const unanswered = total - answered;
  const flagged = runnerState.flaggedIds.size;

  if (unanswered === 0 && flagged === 0) {
    submitRunnerQuiz(false);
    return;
  }

  const warnings = [];
  if (unanswered > 0) warnings.push(`<strong>${unanswered}</strong> unanswered question(s)`);
  if (flagged > 0) warnings.push(`<strong>${flagged}</strong> flagged for review`);

  showModal({
    title: 'Submit Assessment?',
    bodyHtml: `You still have ${warnings.join(' and ')}. Are you sure you want to finish and grade your test now?`,
    actions: [
      { label: 'Keep Reviewing', className: '' },
      {
        label: 'Submit & Grade Now',
        className: 'btn-primary',
        onClick: () => submitRunnerQuiz(false)
      }
    ]
  });
}

function handleQuitClick() {
  showModal({
    title: 'Exit Active Test?',
    bodyHtml: 'Your current progress in this timed assessment will be discarded.',
    actions: [
      { label: 'Continue Test', className: 'btn-primary' },
      {
        label: 'Exit Test',
        className: 'btn-danger',
        onClick: () => {
          stopTimerAndListeners();
          runnerState = null;
          const navRunner = document.getElementById('navRunner');
          if (navRunner) navRunner.hidden = true;
          appState.callbacks.navigate('generator');
        }
      }
    ]
  });
}

export function renderRunnerView() {
  const container = document.getElementById('view-runner');
  if (!container) return;

  if (!runnerState) {
    container.innerHTML =
      '<div class="card empty-state">No active assessment. Generate a quiz to start!</div>';
    return;
  }

  const { quiz, currentIndex, answers, flaggedIds, checkedIds } = runnerState;
  const q = quiz.questions[currentIndex];
  const total = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / total) * 100);
  const selectedIdx = answers[q.id];
  const isFlagged = flaggedIds.has(q.id);
  const showInstantFeedback = quiz.mode === 'practice' && checkedIds.has(q.id);
  const letters = ['A', 'B', 'C', 'D'];

  container.innerHTML = `
    <div class="runner-header">
      <div>
        <div class="row">
          <strong style="font-size:1.05rem;">${escapeHtml(quiz.title)}</strong>
          <span class="badge badge-primary">${quiz.mode === 'practice' ? 'Practice Mode' : 'Timed Exam'}</span>
        </div>
        <div class="soft">Question ${currentIndex + 1} of ${total} · ${answeredCount}/${total} answered</div>
      </div>

      <div class="row">
        <div class="timer-box" id="runnerTimerBox">
          <span>⏱</span>
          <span id="runnerTimerValue">${formatDuration(runnerState.remainingSeconds)}</span>
        </div>
        <button class="btn btn-sm" id="btnQuitRunner">Exit</button>
        <button class="btn btn-primary btn-sm" id="btnSubmitTop">Submit Test</button>
      </div>
    </div>

    <div class="progress-track" style="margin-bottom:1.1rem;">
      <div class="progress-fill" style="width:${progressPct}%;"></div>
    </div>

    <div class="runner-grid">
      <div class="card">
        <div class="row between">
          <div class="row">
            <span class="badge badge-neutral">${escapeHtml(q.topic)}</span>
            <span class="badge badge-${escapeHtml(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
          </div>
          <button class="btn btn-sm ${isFlagged ? 'btn-danger' : ''}" id="btnFlagQ">
            ${isFlagged ? '⚑ Flagged' : '⚐ Flag (F)'}
          </button>
        </div>

        <div class="question-prompt">${formatInlineCode(q.question)}</div>

        <div class="options-list">
          ${q.options
            .map((opt, idx) => {
              let cls = '';
              if (showInstantFeedback) {
                if (idx === q.correctIndex) cls = 'correct';
                else if (idx === selectedIdx) cls = 'incorrect';
              } else if (idx === selectedIdx) {
                cls = 'selected';
              }
              return `
                <button type="button" class="option-btn ${cls}" data-opt-idx="${idx}" ${showInstantFeedback ? 'disabled' : ''}>
                  <span class="option-key">${letters[idx]}</span>
                  <span>${formatInlineCode(opt)}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          showInstantFeedback
            ? `
            <div class="explanation-box ${selectedIdx === q.correctIndex ? 'is-correct' : 'is-wrong'}">
              <div class="explanation-title">
                ${selectedIdx === q.correctIndex ? '✓ Correct!' : `✕ Incorrect — Correct answer is ${letters[q.correctIndex]}`}
              </div>
              <div>${formatInlineCode(q.explanation)}</div>
            </div>
          `
            : ''
        }

        <div class="row between mt-3">
          <button class="btn" id="btnPrevQ" ${currentIndex === 0 ? 'disabled' : ''}>← Previous (P)</button>
          <span class="soft">Keys: 1-4 / A-D select · N / P navigate</span>
          ${
            currentIndex < total - 1
              ? '<button class="btn btn-primary" id="btnNextQ">Next (N) →</button>'
              : '<button class="btn btn-success" id="btnFinishQ">Finish &amp; Grade ✓</button>'
          }
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">
          <span>Question Palette</span>
          <span class="soft">${answeredCount}/${total}</span>
        </h3>
        <div class="palette-grid">
          ${quiz.questions
            .map((item, idx) => {
              const cls = [
                'palette-btn',
                idx === currentIndex ? 'current' : '',
                answers[item.id] !== undefined ? 'answered' : '',
                flaggedIds.has(item.id) ? 'flagged' : ''
              ]
                .filter(Boolean)
                .join(' ');
              return `<button type="button" class="${cls}" data-jump-idx="${idx}">${idx + 1}</button>`;
            })
            .join('')}
        </div>
        <div class="mt-2 soft" style="display:flex; flex-direction:column; gap:0.25rem;">
          <span>🟦 Answered · ⬜ Unanswered</span>
          <span>🟠 Orange dot = Flagged for review</span>
        </div>
      </div>
    </div>
  `;

  updateTimerDisplay();

  container.querySelectorAll('[data-opt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectOption(q.id, Number(btn.dataset.optIdx));
    });
  });

  container.querySelector('#btnFlagQ').addEventListener('click', () => toggleFlag(q.id));
  container.querySelector('#btnQuitRunner').addEventListener('click', handleQuitClick);
  container.querySelector('#btnSubmitTop').addEventListener('click', handleSubmitClick);

  const btnPrev = container.querySelector('#btnPrevQ');
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      runnerState.currentIndex = Math.max(0, runnerState.currentIndex - 1);
      renderRunnerView();
    });
  }

  const btnNext = container.querySelector('#btnNextQ');
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      runnerState.currentIndex = Math.min(total - 1, runnerState.currentIndex + 1);
      renderRunnerView();
    });
  }

  const btnFinish = container.querySelector('#btnFinishQ');
  if (btnFinish) {
    btnFinish.addEventListener('click', handleSubmitClick);
  }

  container.querySelectorAll('[data-jump-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runnerState.currentIndex = Number(btn.dataset.jumpIdx);
      renderRunnerView();
    });
  });
}
