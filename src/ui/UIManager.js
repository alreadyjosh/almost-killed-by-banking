import { CHARACTERS } from '../data/characters.js';
import { DEPARTMENTS } from '../data/departments.js';

export class UIManager {
  constructor() {
    this.els = {
      titleScreen: document.getElementById('title-screen'),
      nameScreen: document.getElementById('name-input-screen'),
      nameInput: document.getElementById('player-name-input'),
      hud: document.getElementById('hud'),
      hudDept: document.getElementById('hud-dept'),
      hudDeptFull: document.getElementById('hud-dept-full'),
      hudSemester: document.getElementById('hud-semester'),
      scoreFill: document.getElementById('score-fill'),
      scoreText: document.getElementById('score-text'),
      dialogBox: document.getElementById('dialog-box'),
      dialogSpeaker: document.getElementById('dialog-speaker'),
      dialogText: document.getElementById('dialog-text'),
      dialogHint: document.getElementById('dialog-hint'),
      choicesContainer: document.getElementById('choices-container'),
      choicePrompt: document.getElementById('choice-prompt'),
      choicesList: document.getElementById('choices-list'),
      cutscene: document.getElementById('cutscene-overlay'),
      cutsceneTitle: document.getElementById('cutscene-title'),
      cutsceneSub: document.getElementById('cutscene-subtitle'),
      cutsceneText: document.getElementById('cutscene-text'),
      gameOver: document.getElementById('game-over-screen'),
      gameOverReason: document.getElementById('game-over-reason'),
      notification: document.getElementById('notification'),
      loadingBar: document.getElementById('loading-bar'),
      loadingFill: document.getElementById('loading-fill'),
      loadingText: document.getElementById('loading-text'),
      quiz: document.getElementById('quiz-container'),
      quizTitle: document.getElementById('quiz-title'),
      quizQuestion: document.getElementById('quiz-question'),
      quizOptions: document.getElementById('quiz-options'),
      interactionPrompt: document.getElementById('interaction-prompt'),
      interactionText: document.getElementById('interaction-text'),
      controlsHint: document.getElementById('controls-hint'),
      objectiveHud: document.getElementById('objective-hud'),
      objectiveText: document.getElementById('objective-text'),
    };

    this.typeTimer = null;
    this.isTyping = false;
    this.fullText = '';
    this.charIdx = 0;

    this.onDialogAdvance = null;
    this.onChoiceSelect = null;
    this.onQuizAnswer = null;
    this.onCutsceneAdvance = null;
  }

  // ===== SCREENS =====

  showTitle() {
    this.els.titleScreen.style.display = 'flex';
    this.hideAll(['titleScreen']);
  }

  hideTitle() {
    this.els.titleScreen.style.display = 'none';
  }

  showNameInput() {
    this.els.nameScreen.style.display = 'flex';
    this.els.nameInput.focus();
  }

  hideNameInput() {
    this.els.nameScreen.style.display = 'none';
  }

  showGameOver(reason) {
    this.els.gameOver.style.display = 'flex';
    this.els.gameOverReason.textContent = reason;
  }

  // ===== HUD =====

  showHUD() {
    this.els.hud.style.display = 'flex';
  }

  hideHUD() {
    this.els.hud.style.display = 'none';
  }

  updateHUD(state) {
    const dept = DEPARTMENTS[state.currentDept];
    this.els.hudDept.textContent = dept.id === 'DIIA2' ? 'DIIA' : dept.id;
    this.els.hudDept.style.color = dept.color;
    this.els.hudDeptFull.textContent = dept.name;
    this.els.hudSemester.textContent = `${dept.year}. Lehrjahr — ${dept.sem}. Semester`;

    const score = Math.round(Math.max(0, Math.min(100, state.score)));
    this.els.scoreFill.style.width = score + '%';
    this.els.scoreText.textContent = `${score} / 100`;

    if (score < 30) this.els.scoreFill.style.background = '#ff4444';
    else if (score < 60) this.els.scoreFill.style.background = 'linear-gradient(90deg, #ff4444, #ffaa44)';
    else this.els.scoreFill.style.background = 'linear-gradient(90deg, #ffaa44, #44ff44)';
  }

  // ===== DIALOG =====

