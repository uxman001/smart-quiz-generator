export const appState = {
  activeView: 'generator',
  generatorTab: 'builder',
  meta: {
    topics: [],
    topicCounts: {},
    difficulties: ['easy', 'medium', 'hard'],
    totalQuestions: 0,
    customCount: 0
  },
  analytics: null,
  savedQuizzes: [],
  activeQuiz: null,
  latestAttempt: null,
  callbacks: {
    navigate: null,
    refreshMetaAndAnalytics: null,
    startQuiz: null,
    openAttemptResult: null
  }
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatInlineCode(str) {
  const escaped = escapeHtml(str);
  return escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  }
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function formatDurationHuman(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins < 60) return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m`;
}

export function formatDateShort(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function showToast(message, type = 'info') {
  const root = document.getElementById('toastRoot');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

export function showModal({ title, bodyHtml, actions = [] }) {
  const root = document.getElementById('modalRoot');
  if (!root) return;
  root.hidden = false;
  root.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true">
      <h3 style="margin:0 0 0.6rem;">${escapeHtml(title)}</h3>
      <div class="muted" style="font-size:0.93rem;">${bodyHtml}</div>
      <div class="row mt-3" style="justify-content:flex-end;" id="modalActions"></div>
    </div>
  `;
  const actionWrap = root.querySelector('#modalActions');
  for (const act of actions) {
    const btn = document.createElement('button');
    btn.className = `btn ${act.className || ''}`;
    btn.textContent = act.label;
    btn.addEventListener('click', () => {
      closeModal();
      act.onClick?.();
    });
    actionWrap.appendChild(btn);
  }
}

export function closeModal() {
  const root = document.getElementById('modalRoot');
  if (!root) return;
  root.hidden = true;
  root.innerHTML = '';
}
