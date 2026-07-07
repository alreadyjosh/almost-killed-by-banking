import { mountTask, escapeHTML } from './common.js';
import { getStatusOutput, getRestartOutput, isServiceDown, secondsRemaining, subscribeServices } from './services.js';

const RDP_HOST = 'appmgmt.agkb.ch';

const rdpState = {
  loggedIn: false,
  terminalHistory: [], // { type: 'input'|'output', text }
  currentInput: '',
};

// Commands the player is allowed to run (task/quest logic listens for these)
const COMMAND_LISTENERS = new Set();

export function subscribeToTerminalCommand(fn) {
  COMMAND_LISTENERS.add(fn);
  return () => COMMAND_LISTENERS.delete(fn);
}

function emitCommand(cmd) {
  for (const fn of COMMAND_LISTENERS) {
    try { fn(cmd); } catch (e) { console.error(e); }
  }
}

export function resetRdpState() {
  rdpState.loggedIn = false;
  rdpState.terminalHistory = [];
  rdpState.currentInput = '';
  // Drop any command-task listeners that never fired (task abandoned on dept change/restart).
  COMMAND_LISTENERS.clear();
}

export function renderRdpApp(winBody, task, onComplete) {
  if (!rdpState.loggedIn) renderLoginScreen(winBody, task, onComplete);
  else renderJumphostDesktop(winBody, task, onComplete);
}

function renderLoginScreen(winBody, task, onComplete) {
  winBody.innerHTML = `
    <div class="rdp">
      <div class="rdp-titlebar">
        <span class="rdp-tb-icon">🖥️</span>
        <span>Verbindung zu Remotedesktop</span>
      </div>
      <div class="rdp-login">
        <div class="rdp-login-box">
          <div class="rdp-login-logo">🪟</div>
          <div class="rdp-login-title">Remotedesktopverbindung</div>
          <div class="rdp-login-sub">Zugriff auf Application Management Jumphost</div>

          <label class="rdp-field-label">Computer</label>
          <input class="rdp-input" value="${RDP_HOST}" readonly />

          <label class="rdp-field-label">Benutzername</label>
          <input class="rdp-input" value="AKB\\lehrling" readonly />

          <label class="rdp-field-label">Passwort</label>
          <input class="rdp-input" type="password" value="●●●●●●●●●●" readonly />

          <div class="rdp-cert-note">
            <div class="rdp-cert-icon">🔒</div>
            <div>
              <div><b>Zertifikat des Remotecomputers</b></div>
              <div>SHA-256 · CN=appmgmt.agkb.ch · Vertrauenswürdig</div>
            </div>
          </div>

          <div class="rdp-login-btns">
            <button class="rdp-cancel">Abbrechen</button>
            <button class="rdp-connect" id="rdp-connect">Verbinden</button>
          </div>
        </div>
      </div>
      <div class="rdp-taskoverlay" id="rdp-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;

  winBody.querySelector('#rdp-connect').addEventListener('click', () => {
    rdpState.loggedIn = true;
    renderJumphostDesktop(winBody, task, onComplete);
  });

  const overlay = winBody.querySelector('#rdp-taskoverlay');
  if (task) mountTaskOverlay(overlay, task, onComplete);
}

function renderJumphostDesktop(winBody, task, onComplete) {
  winBody.innerHTML = `
    <div class="rdp rdp-connected">
      <div class="rdp-titlebar rdp-connected-tb">
        <span class="rdp-tb-icon">🖥️</span>
        <span>${RDP_HOST} — Verbunden</span>
        <span class="rdp-tb-status">● verbunden</span>
      </div>
      <div class="jh-desktop">
        <div class="jh-wallpaper">
          <div class="jh-hostname">appmgmt.agkb.ch</div>
          <div class="jh-hostinfo">Jumphost · RHEL 9.4 · AKB PROD Network</div>
          <div class="jh-icons">
            <button class="jh-icon" id="jh-open-terminal">
              <div class="jh-icon-glyph">⬛</div>
              <div class="jh-icon-label">Terminal</div>
            </button>
          </div>
        </div>
        <div class="jh-taskbar">
          <div class="jh-start">≡</div>
          <div class="jh-tb-apps" id="jh-tb-apps"></div>
          <div class="jh-clock">${clockNow()}</div>
        </div>
        <div class="jh-terminal-wrap" id="jh-terminal-wrap" style="display:none"></div>
      </div>
      <div class="rdp-taskoverlay" id="rdp-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;

  const openTerminalBtn = winBody.querySelector('#jh-open-terminal');
  openTerminalBtn.addEventListener('click', () => openTerminal(winBody));

  const overlay = winBody.querySelector('#rdp-taskoverlay');
  if (task) mountTaskOverlay(overlay, task, onComplete);

  // Auto-open the terminal only for command tasks. Other RDP-hosted task types
  // (quiz/choice/text_reply/match) render their overlay without forcing the terminal open.
  if (task && task.type === 'command') {
    setTimeout(() => openTerminal(winBody), 400);
  }
}

