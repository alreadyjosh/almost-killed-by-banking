import { mountTask } from './common.js';

export function renderDevapApp(winBody, task, onComplete) {
  winBody.innerHTML = `
    <div class="devap">
      <div class="devap-titlebar">DEVAP Remote Desktop — DEV-VDI-042.akb.ch</div>
      <div class="devap-content">
        <div class="devap-lag-note">⚠ Latenz: 892ms — DEVAP läuft heute nicht optimal</div>
        <div class="devap-desktop">
          <div class="devap-icon">💾 IntelliJ IDEA</div>
          <div class="devap-icon">📦 MuleSoft Anypoint</div>
          <div class="devap-icon">🗄️ Git Bash</div>
        </div>
      </div>
      <div class="devap-taskoverlay" id="devap-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;
  const overlay = winBody.querySelector('#devap-taskoverlay');
  if (task) mountTask(overlay, task, onComplete, { badgeLabel: 'DEV-AUFGABE', badgeColor: '#5a5a5a' });
}
