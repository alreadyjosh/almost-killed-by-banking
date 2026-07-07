import { mountTask, escapeHTML } from './common.js';
import { isServiceDown, secondsRemaining, subscribeServices, getService } from './services.js';
import { JIRA_LOGO_SVG, CONFLUENCE_LOGO_SVG, EDGE_LOGO_SVG } from './logos.js';

const VALID_HOSTS = {
  'confluence.main.agkb.ch': { service: 'confluence', title: 'AKB Confluence' },
  'jira.main.agkb.ch': { service: 'jira', title: 'AKB Jira' },
};

const BOOKMARKS = [
  { label: 'Confluence', url: 'confluence.main.agkb.ch', color: '#1971c2' },
  { label: 'Jira', url: 'jira.main.agkb.ch', color: '#0052cc' },
];

// Persist state across app re-opens on the same session (module-scoped)
const edgeState = {
  currentUrl: '',
  history: [],
  historyIdx: -1,
};

export function renderEdgeApp(winBody, task, onComplete) {
  edgeState.taskCleanup?.();

  winBody.innerHTML = `
    <div class="edge">
      <div class="edge-titlebar">
        <div class="edge-tabs">
          <div class="edge-tab active">
            <span class="edge-tab-icon-svg">${EDGE_LOGO_SVG}</span>
            <span class="edge-tab-title" id="edge-tab-title">Neuer Tab</span>
          </div>
        </div>
      </div>
      <div class="edge-toolbar">
        <button class="edge-btn" id="edge-back" title="Zurück">◀</button>
        <button class="edge-btn" id="edge-fwd" title="Vorwärts">▶</button>
        <button class="edge-btn" id="edge-reload" title="Neu laden">↻</button>
        <div class="edge-url-wrap">
          <span class="edge-url-lock">🔒</span>
          <input class="edge-url" id="edge-url" type="text" spellcheck="false" placeholder="Adresse eingeben (z.B. jira.main.agkb.ch)" />
        </div>
      </div>
      <div class="edge-bookmarks">
        ${BOOKMARKS.map(b => {
          const logo = b.url.startsWith('jira') ? JIRA_LOGO_SVG : b.url.startsWith('confluence') ? CONFLUENCE_LOGO_SVG : '';
          return `<button class="edge-bookmark" data-url="${b.url}" style="border-left-color:${b.color}">
            <span class="edge-bm-icon-svg">${logo}</span>${b.label}
          </button>`;
        }).join('')}
      </div>
      <div class="edge-viewport" id="edge-viewport"></div>
      <div class="edge-taskoverlay" id="edge-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;

  const urlInput = winBody.querySelector('#edge-url');
  const viewport = winBody.querySelector('#edge-viewport');
  const tabTitle = winBody.querySelector('#edge-tab-title');
  const backBtn = winBody.querySelector('#edge-back');
  const fwdBtn = winBody.querySelector('#edge-fwd');
  const reloadBtn = winBody.querySelector('#edge-reload');
  const overlay = winBody.querySelector('#edge-taskoverlay');

  function normalize(url) {
    return String(url || '')
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/$/, '')
      .toLowerCase();
  }

  function navigate(url, pushHistory = true) {
    const clean = normalize(url);
    edgeState.currentUrl = clean;
    urlInput.value = clean;
    if (pushHistory) {
      edgeState.history = edgeState.history.slice(0, edgeState.historyIdx + 1);
      edgeState.history.push(clean);
      edgeState.historyIdx = edgeState.history.length - 1;
    }
    renderPage(clean);
    updateNavButtons();
  }

  function updateNavButtons() {
    backBtn.disabled = edgeState.historyIdx <= 0;
    fwdBtn.disabled = edgeState.historyIdx >= edgeState.history.length - 1;
  }

  function renderPage(url) {
    if (!url) { renderStartPage(); return; }
    const site = VALID_HOSTS[url];
    if (!site) {
      renderBlockade(url);
      tabTitle.textContent = 'Zugriff verweigert';
      return;
    }
    if (isServiceDown(site.service)) {
      renderServiceDown(url, site);
      tabTitle.textContent = `${site.title} — nicht erreichbar`;
      return;
    }
    if (site.service === 'confluence') {
      renderConfluencePage();
      tabTitle.textContent = site.title;
    } else if (site.service === 'jira') {
      renderJiraPage();
      tabTitle.textContent = site.title;
    }
  }

  function renderStartPage() {
    viewport.innerHTML = `
      <div class="edge-startpage">
        <div class="edge-start-logo">
          <div class="edge-e-logo-big">${EDGE_LOGO_SVG}</div>
        </div>
        <div class="edge-start-search-wrap">
          <input type="text" placeholder="Suchen im Web oder Adresse eingeben..." class="edge-start-search" id="edge-start-search"/>
        </div>
        <div class="edge-start-quicklinks">
          ${BOOKMARKS.map(b => {
            const logo = b.url.startsWith('jira') ? JIRA_LOGO_SVG : b.url.startsWith('confluence') ? CONFLUENCE_LOGO_SVG : '';
            return `<button class="edge-quicklink" data-url="${b.url}">
              <div class="edge-ql-icon-svg">${logo}</div>
              <div>${b.label}</div>
            </button>`;
          }).join('')}
        </div>
      </div>`;
    viewport.querySelectorAll('.edge-quicklink').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.url));
    });
    const search = viewport.querySelector('#edge-start-search');
    search?.addEventListener('keydown', e => {
      if (e.key === 'Enter') navigate(search.value);
    });
    tabTitle.textContent = 'Neuer Tab';
  }

  function renderBlockade(url) {
    viewport.innerHTML = `
      <div class="edge-swisscom-block">
        <div class="edge-swisscom-header">
          <div class="edge-swisscom-logo">
            <span class="edge-sc-mark"></span>
            <span class="edge-sc-name">Swisscom</span>
          </div>
          <div class="edge-swisscom-sub">Shared Proxy Platform</div>
        </div>
        <div class="edge-swisscom-body">
          <div class="edge-block-icon">🚫</div>
          <h2>Zugriff blockiert</h2>
          <p>Die von Ihnen aufgerufene Seite wurde vom AKB-Netzwerk-Filter blockiert.</p>
          <div class="edge-block-details">
            <div><b>URL:</b> ${escape(url)}</div>
            <div><b>Kategorie:</b> Nicht-genehmigte externe Ressource</div>
            <div><b>Status:</b> 403 Forbidden — Corporate Policy</div>
          </div>
          <p class="edge-block-hint">Wenn Sie glauben dass dies ein Fehler ist, kontaktieren Sie den Service Desk (DISD).</p>
          <div class="edge-swisscom-footer">Shared Proxy Platform — powered by Swisscom Enterprise</div>
        </div>
      </div>`;
  }

  function renderServiceDown(url, site) {
    const service = site.service;
    const initial = secondsRemaining(service);
    viewport.innerHTML = `
      <div class="edge-503">
        <div class="edge-503-icon">⚠️</div>
        <h2>${site.title} nicht erreichbar</h2>
        <p><b>${escape(url)}</b> antwortet gerade nicht.</p>
        <p>Der Server startet gerade neu. Bitte warte kurz oder lade die Seite später neu.</p>
        <div class="edge-503-progress">
          <div class="edge-503-bar"><div class="edge-503-fill" id="edge-503-fill"></div></div>
          <div class="edge-503-eta" id="edge-503-eta">Voraussichtliche Wartezeit: ${initial}s</div>
        </div>
        <div class="edge-503-details">HTTP 503 Service Unavailable — connection refused on port 443</div>
      </div>`;
    const fill = viewport.querySelector('#edge-503-fill');
    const eta = viewport.querySelector('#edge-503-eta');
    const total = 20;
    let cancelled = false;
    const iv = setInterval(() => {
      if (cancelled) { clearInterval(iv); return; }
      const rem = secondsRemaining(service);
      if (rem <= 0) {
        // Refresh to the actual page
        clearInterval(iv);
        renderPage(url);
        return;
      }
      const pct = 100 * (1 - rem / total);
      if (fill) fill.style.width = pct + '%';
      if (eta) eta.textContent = `Voraussichtliche Wartezeit: ${rem}s`;
    }, 500);
    edgeState.timerCancel = () => { cancelled = true; clearInterval(iv); };
  }

  function renderConfluencePage() {
    viewport.innerHTML = `
      <div class="conf">
        <div class="conf-topbar">
          <div class="conf-brand">
            <span class="conf-logo-svg">${CONFLUENCE_LOGO_SVG}</span>
            <span class="conf-brand-name">Confluence</span>
          </div>
          <div class="conf-nav">
            <span>Spaces</span><span>Personen</span><span>Fragen</span>
          </div>
          <div class="conf-user">👤 lehrling</div>
        </div>
        <div class="conf-body">
          <div class="conf-sidebar">
            <div class="conf-sb-title">SPACES</div>
            <div class="conf-space active">📘 IT Documentation</div>
            <div class="conf-space">📗 Application Management</div>
            <div class="conf-space">📕 Incident Playbooks</div>
            <div class="conf-space">📙 Onboarding</div>
          </div>
          <div class="conf-main">
            <h1 class="conf-title">IT Documentation / Home</h1>
            <div class="conf-breadcrumb">Spaces &gt; IT Documentation &gt; Home</div>
            <p class="conf-para">Willkommen im zentralen Wiki der IT-Abteilung. Hier findest du alle Runbooks, Handbücher und Betriebsprozesse.</p>
            <h3>Häufig aufgerufen</h3>
            <ul class="conf-list">
              <li>📄 <b>Restart Playbook</b> — Wie starte ich Confluence/Jira sauber neu?</li>
              <li>📄 <b>Incident Response 2nd Level</b> — Eskalationswege und Verantwortlichkeiten</li>
              <li>📄 <b>Jira ScriptRunner Cheat Sheet</b> — Häufige Groovy-Snippets</li>
              <li>📄 <b>Onboarding neuer Mitarbeiter</b> — Access, AD, Software</li>
            </ul>
            <h3>Letzte Änderungen</h3>
            <table class="conf-table">
              <tr><th>Seite</th><th>Autor</th><th>Wann</th></tr>
              <tr><td>Restart Playbook</td><td>Sabrina</td><td>gestern</td></tr>
              <tr><td>Jira Automation Rules</td><td>Simon</td><td>vor 3 Tagen</td></tr>
              <tr><td>Gleisbier-Statuten</td><td>Vuko</td><td>letzte Woche</td></tr>
            </table>
          </div>
        </div>
      </div>`;
  }

  function renderJiraPage() {
    viewport.innerHTML = `
      <div class="jira">
        <div class="jira-topbar">
          <div class="jira-brand">
            <span class="jira-logo-svg">${JIRA_LOGO_SVG}</span>
            <span class="jira-brand-name">Jira</span>
          </div>
          <div class="jira-nav">
            <span>Ihre Arbeit</span><span>Projekte</span><span>Filter</span><span>Dashboards</span>
          </div>
          <div class="jira-user">👤 lehrling</div>
        </div>
        <div class="jira-body">
          <div class="jira-sidebar">
            <div class="jira-sb-title">PROJEKTE</div>
            <div class="jira-proj active"><span class="jira-proj-key" style="background:#0052cc">APP</span> Application Mgmt</div>
            <div class="jira-proj"><span class="jira-proj-key" style="background:#00875a">INC</span> Incidents</div>
            <div class="jira-proj"><span class="jira-proj-key" style="background:#de350b">SEC</span> Security</div>
            <div class="jira-sb-title" style="margin-top:14px">TOOLS</div>
            <div class="jira-tool">⚙ ScriptRunner</div>
            <div class="jira-tool">🤖 Automation</div>
          </div>
          <div class="jira-main">
            <h1 class="jira-title">APP — Application Management</h1>
            <div class="jira-board">
              <div class="jira-col">
                <div class="jira-col-title">TO DO <span class="jira-count">3</span></div>
                <div class="jira-card"><div class="jira-key">APP-421</div><div class="jira-summary">URO Timeout bei Kontoabschluss</div><div class="jira-meta">🔴 High</div></div>
                <div class="jira-card"><div class="jira-key">APP-425</div><div class="jira-summary">Eligamo Passwort-Reset Automation</div><div class="jira-meta">🟡 Medium</div></div>
                <div class="jira-card"><div class="jira-key">APP-428</div><div class="jira-summary">SSO Login schlägt sporadisch fehl</div><div class="jira-meta">🔴 High</div></div>
              </div>
              <div class="jira-col">
                <div class="jira-col-title">IN PROGRESS <span class="jira-count">2</span></div>
                <div class="jira-card jira-inprogress"><div class="jira-key">APP-411</div><div class="jira-summary">Confluence Search wird langsam</div><div class="jira-meta">🟡 Medium</div></div>
                <div class="jira-card jira-inprogress"><div class="jira-key">APP-414</div><div class="jira-summary">Jira Automation Rule "Ticket-Aging"</div><div class="jira-meta">🟢 Low</div></div>
              </div>
              <div class="jira-col">
                <div class="jira-col-title">DONE <span class="jira-count">12</span></div>
                <div class="jira-card jira-done"><div class="jira-key">APP-410</div><div class="jira-summary">Outlook Regeln zurücksetzen</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  urlInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') navigate(urlInput.value);
  });
  reloadBtn.addEventListener('click', () => renderPage(edgeState.currentUrl));
  backBtn.addEventListener('click', () => {
    if (edgeState.historyIdx > 0) {
      edgeState.historyIdx--;
      const url = edgeState.history[edgeState.historyIdx];
      edgeState.currentUrl = url;
      urlInput.value = url;
      renderPage(url);
      updateNavButtons();
    }
  });
  fwdBtn.addEventListener('click', () => {
    if (edgeState.historyIdx < edgeState.history.length - 1) {
      edgeState.historyIdx++;
      const url = edgeState.history[edgeState.historyIdx];
      edgeState.currentUrl = url;
      urlInput.value = url;
      renderPage(url);
      updateNavButtons();
    }
  });
  winBody.querySelectorAll('.edge-bookmark').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.url));
  });

  // Restore previous session if any, else start page
  if (edgeState.currentUrl) {
    urlInput.value = edgeState.currentUrl;
    renderPage(edgeState.currentUrl);
  } else {
    renderStartPage();
  }
  updateNavButtons();

  // Subscribe to service state changes so we can auto-refresh
  const unsub = subscribeServices(() => {
    if (edgeState.currentUrl) renderPage(edgeState.currentUrl);
  });
  edgeState.taskCleanup = () => { unsub(); edgeState.timerCancel?.(); };

  // Task overlay
  if (task) {
    mountTask(overlay, task, onComplete, { badgeLabel: 'AUFGABE', badgeColor: '#0078d4' });
  }
}

export function resetEdgeState() {
  // Tear down the services subscription + any running 503 countdown before wiping state,
  // so a restart doesn't leak listeners/intervals into the next playthrough.
  edgeState.taskCleanup?.();
  edgeState.taskCleanup = null;
  edgeState.timerCancel?.();
  edgeState.timerCancel = null;
  edgeState.currentUrl = '';
  edgeState.history = [];
  edgeState.historyIdx = -1;
}

const escape = escapeHTML;
