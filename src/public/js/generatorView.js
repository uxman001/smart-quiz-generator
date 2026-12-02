import { api } from './api.js';
import {
  appState,
  escapeHtml,
  formatDuration,
  formatInlineCode,
  showToast
} from './state.js';

const builderConfig = {
  selectedTopics: [],
  difficulty: 'mixed',
  strategy: 'balanced',
  questionCount: 10,
  timePerQuestionSeconds: 45,
  mode: 'exam',
  shuffleQuestions: true,
  shuffleOptions: true,
  title: ''
};

let notesPreviewQuiz = null;
let bankFilterTopic = '';
let bankQuestionsCache = [];

const SAMPLE_NOTES = `Idempotency: An operation property ensuring that executing the same request multiple times produces the same result as executing it once.
Circuit Breaker: A resilience pattern that stops sending requests to a failing downstream dependency so it can recover without cascading failures.
Consistent Hashing: A distributed partitioning scheme that minimizes key remapping to roughly 1/N keys when nodes are added or removed.
Write-Ahead Log (WAL): An append-only durability log written before database pages are modified in-place to allow crash recovery.
Q: Why is Argon2id preferred over SHA-256 for password storage?
A: Argon2id is memory-hard and deliberately slow, resisting GPU brute-force attacks while unique salts block rainbow tables.
Exp: Fast cryptographic hashes like SHA-256 can be brute-forced at billions of guesses per second on modern GPUs.`;

