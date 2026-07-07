export function renderChoiceTask(container, task, onComplete, opts = {}) {
  const label = opts.actionLabel || 'Aktion wählen:';
  const badgeLabel = opts.badgeLabel || 'AUFGABE';
  const badgeColor = opts.badgeColor || '#4488ff';

  const id = 1000 + Math.floor(Math.random() * 9000);
  let html = `<div class="cs-ticket">
    <div class="cs-ticket-head">
      <span class="cs-badge" style="background:${badgeColor}">${badgeLabel}</span>
      ${opts.showId !== false ? `<span class="cs-ticket-id">#${id}</span>` : ''}
    </div>
    <div class="cs-ticket-desc">${task.prompt}</div>
    <div class="cs-ticket-label">${label}</div>
    <div class="cs-ticket-opts">`;
  task.choices.forEach((c, i) => {
    html += `<button class="cs-opt" data-idx="${i}">${c.text}</button>`;
  });
  html += `</div></div>`;
  container.innerHTML = html;

  container.querySelectorAll('.cs-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const chosen = task.choices[parseInt(btn.dataset.idx)];
      container.querySelectorAll('.cs-opt').forEach(b => {
        b.disabled = true;
        b.classList.add('cs-opt-disabled');
      });
      btn.classList.remove('cs-opt-disabled');
      btn.classList.add(chosen.score > 0 ? 'cs-opt-good' : chosen.score < 0 ? 'cs-opt-bad' : 'cs-opt-neutral');

      const resp = document.createElement('div');
      resp.className = 'cs-ticket-resp';
      resp.textContent = chosen.response;
      container.querySelector('.cs-ticket').appendChild(resp);

      setTimeout(() => onComplete(chosen), 1800);
    });
  });
}

export function renderQuizTask(container, task, onComplete, opts = {}) {
  const badgeLabel = opts.badgeLabel || task.title || 'AUFGABE';
  const badgeColor = opts.badgeColor || '#4488ff';

  let html = `<div class="cs-ticket">
    <div class="cs-ticket-head">
      <span class="cs-badge" style="background:${badgeColor}">${badgeLabel}</span>
    </div>
    <div class="cs-ticket-desc">${task.question}</div>
    <div class="cs-ticket-label">Antwort wählen:</div>
    <div class="cs-ticket-opts">`;

  const shuffled = [...task.options].sort(() => Math.random() - 0.5);
  shuffled.forEach((opt, i) => {
    html += `<button class="cs-opt" data-idx="${i}">${opt.text}</button>`;
  });
  html += `</div></div>`;
  container.innerHTML = html;

  container.querySelectorAll('.cs-opt').forEach((btn, bi) => {
    btn.addEventListener('click', () => {
      const opt = shuffled[bi];
      container.querySelectorAll('.cs-opt').forEach((b, j) => {
        b.disabled = true;
        b.classList.add('cs-opt-disabled');
        if (shuffled[j].correct) {
          b.classList.remove('cs-opt-disabled');
          b.classList.add('cs-opt-good');
        }
      });
      if (!opt.correct) {
        btn.classList.remove('cs-opt-disabled');
        btn.classList.add('cs-opt-bad');
      }
      setTimeout(() => onComplete(opt.correct), 1800);
    });
  });
}

export function emptyState(icon, message) {
  return `<div class="cs-empty">
    <div class="cs-empty-icon">${icon}</div>
    <div>${message}</div>
  </div>`;
}

/**
 * Render a text_reply ticket. Player writes a reply, AI scores it.
 * task.ticketSubject, task.reporterName, task.problemDescription, task.scoringRubric, task.maxScore
 * task.playerName, task.aiService (imported by caller)
 */
export function renderTextReplyTask(container, task, onComplete, opts = {}) {
  const id = 1000 + Math.floor(Math.random() * 9000);
  const badgeLabel = opts.badgeLabel || 'ANTWORT-TICKET';
  const badgeColor = opts.badgeColor || '#1e6b8f';
  const reporter = task.reporterName || 'Kunde';
  const subject = task.ticketSubject || 'Support-Anfrage';
  const problem = task.problemDescription || task.prompt || '';
  const templateHint = task.templateHint || `Hallo ${reporter}, ... Freundliche Grüsse, ${task.playerName || 'Lehrling'}`;

  container.innerHTML = `<div class="cs-ticket">
    <div class="cs-ticket-head">
      <span class="cs-badge" style="background:${badgeColor}">${badgeLabel}</span>
      <span class="cs-ticket-id">#${id}</span>
    </div>
    <div class="cs-ticket-subject">Betreff: <b>${escape(subject)}</b></div>
    <div class="cs-ticket-from">Von: ${escape(reporter)}</div>
    <div class="cs-ticket-desc">${escape(problem)}</div>
    <div class="cs-ticket-label">Deine Antwort schreiben:</div>
    <textarea class="cs-textarea" placeholder="${escape(templateHint)}" rows="6"></textarea>
    <button class="cs-submit-btn">Antwort absenden</button>
    <div class="cs-scoring" style="display:none">
      <div class="cs-scoring-title">Bewertung wird geladen...</div>
    </div>
  </div>`;

  const textarea = container.querySelector('.cs-textarea');
  const button = container.querySelector('.cs-submit-btn');
  const scoring = container.querySelector('.cs-scoring');

  button.addEventListener('click', async () => {
    const text = textarea.value.trim();
    if (!text) {
      textarea.focus();
      textarea.style.borderColor = '#d13438';
      return;
    }
    button.disabled = true;
    textarea.disabled = true;
    scoring.style.display = 'block';
    scoring.innerHTML = `<div class="cs-scoring-title">Antwort wird bewertet...</div>`;

    let completed = false;
    const finalize = (result) => {
      if (completed) return;
      completed = true;
      clearTimeout(fallbackTimer);
      const score = result.score || 0;
      const reasoning = result.reasoning || '';
      const cls = score > 0 ? 'good' : score < 0 ? 'bad' : 'neutral';
      scoring.innerHTML = `
        <div class="cs-scoring-title">Team-Lead Feedback:</div>
        <div class="cs-scoring-reasoning">${escape(reasoning)}</div>
        <div class="cs-scoring-result cs-scoring-${cls}">
          ${score >= 0 ? '+' : ''}${score} Punkte
        </div>`;
      setTimeout(() => onComplete({ score, reasoning, text }), 2200);
    };

    // Hard UI-level timeout — never let the ticket hang.
    // If the AI backend takes >45s, offer a manual "Weiter" button.
    const fallbackTimer = setTimeout(() => {
      if (completed) return;
      scoring.innerHTML = `
        <div class="cs-scoring-title">Bewertung dauert zu lange</div>
        <div class="cs-scoring-reasoning">Der AI-Service antwortet gerade nicht. Du kannst manuell fortfahren.</div>
        <button class="cs-submit-btn cs-force-continue">Manuell weiter (0 Punkte)</button>`;
      scoring.querySelector('.cs-force-continue')?.addEventListener('click', () => {
        finalize({ score: 0, reasoning: 'Backend-Timeout — manuell weitergeleitet.' });
      });
    }, 45_000);

    try {
      const result = await task.scoreFn(text);
      finalize(result || { score: 0, reasoning: 'Keine Bewertung erhalten.' });
    } catch (err) {
      console.error('[textReply] scoreFn threw:', err);
      finalize({ score: 0, reasoning: `Fehler bei der Bewertung: ${err.message || 'unbekannt'}` });
    }
  });
}

/**
 * Render a match ticket — connect problems to solutions
 * task.pairs: [{ left, right, id }]
 */
export function renderMatchTask(container, task, onComplete, opts = {}) {
  const badgeLabel = opts.badgeLabel || 'ZUORDNUNG';
  const badgeColor = opts.badgeColor || '#1e6b8f';
  const pairs = task.pairs || [];
  const leftItems = pairs.map(p => ({ id: p.id, text: p.left }));
  const rightItems = shuffle(pairs.map(p => ({ id: p.id, text: p.right })));

  const id = 1000 + Math.floor(Math.random() * 9000);
  const PALETTE = ['#e91e63', '#3f51b5', '#009688', '#ff9800', '#9c27b0', '#00bcd4', '#8bc34a', '#ff5722'];

  container.innerHTML = `<div class="cs-ticket cs-ticket-match">
    <div class="cs-ticket-head">
      <span class="cs-badge" style="background:${badgeColor}">${badgeLabel}</span>
      <span class="cs-ticket-id">#${id}</span>
    </div>
    <div class="cs-ticket-desc">${escape(task.prompt || 'Ordne die Probleme den passenden Lösungen zu:')}</div>
    <div class="match-hint">Klicke links auf ein Problem, dann rechts auf die Lösung um sie zu verbinden. Verbindungen mit gleicher Farbe gehören zusammen.</div>
    <div class="match-board">
      <div class="match-col match-col-left">
        <div class="match-col-title">Problem</div>
        ${leftItems.map(it => `<button class="match-item match-left" data-id="${it.id}"><span class="match-badge"></span><span class="match-text">${escape(it.text)}</span></button>`).join('')}
      </div>
      <div class="match-col match-col-right">
        <div class="match-col-title">Lösung</div>
        ${rightItems.map(it => `<button class="match-item match-right" data-id="${it.id}"><span class="match-badge"></span><span class="match-text">${escape(it.text)}</span></button>`).join('')}
      </div>
    </div>
    <button class="cs-submit-btn match-submit" disabled>${pairs.length} Verbindungen setzen um zu prüfen</button>
    <button class="cs-submit-btn match-clear-btn" style="background:#666;margin-left:8px">Zurücksetzen</button>
  </div>`;

  const submitBtn = container.querySelector('.match-submit');
  const clearBtn = container.querySelector('.match-clear-btn');
  const connections = new Map(); // leftId -> { rightId, colorIdx }
  const usedColors = new Set();
  let selectedLeft = null;
  let selectedRight = null;

  const leftBtns = container.querySelectorAll('.match-left');
  const rightBtns = container.querySelectorAll('.match-right');

  function nextColor() {
    for (let i = 0; i < PALETTE.length; i++) {
      if (!usedColors.has(i)) { usedColors.add(i); return i; }
    }
    return 0;
  }

  function clearSel() {
    leftBtns.forEach(b => b.classList.remove('match-selected'));
    rightBtns.forEach(b => b.classList.remove('match-selected'));
    selectedLeft = null;
    selectedRight = null;
  }

  function tryConnect() {
    if (selectedLeft && selectedRight) {
      const lid = selectedLeft.dataset.id;
      const rid = selectedRight.dataset.id;
      // If this exact pair already exists, don't do anything
      if (connections.get(lid)?.rightId === rid) { clearSel(); return; }
      // Free colors used by these two if they had prior connections
      const existingByLeft = connections.get(lid);
      if (existingByLeft) usedColors.delete(existingByLeft.colorIdx);
      const existingRightOwner = [...connections.entries()].find(([, v]) => v.rightId === rid);
      if (existingRightOwner) {
        usedColors.delete(existingRightOwner[1].colorIdx);
        connections.delete(existingRightOwner[0]);
      }
      const colorIdx = nextColor();
      connections.set(lid, { rightId: rid, colorIdx });
      refresh();
      clearSel();
    }
  }

  function refresh() {
    leftBtns.forEach(b => {
      const lid = b.dataset.id;
      const conn = connections.get(lid);
      const badge = b.querySelector('.match-badge');
      b.classList.toggle('match-connected', !!conn);
      if (conn) {
        const color = PALETTE[conn.colorIdx % PALETTE.length];
        b.style.borderColor = color;
        b.style.boxShadow = `inset 4px 0 0 ${color}`;
        badge.style.background = color;
        badge.textContent = String(conn.colorIdx + 1);
      } else {
        b.style.borderColor = '';
        b.style.boxShadow = '';
        badge.style.background = '';
        badge.textContent = '';
      }
    });
    rightBtns.forEach(b => {
      const rid = b.dataset.id;
      const owner = [...connections.entries()].find(([, v]) => v.rightId === rid);
      const badge = b.querySelector('.match-badge');
      b.classList.toggle('match-connected', !!owner);
      if (owner) {
        const color = PALETTE[owner[1].colorIdx % PALETTE.length];
        b.style.borderColor = color;
        b.style.boxShadow = `inset -4px 0 0 ${color}`;
        badge.style.background = color;
        badge.textContent = String(owner[1].colorIdx + 1);
      } else {
        b.style.borderColor = '';
        b.style.boxShadow = '';
        badge.style.background = '';
        badge.textContent = '';
      }
    });
    submitBtn.disabled = connections.size < pairs.length;
    submitBtn.textContent = connections.size < pairs.length
      ? `${connections.size} / ${pairs.length} verbunden`
      : `Prüfen (${pairs.length} verbunden)`;
  }

  leftBtns.forEach(btn => btn.addEventListener('click', () => {
    if (submitBtn.dataset.locked === '1') return;
    leftBtns.forEach(b => b.classList.remove('match-selected'));
    btn.classList.add('match-selected');
    selectedLeft = btn;
    tryConnect();
  }));
  rightBtns.forEach(btn => btn.addEventListener('click', () => {
    if (submitBtn.dataset.locked === '1') return;
    rightBtns.forEach(b => b.classList.remove('match-selected'));
    btn.classList.add('match-selected');
    selectedRight = btn;
    tryConnect();
  }));

  clearBtn.addEventListener('click', () => {
    if (submitBtn.dataset.locked === '1') return;
    connections.clear();
    usedColors.clear();
    clearSel();
    refresh();
  });

  submitBtn.addEventListener('click', () => {
    if (connections.size < pairs.length) return;
    submitBtn.dataset.locked = '1';
    let correct = 0;
    for (const [lid, { rightId }] of connections) {
      if (lid === rightId) correct++;
    }
    leftBtns.forEach(b => {
      const lid = b.dataset.id;
      const conn = connections.get(lid);
      if (conn?.rightId === lid) b.classList.add('match-correct');
      else if (conn) b.classList.add('match-wrong');
    });
    rightBtns.forEach(b => {
      const rid = b.dataset.id;
      const owner = [...connections.entries()].find(([, v]) => v.rightId === rid);
      if (!owner) return;
      if (owner[0] === rid) b.classList.add('match-correct');
      else b.classList.add('match-wrong');
    });

    const total = pairs.length;
    const scoreMax = task.maxScore ?? 12;
    const scoreMin = task.minScore ?? -6;
    const ratio = correct / total;
    let score;
    if (ratio === 1) score = scoreMax;
    else if (ratio >= 0.75) score = Math.round(scoreMax * 0.6);
    else if (ratio >= 0.5) score = 0;
    else score = Math.round(scoreMin * (1 - ratio));

    submitBtn.textContent = `${correct} / ${total} korrekt`;
    setTimeout(() => onComplete({ score, correct, total }), 1800);
  });

  refresh();
}

export function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function escapeHTML(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
// Local alias kept for the many in-file callers.
const escape = escapeHTML;

/**
 * Shared task-overlay dispatcher. Replaces the identical choice/quiz/text_reply/match
 * chain copy-pasted across every app renderer. Apps with extra task types (e.g. RDP's
 * 'command') can pass an `extra` map of { type: handlerFn } for the non-standard cases.
 */
export function mountTask(container, task, onComplete, opts = {}, extra = null) {
  if (!task) return;
  const badge = { badgeLabel: task.title || opts.badgeLabel || 'AUFGABE', badgeColor: opts.badgeColor || '#4488ff' };
  switch (task.type) {
    case 'quiz': return renderQuizTask(container, task, onComplete, badge);
    case 'choice': return renderChoiceTask(container, task, onComplete, badge);
    case 'text_reply': return renderTextReplyTask(container, task, onComplete, badge);
    case 'match': return renderMatchTask(container, task, onComplete, badge);
    default:
      if (extra && typeof extra[task.type] === 'function') {
        return extra[task.type](container, task, onComplete, badge);
      }
      console.warn(`[mountTask] no renderer for task type "${task.type}"`);
  }
}
