import { DEPARTMENTS } from '../data/departments.js';
import { CHARACTERS } from '../data/characters.js';
import { getDISDQuests } from './quests/disd.js';
import { getCDANQuests } from './quests/cdan.js';
import { getDIACQuests } from './quests/diac.js';
import { getDIIAQuests } from './quests/diia.js';
import { getSPRACHQuests, FRENCH_QUIZZES, ENGLISH_QUIZZES } from './quests/sprach.js';
import { getDDPAQuests } from './quests/ddpa.js';
import { getWUNSCHQuests, getWunschSubQuests } from './quests/wunsch.js';

export class QuestSystem {
  constructor(state, ui, npcManager, player, computerUI) {
    this.state = state;
    this.ui = ui;
    this.npcManager = npcManager;
    this.player = player;
    this.computerUI = computerUI;

    this.quests = [];
    this.questIdx = 0;
    this.waitingForNPC = null;
    this.waitingForDesk = false;
    this.explorationMode = false;
    this.onDeptComplete = null;
  }

  loadDepartment(deptIdx, onComplete) {
    this.state.currentDept = deptIdx;
    this.onDeptComplete = onComplete;
    const dept = DEPARTMENTS[deptIdx];
    const name = this.state.playerName;
    const flags = this.state.flags;

    switch (dept.id) {
      case 'DISD':  this.quests = getDISDQuests(name, flags); break;
      case 'CDAN':  this.quests = getCDANQuests(name, flags); break;
      case 'DIAC':  this.quests = getDIACQuests(name, flags); break;
      case 'DIIA':  this.quests = getDIIAQuests(name, flags, false); break;
      case 'SPRACH': this.quests = getSPRACHQuests(name, flags); break;
      case 'DDPA':  this.quests = getDDPAQuests(name, flags); break;
      case 'DIIA2': this.quests = getDIIAQuests(name, flags, true); break;
      case 'WUNSCH': this.quests = getWUNSCHQuests(name, flags); break;
      default: this.quests = [];
    }

    this.questIdx = 0;
    if (this.computerUI) this.computerUI.reset();
    this.processNext();
  }

  processNext() {
    if (this.questIdx >= this.quests.length) {
      if (this.onDeptComplete) this.onDeptComplete();
      return;
    }

    const q = this.quests[this.questIdx];
    this.questIdx++;

    if (q.location === 'computer') {
      this.startComputerTask(q);
      return;
    }

    switch (q.type) {
      case 'cutscene': this.doCutscene(q); break;
      case 'dialog': this.doDialog(q); break;
      case 'choice': this.doChoice(q); break;
      case 'quiz': this.doQuiz(q); break;
      case 'devap_loading': this.doDevapLoading(); break;
      case 'abschluss': this.doAbschluss(); break;
      case 'sprach_quizzes': this.doSprachQuizzes(); break;
      case 'wunsch_quests': this.doWunschQuests(); break;
      case 'victory': this.doVictory(); break;
      default: this.processNext();
    }
  }

  startComputerTask(q) {
    this.waitingForDesk = true;
    this.pendingComputerTask = q;
    this.player.enabled = true;

    if (this.player.sitting) {
      this.playerSatDown();
    }
  }

  playerSatDown() {
    if (!this.waitingForDesk || !this.pendingComputerTask) return;
    this.waitingForDesk = false;
    const task = this.pendingComputerTask;
    this.pendingComputerTask = null;
    this.executeComputerTask(task);
  }

