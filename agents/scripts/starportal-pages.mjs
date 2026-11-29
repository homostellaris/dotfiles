function escapeHtml(value) {
  if (!value) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderProjectCommandSnippetsHtml(commands = []) {
  if (!commands || commands.length === 0) return '';
  return `
    <div class="task-commands">
      ${commands.map((commandItem) => `
        <div class="cmd-chip">
          <span class="cmd-label">${escapeHtml(commandItem.label)}</span>
          <code class="cmd-code">${escapeHtml(commandItem.command)}</code>
          <button type="button" class="cmd-copy" data-copy-command="${escapeHtml(commandItem.command)}" onclick="copyBuildCommand(this)">Copy</button>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderProjectPageHtml(projectName, items = []) {
  const isStarfocus = projectName === 'starfocus';
  const title = isStarfocus ? 'starfocus' : 'Banerry';
  const prodUrl = isStarfocus ? 'https://starfocus.app' : 'https://www.banerry.app';
  const prodDisplay = isStarfocus ? 'starfocus.app' : 'banerry.app';
  const defaultPort = isStarfocus ? 6600 : 6700;
  const projectKey = isStarfocus ? 'starfocus' : 'banerry';
  const tagLine = isStarfocus
    ? 'Gamified Space Productivity App • Star Roles & Prioritisation Engine'
    : 'Communication Assistance for Visual & Gestalt Language Learners';

  const banerryLogoHtml = isStarfocus ? '' : '<svg style="width: 0.88em; height: 0.88em; display: inline-block; vertical-align: middle; margin-right: 0.25em; -webkit-text-fill-color: initial;" viewBox="0 0 847 942" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M156.252 641C118.752 611 62.2525 604 17.7524 641C3.75237 583 -12.2476 492.5 14.2524 411C50.2524 312.5 97.2523 278.5 152.752 251.5C208.252 224.5 257.538 243 265.752 277.5C273.966 312 280.752 348.5 198.252 372C115.753 395.5 109.252 468.5 134.252 515.5C159.252 562.5 207.752 561.5 304.252 561.5C400.752 561.5 443.752 677.5 391.752 739C339.752 800.5 263.753 781 234.752 758.5C205.752 736 198.752 673.5 156.252 641Z" fill="#ef4444" />' +
    '<path d="M212.752 777C190.752 756 178.252 704.5 136.752 662C95.2523 619.5 35.6491 661.214 25.7524 668C30.2524 685.5 38.7524 713.5 60.2524 758C83.7964 806.731 111.252 849.5 164.752 900.5C207.552 941.3 261.752 944.5 296.752 940C249.252 899.5 250.752 846.5 272.752 807C258.252 802 234.753 798 212.752 777Z" fill="#fde047" />' +
    '<path d="M281.752 244.5C290.752 256.5 306.752 285 290.252 336C273.752 387 208.252 389 170.752 416.5C133.252 444 148.689 498.451 174.752 518.5C207.252 543.5 271.252 533 299.752 532.5C322.552 532.1 341.252 538 347.752 541C345.586 534.667 343.652 515.5 353.252 489.5C365.252 457 392.252 436 407.252 402C422.252 368 419.252 314 435.252 284C405.752 286.5 379.752 262.581 349.752 250C323.791 239.113 300.252 235 290.252 234C280.252 233 272.752 232.5 281.752 244.5Z" fill="#4ade80" />' +
    '<path d="M384.752 485.5C369.419 508.5 361.752 546 401.252 579.5C466.252 623 496.252 536 582.252 530C617.252 526.875 666.252 548.5 680.752 565C690.752 558.5 698.252 549.5 707.252 540C693.252 525.5 704.752 451.5 687.252 427.5C669.752 403.5 639.964 406.66 599.252 384.5C559.752 363 550.752 321.5 550.752 300C550.752 278.5 558.252 262 564.252 252C570.252 242 566.752 236.5 551.752 236.5C536.752 236.5 502.752 244.5 472.252 270.5C441.752 296.5 443.752 388 428.752 419.5C413.752 451 401.752 460 384.752 485.5Z" fill="#fde047" />' +
    '<path d="M635.252 236.5C610.67 237.981 595.252 251.001 585.752 269.501C576.252 288.001 576.652 315.6 590.252 338C610.288 371 651.252 360.001 694.252 397.001C737.252 434.001 720.625 479.5 726.752 515.5C730.752 539 751.752 561.001 785.252 561.001C821.752 561.001 840.891 535.632 845.752 509.501C849.752 488 840.752 402.5 792.252 333C743.752 263.5 676.752 234 635.252 236.5Z" fill="#ef4444" />' +
    '<path d="M309.252 817C289.735 827.054 276.252 863 291.752 891.5C316.226 936.5 354.48 916.126 406.752 909.5C442.252 905 479.252 914.5 503.752 927C493.252 909 474.752 845 522.252 803.5C577.252 758 607.252 801.5 668.752 744C704.847 704.624 705.627 652 682.252 608C665.252 576 619.658 554.544 577.752 558C529.252 562 497.252 610 450.252 616C438.042 617.559 429.192 613.5 435.252 629.5C447.752 662.5 442.502 699.5 426.252 732C395.752 793 342.252 800 309.252 817Z" fill="#4ade80" />' +
    '<path d="M577.252 806.5C546.575 809.687 509.252 844 517.252 882.5C525.252 921 545.706 939 588.752 939C641.752 939 725.833 874.448 773.752 789.5C828.752 692 841.752 625 846.752 569.5C833.919 576 804.252 593 775.252 588C747.634 583.238 730.586 573.5 721.252 559C714.752 567 705.252 575 696.752 582C721.252 613 739.495 683.883 711.252 732C670.752 801 615.752 802.5 577.252 806.5Z" fill="#16a34a" />' +
    '<path d="M504.252 0C442.752 0 422.252 50.5 422.252 76V207.5C422.252 216.5 428.752 222.5 435.752 222.5C463.252 222.5 497.252 168.5 524.752 168.5H607.252C625.252 168.5 675.252 146 675.252 97.5V19.5C675.252 9 669.252 0 654.252 0H504.252Z" fill="#16a34a" />' +
  '</svg>';

  const brandLogoHtml = isStarfocus
    ? '<img src="/starfocus-logo.png" style="width: 0.88em; height: 0.88em; display: inline-block; vertical-align: middle; margin-right: 0.25em; border-radius: 50%; object-fit: contain;" alt="" aria-hidden="true">'
    : banerryLogoHtml;

  const themeVars = isStarfocus ? `
    --bg: #070912;
    --card-bg: #0d1124;
    --border: #1d2545;
    --border-hover: #3b487c;
    --accent: #60a5fa;
    --accent-glow: rgba(96, 165, 250, 0.25);
    --badge-color: #a78bfa;
    --badge-bg: rgba(167, 139, 250, 0.12);
    --header-font: "Honk", system-ui;
  ` : `
    --bg: #080c09;
    --card-bg: #101812;
    --border: #1e3023;
    --border-hover: #2e4d37;
    --accent: #22c55e;
    --accent-glow: rgba(34, 197, 94, 0.25);
    --badge-color: #22c55e;
    --badge-bg: rgba(34, 197, 94, 0.12);
    --header-font: "Lexend", sans-serif;
  `;

  const fontImports = isStarfocus ? `
    <link href="https://fonts.googleapis.com/css2?family=Honk&family=Jura:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
      @font-palette-values --redshift {
        font-family: Honk;
        override-colors:
          2 #60a5fa,
          3 #a78bfa,
          4 #e879f9,
          5 #fb7185,
          6 #f43f5e,
          7 #881337;
      }
      .brand-title {
        font-family: var(--header-font);
        font-palette: --redshift;
        font-variation-settings: "MORF" 15, "SHLN" 50;
        font-size: clamp(2.4rem, 6vw, 4rem);
        line-height: 1.1;
      }
    </style>
  ` : `
    <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@700;800;900&family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
      .brand-title {
        font-family: var(--header-font);
        font-weight: 900;
        font-size: clamp(2.2rem, 5.5vw, 3.8rem);
        line-height: 1.1;
        background: linear-gradient(135deg, #22c55e 0%, #eab308 50%, #ef4444 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    </style>
  `;

  const taskCardsHtml = items.length > 0 ? items.map((task) => {
    let statusClass = 'status-default';
    const upperStatus = (task.status || '').toUpperCase();
    if (upperStatus.includes('COMPLET') || upperStatus.includes('VERIF') || upperStatus.includes('HUMAN REVIEW')) statusClass = 'status-green';
    else if (upperStatus.includes('PLAN')) statusClass = 'status-purple';
    else if (upperStatus.includes('IMPLEMENT') || upperStatus.includes('FEEDBACK') || upperStatus.includes('DEPLOY') || upperStatus.includes('SETUP')) statusClass = 'status-amber';

    const titleNode = task.href
      ? `<a href="${escapeHtml(task.href)}" class="task-card-title-link">${escapeHtml(task.title)}</a>`
      : `<span class="task-card-title-link">${escapeHtml(task.title)}</span>`;

    return `
      <div class="task-card">
        <div class="task-card-header">
          <div class="task-card-left">
            <div class="task-card-title">${titleNode}</div>
            <div class="task-card-meta">
              <span class="task-status ${statusClass}">${escapeHtml(task.status || 'PENDING')}</span>
              ${task.runningPid ? '<span class="task-running"><span class="pulse-dot"></span><span>RUNNING</span></span>' : ''}
              <span class="task-effort">e${task.effort || 1}</span>
              <span class="task-time">${escapeHtml(task.timeAgo || 'recently')}</span>
            </div>
          </div>
          <div class="task-card-links">
            ${task.devUrl ? `<a href="${escapeHtml(task.devUrl)}" target="_blank" class="task-mini-btn">Dev :${task.port || ''} ↗</a>` : ''}
            ${task.href ? `<a href="${escapeHtml(task.href)}" class="task-mini-btn task-mini-btn-primary">Dashboard ➜</a>` : ''}
          </div>
        </div>
        ${renderProjectCommandSnippetsHtml(task.commands)}
      </div>
    `;
  }).join('\n') : `
    <div class="empty-state">
      <div style="font-size: 2rem; margin-bottom: 0.75rem;">📋</div>
      <div style="font-weight: 600; margin-bottom: 0.35rem;">No active builds</div>
      <div style="font-size: 0.85rem; color: #71717a;">Start one with <code>build -p "..." --cwd ~/code/homostellaris/${projectKey}</code></div>
    </div>
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${isStarfocus ? 'Starfocus' : 'Banerry'} • Workspace &amp; Tasks</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="shortcut icon" href="/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  ${fontImports}
  <style>
    :root {
      ${themeVars}
      --text: #f4f4f5;
      --text-muted: #8e95aa;
      --font-mono: "JetBrains Mono", monospace;
      --font-body: "Inter", system-ui, sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-body);
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px 64px;
    }

    .wrapper {
      width: 100%;
      max-width: 820px;
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--text-muted);
      text-decoration: none;
      font-family: var(--font-mono);
      font-size: 13px;
      padding: 6px 12px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border);
      transition: all 0.15s ease;
    }
    .back-link:hover {
      color: var(--text);
      border-color: var(--border-hover);
      background: rgba(255, 255, 255, 0.08);
    }

    .header {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .tagline {
      color: var(--text-muted);
      font-size: 14px;
      line-height: 1.5;
    }

    .section-title {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .env-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }
    .env-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      transition: all 0.2s ease;
    }
    .env-card:hover {
      border-color: var(--border-hover);
      box-shadow: 0 8px 24px var(--accent-glow);
    }
    .env-card-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    .env-card-title {
      font-size: 17px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 4px;
    }
    .env-card-desc {
      font-size: 13px;
      color: var(--text-muted);
      font-family: var(--font-mono);
    }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-family: var(--font-mono);
      font-weight: 600;
      white-space: nowrap;
    }
    .status-badge.live {
      background: rgba(34, 197, 94, 0.12);
      border: 1px solid rgba(34, 197, 94, 0.35);
      color: #4ade80;
    }
    .status-badge.offline {
      background: rgba(148, 163, 184, 0.1);
      border: 1px solid rgba(148, 163, 184, 0.25);
      color: #94a3b8;
    }
    .pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #4ade80;
      box-shadow: 0 0 8px #4ade80;
      animation: pulse 2s infinite ease-in-out;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.85); }
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.15s ease;
      cursor: pointer;
    }
    .btn-primary {
      background: var(--accent);
      color: #05070f;
    }
    .btn-primary:hover {
      filter: brightness(1.1);
      transform: translateY(-1px);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--border);
      color: var(--text);
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: var(--border-hover);
    }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .task-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      color: inherit;
      transition: all 0.15s ease;
    }
    .task-card:hover {
      border-color: var(--border-hover);
      background: rgba(255, 255, 255, 0.03);
    }
    .task-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .task-card-title {
      font-size: 15px;
      font-weight: 600;
      color: #fff;
      margin-bottom: 6px;
    }
    .task-card-title-link {
      color: #fff;
      text-decoration: none;
    }
    a.task-card-title-link:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .task-card-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 11px;
      flex-wrap: wrap;
    }
    .task-running {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 6px;
      background: rgba(34, 197, 94, 0.15);
      color: #4ade80;
      font-weight: 600;
    }
    .task-effort {
      padding: 2px 6px;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.06);
      color: var(--text-muted);
    }
    .task-card-links {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .task-mini-btn {
      display: inline-flex;
      align-items: center;
      padding: 5px 10px;
      border-radius: 7px;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--border);
      color: var(--text);
      white-space: nowrap;
    }
    .task-mini-btn:hover {
      border-color: var(--border-hover);
      background: rgba(255, 255, 255, 0.12);
    }
    .task-mini-btn-primary {
      background: var(--accent);
      border-color: transparent;
      color: #05070f;
    }
    .task-mini-btn-primary:hover {
      background: var(--accent);
      filter: brightness(1.1);
    }
    .task-commands {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }
    .cmd-chip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 10px;
      font-family: var(--font-mono);
      font-size: 11.5px;
      flex-wrap: wrap;
    }
    .cmd-label {
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 600;
      min-width: 96px;
    }
    .cmd-code {
      color: #e2e8f0;
      flex: 1;
      min-width: 0;
      word-break: break-all;
    }
    .cmd-copy {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid var(--border);
      color: var(--text);
      border-radius: 6px;
      padding: 3px 9px;
      font-size: 11px;
      font-family: var(--font-body);
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .cmd-copy:hover {
      border-color: var(--accent);
      color: var(--accent);
    }
    .cmd-copy.copied {
      background: rgba(34, 197, 94, 0.2);
      border-color: rgba(34, 197, 94, 0.5);
      color: #4ade80;
    }
    .task-status {
      padding: 2px 8px;
      border-radius: 6px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .task-status.status-green {
      background: rgba(34, 197, 94, 0.15);
      color: #4ade80;
    }
    .task-status.status-purple {
      background: rgba(192, 132, 252, 0.15);
      color: #c084fc;
    }
    .task-status.status-amber {
      background: rgba(251, 191, 36, 0.15);
      color: #fbbf24;
    }
    .task-status.status-default {
      background: rgba(148, 163, 184, 0.15);
      color: #94a3b8;
    }
    .task-time {
      color: var(--text-muted);
    }
    .empty-state {
      padding: 48px 24px;
      text-align: center;
      background: var(--card-bg);
      border: 1px dashed var(--border);
      border-radius: 12px;
      color: var(--text-muted);
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="top-bar">
      <a href="/" class="back-link">← StarPortal</a>
      <span style="font-family: var(--font-mono); font-size: 12px; color: var(--text-muted);">${projectName}</span>
    </div>

    <header class="header">
      <h1 class="brand-title" style="display: flex; align-items: center;">${brandLogoHtml}<span>${title}</span></h1>
      <p class="tagline">${tagLine}</p>
    </header>

    <section>
      <div class="section-title">
        <span>🌐</span>
        <span>Environments &amp; Servers</span>
      </div>
      <div class="env-grid">
        <div class="env-card">
          <div>
            <div class="env-card-top">
              <div class="env-card-title">${prodDisplay}</div>
              <span class="status-badge live">
                <span class="pulse-dot"></span>
                <span>Production</span>
              </span>
            </div>
            <div class="env-card-desc">Public production release on Vercel</div>
          </div>
          <a href="${prodUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            <span>Open Production App</span>
            <span>↗</span>
          </a>
        </div>

        <div class="env-card" id="devServerCard">
          <div>
            <div class="env-card-top">
              <div class="env-card-title">Local Dev Server</div>
              <span class="status-badge offline" id="devServerBadge">
                <span>Checking...</span>
              </span>
            </div>
            <div class="env-card-desc" id="devServerDesc">Default port: ${defaultPort}</div>
          </div>
          <div id="devServerActions">
            <a href="http://localhost:${defaultPort}" id="devServerBtn" target="_blank" class="btn btn-secondary">
              <span>Open Port ${defaultPort}</span>
              <span>➜</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section>
      <div class="section-title">
        <span>📋</span>
        <span id="tasksSectionTitle">Active Builds (${items.length})</span>
      </div>
      <div class="tasks-list" id="tasksList">
        ${taskCardsHtml}
      </div>
    </section>
  </div>

  <script>
    const projectKey = "${projectKey}";
    const defaultPort = ${defaultPort};

    function copyBuildCommand(button) {
      const commandText = button.getAttribute("data-copy-command");
      if (!commandText) return;
      navigator.clipboard.writeText(commandText).then(() => {
        const original = button.textContent;
        button.textContent = "Copied!";
        button.classList.add("copied");
        setTimeout(() => {
          button.textContent = original;
          button.classList.remove("copied");
        }, 1400);
      }).catch(() => {});
    }

    function escapeHtmlClient(value) {
      if (!value) return "";
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    function renderActiveBuildsList(builds) {
      const titleNode = document.getElementById("tasksSectionTitle");
      const listNode = document.getElementById("tasksList");
      if (!listNode) return;
      if (titleNode) {
        titleNode.textContent = "Active Builds (" + builds.length + ")";
      }
      if (builds.length === 0) {
        listNode.innerHTML = '<div class="empty-state"><div style="font-size: 2rem; margin-bottom: 0.75rem;">📋</div><div style="font-weight: 600; margin-bottom: 0.35rem;">No active builds</div><div style="font-size: 0.85rem; color: #71717a;">Start one with <code>build -p "..." --cwd ~/code/homostellaris/' + projectKey + '</code></div></div>';
        return;
      }

      listNode.innerHTML = builds.map((t) => {
        const st = (t.status || "").toUpperCase();
        let statusClass = "status-default";
        if (st.includes("COMPLET") || st.includes("VERIF") || st.includes("HUMAN REVIEW")) statusClass = "status-green";
        else if (st.includes("PLAN")) statusClass = "status-purple";
        else if (st.includes("IMPLEMENT") || st.includes("FEEDBACK") || st.includes("DEPLOY") || st.includes("SETUP")) statusClass = "status-amber";

        const titleHtml = t.href
          ? '<a href="' + escapeHtmlClient(t.href) + '" class="task-card-title-link">' + escapeHtmlClient(t.title) + '</a>'
          : '<span class="task-card-title-link">' + escapeHtmlClient(t.title) + '</span>';

        const commandsHtml = (t.commands && t.commands.length > 0)
          ? '<div class="task-commands">' + t.commands.map((cmd) => (
              '<div class="cmd-chip">' +
                '<span class="cmd-label">' + escapeHtmlClient(cmd.label) + '</span>' +
                '<code class="cmd-code">' + escapeHtmlClient(cmd.command) + '</code>' +
                '<button type="button" class="cmd-copy" data-copy-command="' + escapeHtmlClient(cmd.command) + '" onclick="copyBuildCommand(this)">Copy</button>' +
              '</div>'
            )).join("") + '</div>'
          : '';

        return (
          '<div class="task-card">' +
            '<div class="task-card-header">' +
              '<div class="task-card-left">' +
                '<div class="task-card-title">' + titleHtml + '</div>' +
                '<div class="task-card-meta">' +
                  '<span class="task-status ' + statusClass + '">' + escapeHtmlClient(t.status || "PENDING") + '</span>' +
                  (t.runningPid ? '<span class="task-running"><span class="pulse-dot"></span><span>RUNNING</span></span>' : '') +
                  '<span class="task-effort">e' + (t.effort || 1) + '</span>' +
                  '<span class="task-time">' + escapeHtmlClient(t.timeAgo || "recently") + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="task-card-links">' +
                (t.devUrl ? '<a href="' + escapeHtmlClient(t.devUrl) + '" target="_blank" class="task-mini-btn">Dev :' + (t.port || '') + ' ↗</a>' : '') +
                (t.href ? '<a href="' + escapeHtmlClient(t.href) + '" class="task-mini-btn task-mini-btn-primary">Dashboard ➜</a>' : '') +
              '</div>' +
            '</div>' +
            commandsHtml +
          '</div>'
        );
      }).join("");
    }

    async function refreshActiveBuilds() {
      try {
        const res = await fetch("/api/builds?project=" + encodeURIComponent(projectKey), { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.builds)) {
          renderActiveBuildsList(data.builds);
        }
      } catch {}
    }

    async function checkDevServers() {
      try {
        const res = await fetch("/api/dev-servers", { cache: "no-store" });
        if (!res.ok) throw new Error("API offline");
        const data = await res.json();
        const servers = data[projectKey] || [];
        const running = servers.filter(s => s.isOpen);

        const badge = document.getElementById("devServerBadge");
        const desc = document.getElementById("devServerDesc");
        const actions = document.getElementById("devServerActions");
        const host = window.location.hostname || "localhost";
        const isHttps = window.location.protocol === "https:" || host.includes(".ts.net");
        const proto = isHttps ? "https:" : "http:";

        if (running.length > 0) {
          badge.className = "status-badge live";
          badge.innerHTML = "<span class='pulse-dot'></span><span>LIVE</span>";

          if (running.length === 1) {
            const s = running[0];
            const port = s.port || defaultPort;
            const wt = s.worktree && s.worktree !== "main" && s.worktree !== "default" ? " (" + s.worktree + ")" : "";
            const targetUrl = (host.includes(".ts.net") && s.tailscaleUrl) ? s.tailscaleUrl : (proto + "//" + host + ":" + port);
            desc.innerHTML = "<strong style=\\"color: #4ade80;\\">Active on port " + port + wt + "</strong>";
            actions.innerHTML = '<a href="' + targetUrl + '" target="_blank" class="btn btn-primary" style="background: #22c55e; color: #000;"><span>Open Dev Server (' + port + ')</span><span>➜</span></a>';
          } else {
            desc.innerHTML = "<strong style=\\"color: #4ade80;\\">" + running.length + " dev servers active</strong>";
            actions.innerHTML = running.map(s => {
              const targetUrl = (host.includes(".ts.net") && s.tailscaleUrl) ? s.tailscaleUrl : (proto + "//" + host + ":" + s.port);
              return '<a href="' + targetUrl + '" target="_blank" class="btn btn-primary" style="margin-bottom: 6px; background: #22c55e; color: #000;"><span>Open ' + (s.worktree || "Server") + ' (:' + s.port + ')</span><span>➜</span></a>';
            }).join("");
          }
        } else {
          badge.className = "status-badge offline";
          badge.innerHTML = "<span>Offline</span>";
          desc.innerHTML = "Default port " + defaultPort + " • <code>bun run dev</code>";
          actions.innerHTML = '<a href="' + proto + '//' + host + ':' + defaultPort + '" target="_blank" class="btn btn-secondary"><span>Try Port ' + defaultPort + '</span><span>➜</span></a>';
        }
      } catch (err) {
        const host = window.location.hostname || "localhost";
        const isHttps = window.location.protocol === "https:" || host.includes(".ts.net");
        const proto = isHttps ? "https:" : "http:";
        const badge = document.getElementById("devServerBadge");
        if (badge) {
          badge.className = "status-badge offline";
          badge.innerHTML = "<span>Default Port</span>";
        }
        const btn = document.getElementById("devServerBtn");
        if (btn) btn.href = proto + "//" + host + ":" + defaultPort;
      }
    }

    checkDevServers();
    setInterval(checkDevServers, 3000);
    setInterval(refreshActiveBuilds, 3000);
  </script>
</body>
</html>`;
}

export function renderTasksPageHtml(items = []) {
  const tasksJson = JSON.stringify(items);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Tasks Dashboard</title>
  <link rel="icon" type="image/svg+xml" href="/tasks/favicon.svg">
  <link rel="shortcut icon" href="/tasks/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090d16;
      --surface: #0f172a;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --accent: #38bdf8;
      --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      font-size: 14px;
      line-height: 1.5;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      padding: 32px 16px 64px;
    }
    .wrapper {
      width: 100%;
      max-width: 720px;
    }
    .controls {
      margin-bottom: 20px;
    }
    .filter-input {
      width: 100%;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 10px 14px;
      color: var(--text);
      font-family: var(--font-sans);
      font-size: 14px;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .filter-input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
    }
    .filter-input::placeholder {
      color: var(--text-muted);
    }
    .group-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 10px;
      flex-wrap: wrap;
    }
    .group-label {
      font-size: 12px;
      color: var(--text-muted);
      margin-right: 2px;
    }
    .group-btn {
      background: var(--surface);
      border: 1px solid var(--border);
      color: var(--text-muted);
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 12px;
      font-family: var(--font-sans);
      cursor: pointer;
      transition: all 0.1s ease;
    }
    .group-btn:hover {
      color: var(--text);
      border-color: #334155;
    }
    .group-btn.active {
      background: #1e293b;
      color: #fff;
      border-color: var(--accent);
      font-weight: 600;
    }
    .link-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .link-item {
      border: 1px solid var(--border);
      background: var(--surface);
      border-radius: 10px;
      padding: 14px 16px;
      margin-bottom: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .task-row-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .bare-link {
      color: var(--accent);
      text-decoration: none;
      display: inline-block;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      word-break: break-word;
      transition: color 0.1s ease;
    }
    .bare-link:hover {
      text-decoration: underline;
    }
    .bare-title {
      color: var(--text);
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      word-break: break-word;
    }
    .task-meta-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 4px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-muted);
    }
    .status-pill {
      padding: 2px 7px;
      border-radius: 5px;
      font-weight: 600;
      background: rgba(148, 163, 184, 0.15);
      color: #cbd5e1;
    }
    .status-pill.green { background: rgba(34, 197, 94, 0.15); color: #4ade80; }
    .status-pill.purple { background: rgba(192, 132, 252, 0.15); color: #c084fc; }
    .status-pill.amber { background: rgba(251, 191, 36, 0.15); color: #fbbf24; }
    .task-actions-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .mini-link {
      font-size: 11px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
      text-decoration: none;
    }
    .mini-link:hover { border-color: var(--accent); color: var(--accent); }
    .cmd-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }
    .cmd-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 5px 8px;
      font-family: var(--font-mono);
      font-size: 11.5px;
      flex-wrap: wrap;
    }
    .cmd-row-label { color: var(--text-muted); font-size: 11px; min-width: 90px; }
    .cmd-row-code { color: var(--text); flex: 1; min-width: 0; word-break: break-all; }
    .cmd-copy-btn {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid var(--border);
      color: var(--text);
      border-radius: 5px;
      padding: 2px 8px;
      font-size: 11px;
      font-family: var(--font-sans);
      font-weight: 600;
      cursor: pointer;
    }
    .cmd-copy-btn:hover { border-color: var(--accent); color: var(--accent); }
    .cmd-copy-btn.copied { border-color: #4ade80; color: #4ade80; }
    .group-section {
      margin-bottom: 24px;
    }
    .group-header {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      padding-bottom: 6px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 8px;
    }
    .empty {
      padding: 32px 0;
      color: var(--text-muted);
      font-size: 13px;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
      <a href="/" style="display: inline-flex; align-items: center; gap: 6px; background: var(--surface); border: 1px solid var(--border); border-radius: 6px; color: var(--text-muted); padding: 6px 10px; font-size: 12px; text-decoration: none; transition: all 0.15s ease;">
        <span>←</span>
        <span>StarPortal</span>
      </a>
    </div>

    <div class="controls">
      <input type="text" id="filterInput" class="filter-input" placeholder="Search active builds..." autofocus autocomplete="off">
      <div class="group-bar">
        <span class="group-label">Group:</span>
        <button class="group-btn" data-group="recent" onclick="setGrouping('recent')">Last Updated</button>
        <button class="group-btn" data-group="repo" onclick="setGrouping('repo')">Repo</button>
        <button class="group-btn" data-group="status" onclick="setGrouping('status')">Status</button>
      </div>
    </div>

    <div id="content"></div>
  </div>

  <script>
    let tasks = ${tasksJson};
    let currentGroup = localStorage.getItem('task_group') || 'recent';
    let searchQuery = '';

    function copyBuildCommand(button) {
      const commandText = button.getAttribute('data-copy-command');
      if (!commandText) return;
      navigator.clipboard.writeText(commandText).then(() => {
        const original = button.textContent;
        button.textContent = 'Copied!';
        button.classList.add('copied');
        setTimeout(() => {
          button.textContent = original;
          button.classList.remove('copied');
        }, 1400);
      }).catch(() => {});
    }

    function statusToneClass(status) {
      const upper = (status || '').toUpperCase();
      if (upper.includes('HUMAN REVIEW') || upper.includes('VERIF') || upper.includes('COMPLET')) return 'green';
      if (upper.includes('PLAN')) return 'purple';
      if (upper.includes('IMPLEMENT') || upper.includes('FEEDBACK') || upper.includes('DEPLOY') || upper.includes('SETUP')) return 'amber';
      return '';
    }

    function renderTaskItem(t) {
      const titleHtml = t.href
        ? \`<a href="\${escapeHtml(t.href)}" class="bare-link">\${escapeHtml(t.title)}</a>\`
        : \`<span class="bare-title">\${escapeHtml(t.title)}</span>\`;

      const commandsHtml = (t.commands && t.commands.length > 0)
        ? \`<div class="cmd-list">\${t.commands.map(cmd => \`
            <div class="cmd-row">
              <span class="cmd-row-label">\${escapeHtml(cmd.label)}</span>
              <code class="cmd-row-code">\${escapeHtml(cmd.command)}</code>
              <button type="button" class="cmd-copy-btn" data-copy-command="\${escapeHtml(cmd.command)}" onclick="copyBuildCommand(this)">Copy</button>
            </div>
          \`).join('')}</div>\`
        : '';

      return \`
        <li class="link-item">
          <div class="task-row-top">
            <div>
              \${titleHtml}
              <div class="task-meta-row">
                <span class="status-pill \${statusToneClass(t.status)}">\${escapeHtml(t.status || 'PENDING')}</span>
                \${t.runningPid ? '<span class="status-pill green">RUNNING</span>' : ''}
                <span>\${escapeHtml(t.project || 'starfocus')}</span>
                <span>e\${t.effort || 1}</span>
                <span>\${escapeHtml(t.timeAgo || 'recently')}</span>
              </div>
            </div>
            <div class="task-actions-row">
              \${t.devUrl ? \`<a href="\${escapeHtml(t.devUrl)}" target="_blank" class="mini-link">Dev :\${t.port || ''} ↗</a>\` : ''}
              \${t.href ? \`<a href="\${escapeHtml(t.href)}" class="mini-link">Dashboard ➜</a>\` : ''}
            </div>
          </div>
          \${commandsHtml}
        </li>
      \`;
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    function getDateBucket(timestamp) {
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const startOfYesterday = startOfToday - 86400000;
      const startOf7Days = startOfToday - (6 * 86400000);
      const startOf30Days = startOfToday - (29 * 86400000);

      if (timestamp >= startOfToday) return 'Today';
      if (timestamp >= startOfYesterday) return 'Yesterday';
      if (timestamp >= startOf7Days) return 'Past 7 Days';
      if (timestamp >= startOf30Days) return 'Past 30 Days';
      return 'Older';
    }

    function setGrouping(mode) {
      currentGroup = mode;
      localStorage.setItem('task_group', mode);
      render();
    }

    function render() {
      const content = document.getElementById('content');
      const q = searchQuery.toLowerCase().trim();

      const filtered = tasks.filter(t =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.project.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q)
      );

      if (filtered.length === 0) {
        content.innerHTML = '<div class="empty">No matching active builds found.</div>';
        return;
      }

      if (currentGroup === 'recent') {
        const buckets = ['Today', 'Yesterday', 'Past 7 Days', 'Past 30 Days', 'Older'];
        const groups = {};
        for (const t of filtered) {
          const bucket = getDateBucket(t.mtime);
          if (!groups[bucket]) groups[bucket] = [];
          groups[bucket].push(t);
        }
        const html = buckets.filter(b => groups[b] && groups[b].length > 0).map(bucket => \`
          <div class="group-section">
            <div class="group-header">\${escapeHtml(bucket)} (\${groups[bucket].length})</div>
            <ul class="link-list">
              \${groups[bucket].map(renderTaskItem).join('')}
            </ul>
          </div>
        \`).join('');
        content.innerHTML = html;
      } else if (currentGroup === 'repo') {
        const groups = {};
        for (const t of filtered) {
          const k = t.project || 'other';
          if (!groups[k]) groups[k] = [];
          groups[k].push(t);
        }
        const html = Object.keys(groups).sort().map(repo => \`
          <div class="group-section">
            <div class="group-header">\${escapeHtml(repo)} (\${groups[repo].length})</div>
            <ul class="link-list">
              \${groups[repo].map(renderTaskItem).join('')}
            </ul>
          </div>
        \`).join('');
        content.innerHTML = html;
      } else if (currentGroup === 'status') {
        const statusOrder = ['PLAN REVIEW', 'HUMAN REVIEW', 'IMPLEMENTING', 'VERIFYING', 'FEEDBACK', 'PLANNING', 'SETUP', 'PENDING', 'DEPLOYING', 'COMPLETED'];
        const groups = {};
        for (const t of filtered) {
          const k = t.status || 'OTHER';
          if (!groups[k]) groups[k] = [];
          groups[k].push(t);
        }
        const sortedKeys = Object.keys(groups).sort((a, b) => {
          const ia = statusOrder.indexOf(a);
          const ib = statusOrder.indexOf(b);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return a.localeCompare(b);
        });
        const html = sortedKeys.map(st => \`
          <div class="group-section">
            <div class="group-header">\${escapeHtml(st)} (\${groups[st].length})</div>
            <ul class="link-list">
              \${groups[st].map(renderTaskItem).join('')}
            </ul>
          </div>
        \`).join('');
        content.innerHTML = html;
      }

      document.querySelectorAll('.group-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.group === currentGroup);
      });
    }

    const filterInput = document.getElementById('filterInput');
    filterInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== filterInput) {
        e.preventDefault();
        filterInput.focus();
        filterInput.select();
      }
    });

    async function refreshBuildsFromApi() {
      try {
        const res = await fetch('/api/builds', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.builds)) {
          tasks = data.builds;
          render();
        }
      } catch {}
    }

    render();
    setInterval(refreshBuildsFromApi, 3000);
  </script>
</body>
</html>`;
}
