import { APP_CATALOG, getAppById, getAppForTask } from './apps/registry.js';
import { TeamsPanel } from './TeamsPanel.js';

export class ComputerUI {
  constructor(chatStore) {
    this.isVisible = false;
    this.hasBooted = false;
    this.pendingTask = null;
    this.onTaskComplete = null;
    this.chatStore = chatStore;
    this.currentDeptApps = ['teams'];
    this.currentDeptName = '';
    this.currentAppId = null;
    this.teamsPanel = new TeamsPanel(chatStore);
    this.onOpenApp = null;
    this.buildDOM();
  }

  buildDOM() {
    this.el = document.createElement('div');
    this.el.id = 'computer-screen';

    this.el.innerHTML = `
      <div class="cs-monitors">
        <div class="cs-monitor cs-left">
          <div class="cs-bezel">
            <div class="cs-screen" id="cs-left-screen">
              <div class="cs-boot" id="cs-boot">
                <div class="cs-boot-logo">AKB</div>
                <div class="cs-boot-sub">Aargauische Kantonalbank — IT Systems</div>
                <div class="cs-boot-bar"><div class="cs-boot-fill" id="cs-boot-fill"></div></div>
                <div class="cs-boot-msg" id="cs-boot-msg">BIOS wird geladen...</div>
              </div>
              <div class="cs-desktop" id="cs-desktop-left" style="display:none">
                <div class="cs-wallpaper">
                  <div class="cs-icons" id="cs-icons-left"></div>
                </div>
                <div class="cs-taskbar">
                  <div class="cs-start">⊞ Start</div>
                  <div class="cs-taskbar-apps" id="cs-taskbar-left"></div>
                  <div class="cs-clock" id="cs-clock-1">08:30</div>
                </div>
              </div>
              <div class="cs-app-view" id="cs-app-left" style="display:none">
                <div class="cs-win-titlebar">
                  <span class="cs-win-title" id="cs-win-title"></span>
                  <div class="cs-win-buttons">
                    <span class="cs-win-btn">—</span>
                    <span class="cs-win-btn">☐</span>
                    <span class="cs-win-btn cs-win-close" id="cs-win-close">✕</span>
                  </div>
                </div>
                <div class="cs-win-body" id="cs-win-body"></div>
                <div class="cs-taskbar">
                  <div class="cs-start">⊞ Start</div>
                  <div class="cs-taskbar-apps" id="cs-taskbar-left-app"></div>
                  <div class="cs-clock" id="cs-clock-2">08:30</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="cs-gap"></div>
        <div class="cs-monitor cs-right">
          <div class="cs-bezel">
            <div class="cs-screen" id="cs-right-screen">
              <div class="cs-boot cs-boot-right" id="cs-boot-right"></div>
              <div class="cs-desktop" id="cs-desktop-right" style="display:none">
                <div class="cs-wallpaper cs-wallpaper-right">
                  <div class="cs-right-content" id="cs-right-content">
                    <div class="cs-welcome">
                      <div class="cs-welcome-logo">AKB</div>
                      <div class="cs-welcome-line"></div>
                      <div class="cs-welcome-text">Aargauische Kantonalbank</div>
                      <div class="cs-welcome-dept" id="cs-welcome-dept">IT Abteilung</div>
                    </div>
                  </div>
                </div>
                <div class="cs-taskbar">
                  <div class="cs-start">⊞ Start</div>
                  <div class="cs-taskbar-apps" id="cs-taskbar-right"></div>
                  <div class="cs-clock" id="cs-clock-3">08:30</div>
                </div>
              </div>
              <div class="cs-app-view" id="cs-app-right" style="display:none">
                <div class="cs-win-titlebar">
                  <span class="cs-win-title" id="cs-win-title-right"></span>
                  <div class="cs-win-buttons">
                    <span class="cs-win-btn">—</span>
                    <span class="cs-win-btn">☐</span>
                    <span class="cs-win-btn cs-win-close" id="cs-win-close-right">✕</span>
                  </div>
                </div>
                <div class="cs-win-body cs-win-body-right" id="cs-win-body-right"></div>
                <div class="cs-taskbar">
                  <div class="cs-start">⊞ Start</div>
                  <div class="cs-taskbar-apps"></div>
                  <div class="cs-clock" id="cs-clock-4">08:30</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="cs-hint">F) Aufstehen</div>
    `;

    document.getElementById('ui-overlay').appendChild(this.el);

    this.boot = document.getElementById('cs-boot');
    this.bootRight = document.getElementById('cs-boot-right');
    this.bootFill = document.getElementById('cs-boot-fill');
    this.bootMsg = document.getElementById('cs-boot-msg');
    this.desktopLeft = document.getElementById('cs-desktop-left');
    this.desktopRight = document.getElementById('cs-desktop-right');
    this.appLeft = document.getElementById('cs-app-left');
    this.appRight = document.getElementById('cs-app-right');
    this.winTitle = document.getElementById('cs-win-title');
    this.winTitleRight = document.getElementById('cs-win-title-right');
    this.winBody = document.getElementById('cs-win-body');
    this.winBodyRight = document.getElementById('cs-win-body-right');
    this.rightContent = document.getElementById('cs-right-content');
    this.welcomeDept = document.getElementById('cs-welcome-dept');
    this.taskbarLeftApp = document.getElementById('cs-taskbar-left-app');
    this.iconsLeft = document.getElementById('cs-icons-left');

    // Mount Teams panel into the right monitor's app view — it opens on the right screen.
    this.teamsPanel.mount(this.winBodyRight);

    document.getElementById('cs-win-close').addEventListener('click', () => this.closeApp('left'));
    document.getElementById('cs-win-close-right').addEventListener('click', () => this.closeApp('right'));
  }