function openTerminal(winBody) {
  const wrap = winBody.querySelector('#jh-terminal-wrap');
  const tbApps = winBody.querySelector('#jh-tb-apps');
  wrap.style.display = 'flex';
  wrap.innerHTML = `
    <div class="jh-terminal">
      <div class="jh-term-titlebar">
        <span>lehrling@appmgmt:~ — bash</span>
        <span class="jh-term-close" id="jh-term-close">✕</span>
      </div>
      <div class="jh-term-body" id="jh-term-body"></div>
      <div class="jh-term-input-line">
        <span class="jh-term-prompt">[lehrling@appmgmt ~]$</span>
        <input class="jh-term-input" id="jh-term-input" spellcheck="false" autocomplete="off" />
      </div>
    </div>`;
  tbApps.innerHTML = `<div class="jh-tb-item active">⬛ Terminal</div>`;

  const body = wrap.querySelector('#jh-term-body');
  const input = wrap.querySelector('#jh-term-input');
  const closeBtn = wrap.querySelector('#jh-term-close');

  // Restore history
  if (!rdpState.terminalHistory.length) {
    pushOutput(body, `Last login: ${new Date().toDateString()} from 10.42.3.17`);
    pushOutput(body, `Willkommen auf appmgmt.agkb.ch (Application Management Jumphost)`);
    pushOutput(body, `Erlaubte Kommandos: systemctl status/restart jira|confluence, whoami, uptime, ls, help`);
    pushOutput(body, ``);
  } else {
    for (const entry of rdpState.terminalHistory) {
      if (entry.type === 'input') pushInput(body, entry.text);
      else pushOutput(body, entry.text);
    }
  }

  closeBtn.addEventListener('click', () => {
    wrap.style.display = 'none';
    tbApps.innerHTML = '';
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const cmd = input.value;
      input.value = '';
      const trimmed = String(cmd || '').trim();
      if (trimmed === 'exit' || trimmed === 'quit' || trimmed === 'logout') {
        rdpState.terminalHistory.push({ type: 'input', text: trimmed });
        pushInput(body, trimmed);
        rdpState.terminalHistory.push({ type: 'output', text: 'Verbindung wird beendet...' });
        pushOutput(body, 'Verbindung wird beendet...');
        setTimeout(() => {
          wrap.style.display = 'none';
          wrap.innerHTML = '';
          const tbApps = winBody.querySelector('#jh-tb-apps');
          if (tbApps) tbApps.innerHTML = '';
        }, 600);
        return;
      }
      handleCommand(cmd, body);
    }
  });

  setTimeout(() => input.focus(), 60);
}

function pushInput(body, text) {
  const line = document.createElement('div');
  line.className = 'jh-term-line jh-term-input-echo';
  line.innerHTML = `<span class="jh-term-prompt">[lehrling@appmgmt ~]$</span> ${escape(text)}`;
  body.appendChild(line);
  body.scrollTop = body.scrollHeight;
}

