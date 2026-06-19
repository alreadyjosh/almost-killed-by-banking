export class ComputerUI {
  constructor() {
    this.isVisible = false;
    this.hasBooted = false;
    this.pendingTask = null;
    this.onTaskComplete = null;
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
                  <div class="cs-icons">
                    <div class="cs-icon" data-app="tickets">
                      <div class="cs-icon-img">📋</div>
                      <div class="cs-icon-name">Ticket-system</div>
                    </div>
                    <div class="cs-icon" data-app="email">
                      <div class="cs-icon-img">📧</div>
                      <div class="cs-icon-name">Outlook</div>
                    </div>
                    <div class="cs-icon" data-app="terminal">
                      <div class="cs-icon-img">⬛</div>
                      <div class="cs-icon-name">Terminal</div>
                    </div>
                  </div>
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
              <div class="cs-boot cs-boot-right" id="cs-boot-right">
              </div>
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
                  <div class="cs-taskbar-apps"></div>
                  <div class="cs-clock" id="cs-clock-3">08:30</div>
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
    this.winTitle = document.getElementById('cs-win-title');
    this.winBody = document.getElementById('cs-win-body');
    this.rightContent = document.getElementById('cs-right-content');
    this.welcomeDept = document.getElementById('cs-welcome-dept');
    this.taskbarLeftApp = document.getElementById('cs-taskbar-left-app');

    document.getElementById('cs-win-close').addEventListener('click', () => {
      this.closeApp();
    });

    this.el.querySelectorAll('.cs-icon').forEach(icon => {
      icon.addEventListener('dblclick', () => this.openApp(icon.dataset.app));
    });
  }

  show(deptName) {
    this.el.style.display = 'flex';
    this.isVisible = true;
    if (deptName) this.welcomeDept.textContent = deptName;

    if (!this.hasBooted) {
      this.bootSequence();
    } else {
      this.showDesktop();
      if (this.pendingTask) {
        setTimeout(() => this.showTask(this.pendingTask), 300);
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
          if (this.pendingTask) {
            setTimeout(() => this.showTask(this.pendingTask), 600);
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
    this.updateClocks();
  }

  updateClocks() {
    const h = 8 + Math.floor(Math.random() * 2);
    const m = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const t = `${String(h).padStart(2, '0')}:${m}`;
    this.el.querySelectorAll('.cs-clock').forEach(c => { c.textContent = t; });
  }

  openApp(name) {
    if (name === 'tickets') {
      this.openWindow('AKB Ticketsystem', 'tickets');
      if (this.pendingTask) {
        this.renderTask(this.pendingTask);
      } else {
        this.winBody.innerHTML = `
          <div class="cs-empty">
            <div class="cs-empty-icon">✓</div>
            <div>Keine offenen Tickets</div>
          </div>`;
      }
    } else if (name === 'email') {
      this.openWindow('Outlook', 'email');
      if (this.pendingTask && this.pendingTask.appType === 'email') {
        this.renderTask(this.pendingTask);
      } else {
        this.winBody.innerHTML = `
          <div class="cs-empty">
            <div class="cs-empty-icon">📭</div>
            <div>Keine neuen E-Mails</div>
          </div>`;
      }
    } else if (name === 'terminal') {
      this.openWindow('Terminal', 'terminal');
      this.winBody.innerHTML = `
        <div class="cs-terminal">
          <div>Microsoft Windows [Version 10.0.22631]</div>
          <div>(c) AKB IT-Abteilung.</div>
          <div><br>C:\\Users\\Lehrling&gt; _</div>
        </div>`;
    }
  }

  openWindow(title, appName) {
    this.desktopLeft.style.display = 'none';
    this.appLeft.style.display = 'flex';
    this.winTitle.textContent = title;
    this.taskbarLeftApp.innerHTML = `<div class="cs-taskbar-item active">${title}</div>`;
  }

  closeApp() {
    this.appLeft.style.display = 'none';
    this.desktopLeft.style.display = 'flex';
    this.taskbarLeftApp.innerHTML = '';
  }

  setTask(task, callback) {
    this.pendingTask = task;
    this.onTaskComplete = callback;

    if (this.isVisible && this.hasBooted) {
      setTimeout(() => this.showTask(task), 200);
    }
  }

  showTask(task) {
    this.pendingTask = task;
    const appType = task.appType || 'tickets';
    const titles = { tickets: 'AKB Ticketsystem', email: 'Outlook', terminal: 'Terminal' };
    this.openWindow(titles[appType] || 'AKB Ticketsystem', appType);
    this.renderTask(task);
  }

  renderTask(task) {
    if (task.type === 'choice') {
      this.renderChoice(task);
    } else if (task.type === 'quiz') {
      this.renderQuiz(task);
    }
  }

  renderChoice(task) {
    const id = 1000 + Math.floor(Math.random() * 9000);
    let html = `<div class="cs-ticket">`;
    html += `<div class="cs-ticket-head">`;
    html += `<span class="cs-badge">NEUES TICKET</span>`;
    html += `<span class="cs-ticket-id">#${id}</span>`;
    html += `</div>`;
    html += `<div class="cs-ticket-desc">${task.prompt}</div>`;
    html += `<div class="cs-ticket-label">Aktion wählen:</div>`;
    html += `<div class="cs-ticket-opts">`;
    task.choices.forEach((c, i) => {
      html += `<button class="cs-opt" data-idx="${i}">${c.text}</button>`;
    });
    html += `</div></div>`;

    this.winBody.innerHTML = html;

    this.winBody.querySelectorAll('.cs-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = task.choices[parseInt(btn.dataset.idx)];
        this.winBody.querySelectorAll('.cs-opt').forEach(b => {
          b.disabled = true;
          b.classList.add('cs-opt-disabled');
        });
        btn.classList.remove('cs-opt-disabled');
        btn.classList.add(chosen.score > 0 ? 'cs-opt-good' : chosen.score < 0 ? 'cs-opt-bad' : 'cs-opt-neutral');

        const resp = document.createElement('div');
        resp.className = 'cs-ticket-resp';
        resp.textContent = chosen.response;
        this.winBody.querySelector('.cs-ticket').appendChild(resp);

        setTimeout(() => {
          this.pendingTask = null;
          if (this.onTaskComplete) this.onTaskComplete(chosen);
        }, 1800);
      });
    });
  }

  renderQuiz(task) {
    let html = `<div class="cs-ticket">`;
    html += `<div class="cs-ticket-head">`;
    html += `<span class="cs-badge cs-badge-blue">${task.title || 'AUFGABE'}</span>`;
    html += `</div>`;
    html += `<div class="cs-ticket-desc">${task.question}</div>`;
    html += `<div class="cs-ticket-label">Antwort wählen:</div>`;
    html += `<div class="cs-ticket-opts">`;

    const shuffled = [...task.options].sort(() => Math.random() - 0.5);
    shuffled.forEach((opt, i) => {
      html += `<button class="cs-opt" data-idx="${i}">${opt.text}</button>`;
    });
    html += `</div></div>`;

    this.winBody.innerHTML = html;

    this.winBody.querySelectorAll('.cs-opt').forEach((btn, bi) => {
      btn.addEventListener('click', () => {
        const opt = shuffled[bi];
        this.winBody.querySelectorAll('.cs-opt').forEach((b, j) => {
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

        setTimeout(() => {
          this.pendingTask = null;
          if (this.onTaskComplete) this.onTaskComplete(opt.correct);
        }, 1800);
      });
    });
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
        <div class="cs-welcome-dept">${this.welcomeDept.textContent}</div>
      </div>`;
  }

  reset() {
    this.hasBooted = false;
    this.pendingTask = null;
    this.onTaskComplete = null;
    this.hide();
  }
}
