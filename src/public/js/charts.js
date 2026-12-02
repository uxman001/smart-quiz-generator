import { escapeHtml, formatDateShort } from './state.js';

export function getAccuracyColor(pct) {
  if (pct >= 80) return 'var(--success)';
  if (pct >= 65) return 'var(--primary)';
  if (pct >= 50) return 'var(--warning)';
  return 'var(--danger)';
}

export function renderHorizontalBars(items, labelKey, emptyText = 'No data yet.') {
  if (!items || items.length === 0) {
    return `<div class="soft">${escapeHtml(emptyText)}</div>`;
  }

  return items
    .map((item) => {
      const pct = Math.max(0, Math.min(100, Number(item.accuracy) || 0));
      const color = getAccuracyColor(pct);
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${escapeHtml(item[labelKey])}</span>
            <span>${pct}% <span class="soft">(${item.correct}/${item.total})</span></span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%; background:${color};"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

export function renderScoreTrendChart(container, points, tooltipEl) {
  if (!container) return;
  if (!points || points.length === 0) {
    container.innerHTML =
      '<div class="empty-state" style="padding:2rem 1rem;">Complete at least one quiz to visualize your score progression.</div>';
    return;
  }

  const width = 640;
  const height = 220;
  const pad = { top: 18, right: 20, bottom: 28, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xFor = (i) =>
    points.length === 1
      ? pad.left + plotW / 2
      : pad.left + (i / (points.length - 1)) * plotW;

  const yFor = (pct) => pad.top + ((100 - Math.max(0, Math.min(100, pct))) / 100) * plotH;

  const coords = points.map((pt, idx) => ({
    ...pt,
    x: xFor(idx),
    y: yFor(pt.scorePercent)
  }));

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [0, 25, 50, 70, 100];
  const gridLines = yTicks
    .map((tick) => {
      const y = yFor(tick);
      const isPass = tick === 70;
      return `
        <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}"
          stroke="${isPass ? 'var(--success)' : 'var(--border)'}"
          stroke-dasharray="${isPass ? '4 4' : 'none'}"
          stroke-opacity="${isPass ? '0.65' : '0.8'}"
          stroke-width="1" />
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-soft)">${tick}%</text>
      `;
    })
    .join('');

  const circles = coords
    .map(
      (c, idx) => `
      <g class="trend-pt" data-idx="${idx}" style="cursor:pointer;">
        <circle cx="${c.x}" cy="${c.y}" r="11" fill="transparent" />
        <circle cx="${c.x}" cy="${c.y}" r="4.5"
          fill="${c.scorePercent >= 70 ? 'var(--primary)' : 'var(--danger)'}"
          stroke="var(--surface)" stroke-width="2" />
      </g>
    `
    )
    .join('');

  const xLabels = coords
    .filter((_, idx) => coords.length <= 8 || idx === 0 || idx === coords.length - 1 || idx % Math.ceil(coords.length / 6) === 0)
    .map(
      (c) =>
        `<text x="${c.x}" y="${height - 6}" text-anchor="middle" font-size="11" fill="var(--text-soft)">#${c.index}</text>`
    )
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="auto" role="img" aria-label="Score trend chart">
      <defs>
        <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.28" />
          <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${gridLines}
      ${areaPath ? `<path d="${areaPath}" fill="url(#scoreAreaGrad)" />` : ''}
      ${coords.length > 1 ? `<path d="${linePath}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />` : ''}
      ${xLabels}
      ${circles}
    </svg>
  `;

  if (tooltipEl) {
    const latest = coords[coords.length - 1];
    tooltipEl.textContent = `Latest: #${latest.index} ${latest.title} — ${latest.scorePercent}% (${formatDateShort(latest.completedAt)})`;

    container.querySelectorAll('.trend-pt').forEach((node) => {
      node.addEventListener('mouseenter', () => {
        const pt = coords[Number(node.dataset.idx)];
        if (pt) {
          tooltipEl.textContent = `#${pt.index} ${pt.title} — ${pt.scorePercent}% (${pt.totalQuestions} Qs, ${formatDateShort(pt.completedAt)})`;
        }
      });
    });
  }
}