  setDepartment(deptName, deptApps, deptTeam, deptId, playerName) {
    this.currentDeptName = deptName || '';
    this.currentDeptApps = Array.isArray(deptApps) && deptApps.length ? deptApps : ['teams'];
    if (this.welcomeDept) this.welcomeDept.textContent = deptName || 'IT Abteilung';
    if (this.teamsPanel && Array.isArray(deptTeam)) {
      this.teamsPanel.setContactDirectory(deptTeam, { deptId, deptName, playerName });
    }
    this.renderIcons();
    this.renderRightTaskbar();
  }

  renderIcons() {
    if (!this.iconsLeft) return;
    const html = this.currentDeptApps
      .filter(id => APP_CATALOG[id])
      .map(id => {
        const a = APP_CATALOG[id];
        const badge = (id === 'teams' && this.teamsPanel.hasUnread())
          ? `<div class="cs-icon-badge">${this.teamsPanel.getUnreadCount()}</div>`
          : '';
        const iconInner = a.iconSvg
          ? `<div class="cs-icon-svg">${a.iconSvg}</div>`
          : a.icon;
        return `<div class="cs-icon" data-app="${id}" title="${a.name}">
          <div class="cs-icon-img" style="background:${a.iconBg}">${iconInner}</div>
          <div class="cs-icon-name">${a.shortName || a.name}</div>
          ${badge}
        </div>`;
      }).join('');
    this.iconsLeft.innerHTML = html;
    this.iconsLeft.querySelectorAll('.cs-icon').forEach(icon => {
      icon.addEventListener('dblclick', () => this.openApp(icon.dataset.app));
      // Single-click also opens for convenience — real Windows uses double-click but this is a game
      icon.addEventListener('click', () => this.openApp(icon.dataset.app));
    });
  }

  renderRightTaskbar() {
    const tb = document.getElementById('cs-taskbar-right');
    if (!tb) return;
    tb.innerHTML = `<div class="cs-taskbar-item ${this.teamsPanel.hasUnread() ? 'active glow' : ''}" data-app="teams">
      💬 Teams${this.teamsPanel.hasUnread() ? ` <span class="cs-tb-badge">${this.teamsPanel.getUnreadCount()}</span>` : ''}
    </div>`;
    tb.querySelectorAll('[data-app="teams"]').forEach(el => {
      el.addEventListener('click', () => this.openTeams());
    });
  }