  showDialog(speakerKey, lines, onComplete) {
    const ch = CHARACTERS[speakerKey];
    this.els.dialogBox.style.display = 'block';
    this.els.dialogSpeaker.textContent = ch ? ch.name : speakerKey;
    this.els.dialogSpeaker.style.color = ch ? ch.color : '#ff8844';

    let lineIdx = 0;
    const showLine = () => {
      if (lineIdx >= lines.length) {
        this.els.dialogBox.style.display = 'none';
        this.onDialogAdvance = null;
        if (onComplete) onComplete();
        return;
      }
      this.typeText(lines[lineIdx]);
      lineIdx++;
    };

    this.onDialogAdvance = () => {
      if (this.isTyping) {
        this.skipType();
      } else {
        showLine();
      }
    };

    showLine();
  }

  typeText(text) {
    this.isTyping = true;
    this.fullText = text;
    this.charIdx = 0;
    this.els.dialogText.textContent = '';
    this.els.dialogHint.textContent = '';

    clearInterval(this.typeTimer);
    this.typeTimer = setInterval(() => {
      this.charIdx++;
      this.els.dialogText.textContent = this.fullText.substring(0, this.charIdx);
      if (this.charIdx >= this.fullText.length) {
        clearInterval(this.typeTimer);
        this.isTyping = false;
        this.els.dialogHint.textContent = 'Drücke LEERTASTE oder klicke...';
      }
    }, 22);
  }

  skipType() {
    clearInterval(this.typeTimer);
    this.els.dialogText.textContent = this.fullText;
    this.isTyping = false;
    this.els.dialogHint.textContent = 'Drücke LEERTASTE oder klicke...';
  }

  hideDialog() {
    this.els.dialogBox.style.display = 'none';
    this.onDialogAdvance = null;
  }

  // ===== CHOICES =====