  executeComputerTask(task) {
    if (task.type === 'choice') {
      this.computerUI.setTask(task, (chosen) => {
        this.state.addScore(chosen.score);
        if (chosen.flag) this.state.setFlag(chosen.flag);
        this.ui.updateHUD(this.state);
        if (chosen.score > 0) this.ui.showNotification('good', `+${chosen.score} Performance`);
        else if (chosen.score < 0) this.ui.showNotification('bad', `${chosen.score} Performance`);

        if (this.state.score <= 0) {
          this.computerUI.hide();
          this.ui.showGameOver('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
          return;
        }

        this.advanceAfterComputerTask();
      });
    } else if (task.type === 'quiz') {
      this.computerUI.setTask(task, (correct) => {
        const score = correct ? task.scoreRight : task.scoreWrong;
        this.state.addScore(score);
        this.ui.updateHUD(this.state);
        if (correct) this.ui.showNotification('good', `Richtig! +${task.scoreRight}`);
        else this.ui.showNotification('bad', `Falsch! ${task.scoreWrong}`);

        if (this.state.score <= 0) {
          this.computerUI.hide();
          this.ui.showGameOver('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
          return;
        }

        this.advanceAfterComputerTask();
      });
    }
  }

  advanceAfterComputerTask() {
    if (this.questIdx >= this.quests.length) {
      this.processNext();
      return;
    }

    const next = this.quests[this.questIdx];

    if (next.location === 'computer') {
      this.questIdx++;
      setTimeout(() => this.executeComputerTask(next), 800);
    } else {
      if (next.type === 'dialog' && next.target) {
        const npcName = CHARACTERS[next.target]?.name || next.target;
        this.computerUI.showRightNotification(
          'NEUE NACHRICHT',
          `${npcName} möchte mit dir reden.\nSteh auf und geh zu ${npcName}.`
        );
      }
      this.processNext();
    }
  }

  playerStoodUp() {
    if (this.computerUI) this.computerUI.clearRightNotification();
  }

  doCutscene(q) {
    this.player.enabled = false;
    this.ui.showCutscene(q.title, q.subtitle, q.text, () => {
      this.player.enabled = true;
      this.processNext();
    });
  }

  doDialog(q) {
    if (q.target) {
      const npc = this.npcManager.getByCharId(q.target);
      if (npc) {
        npc.showQuestMarker();
        this.waitingForNPC = q.target;
        this.explorationMode = true;
        this.player.enabled = true;
        this.ui.showControlsHint();
        this.pendingQuest = q;
        return;
      }
    }

    this.player.enabled = false;
    this.ui.showDialog(q.speaker, q.lines, () => {
      this.player.enabled = true;
      this.checkExploration();
    });
  }

  doChoice(q) {
    this.player.enabled = false;
    this.ui.showChoices(q.prompt, q.choices, (chosen) => {
      this.state.addScore(chosen.score);
      if (chosen.flag) this.state.setFlag(chosen.flag);

      this.ui.showDialog('system', [chosen.response], () => {
        this.ui.updateHUD(this.state);
        if (chosen.score > 0) {
          this.ui.showNotification('good', `+${chosen.score} Performance`);
        } else if (chosen.score < 0) {
          this.ui.showNotification('bad', `${chosen.score} Performance`);
        }

        if (this.state.score <= 0) {
          this.ui.showGameOver('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
          return;
        }

        this.player.enabled = true;
        this.checkExploration();
      });
    });
  }

  doQuiz(q) {
    this.player.enabled = false;
    this.ui.showQuiz(q, (correct) => {
      const score = correct ? q.scoreRight : q.scoreWrong;
      this.state.addScore(score);
      this.ui.updateHUD(this.state);

      if (correct) {
        this.ui.showNotification('good', `Richtig! +${q.scoreRight}`);
      } else {
        this.ui.showNotification('bad', `Falsch! ${q.scoreWrong}`);
      }

      if (this.state.score <= 0) {
        this.ui.showGameOver('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
        return;
      }

      this.player.enabled = true;
      this.checkExploration();
    });
  }

  doDevapLoading() {
    this.player.enabled = false;
    this.ui.showLoadingBar(() => {
      this.player.enabled = true;
      this.processNext();
    });
  }

  doAbschluss() {
    this.player.enabled = false;
    const score = Math.round(this.state.score);
    const dept = DEPARTMENTS[this.state.currentDept];
    this.state.deptScores[dept.id] = score;
    this.state.totalScore += score;

    let grade, comment;
    if (score >= 80) { grade = 'HERVORRAGEND'; comment = 'Exzellente Leistung!'; }
    else if (score >= 60) { grade = 'GUT'; comment = 'Solide Arbeit.'; }
    else if (score >= 40) { grade = 'GENÜGEND'; comment = 'Ausbaufähig, aber bestanden.'; }
    else { grade = 'UNGENÜGEND'; comment = 'Das muss besser werden.'; }

    const pa = dept.pa ? CHARACTERS[dept.pa]?.name || dept.pa : 'HR';

    this.ui.showCutscene(
      `${dept.id} ABSCHLUSS`,
      grade,
      `${pa}: "${comment}"\n\nDein Performance-Score: ${score}/100\nBewertung: ${grade}\n\n${score < 30 ? 'Du hast gerade so überlebt...' : 'Weiter gehts!'}`,
      () => {
        this.state.score = 50;
        this.ui.updateHUD(this.state);
        this.player.enabled = true;
        if (this.computerUI) this.computerUI.reset();
        this.processNext();
      }
    );
  }

  doSprachQuizzes() {
    this.player.enabled = false;
    const quizzes = this.state.hasFlag('sprach_french') ? FRENCH_QUIZZES : ENGLISH_QUIZZES;
    let idx = 0;

    const nextQuiz = () => {
      if (idx >= quizzes.length) {
        this.player.enabled = true;
        this.processNext();
        return;
      }
      const q = quizzes[idx];
      idx++;
      this.ui.showQuiz({
        title: this.state.hasFlag('sprach_french') ? 'FRANÇAIS' : 'ENGLISH',
        question: q.q,
        options: q.options,
        scoreRight: 8,
        scoreWrong: -3,
      }, (correct) => {
        const pts = correct ? 8 : -3;
        this.state.addScore(pts);
        this.ui.updateHUD(this.state);
        this.ui.showNotification(correct ? 'good' : 'bad', correct ? `+8` : `-3`);
        setTimeout(nextQuiz, 800);
      });
    };
    nextQuiz();
  }

  doWunschQuests() {
    const sub = getWunschSubQuests(this.state.playerName, this.state.flags);
    if (sub.length > 0) {
      this.quests.splice(this.questIdx, 0, ...sub);
    }
    this.processNext();
  }

  doVictory() {
    this.player.enabled = false;
    let summary = 'DEINE ERGEBNISSE:\n\n';
    let total = 0;
    let count = 0;
    for (const [dept, score] of Object.entries(this.state.deptScores)) {
      summary += `${dept}: ${score}/100\n`;
      total += score;
      count++;
    }
    const avg = count > 0 ? Math.round(total / count) : 0;
    summary += `\nDurchschnitt: ${avg}/100`;

    let title;
    if (avg >= 80) title = 'DER IT-PROFI';
    else if (avg >= 60) title = 'DER SOLIDE INFORMATIKER';
    else if (avg >= 40) title = 'DER ÜBERLEBENDE';
    else title = 'DER GLÜCKSPILZ';

    this.ui.showCutscene('GRATULATION!', title, summary, () => {
      this.ui.showGameOver(`Lehre abgeschlossen! Durchschnitt: ${avg}/100 — ${title}`);
    });
  }

  triggerNPCInteraction(charId) {
    if (this.waitingForNPC === charId && this.pendingQuest) {
      const q = this.pendingQuest;
      this.waitingForNPC = null;
      this.pendingQuest = null;
      this.explorationMode = false;
      this.ui.hideControlsHint();
      this.ui.hideInteractionPrompt();

      const npc = this.npcManager.getByCharId(charId);
      if (npc) npc.hideQuestMarker();

      this.player.enabled = false;
      this.ui.showDialog(q.speaker, q.lines, () => {
        this.player.enabled = true;
        this.checkExploration();
      });
      return true;
    }
    return false;
  }

  checkExploration() {
    if (this.questIdx < this.quests.length) {
      const next = this.quests[this.questIdx];
      if (next.target) {
        this.processNext();
      } else {
        this.processNext();
      }
    } else {
      this.processNext();
    }
  }
}