  show(deptName, deptApps, deptTeam, deptId, playerName) {
    if (deptName || deptApps || deptTeam) this.setDepartment(deptName, deptApps, deptTeam, deptId, playerName);
    this.el.style.display = 'flex';
    this.isVisible = true;

    if (!this.hasBooted) {
      this.bootSequence();
    } else {
      this.showDesktop();
      // Only auto-open the app for auto-open tasks (legacy in-app quests). Assigned tasks
      // are autoOpen:false — the player must open the app themselves, so just surface Teams.
      if (this.pendingTask && this.pendingTaskAutoOpen) {
        setTimeout(() => this.showTask(this.pendingTask), 300);
      } else if (this.teamsPanel.hasUnread()) {
        setTimeout(() => this.openTeams(), 400);
      }
    }
  }

  hide() {
    this.el.style.display = 'none';
    this.isVisible = false;
  }

  bootSequence() {
    this.boot.style.display = 'flex';
    this.bootRight.style.display = 'flex';
    this.desktopLeft.style.display = 'none';
    this.desktopRight.style.display = 'none';
    this.appLeft.style.display = 'none';
    this.appRight.style.display = 'none';

    let progress = 0;
    const msgs = [
      'BIOS wird geladen...',
      'AKB SecureBoot wird geprüft...',
      'Windows 11 wird gestartet...',
      'Netzwerk wird verbunden...',
      'AKB-Tools werden geladen...',
      'Desktop wird vorbereitet...',
    ];

    const iv = setInterval(() => {
      progress += 2 + Math.random() * 5;
      if (progress > 100) progress = 100;
      this.bootFill.style.width = progress + '%';
      const mi = Math.min(Math.floor(progress / 17), msgs.length - 1);
      this.bootMsg.textContent = msgs[mi];

      if (progress >= 100) {
        clearInterval(iv);
        setTimeout(() => {
          this.hasBooted = true;
          this.showDesktop();
          // Auto-open the app only for auto-open (legacy in-app) tasks. Assigned tasks
          // (autoOpen:false) must be opened by the player — surface the Teams brief instead.
          if (this.pendingTask && this.pendingTaskAutoOpen) {
            setTimeout(() => this.showTask(this.pendingTask), 600);
          } else if (this.teamsPanel.hasUnread()) {
            setTimeout(() => this.openTeams(), 700);
          }
        }, 400);
      }
    }, 80);
  }

  showDesktop() {
    this.boot.style.display = 'none';
    this.bootRight.style.display = 'none';
    this.desktopLeft.style.display = 'flex';
    this.desktopRight.style.display = 'flex';
    this.appLeft.style.display = 'none';
    this.appRight.style.display = 'none';
    this.updateClocks();
    this.renderIcons();
    this.renderRightTaskbar();
  }

  updateClocks() {
    const d = new Date();
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const t = `${h}:${m}`;
    this.el.querySelectorAll('.cs-clock').forEach(c => { c.textContent = t; });
  }

  openApp(appId, explicitTask) {
    const app = getAppById(appId);
    if (!app) return;
    if (app.isTeams) { this.openTeams(); return; }

    this.desktopLeft.style.display = 'none';
    this.appLeft.style.display = 'flex';
    this.winTitle.textContent = app.name;
    this.taskbarLeftApp.innerHTML = `<div class="cs-taskbar-item active">${app.name}</div>`;
    this.currentAppId = appId;

    // showTask passes the already-resolved task so we never lose it to a re-derivation mismatch.
    // On a manual icon-click we derive it: does the pending task belong to THIS app?
    const task = explicitTask !== undefined
      ? explicitTask
      : (this.pendingTask && appMatchesTask(app, this.pendingTask)) ? this.pendingTask : null;

    if (typeof app.render === 'function') {
      app.render(this.winBody, task, (result) => {
        this.pendingTask = null;
        this.pendingTaskAutoOpen = false;
        if (this.onTaskComplete) this.onTaskComplete(result);
      });
    } else {
      this.winBody.innerHTML = '';
    }

    // If there's an open task assigned to a DIFFERENT app, hint where it belongs instead
    // of leaving the player confused by an app that has nothing to do.
    if (!task && this.pendingTask && !appMatchesTask(app, this.pendingTask)) {
      const wanted = getAppById(this.pendingTask.appType);
      if (wanted) {
        const hint = document.createElement('div');
        hint.className = 'cs-wrong-app-hint';
        hint.textContent = `ℹ Deine offene Aufgabe gehört in ${wanted.shortName || wanted.name}.`;
        this.winBody.appendChild(hint);
      }
    }

    if (this.onOpenApp) this.onOpenApp(appId);
  }