  showChoices(prompt, choices, callback) {
    this.els.dialogBox.style.display = 'none';
    this.els.choicesContainer.style.display = 'block';
    this.els.choicePrompt.textContent = prompt;
    this.els.choicesList.innerHTML = '';

    choices.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = `${String.fromCharCode(65 + i)}) ${c.text}`;
      btn.onclick = () => {
        this.els.choicesContainer.style.display = 'none';
        callback(c);
      };
      this.els.choicesList.appendChild(btn);
    });
  }

  hideChoices() {
    this.els.choicesContainer.style.display = 'none';
  }

  // ===== QUIZ =====

  showQuiz(quest, callback) {
    this.els.quiz.style.display = 'flex';
    this.els.quizTitle.textContent = quest.title;
    this.els.quizQuestion.textContent = quest.question;
    this.els.quizOptions.innerHTML = '';

    const shuffled = [...quest.options].sort(() => Math.random() - 0.5);
    shuffled.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt.text;
      btn.onclick = () => {
        this.els.quizOptions.querySelectorAll('.quiz-option').forEach(b => b.style.pointerEvents = 'none');
        if (opt.correct) {
          btn.classList.add('correct');
        } else {
          btn.classList.add('wrong');
          this.els.quizOptions.querySelectorAll('.quiz-option').forEach(b => {
            const o = shuffled.find(s => s.text === b.textContent);
            if (o && o.correct) b.classList.add('correct');
          });
        }
        setTimeout(() => {
          this.els.quiz.style.display = 'none';
          callback(opt.correct);
        }, 1400);
      };
      this.els.quizOptions.appendChild(btn);
    });
  }

  hideQuiz() {
    this.els.quiz.style.display = 'none';
  }

  // ===== CUTSCENE =====

  showCutscene(title, subtitle, text, onAdvance) {
    const el = this.els.cutscene;
    el.style.display = 'flex';

    this.els.cutsceneTitle.textContent = title;
    this.els.cutsceneSub.textContent = subtitle;
    this.els.cutsceneText.textContent = text;

    [this.els.cutsceneTitle, this.els.cutsceneSub, this.els.cutsceneText].forEach(e => {
      e.style.animation = 'none';
      e.offsetHeight;
    });
    this.els.cutsceneTitle.style.animation = 'fadeInUp 1s forwards';
    this.els.cutsceneSub.style.animation = 'fadeInUp 1s 0.5s forwards';
    this.els.cutsceneText.style.animation = 'fadeInUp 1s 1s forwards';
    el.querySelector('.cutscene-continue').style.animation = 'pulse 1.5s 2s infinite, fadeInUp 1s 2s forwards';

    this.onCutsceneAdvance = () => {
      el.style.display = 'none';
      this.onCutsceneAdvance = null;
      if (onAdvance) onAdvance();
    };
  }

  hideCutscene() {
    this.els.cutscene.style.display = 'none';
    this.onCutsceneAdvance = null;
  }

  // ===== NOTIFICATION =====

  showNotification(type, text) {
    // Queue notifications so bursts (e.g. task score + vibe score + feedback bonus arriving
    // within the same turn) are shown in sequence instead of overwriting each other.
    if (!this._notifQueue) this._notifQueue = [];
    this._notifQueue.push({ type, text });
    if (!this._notifActive) this._drainNotifQueue();
  }

  _drainNotifQueue() {
    const n = this.els.notification;
    if (!this._notifQueue || this._notifQueue.length === 0) {
      this._notifActive = false;
      return;
    }
    this._notifActive = true;
    const { type, text } = this._notifQueue.shift();
    n.className = type;
    n.textContent = text;
    n.style.display = 'block';
    n.style.opacity = '1';
    // Shorter per-item when several are queued, so a burst clears quickly.
    const hold = this._notifQueue.length > 0 ? 1200 : 1900;
    clearTimeout(this._notifTimer);
    this._notifTimer = setTimeout(() => {
      n.style.opacity = '0';
      setTimeout(() => {
        if (this._notifQueue.length === 0) n.style.display = 'none';
        this._drainNotifQueue();
      }, 250);
    }, hold);
  }

  // ===== LOADING BAR (DEVAP) =====

  showLoadingBar(onComplete) {
    this.els.loadingBar.style.display = 'block';
    const messages = [
      'DEVAP verbindet...', 'DEVAP lädt Desktop...', 'DEVAP installiert Updates...',
      'DEVAP ist eingefroren... warte...', 'DEVAP versucht erneut...',
      'DEVAP lädt (irgendwann)...', 'DEVAP fragt sich warum es existiert...',
      'DEVAP... bitte... komm schon...', 'DEVAP hat sich entschieden doch zu laden!'
    ];
    let progress = 0;
    let msgIdx = 0;
    const iv = setInterval(() => {
      progress += Math.random() * 8;
      if (progress > 43 && progress < 50 && msgIdx === 3) progress = 43;
      else if (progress >= 50 && msgIdx <= 3) msgIdx = 4;
      if (progress > 100) progress = 100;

      this.els.loadingFill.style.width = progress + '%';
      const mi = Math.min(Math.floor(progress / 12), messages.length - 1);
      if (mi > msgIdx) msgIdx = mi;
      this.els.loadingText.textContent = messages[msgIdx];

      if (progress >= 100) {
        clearInterval(iv);
        this.els.loadingText.textContent = 'DEVAP geladen! (Es hat nur 15 Minuten gedauert)';
        setTimeout(() => {
          this.els.loadingBar.style.display = 'none';
          this.els.loadingFill.style.width = '0%';
          if (onComplete) onComplete();
        }, 1500);
      }
    }, 300);
  }

  // ===== INTERACTION PROMPT =====

  showInteractionPrompt(text) {
    this.els.interactionPrompt.style.display = 'block';
    this.els.interactionText.textContent = text;
  }

  hideInteractionPrompt() {
    this.els.interactionPrompt.style.display = 'none';
  }

  showControlsHint() {
    this.els.controlsHint.style.display = 'block';
  }

  hideControlsHint() {
    this.els.controlsHint.style.display = 'none';
  }

  showObjective(text) {
    if (!this.els.objectiveHud || !this.els.objectiveText) return;
    this.els.objectiveText.textContent = text;
    this.els.objectiveHud.style.display = 'flex';
  }

  hideObjective() {
    if (this.els.objectiveHud) this.els.objectiveHud.style.display = 'none';
  }

  // ===== INPUT =====

  handleAdvance() {
    if (this.onDialogAdvance) { this.onDialogAdvance(); return true; }
    if (this.onCutsceneAdvance) { this.onCutsceneAdvance(); return true; }
    return false;
  }

  hideAll(except = []) {
    const all = ['dialogBox', 'choicesContainer', 'cutscene', 'quiz', 'loadingBar', 'interactionPrompt', 'controlsHint'];
    all.forEach(key => {
      if (!except.includes(key) && this.els[key]) this.els[key].style.display = 'none';
    });
  }
}