function pushOutput(body, text) {
  const lines = String(text).split('\n');
  for (const l of lines) {
    const div = document.createElement('div');
    div.className = 'jh-term-line jh-term-output';
    // Very small ANSI-like coloring for green/yellow tags in output
    div.innerHTML = l
      .replace(/\x1b\[32m(.*?)\x1b\[0m/g, '<span style="color:#40c057">$1</span>')
      .replace(/\x1b\[33m(.*?)\x1b\[0m/g, '<span style="color:#f2c811">$1</span>');
    body.appendChild(div);
  }
  body.scrollTop = body.scrollHeight;
}

function handleCommand(rawCmd, body) {
  const cmd = String(rawCmd || '').trim();
  rdpState.terminalHistory.push({ type: 'input', text: cmd });
  pushInput(body, cmd);

  if (!cmd) { return; }

  const parts = cmd.split(/\s+/);

  if (cmd === 'help' || cmd === '--help') {
    const msg = [
      'Erlaubte Kommandos:',
      '  systemctl status <jira|confluence>  — Service-Status anzeigen',
      '  systemctl restart <jira|confluence> — Service neustarten (~20s Downtime)',
      '  whoami                              — aktueller Benutzer',
      '  uptime                              — Systemuptime',
      '  ls                                  — Dateien anzeigen',
      '  clear                               — Bildschirm leeren',
      '  exit                                — Terminal schliessen',
    ].join('\n');
    output(body, msg);
    return;
  }

  if (cmd === 'clear') {
    body.innerHTML = '';
    rdpState.terminalHistory = [];
    return;
  }

  if (cmd === 'whoami') { output(body, 'lehrling'); return; }
  if (cmd === 'uptime') { output(body, ` ${clockNow()} up 3 days, 14:22,  1 user,  load average: 0.42, 0.51, 0.48`); return; }
  if (cmd === 'ls') { output(body, 'jira.service.d/  confluence.service.d/  runbooks/  logs/'); return; }
  if (cmd === 'exit') {
    output(body, 'Verbindung wird beendet...');
    return;
  }

  // systemctl commands
  if (parts[0] === 'systemctl' && parts.length >= 3) {
    const subcmd = parts[1];
    const svc = parts[2];
    if (!['jira', 'confluence'].includes(svc)) {
      output(body, `Failed to ${subcmd} ${svc}.service: Unit ${svc}.service could not be found.`);
      return;
    }
    if (subcmd === 'status') {
      output(body, getStatusOutput(svc));
      emitCommand({ command: cmd, action: 'status', service: svc });
      return;
    }
    if (subcmd === 'restart') {
      output(body, getRestartOutput(svc));
      emitCommand({ command: cmd, action: 'restart', service: svc });
      // After ~1s, print success line and let service state handle the rest
      setTimeout(() => {
        output(body, `[  OK  ] ${svc}.service: Restart in progress. Service will be available shortly.`);
      }, 900);
      return;
    }
    if (subcmd === 'stop' || subcmd === 'start') {
      output(body, `sudo: nicht erlaubt. Bitte 'systemctl restart' verwenden.`);
      return;
    }
    output(body, `systemctl: unbekannter Sub-Befehl '${subcmd}'. Erlaubt: status, restart.`);
    return;
  }

  // Unknown
  output(body, `bash: ${parts[0]}: command not found`);
}

function output(body, text) {
  rdpState.terminalHistory.push({ type: 'output', text });
  pushOutput(body, text);
}

function mountTaskOverlay(overlay, task, onComplete) {
  // Shared dispatcher handles choice/quiz/text_reply/match; 'command' is RDP-specific.
  mountTask(overlay, task, onComplete, { badgeLabel: 'AUFGABE', badgeColor: '#0067b8' }, {
    command: renderCommandTask,
  });
}

function renderCommandTask(overlay, task, onComplete, opts) {
  overlay.innerHTML = `
    <div class="cs-ticket cs-ticket-cmd">
      <div class="cs-ticket-head">
        <span class="cs-badge" style="background:${opts.badgeColor}">${opts.badgeLabel}</span>
      </div>
      <div class="cs-ticket-desc">${escape(task.prompt || 'Führe den passenden Befehl im Terminal aus.')}</div>
      <div class="cs-ticket-label">Ziel-Befehl:</div>
      <div class="cs-cmd-hint"><code>${escape(task.expectedCommand)}</code></div>
      <div class="cs-cmd-waiting">Warte auf Terminal-Eingabe...</div>
    </div>`;

  const unsub = subscribeToTerminalCommand((event) => {
    const target = String(task.expectedCommand || '').trim();
    if (String(event.command).trim() === target) {
      unsub();
      overlay.querySelector('.cs-cmd-waiting').textContent = '✓ Befehl erkannt — Aufgabe abgeschlossen!';
      overlay.querySelector('.cs-cmd-waiting').style.color = '#40c057';
      setTimeout(() => onComplete({ score: task.scoreOnRun ?? 12, command: event.command }), 1500);
    }
  });
}

function clockNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const escape = escapeHTML;