  openTeams() {
    this.appRight.style.display = 'flex';
    this.winTitleRight.textContent = 'Microsoft Teams';
    this.teamsPanel.show();
    this.renderIcons();
    this.renderRightTaskbar();
  }

  closeApp(side = 'left') {
    if (side === 'right') {
      this.teamsPanel.hide();
      this.appRight.style.display = 'none';
    } else {
      this.appLeft.style.display = 'none';
      this.desktopLeft.style.display = 'flex';
      this.taskbarLeftApp.innerHTML = '';
      this.currentAppId = null;
    }
  }

  setTask(task, callback, opts = {}) {
    const { autoOpen = true } = opts;
    this.pendingTask = task;
    this.pendingTaskAutoOpen = autoOpen;
    this.onTaskComplete = callback;
    if (autoOpen && this.isVisible && this.hasBooted) {
      setTimeout(() => this.showTask(task), 200);
    }
  }

  showTask(task) {
    this.pendingTask = task;
    const app = getAppForTask(this.currentDeptApps, task);
    if (!app) {
      console.error(`[ComputerUI] No app in this department can host task appType="${task?.appType}". Dept apps: [${this.currentDeptApps.join(', ')}]. This is an authoring bug — the task will not render.`);
      return;
    }
    // Pass the resolved task explicitly so openApp doesn't re-derive (and possibly drop) it.
    this.openApp(app.id, task);
  }

  pushTeamsMessage(opts) {
    const contactId = opts.contactId;
    const message = opts.message;
    this.teamsPanel.pushNPCMessage({
      contactId,
      message,
      context: opts.context,
      onComplete: opts.onComplete,
    });
    if (opts.quickReplies && Array.isArray(opts.quickReplies.choices)) {
      this.teamsPanel.setQuickReplies(contactId, opts.quickReplies.choices, opts.quickReplies.onPick);
    }
    // Update UI badges
    this.renderIcons();
    this.renderRightTaskbar();
  }

  showRightNotification(title, text) {
    this.rightContent.innerHTML = `
      <div class="cs-notif">
        <div class="cs-notif-icon">💬</div>
        <div class="cs-notif-title">${title}</div>
        <div class="cs-notif-text">${text}</div>
      </div>`;
  }

  clearRightNotification() {
    this.rightContent.innerHTML = `
      <div class="cs-welcome">
        <div class="cs-welcome-logo">AKB</div>
        <div class="cs-welcome-line"></div>
        <div class="cs-welcome-text">Aargauische Kantonalbank</div>
        <div class="cs-welcome-dept">${this.currentDeptName || 'IT Abteilung'}</div>
      </div>`;
  }

  reset() {
    this.hasBooted = false;
    this.pendingTask = null;
    this.pendingTaskAutoOpen = false;
    this.onTaskComplete = null;
    this.currentAppId = null;
    // Tear down any open app windows + Teams so a re-open boots into a clean desktop
    // instead of flashing the previous department's stale app view.
    if (this.appLeft) this.appLeft.style.display = 'none';
    if (this.appRight) this.appRight.style.display = 'none';
    if (this.winBody) this.winBody.innerHTML = '';
    if (this.taskbarLeftApp) this.taskbarLeftApp.innerHTML = '';
    if (this.teamsPanel) this.teamsPanel.hide();
    this.hide();
  }
}

function appMatchesTask(app, task) {
  if (!task) return false;
  if (task.appType) return app.acceptsAppType?.includes(task.appType) || app.id === task.appType;
  if (app.acceptsTaskType) return app.acceptsTaskType.includes(task.type);
  return false;
}
