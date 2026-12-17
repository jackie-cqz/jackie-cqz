// Blueprint Slate visual theme for GitHub light & dark modes.
const palettes = {
  light: {
    bg: '#ffffff',
    border: '#d0d7de',
    line: '#eaeef2',
    ink: '#1f2328',
    muted: '#57606a',
    subtle: '#8c959f',
    track: '#f1f5f9',
    bar: '#334155',
    accent: '#0969da',
    emptyTile: '#f8fafc',
    emptyStroke: '#dbe3ec',
    heat: ['#f1f5f9', '#cbd5e1', '#94a3b8', '#475569', '#0f172a'],
    shadow: [12, 18, 30],
  },
  dark: {
    bg: '#0d1117',
    border: '#30363d',
    line: '#21262d',
    ink: '#e6edf3',
    muted: '#8b949e',
    subtle: '#6e7681',
    track: '#161b22',
    bar: '#94a3b8',
    accent: '#58a6ff',
    emptyTile: '#161b22',
    emptyStroke: '#252d3a',
    heat: ['#161b22', '#263447', '#425874', '#6b87ab', '#a8c2e0'],
    shadow: [8, 12, 20],
  },
};

const escape = value => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const mono = 'ui-monospace, SFMono-Regular, &quot;SF Mono&quot;, Menlo, Consolas, monospace';
const sans = '-apple-system, BlinkMacSystemFont, &quot;Segoe UI&quot;, Helvetica, Arial, sans-serif';
const dateObject = value => new Date(`${value}T00:00:00Z`);
const shortDate = value => dateObject(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

const tokensLabel = value => {
  if (value >= 1e9) return `${(value / 1e9).toFixed(value >= 1e10 ? 1 : 2).replace(/\.0$/, '')}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return value.toLocaleString('en-US');
};

const moneyLabel = value => (
  value >= 1000
    ? `$${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`
    : `$${Math.round(value).toLocaleString('en-US')}`
);

const names = {
  'glm-5.3': 'GLM 5.3',
  'claude-opus-5-5': 'Claude Opus 5.5',
  'gpt-5.6-sol': 'GPT-5.6 Sol',
  'gpt-6-astra': 'GPT-6 Astra',
  'claude-fable-5-1': 'Claude Fable 5.1',
};

function mixColor(hex, targetRgb, amount) {
  const color = hex.slice(1).match(/../g).map(v => parseInt(v, 16));
  return '#' + color
    .map((v, i) => Math.round(v * (1 - amount) + targetRgb[i] * amount).toString(16).padStart(2, '0'))
    .join('');
}

export function renderProfileHeader(mode) {
  const p = palettes[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="980" height="176" viewBox="0 0 980 176" font-family="${sans}" role="img" aria-labelledby="title description">
  <title id="title">jackie-cqz</title>
  <desc id="description">AI systems, Agent Infra, and privacy-preserving ML. Z.ai Agent Harness, ex-Noetix Robotics wheel-legged RL.</desc>
  <style>
    text { fill: ${p.ink}; }
    .h-mono { font-family: ${mono}; font-size: 11px; fill: ${p.muted}; }
    .h-handle { font-family: ${mono}; font-size: 12px; font-weight: 600; fill: ${p.ink}; }
    .h-name { font-size: 32px; font-weight: 600; letter-spacing: -0.03em; }
    .h-sub { font-size: 14px; fill: ${p.muted}; }
    .h-tag { font-family: ${mono}; font-size: 11px; fill: ${p.subtle}; }
  </style>
  <rect x="0.5" y="0.5" width="979" height="175" rx="6" fill="${p.bg}" stroke="${p.border}"/>
  <text x="24" y="27" class="h-handle">~/jackie-cqz</text>
  <text x="128" y="27" class="h-mono">·  Beihang University · Beijing</text>
  <text x="956" y="27" text-anchor="end" class="h-mono">jackie-cqz.github.io ↗</text>
  <line x1="0" y1="42" x2="980" y2="42" stroke="${p.line}"/>
  <text x="24" y="90" class="h-name">jackie-cqz</text>
  <text x="24" y="118" class="h-sub">AI systems, Agent Infra, and privacy-preserving ML.</text>
  <text x="24" y="150" class="h-tag">Z.ai · Agent Harness   /   ex-Noetix Robotics · Wheel-legged RL</text>
</svg>`.replace(/[ \t]+$/gm, '');
}

function activityForest(summary, p) {
  const first = dateObject(summary.startDate);
  const offset = (first.getUTCDay() + 6) % 7;
  const firstMonday = new Date(first.getTime() - offset * 86400000);
  const columns = Math.ceil((summary.dateRange.length + offset) / 7);
  const maximum = Math.max(...summary.dailyTotals.values());

  const dxWeek = Math.min(18.2, 728 / Math.max(1, columns - 1));
  const dyWeek = Math.min(4.3, 172 / Math.max(1, columns - 1));
  const dxDay = -10.5;
  const dyDay = 6.2;

  const spanX = (columns - 1) * dxWeek - 6 * dxDay + 17;
  const originX = (980 - spanX) / 2 - 6 * dxDay + 8.5;
  const originY = 216;

  const shapes = [];
  const labels = [];
  let previousMonth = '';

  for (let week = 0; week < columns; week++) {
    const monday = new Date(firstMonday.getTime() + week * 7 * 86400000);
    const month = monday.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
    if (month !== previousMonth) {
      if (week > 0 || first.getUTCDate() <= 15) {
        const lx = originX + week * dxWeek + 6 * dxDay - 4;
        const ly = originY + week * dyWeek + 6 * dyDay + 22;
        labels.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" class="axis">${month}</text>`);
      }
      previousMonth = month;
    }

    for (let day = 0; day < 7; day++) {
      const date = new Date(monday.getTime() + day * 86400000).toISOString().slice(0, 10);
      if (date < summary.startDate || date > summary.endDate) continue;
      const value = summary.dailyTotals.get(date) || 0;
      const x = originX + week * dxWeek + day * dxDay;
      const y = originY + week * dyWeek + day * dyDay;
      const title = `<title>${date}: ${value.toLocaleString('en-US')} tokens</title>`;

      if (value === 0) {
        shapes.push({
          y, x,
          markup: `<g class="activity-day" data-date="${date}">${title}<polygon points="${x.toFixed(1)},${(y - 4.5).toFixed(1)} ${(x + 8.5).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + 4.5).toFixed(1)} ${(x - 8.5).toFixed(1)},${y.toFixed(1)}" fill="${p.emptyTile}" stroke="${p.emptyStroke}" stroke-width="0.6"/></g>`,
        });
        continue;
      }

      const intensity = Math.sqrt(value / maximum);
      const height = 7 + intensity * 78;
      const level = Math.min(4, 1 + Math.floor(intensity * 3.999));
      const top = p.heat[level];
      const left = mixColor(top, p.shadow, 0.20);
      const right = mixColor(top, p.shadow, 0.40);

      shapes.push({
        y, x,
        markup: `<g class="activity-day" data-date="${date}">${title}
        <polygon points="${(x - 8.5).toFixed(1)},${(y - height).toFixed(1)} ${x.toFixed(1)},${(y - height + 4.5).toFixed(1)} ${x.toFixed(1)},${(y + 4.5).toFixed(1)} ${(x - 8.5).toFixed(1)},${y.toFixed(1)}" fill="${left}"/>
        <polygon points="${x.toFixed(1)},${(y - height + 4.5).toFixed(1)} ${(x + 8.5).toFixed(1)},${(y - height).toFixed(1)} ${(x + 8.5).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + 4.5).toFixed(1)}" fill="${right}"/>
        <polygon points="${x.toFixed(1)},${(y - height - 4.5).toFixed(1)} ${(x + 8.5).toFixed(1)},${(y - height).toFixed(1)} ${x.toFixed(1)},${(y - height + 4.5).toFixed(1)} ${(x - 8.5).toFixed(1)},${(y - height).toFixed(1)}" fill="${top}"/>
      </g>`,
      });
    }
  }

  const finalMonth = dateObject(summary.endDate).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  if (finalMonth !== previousMonth) {
    const finalWeek = columns - 1;
    const lx = originX + finalWeek * dxWeek + 6 * dxDay - 4;
    const ly = originY + finalWeek * dyWeek + 6 * dyDay + 22;
    labels.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" class="axis">${finalMonth}</text>`);
  }

  shapes.sort((a, b) => a.y - b.y || a.x - b.x);
  return shapes.map(shape => shape.markup).join('') + labels.join('');
}

export function renderTokenStats(summary, mode) {
  const p = palettes[mode];
  const top = summary.costs.slice(0, 5);
  const maxCost = top[0]?.cost || 1;
  const barX = 408;
  const barW = 396;

  const rows = top.map((row, index) => {
    const y = 514 + index * 26;
    const pct = ((row.cost / summary.totalCost) * 100).toFixed(1);
    const fillW = Math.max(2, (barW * row.cost / maxCost)).toFixed(1);
    const opacity = (1 - index * 0.14).toFixed(2);
    return `<g>
      <text x="24" y="${y}" class="idx">${index + 1}</text>
      <text x="44" y="${y}" class="model">${escape(names[row.model] || row.model)}</text>
      <text x="382" y="${y}" text-anchor="end" class="num">${tokensLabel(row.tokens)}</text>
      <rect x="${barX}" y="${y - 8}" width="${barW}" height="6" rx="2" fill="${p.track}"/>
      <rect x="${barX}" y="${y - 8}" width="${fillW}" height="6" rx="2" fill="${p.bar}" opacity="${opacity}"/>
      <text x="876" y="${y}" text-anchor="end" class="num">${pct}%</text>
      <text x="956" y="${y}" text-anchor="end" class="cost">${moneyLabel(row.cost)}</text>
    </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="980" height="640" viewBox="0 0 980 640" font-family="${sans}" role="img" aria-labelledby="title description">
  <title id="title">Vibe Coding Stats — jackie-cqz</title>
  <desc id="description">${tokensLabel(summary.totalTokens)} tokens from ${summary.startDate} to ${summary.endDate}. Daily usage shown as 3D isometric columns. Total est. cost ${moneyLabel(summary.totalCost)}. ${summary.activeDays} active days, longest streak ${summary.longestStreak} days. Top five models ranked by cost.</desc>
  <style>
    text { fill: ${p.ink}; }
    .title { font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
    .mono { font-family: ${mono}; font-size: 11px; fill: ${p.muted}; }
    .label { font-family: ${mono}; font-size: 10px; letter-spacing: 0.06em; fill: ${p.muted}; }
    .kpi { font-family: ${mono}; font-size: 22px; font-weight: 600; letter-spacing: -0.02em; }
    .kpi-sub { font-family: ${mono}; font-size: 12px; font-weight: 400; fill: ${p.subtle}; }
    .axis { font-family: ${mono}; font-size: 10px; fill: ${p.subtle}; }
    .idx { font-family: ${mono}; font-size: 11px; fill: ${p.subtle}; }
    .model { font-size: 12.5px; font-weight: 500; }
    .num { font-family: ${mono}; font-size: 11.5px; fill: ${p.muted}; }
    .cost { font-family: ${mono}; font-size: 12px; font-weight: 600; }
  </style>
  <rect x="0.5" y="0.5" width="979" height="639" rx="6" fill="${p.bg}" stroke="${p.border}"/>

  <text x="24" y="29" class="title">Vibe Coding</text>
  <text x="116" y="29" class="mono">·  ${summary.startDate} — ${summary.endDate}</text>
  <text x="956" y="29" text-anchor="end" class="mono">Peak <tspan fill="${p.accent}" font-weight="600">${tokensLabel(summary.peak.tokens)}</tspan> (${shortDate(summary.peak.date)})</text>
  <line x1="0" y1="46" x2="980" y2="46" stroke="${p.line}"/>

  <text x="24" y="68" class="label">TOKENS</text>
  <text x="24" y="96" class="kpi">${tokensLabel(summary.totalTokens)}</text>
  <line x1="245" y1="46" x2="245" y2="114" stroke="${p.line}"/>

  <text x="269" y="68" class="label">EST. COST</text>
  <text x="269" y="96" class="kpi">${moneyLabel(summary.totalCost)}</text>
  <line x1="490" y1="46" x2="490" y2="114" stroke="${p.line}"/>

  <text x="514" y="68" class="label">ACTIVE DAYS</text>
  <text x="514" y="96" class="kpi">${summary.activeDays}<tspan class="kpi-sub"> / ${summary.dateRange.length}</tspan></text>
  <line x1="735" y1="46" x2="735" y2="114" stroke="${p.line}"/>

  <text x="759" y="68" class="label">LONGEST STREAK</text>
  <text x="759" y="96" class="kpi">${summary.longestStreak}d</text>
  <line x1="0" y1="114" x2="980" y2="114" stroke="${p.line}"/>

  <text x="24" y="138" class="label">DAILY ACTIVITY</text>
  <text x="838" y="138" text-anchor="end" class="axis">Less</text>
  ${p.heat.map((color, i) => `<rect x="${846 + i * 15}" y="129" width="11" height="11" rx="2" fill="${color}"/>`).join('')}
  <text x="956" y="138" text-anchor="end" class="axis">More</text>
  ${activityForest(summary, p)}
  <line x1="0" y1="464" x2="980" y2="464" stroke="${p.line}"/>

  <text x="24" y="488" class="label">TOP 5 MODELS</text>
  <text x="382" y="488" text-anchor="end" class="axis">TOKENS</text>
  <text x="876" y="488" text-anchor="end" class="axis">SHARE</text>
  <text x="956" y="488" text-anchor="end" class="axis">EST. COST</text>
  ${rows}
</svg>`.replace(/[ \t]+$/gm, '');
}