export async function renderGeneratorView() {
  const container = document.getElementById('view-generator');
  if (!container) return;

  const { topics, topicCounts, totalQuestions, customCount } = appState.meta;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Smart Quiz &amp; Assessment Generator</h1>
        <p>Build adaptive timed tests from ${totalQuestions} curated &amp; custom questions, or turn study notes into quizzes instantly.</p>
      </div>
      <div class="row">
        <span class="badge badge-primary">${totalQuestions} Questions in Bank</span>
        ${customCount > 0 ? `<span class="badge badge-neutral">${customCount} Custom</span>` : ''}
      </div>
    </div>

    <div class="tabs" role="tablist">
      <button class="tab-btn ${appState.generatorTab === 'builder' ? 'active' : ''}" data-tab="builder">Smart Builder</button>
      <button class="tab-btn ${appState.generatorTab === 'notes' ? 'active' : ''}" data-tab="notes">Notes-to-Quiz Generator</button>
      <button class="tab-btn ${appState.generatorTab === 'bank' ? 'active' : ''}" data-tab="bank">Question Bank &amp; Saved</button>
    </div>

    <div id="genTabBody"></div>
  `;

  container.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      appState.generatorTab = btn.dataset.tab;
      await renderGeneratorView();
    });
  });

  const body = container.querySelector('#genTabBody');
  if (appState.generatorTab === 'builder') {
    renderBuilderTab(body, topics, topicCounts);
  } else if (appState.generatorTab === 'notes') {
    renderNotesTab(body);
  } else {
    await renderBankTab(body, topics);
  }
}

function getMatchingPoolCount() {
  const { topics, topicCounts, totalQuestions } = appState.meta;
  if (builderConfig.selectedTopics.length === 0) return totalQuestions;
  return builderConfig.selectedTopics.reduce(
    (sum, t) => sum + (topicCounts[t] || 0),
    0
  );
}

function renderBuilderTab(body, topics, topicCounts) {
  const estTotalSeconds = builderConfig.questionCount * builderConfig.timePerQuestionSeconds;
  const poolEstimate = getMatchingPoolCount();
  const weakest = appState.analytics?.weakestTopic;

  body.innerHTML = `
    <div class="builder-layout">
      <div class="card">
        <h2 class="card-title">
          <span>Configure Assessment</span>
          <button class="btn btn-sm" id="btnResetFilters">Reset</button>
        </h2>

        <div class="field">
          <label class="field-label" for="quizTitleInput">Assessment Title (optional)</label>
          <input class="input" id="quizTitleInput" type="text"
            placeholder="e.g., Backend Systems Readiness Check"
            value="${escapeHtml(builderConfig.title)}" />
        </div>

        <div class="field">
          <div class="row between" style="margin-bottom:0.4rem;">
            <span class="field-label" style="margin:0;">Topics (${builderConfig.selectedTopics.length === 0 ? 'All Selected' : `${builderConfig.selectedTopics.length} Selected`})</span>
            <button class="btn btn-sm" id="btnSelectAllTopics">All Topics</button>
          </div>
          <div class="chip-group" id="topicChips">
            ${topics
              .map((t) => {
                const selected = builderConfig.selectedTopics.includes(t);
                return `
                  <button type="button" class="chip ${selected ? 'selected' : ''}" data-topic="${escapeHtml(t)}">
                    <span>${escapeHtml(t)}</span>
                    <span class="chip-count">${topicCounts[t] || 0}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label class="field-label" for="strategySelect">Smart Selection Strategy</label>
            <select class="select" id="strategySelect">
              <option value="balanced" ${builderConfig.strategy === 'balanced' ? 'selected' : ''}>Balanced Mix (Unseen First)</option>
              <option value="adaptive" ${builderConfig.strategy === 'adaptive' ? 'selected' : ''}>Adaptive (Target Weakest Areas)</option>
              <option value="challenge" ${builderConfig.strategy === 'challenge' ? 'selected' : ''}>Hard Challenge Drill</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label" for="difficultySelect">Difficulty Filter</label>
            <select class="select" id="difficultySelect">
              <option value="mixed" ${builderConfig.difficulty === 'mixed' ? 'selected' : ''}>Mixed (All Levels)</option>
              <option value="adaptive" ${builderConfig.difficulty === 'adaptive' ? 'selected' : ''}>Auto-Calibrated (Adaptive)</option>
              <option value="easy" ${builderConfig.difficulty === 'easy' ? 'selected' : ''}>Easy Only</option>
              <option value="medium" ${builderConfig.difficulty === 'medium' ? 'selected' : ''}>Medium Only</option>
              <option value="hard" ${builderConfig.difficulty === 'hard' ? 'selected' : ''}>Hard Only</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label class="field-label" for="countInput">Number of Questions</label>
            <div class="row">
              ${[5, 10, 15, 20]
                .map(
                  (n) =>
                    `<button type="button" class="chip ${builderConfig.questionCount === n ? 'selected' : ''}" data-count="${n}">${n}</button>`
                )
                .join('')}
              <input class="input" id="countInput" type="number" min="1" max="50"
                value="${builderConfig.questionCount}" style="width:76px;" />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="paceSelect">Timer Pace</label>
            <select class="select" id="paceSelect">
              <option value="30" ${builderConfig.timePerQuestionSeconds === 30 ? 'selected' : ''}>Fast — 30s / question</option>
              <option value="45" ${builderConfig.timePerQuestionSeconds === 45 ? 'selected' : ''}>Standard — 45s / question</option>
              <option value="60" ${builderConfig.timePerQuestionSeconds === 60 ? 'selected' : ''}>Thoughtful — 60s / question</option>
              <option value="90" ${builderConfig.timePerQuestionSeconds === 90 ? 'selected' : ''}>Deep — 90s / question</option>
            </select>
          </div>
        </div>

        <div class="field">
          <span class="field-label">Test Mode</span>
          <div class="grid-2">
            <button type="button" class="option-btn ${builderConfig.mode === 'exam' ? 'selected' : ''}" data-mode="exam">
              <span class="option-key">E</span>
              <div>
                <div style="font-weight:700;">Timed Exam Mode</div>
                <div class="soft">Simulate real exam pressure; full scores &amp; explanations on submit.</div>
              </div>
            </button>
            <button type="button" class="option-btn ${builderConfig.mode === 'practice' ? 'selected' : ''}" data-mode="practice">
              <span class="option-key">P</span>
              <div>
                <div style="font-weight:700;">Practice Mode</div>
                <div class="soft">Timed session with instant explanation after each answer.</div>
              </div>
            </button>
          </div>
        </div>

        <div class="row mt-2">
          <label class="row" style="cursor:pointer; font-size:0.88rem;">
            <input type="checkbox" id="chkShuffleQ" ${builderConfig.shuffleQuestions ? 'checked' : ''} />
            Shuffle question order
          </label>
          <label class="row" style="cursor:pointer; font-size:0.88rem;">
            <input type="checkbox" id="chkShuffleOpt" ${builderConfig.shuffleOptions ? 'checked' : ''} />
            Shuffle answer choices
          </label>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="card">
          <h2 class="card-title">Assessment Blueprint</h2>
          <div class="bar-meta"><span>Questions</span><span>${builderConfig.questionCount} <span class="soft">(of ~${poolEstimate} matching)</span></span></div>
          <div class="bar-meta"><span>Total Time Limit</span><span>${formatDuration(estTotalSeconds)}</span></div>
          <div class="bar-meta"><span>Strategy</span><span style="text-transform:capitalize;">${escapeHtml(builderConfig.strategy)}</span></div>
          <div class="bar-meta"><span>Difficulty</span><span style="text-transform:capitalize;">${escapeHtml(builderConfig.difficulty)}</span></div>
          <div class="bar-meta"><span>Mode</span><span style="text-transform:capitalize;">${escapeHtml(builderConfig.mode)}</span></div>

          <div class="mt-3" style="display:flex; flex-direction:column; gap:0.6rem;">
            <button class="btn btn-primary btn-lg" id="btnLaunchQuiz">Start Timed Assessment</button>
            <button class="btn" id="btnSaveTemplate">Save Configuration as Template</button>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">Quick-Start Presets</h2>
          <div style="display:flex; flex-direction:column; gap:0.55rem;">
            <button class="btn" id="presetSprint" style="justify-content:space-between;">
              <span>⚡ 5-Min Quick Sprint (10 Qs, 30s/q)</span>
              <span class="badge badge-neutral">Exam</span>
            </button>
            <button class="btn" id="presetAdaptive" style="justify-content:space-between;">
              <span>🎯 Smart Adaptive Diagnostic (12 Qs)</span>
              <span class="badge badge-primary">Adaptive</span>
            </button>
            ${
              weakest
                ? `<button class="btn" id="presetWeakest" style="justify-content:space-between;">
                    <span>🛠️ Practice Weakest: ${escapeHtml(weakest.topic)}</span>
                    <span class="badge badge-medium">${weakest.accuracy}%</span>
                  </button>`
                : ''
            }
          </div>
        </div>
      </div>
    </div>
  `;

  body.querySelector('#quizTitleInput').addEventListener('input', (e) => {
    builderConfig.title = e.target.value;
  });

  body.querySelector('#btnSelectAllTopics').addEventListener('click', () => {
    builderConfig.selectedTopics = [];
    renderBuilderTab(body, topics, topicCounts);
  });

  body.querySelector('#btnResetFilters').addEventListener('click', () => {
    Object.assign(builderConfig, {
      selectedTopics: [],
      difficulty: 'mixed',
      strategy: 'balanced',
      questionCount: 10,
      timePerQuestionSeconds: 45,
      mode: 'exam',
      shuffleQuestions: true,
      shuffleOptions: true,
      title: ''
    });
    renderBuilderTab(body, topics, topicCounts);
  });

  body.querySelectorAll('#topicChips .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const topic = chip.dataset.topic;
      const idx = builderConfig.selectedTopics.indexOf(topic);
      if (idx >= 0) builderConfig.selectedTopics.splice(idx, 1);
      else builderConfig.selectedTopics.push(topic);
      renderBuilderTab(body, topics, topicCounts);
    });
  });

  body.querySelector('#strategySelect').addEventListener('change', (e) => {
    builderConfig.strategy = e.target.value;
    renderBuilderTab(body, topics, topicCounts);
  });

  body.querySelector('#difficultySelect').addEventListener('change', (e) => {
    builderConfig.difficulty = e.target.value;
    renderBuilderTab(body, topics, topicCounts);
  });

  body.querySelectorAll('[data-count]').forEach((btn) => {
    btn.addEventListener('click', () => {
      builderConfig.questionCount = Number(btn.dataset.count);
      renderBuilderTab(body, topics, topicCounts);
    });
  });

  body.querySelector('#countInput').addEventListener('change', (e) => {
    const val = Math.max(1, Math.min(50, Number(e.target.value) || 10));
    builderConfig.questionCount = val;
    renderBuilderTab(body, topics, topicCounts);
  });

  body.querySelector('#paceSelect').addEventListener('change', (e) => {
    builderConfig.timePerQuestionSeconds = Number(e.target.value) || 45;
    renderBuilderTab(body, topics, topicCounts);
  });

  body.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      builderConfig.mode = btn.dataset.mode;
      renderBuilderTab(body, topics, topicCounts);
    });
  });

  body.querySelector('#chkShuffleQ').addEventListener('change', (e) => {
    builderConfig.shuffleQuestions = e.target.checked;
  });
  body.querySelector('#chkShuffleOpt').addEventListener('change', (e) => {
    builderConfig.shuffleOptions = e.target.checked;
  });

  async function launchWithConfig(overrides = {}) {
    try {
      const payload = {
        topics: builderConfig.selectedTopics,
        difficulty: builderConfig.difficulty,
        strategy: builderConfig.strategy,
        questionCount: builderConfig.questionCount,
        timePerQuestionSeconds: builderConfig.timePerQuestionSeconds,
        mode: builderConfig.mode,
        shuffleQuestions: builderConfig.shuffleQuestions,
        shuffleOptions: builderConfig.shuffleOptions,
        title: builderConfig.title,
        ...overrides
      };
      const { quiz } = await api.generateQuiz(payload);
      appState.callbacks.startQuiz(quiz);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  body.querySelector('#btnLaunchQuiz').addEventListener('click', () => launchWithConfig());

  body.querySelector('#btnSaveTemplate').addEventListener('click', async () => {
    try {
      const { quiz } = await api.generateQuiz({
        topics: builderConfig.selectedTopics,
        difficulty: builderConfig.difficulty,
        strategy: builderConfig.strategy,
        questionCount: builderConfig.questionCount,
        timePerQuestionSeconds: builderConfig.timePerQuestionSeconds,
        mode: builderConfig.mode,
        shuffleQuestions: builderConfig.shuffleQuestions,
        shuffleOptions: builderConfig.shuffleOptions,
        title: builderConfig.title
      });
      await api.saveQuizTemplate(quiz);
      showToast(`Saved template "${quiz.title}"`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  body.querySelector('#presetSprint').addEventListener('click', () =>
    launchWithConfig({
      topics: [],
      difficulty: 'mixed',
      strategy: 'balanced',
      questionCount: 10,
      timePerQuestionSeconds: 30,
      mode: 'exam',
      title: '5-Minute Quick Sprint'
    })
  );

  body.querySelector('#presetAdaptive').addEventListener('click', () =>
    launchWithConfig({
      topics: [],
      difficulty: 'adaptive',
      strategy: 'adaptive',
      questionCount: 12,
      timePerQuestionSeconds: 45,
      mode: 'exam',
      title: 'Smart Adaptive Diagnostic'
    })
  );

  const btnWeakest = body.querySelector('#presetWeakest');
  if (btnWeakest && weakest) {
    btnWeakest.addEventListener('click', () =>
      launchWithConfig({
        topics: [weakest.topic],
        difficulty: 'adaptive',
        strategy: 'adaptive',
        questionCount: 8,
        timePerQuestionSeconds: 45,
        mode: 'practice',
        title: `Targeted Practice: ${weakest.topic}`
      })
    );
  }
}

function renderNotesTab(body) {
  body.innerHTML = `
    <div class="builder-layout">
      <div class="card">
        <h2 class="card-title">
          <span>Paste Study Notes or Q&amp;A</span>
          <button class="btn btn-sm" id="btnLoadSampleNotes">Load Sample Notes</button>
        </h2>
        <p class="soft" style="margin-top:0;">
          Supports <code>Term: Definition</code> lines, <code>Q: ... / A: ...</code> pairs, and clear declarative sentences (<code>X is Y</code>, <code>X provides Y</code>).
        </p>

        <div class="field">
          <label class="field-label" for="notesTitle">Quiz Title</label>
          <input class="input" id="notesTitle" type="text" value="${escapeHtml(notesPreviewQuiz?.title || 'Smart Notes Assessment')}" />
        </div>

        <div class="grid-3">
          <div class="field">
            <label class="field-label" for="notesTopic">Topic Label</label>
            <input class="input" id="notesTopic" type="text" value="Study Notes" />
          </div>
          <div class="field">
            <label class="field-label" for="notesMaxQ">Max Questions</label>
            <input class="input" id="notesMaxQ" type="number" min="1" max="30" value="10" />
          </div>
          <div class="field">
            <label class="field-label" for="notesMode">Mode</label>
            <select class="select" id="notesMode">
              <option value="exam">Timed Exam</option>
              <option value="practice">Practice (Instant Hints)</option>
            </select>
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="notesTextarea">Study Material</label>
          <textarea class="textarea" id="notesTextarea" placeholder="Paste definitions, key facts, or Q&A pairs here..."></textarea>
        </div>

        <div class="row">
          <button class="btn btn-primary" id="btnExtractNotes">Generate MCQ Preview</button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">
          <span>Generated Questions Preview</span>
          ${notesPreviewQuiz ? `<span class="badge badge-primary">${notesPreviewQuiz.questions.length} Qs</span>` : ''}
        </h2>
        <div id="notesPreviewWrap">
          ${
            notesPreviewQuiz
              ? renderNotesPreviewHtml(notesPreviewQuiz)
              : '<div class="empty-state">Paste your notes on the left and click <strong>Generate MCQ Preview</strong> to synthesize multiple-choice questions with distractors and explanations.</div>'
          }
        </div>
      </div>
    </div>
  `;

  body.querySelector('#btnLoadSampleNotes').addEventListener('click', () => {
    body.querySelector('#notesTextarea').value = SAMPLE_NOTES;
    body.querySelector('#notesTopic').value = 'Distributed Systems & Security';
    body.querySelector('#notesTitle').value = 'Systems & Security Notes Check';
  });

  body.querySelector('#btnExtractNotes').addEventListener('click', async () => {
    try {
      const notesText = body.querySelector('#notesTextarea').value;
      const topic = body.querySelector('#notesTopic').value;
      const title = body.querySelector('#notesTitle').value;
      const maxQuestions = Number(body.querySelector('#notesMaxQ').value) || 10;
      const mode = body.querySelector('#notesMode').value;

      const { quiz } = await api.generateFromNotes({
        notesText,
        topic,
        title,
        maxQuestions,
        mode,
        timePerQuestionSeconds: 45
      });
      notesPreviewQuiz = quiz;
      showToast(`Generated ${quiz.questions.length} MCQs from your notes!`, 'success');
      renderNotesTab(body);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  bindNotesPreviewEvents(body);
}

function renderNotesPreviewHtml(quiz) {
  if (!quiz || quiz.questions.length === 0) {
    return '<div class="empty-state">No questions remaining in preview.</div>';
  }
  return `
    <div class="row between" style="margin-bottom:0.85rem;">
      <span class="soft">Time limit: ${formatDuration(quiz.timeLimitSeconds)}</span>
      <div class="row">
        <button class="btn btn-sm" id="btnSaveNotesToBank">Save Qs to Bank</button>
        <button class="btn btn-primary btn-sm" id="btnStartNotesQuiz">Start Timed Quiz</button>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:0.75rem; max-height:460px; overflow-y:auto;">
      ${quiz.questions
        .map(
          (q, idx) => `
          <div style="padding:0.8rem; border:1px solid var(--border); border-radius:8px; background:var(--surface-alt);">
            <div class="row between">
              <strong>Q${idx + 1}. ${formatInlineCode(q.question)}</strong>
              <button class="btn btn-sm btn-danger" data-remove-note-q="${idx}">Remove</button>
            </div>
            <div class="soft mt-1">Answer: <strong>${escapeHtml(q.options[q.correctIndex])}</strong></div>
            <div class="soft">${escapeHtml(q.explanation)}</div>
          </div>
        `
        )
        .join('')}
    </div>
  `;
}

function bindNotesPreviewEvents(body) {
  if (!notesPreviewQuiz) return;

  body.querySelectorAll('[data-remove-note-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeNoteQ);
      notesPreviewQuiz.questions.splice(idx, 1);
      notesPreviewQuiz.totalQuestions = notesPreviewQuiz.questions.length;
      notesPreviewQuiz.timeLimitSeconds = notesPreviewQuiz.questions.length * 45;
      renderNotesTab(body);
    });
  });

  const btnStart = body.querySelector('#btnStartNotesQuiz');
  if (btnStart) {
    btnStart.addEventListener('click', () => {
      if (notesPreviewQuiz.questions.length === 0) {
        return showToast('Add at least one question before starting.', 'error');
      }
      appState.callbacks.startQuiz(structuredClone(notesPreviewQuiz));
    });
  }

  const btnSave = body.querySelector('#btnSaveNotesToBank');
  if (btnSave) {
    btnSave.addEventListener('click', async () => {
      try {
        await api.addQuestions(notesPreviewQuiz.questions);
        await appState.callbacks.refreshMetaAndAnalytics();
        showToast('Saved extracted questions to your persistent bank!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }
}

async function renderBankTab(body, topics) {
  const [{ questions }, { quizzes }] = await Promise.all([
    api.getQuestions({ topic: bankFilterTopic || undefined }),
    api.getSavedQuizzes()
  ]);
  bankQuestionsCache = questions;
  appState.savedQuizzes = quizzes;

  body.innerHTML = `
    <div class="grid-2" style="align-items:start;">
      <div class="card">
        <h2 class="card-title">Add Custom Multiple-Choice Question</h2>
        <form id="customQuestionForm">
          <div class="grid-2">
            <div class="field">
              <label class="field-label" for="cqTopic">Topic</label>
              <input class="input" id="cqTopic" list="topicDatalist" placeholder="e.g., System Design" required />
              <datalist id="topicDatalist">
                ${topics.map((t) => `<option value="${escapeHtml(t)}"></option>`).join('')}
              </datalist>
            </div>
            <div class="field">
              <label class="field-label" for="cqDiff">Difficulty</label>
              <select class="select" id="cqDiff">
                <option value="easy">Easy</option>
                <option value="medium" selected>Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="cqPrompt">Question Prompt</label>
            <input class="input" id="cqPrompt" type="text" placeholder="Enter question..." required />
          </div>

          <div class="grid-2">
            <div class="field">
              <label class="field-label" for="cqOpt0">Option A</label>
              <input class="input" id="cqOpt0" type="text" required />
            </div>
            <div class="field">
              <label class="field-label" for="cqOpt1">Option B</label>
              <input class="input" id="cqOpt1" type="text" required />
            </div>
            <div class="field">
              <label class="field-label" for="cqOpt2">Option C</label>
              <input class="input" id="cqOpt2" type="text" required />
            </div>
            <div class="field">
              <label class="field-label" for="cqOpt3">Option D</label>
              <input class="input" id="cqOpt3" type="text" required />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="cqCorrect">Correct Answer</label>
            <select class="select" id="cqCorrect">
              <option value="0">Option A</option>
              <option value="1">Option B</option>
              <option value="2">Option C</option>
              <option value="3">Option D</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label" for="cqExplanation">Explanation</label>
            <input class="input" id="cqExplanation" type="text" placeholder="Explain why the correct answer is right..." required />
          </div>

          <button class="btn btn-primary" type="submit">Add Question to Bank</button>
        </form>
      </div>

      <div class="card">
        <h2 class="card-title">
          <span>Saved Quiz Templates</span>
          <span class="badge badge-neutral">${quizzes.length}</span>
        </h2>
        ${
          quizzes.length === 0
            ? '<div class="empty-state" style="padding:1.5rem 0.5rem;">No saved templates yet. Use <strong>Save Configuration as Template</strong> in the Smart Builder.</div>'
            : `<div style="display:flex; flex-direction:column; gap:0.65rem;">
                ${quizzes
                  .map(
                    (q) => `
                    <div class="row between" style="padding:0.75rem; border:1px solid var(--border); border-radius:8px; background:var(--surface-alt);">
                      <div>
                        <div style="font-weight:700;">${escapeHtml(q.title)}</div>
                        <div class="soft">${q.totalQuestions} Qs · ${formatDuration(q.timeLimitSeconds)} · ${escapeHtml(q.mode)}</div>
                      </div>
                      <div class="row">
                        <button class="btn btn-primary btn-sm" data-launch-saved="${escapeHtml(q.id)}">Launch</button>
                        <button class="btn btn-danger btn-sm" data-del-saved="${escapeHtml(q.id)}">Delete</button>
                      </div>
                    </div>
                  `
                  )
                  .join('')}
              </div>`
        }
      </div>
    </div>

    <div class="card mt-2">
      <div class="row between" style="margin-bottom:0.85rem;">
        <h2 class="card-title" style="margin:0;">Question Bank Browser (${bankQuestionsCache.length})</h2>
        <select class="select" id="bankFilterSelect" style="width:240px;">
          <option value="">All Topics</option>
          ${topics.map((t) => `<option value="${escapeHtml(t)}" ${bankFilterTopic === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Topic</th>
              <th>Difficulty</th>
              <th>Question</th>
              <th>Source</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${bankQuestionsCache
              .map(
                (q) => `
              <tr>
                <td><strong>${escapeHtml(q.topic)}</strong></td>
                <td><span class="badge badge-${escapeHtml(q.difficulty)}">${escapeHtml(q.difficulty)}</span></td>
                <td>${formatInlineCode(q.question)}</td>
                <td>${q.isCustom ? '<span class="badge badge-primary">Custom</span>' : '<span class="badge badge-neutral">Built-in</span>'}</td>
                <td>
                  ${
                    q.isCustom
                      ? `<button class="btn btn-danger btn-sm" data-del-q="${escapeHtml(q.id)}">Delete</button>`
                      : ''
                  }
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  body.querySelector('#customQuestionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const payload = {
        topic: body.querySelector('#cqTopic').value,
        difficulty: body.querySelector('#cqDiff').value,
        question: body.querySelector('#cqPrompt').value,
        options: [
          body.querySelector('#cqOpt0').value,
          body.querySelector('#cqOpt1').value,
          body.querySelector('#cqOpt2').value,
          body.querySelector('#cqOpt3').value
        ],
        correctIndex: Number(body.querySelector('#cqCorrect').value),
        explanation: body.querySelector('#cqExplanation').value
      };
      await api.addQuestions([payload]);
      await appState.callbacks.refreshMetaAndAnalytics();
      showToast('Custom question added to bank!', 'success');
      await renderBankTab(body, appState.meta.topics);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  body.querySelector('#bankFilterSelect').addEventListener('change', async (e) => {
    bankFilterTopic = e.target.value;
    await renderBankTab(body, appState.meta.topics);
  });

  body.querySelectorAll('[data-del-q]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api.deleteQuestion(btn.dataset.delQ);
        await appState.callbacks.refreshMetaAndAnalytics();
        showToast('Custom question removed.', 'info');
        await renderBankTab(body, appState.meta.topics);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  body.querySelectorAll('[data-launch-saved]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = appState.savedQuizzes.find((q) => q.id === btn.dataset.launchSaved);
      if (found) appState.callbacks.startQuiz(structuredClone(found));
    });
  });

  body.querySelectorAll('[data-del-saved]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api.deleteSavedQuiz(btn.dataset.delSaved);
        showToast('Template deleted.', 'info');
        await renderBankTab(body, appState.meta.topics);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}
