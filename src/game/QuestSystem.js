import { DEPARTMENTS } from '../data/departments.js';
import { CHARACTERS } from '../data/characters.js';
import { AIService } from './AIService.js';
import { getDISDQuests } from './quests/disd.js';
import { getCDANQuests } from './quests/cdan.js';
import { getDIACQuests } from './quests/diac.js';
import { getDIIAQuests } from './quests/diia.js';
import { getSPRACHQuests, FRENCH_QUIZZES, ENGLISH_QUIZZES } from './quests/sprach.js';
import { getDDPAQuests } from './quests/ddpa.js';
import { getWUNSCHQuests, getWunschSubQuests } from './quests/wunsch.js';

export class QuestSystem {
  constructor(state, ui, npcManager, player, computerUI, chatStore) {
    this.state = state;
    this.ui = ui;
    this.npcManager = npcManager;
    this.player = player;
    this.computerUI = computerUI;
    this.chatStore = chatStore;

    this.quests = [];
    this.questIdx = 0;
    this.waitingForNPC = null;
    this.waitingForDesk = false;
    this.explorationMode = false;
    this.onDeptComplete = null;
    this.activeTeamsQuest = null;

    // Hook vibe scoring globally so ANY Teams chat (even outside a quest) affects performance
    if (this.computerUI?.teamsPanel) {
      this.computerUI.teamsPanel.onVibeScore = (contactId, { vibeScore, vibeReason }) => {
        this.applyVibeScore(vibeScore, vibeReason, contactId);
      };
    }
  }

  applyVibeScore(vibeScore, vibeReason, contactId) {
    if (!vibeScore || this.isGameOver()) return;
    this.state.addScore(vibeScore);
    if (contactId && this.chatStore) {
      this.chatStore.addReputation(contactId, vibeScore);
      // Refresh Teams UI so star count updates immediately
      if (this.computerUI?.teamsPanel) {
        this.computerUI.teamsPanel.refreshSidebar();
        this.computerUI.teamsPanel.refreshChatHeader();
      }
    }
    this.ui.updateHUD(this.state);
    const reason = vibeReason ? ` — ${vibeReason}` : '';
    if (vibeScore > 0) this.ui.showNotification('good', `+${vibeScore}${reason}`);
    else this.ui.showNotification('bad', `${vibeScore}${reason}`);

    if (this.state.score <= 0) {
      this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
    }
  }

  // ===== Game-over guard =====
  // Single authoritative end-of-game path. Sets phase='gameover' (which the game loop
  // and keydown handlers in Game.js already gate on), nulls the Teams completion callback
  // so an in-flight AI reply can't resurrect progression, and shows the overlay.
  isGameOver() {
    return this.state.phase === 'gameover';
  }

  endGame(reason) {
    if (this.isGameOver()) return;
    this.state.phase = 'gameover';
    this.activeTeamsQuest = null;
    this.pendingAssignedTask = null;
    this.pendingComputerTask = null;
    this.waitingForDesk = false;
    if (this.computerUI?.teamsPanel) this.computerUI.teamsPanel.onQuestComplete = null;
    if (this.player) this.player.enabled = false;
    this.ui.showGameOver(reason);
  }

  // Applies a task's score + notification, runs the shared game-over check, then advances.
  // Consolidates the block that was duplicated across every executeComputerTask branch.
  finishComputerTask(score, notif) {
    if (this.isGameOver()) return;
    if (score) this.state.addScore(score);
    this.ui.updateHUD(this.state);
    if (notif) this.ui.showNotification(notif.kind, notif.text);
    if (this.state.score <= 0) {
      this.computerUI.hide();
      this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
      return;
    }
    this.advanceAfterComputerTask();
  }

  loadDepartment(deptIdx, onComplete) {
    this.state.currentDept = deptIdx;
    this.onDeptComplete = onComplete;
    // Clear all transient state-machine blockers so each department starts clean.
    this.pendingComputerTask = null;
    this.pendingAssignedTask = null;
    this.pendingQuest = null;
    this.waitingForDesk = false;
    this.waitingForNPC = null;
    this.explorationMode = false;
    this.activeTeamsQuest = null;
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
    if (this.isGameOver()) return;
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
      case 'assigned_task': this.doAssignedTask(q); break;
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

  executeComputerTask(task) {
    if (task.type === 'choice') {
      this.computerUI.setTask(task, (chosen) => {
        if (chosen.flag) this.state.setFlag(chosen.flag);
        const notif = chosen.score > 0
          ? { kind: 'good', text: `+${chosen.score} Performance` }
          : chosen.score < 0 ? { kind: 'bad', text: `${chosen.score} Performance` } : null;
        this.finishComputerTask(chosen.score, notif);
      });
      return;
    }

    if (task.type === 'quiz') {
      this.computerUI.setTask(task, (correct) => {
        const score = correct ? task.scoreRight : task.scoreWrong;
        const notif = correct
          ? { kind: 'good', text: `Richtig! +${task.scoreRight}` }
          : { kind: 'bad', text: `Falsch! ${task.scoreWrong}` };
        this.finishComputerTask(score, notif);
      });
      return;
    }

    if (task.type === 'text_reply') {
      // Inject a scoring function so the UI can call the backend
      const enriched = {
        ...task,
        playerName: this.state.playerName,
        scoreFn: async (text) => {
          const res = await AIService.scoreText({
            text,
            context: {
              taskType: 'ticket_reply',
              ticketContext: task.problemDescription || task.prompt || '',
              reporterName: task.reporterName || 'Kunde',
              playerName: this.state.playerName,
              rubric: task.scoringRubric || '',
              maxScore: task.maxScore ?? 15,
            },
          });
          return res;
        },
      };
      this.computerUI.setTask(enriched, (result) => {
        const score = result.score || 0;
        const notif = score > 0
          ? { kind: 'good', text: `+${score} — ${result.reasoning || ''}` }
          : score < 0 ? { kind: 'bad', text: `${score} — ${result.reasoning || ''}` }
          : { kind: 'neutral', text: result.reasoning || 'Neutral' };
        this.finishComputerTask(score, notif);
      });
      return;
    }

    if (task.type === 'match') {
      this.computerUI.setTask(task, (result) => {
        const score = result.score || 0;
        const msg = `${result.correct}/${result.total} korrekt`;
        const notif = score > 0
          ? { kind: 'good', text: `+${score} — ${msg}` }
          : score < 0 ? { kind: 'bad', text: `${score} — ${msg}` }
          : { kind: 'neutral', text: msg };
        this.finishComputerTask(score, notif);
      });
      return;
    }

    if (task.type === 'command') {
      this.computerUI.setTask(task, (result) => {
        const score = result.score || task.scoreOnRun || 10;
        this.finishComputerTask(score, { kind: 'good', text: `Befehl ausgeführt: +${score}` });
      });
      return;
    }
  }

  advanceAfterComputerTask() {
    if (this.isGameOver()) return;
    if (this.questIdx >= this.quests.length) {
      if (this.computerUI) this.computerUI.closeApp('left');
      this.processNext();
      return;
    }

    const next = this.quests[this.questIdx];

    if (next.location === 'computer') {
      this.questIdx++;
      setTimeout(() => this.executeComputerTask(next), 800);
    } else {
      // Task done, no immediate computer task next — close the app to prevent stale state
      if (this.computerUI) this.computerUI.closeApp('left');
      this.processNext();
    }
  }

  playerStoodUp() {
    if (this.computerUI) this.computerUI.clearRightNotification();
    // If a PC-bound task/feedback is in progress, the "Öffne <App>" / "Gib Feedback" objective
    // no longer reflects reality while standing — replace it with a "go back to the PC" hint.
    if (this.pendingAssignedTask || this.activeTeamsQuest || (this.computerUI && this.computerUI.pendingTask)) {
      this.ui.showObjective('Setz dich wieder an den PC, um weiterzumachen');
    }
  }

  doCutscene(q) {
    this.player.enabled = false;
    this.ui.showCutscene(q.title, q.subtitle, q.text, () => {
      this.player.enabled = true;
      this.processNext();
    });
  }

  doDialog(q) {
    const isNarrator = !q.speaker || ['system', '_narrator', 'narrator'].includes(q.speaker);
    const canUseTeams = q.viaTeams !== false
      && this.player.sitting
      && this.chatStore
      && !isNarrator
      && CHARACTERS[q.target || q.speaker];

    if (canUseTeams) {
      this.startTeamsDialog(q);
      return;
    }

    if (q.target) {
      const npc = this.npcManager.getByCharId(q.target);
      if (npc) {
        npc.showQuestMarker();
        this.waitingForNPC = q.target;
        this.explorationMode = true;
        this.player.enabled = true;
        this.ui.showControlsHint();
        const targetName = npc.data?.name || q.target;
        this.ui.showObjective(`Sprich mit ${targetName} — sie/er wartet auf dich`);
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

  startTeamsDialog(q) {
    if (!this.computerUI || !this.chatStore) return this.processNext();
    const contactId = q.target || q.speaker;
    const opening = Array.isArray(q.lines) ? q.lines.join('\n') : (q.lines || '...');
    const dept = DEPARTMENTS[this.state.currentDept];

    // Look ahead: absorb the next choice as Teams quick-reply chips ONLY when the dialog
    // explicitly opts in (q.absorbNextChoice) or the choice is tagged asQuickReply. This
    // prevents accidentally swallowing a work-scenario choice (which carries scripted
    // consequence text) that merely happens to follow a Teams dialog.
    const nextIdx = this.questIdx;
    const next = nextIdx < this.quests.length ? this.quests[nextIdx] : null;
    const optedIn = q.absorbNextChoice === true || (next && next.asQuickReply === true);
    const absorbable = optedIn && next && next.type === 'choice' && next.location !== 'computer' && !next.target;

    if (absorbable && !q.storylineGoal) {
      // Consume the choice quest — it becomes quick-reply chips inside Teams
      this.quests.splice(nextIdx, 1);
      this.activeTeamsQuest = q;
      this.computerUI.pushTeamsMessage({
        contactId,
        message: opening,
        context: {
          deptId: dept?.id,
          playerName: this.state.playerName,
          currentQuest: q.currentQuest || next.prompt || 'Chat',
        },
        onComplete: null,
        quickReplies: {
          choices: next.choices,
          onPick: (chosen) => this.onTeamsQuickReply(q, chosen),
        },
      });
      return;
    }

    // Broadcast Teams message (no storyline, no absorbable choice) — push and advance
    if (!q.storylineGoal) {
      this.computerUI.pushTeamsMessage({
        contactId,
        message: opening,
        context: {
          deptId: dept?.id,
          playerName: this.state.playerName,
          currentQuest: q.currentQuest || 'informelles Update',
        },
        onComplete: null,
      });
      // Longer delay — reading time proportional to message length, minimum 2.5s.
      // Defer the advance while the player has a Teams reply in flight, so the next quest
      // (which may push its own Teams context, e.g. an Abschluss) can't clobber currentContext
      // mid-send. Re-checks on a short timer until the reply resolves.
      const readTime = Math.max(2500, Math.min(8000, opening.length * 55));
      const advanceWhenIdle = () => {
        if (this.isGameOver()) return;
        if (this.computerUI?.teamsPanel?.isSending) {
          setTimeout(advanceWhenIdle, 500);
          return;
        }
        this.processNext();
      };
      setTimeout(advanceWhenIdle, readTime);
      return;
    }

    // Storyline quest: hold progression until AI signals quest complete
    this.activeTeamsQuest = q;
    this.computerUI.pushTeamsMessage({
      contactId,
      message: opening,
      context: {
        deptId: dept?.id,
        playerName: this.state.playerName,
        currentQuest: q.currentQuest || q.title || 'Teams-Gespräch',
        storylineGoal: q.storylineGoal,
        storylineComplete: true,
      },
      onComplete: (cid) => this.onTeamsDialogComplete(q, cid),
    });
  }

  onTeamsQuickReply(q, chosen) {
    if (this.isGameOver()) return;
    if (this.activeTeamsQuest !== q) return;
    this.activeTeamsQuest = null;

    this.state.addScore(chosen.score || 0);
    if (chosen.flag) this.state.setFlag(chosen.flag);
    // Absorbed choices that also carried their own completion scoring/flag (latent today,
    // but keep it correct): apply the dialog's on-complete effects too.
    if (typeof q.scoreOnComplete === 'number') this.state.addScore(q.scoreOnComplete);
    if (q.flagOnComplete) this.state.setFlag(q.flagOnComplete);
    // Quick-reply picks move per-NPC reputation too (parity with free-text vibe scoring).
    const repContact = q.target || q.speaker;
    if (chosen.score && repContact && this.chatStore) {
      this.chatStore.addReputation(repContact, chosen.score);
      this.computerUI?.teamsPanel?.refreshSidebar();
      this.computerUI?.teamsPanel?.refreshChatHeader();
    }
    this.ui.updateHUD(this.state);

    if (chosen.score > 0) this.ui.showNotification('good', `+${chosen.score} Performance`);
    else if (chosen.score < 0) this.ui.showNotification('bad', `${chosen.score} Performance`);

    if (this.state.score <= 0) {
      this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
      return;
    }
    this.processNext();
  }

  onTeamsDialogComplete(q, contactId) {
    if (this.isGameOver()) return;
    if (this.activeTeamsQuest !== q) return;
    this.activeTeamsQuest = null;

    if (typeof q.scoreOnComplete === 'number') {
      this.state.addScore(q.scoreOnComplete);
      this.ui.updateHUD(this.state);
    }
    if (q.flagOnComplete) this.state.setFlag(q.flagOnComplete);

    if (this.state.score <= 0) {
      this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
      return;
    }
    this.processNext();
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
          this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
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
        this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
        return;
      }

      this.player.enabled = true;
      this.checkExploration();
    });
  }

  doAssignedTask(q) {
    if (!this.computerUI || !this.chatStore) return this.processNext();
    if (!q.task) return this.processNext();

    // If player is not sitting yet, wait — this quest type only works at the PC
    if (!this.player.sitting) {
      // Prompt player to sit down
      this.ui.showObjective(`Setz dich an einen PC — du hast eine neue Aufgabe von ${CHARACTERS[q.assignedBy]?.name || q.assignedBy}`);
      // Re-check periodically
      this.pendingAssignedTask = q;
      return;
    }

    this.startAssignedTask(q);
  }

  startAssignedTask(q) {
    this.ui.hideObjective();
    this.pendingAssignedTask = null;
    const contactId = q.assignedBy;
    const dept = DEPARTMENTS[this.state.currentDept];
    const appName = getAppLabel(q.task.appType);
    const taskTitle = q.task.title || q.task.ticketSubject || 'Aufgabe';
    const ctxBase = {
      deptId: dept?.id,
      playerName: this.state.playerName,
    };

    // 1. Push the assignment message via Teams
    //    Context is EXPLICIT: task is not yet done — redirect player to the app if they try to chat.
    this.computerUI.pushTeamsMessage({
      contactId,
      message: q.assignMessage,
      context: {
        ...ctxBase,
        currentQuest: `AKTIVE TASK-ZUWEISUNG: "${taskTitle}". Der Lehrling MUSS ${appName} auf dem PC öffnen und die Aufgabe DORT machen. Er hat die Aufgabe noch NICHT gemacht. Wenn er dir in Teams schreibt bevor er die Aufgabe erledigt hat: verweise ihn freundlich aber klar auf ${appName} ("mach das zuerst in ${appName}, dann melde dich"). Akzeptiere KEINE Antwort/Text/Lösung hier in Teams als Aufgaben-Erfüllung — die Aufgabe muss in ${appName} passieren.`,
      },
    });

    // 2. Queue the task WITHOUT auto-opening the app (player must click icon)
    this.computerUI.setTask(q.task, (result) => this.onAssignedTaskComplete(q, result), { autoOpen: false });

    // 3. Show an objective HUD to signal which app to open
    this.ui.showObjective(`Öffne ${appName} auf dem PC — Task von ${CHARACTERS[contactId]?.name || contactId}`);
  }

  onAssignedTaskComplete(q, result) {
    if (this.isGameOver()) return;
    this.ui.hideObjective();
    // Apply task score (from choice/quiz/text_reply/match handlers)
    const taskScore = typeof result?.score === 'number'
      ? result.score
      : (result === true ? (q.task.scoreRight || 10) : (result === false ? (q.task.scoreWrong || -5) : 0));

    if (taskScore) {
      this.state.addScore(taskScore);
      if (taskScore > 0) this.ui.showNotification('good', `Task: +${taskScore}`);
      else this.ui.showNotification('bad', `Task: ${taskScore}`);
      this.ui.updateHUD(this.state);
    }

    if (this.state.score <= 0) {
      this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
      return;
    }

    // Close the app so player returns to desktop
    if (this.computerUI) this.computerUI.closeApp('left');

    // Push follow-up: assigned person asks for feedback via Teams
    const contactId = q.assignedBy;
    const dept = DEPARTMENTS[this.state.currentDept];
    setTimeout(() => {
      this.activeTeamsQuest = q; // reuse the existing Teams-quest mechanic
      this.computerUI.pushTeamsMessage({
        contactId,
        message: q.feedbackPromptMessage || `Und? Fertig? Gib mir kurz Feedback wie's gelaufen ist.`,
        context: {
          deptId: dept?.id,
          playerName: this.state.playerName,
          currentQuest: `Feedback zur Aufgabe: ${q.task.title || q.task.ticketSubject || 'Aufgabe'}`,
          storylineGoal: q.feedbackGoal || 'Der Lehrling gibt konkretes Feedback zur abgeschlossenen Aufgabe.',
          storylineComplete: true,
        },
        onComplete: () => this.onAssignedFeedbackApproved(q, contactId),
      });
      // Open the right-monitor Teams window so player sees it
      if (this.computerUI) this.computerUI.openTeams();
      this.ui.showObjective(`Gib ${CHARACTERS[contactId]?.name || contactId} Feedback via Teams`);
    }, 900);
  }

  onAssignedFeedbackApproved(q, contactId) {
    if (this.isGameOver()) return;
    if (this.activeTeamsQuest !== q) return;
    this.activeTeamsQuest = null;
    this.ui.hideObjective();

    const bonus = q.scoreOnFeedback ?? 5;
    if (bonus) {
      this.state.addScore(bonus);
      this.ui.showNotification('good', `+${bonus} — ${CHARACTERS[contactId]?.name || contactId} zufrieden`);
      this.ui.updateHUD(this.state);
    }

    if (this.state.score <= 0) {
      this.endGame('Deine Performance ist auf 0 gefallen. Du wurdest gekündigt.');
      return;
    }
    this.processNext();
  }

  playerSatDown() {
    if (this.waitingForDesk && this.pendingComputerTask) {
      this.waitingForDesk = false;
      const task = this.pendingComputerTask;
      this.pendingComputerTask = null;
      this.executeComputerTask(task);
      return;
    }
    // If there's a pending assigned_task that was blocked because player wasn't sitting, start it now
    if (this.pendingAssignedTask) {
      const q = this.pendingAssignedTask;
      this.pendingAssignedTask = null;
      this.startAssignedTask(q);
    }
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
    if (score >= 80) { grade = 'HERVORRAGEND'; comment = 'Exzellente Leistung! Ich bin richtig beeindruckt von dir.'; }
    else if (score >= 60) { grade = 'GUT'; comment = 'Solide Arbeit in diesem Semester. Weiter so.'; }
    else if (score >= 40) { grade = 'GENÜGEND'; comment = 'Ausbaufähig, aber du hast bestanden. Nimm dir die Kritik zu Herzen.'; }
    else { grade = 'UNGENÜGEND'; comment = 'Ehrlich gesagt: das war knapp. Nimm dir das nächste Semester ernst.'; }

    const paKey = dept.pa;
    const paName = paKey ? (CHARACTERS[paKey]?.name || paKey) : null;
    const advance = () => {
      this.state.score = 50;
      this.ui.updateHUD(this.state);
      this.ui.hideObjective();
      this.player.enabled = true;
      this.activeTeamsQuest = null;
      if (this.computerUI) this.computerUI.reset();
      this.processNext();
    };

    // If there's a PA and the player is sitting: send Teams msg and wait for acknowledgment
    if (paKey && this.player.sitting && this.chatStore && this.computerUI) {
      const message =
`${this.state.playerName}, hier dein Abschlussgespräch für ${dept.id}:

Performance: ${score}/100
Bewertung: ${grade}

${comment}

Gib mir kurz Bescheid wenn du bereit bist für's nächste Semester.`;

      this.activeTeamsQuest = { _isAbschluss: true };
      this.computerUI.pushTeamsMessage({
        contactId: paKey,
        message,
        context: {
          deptId: dept.id,
          playerName: this.state.playerName,
          currentQuest: `Abschlussgespräch ${dept.id}. Der Lehrling hat ${grade} (${score}/100).`,
          storylineGoal: `Der Lehrling muss sich melden — irgendein Feedback, Dank, "ok", "bereit", "danke", was auch immer. SEHR LENIENT — jede halbwegs vernünftige Reaktion akzeptieren und dann eine kurze warme Verabschiedung mit conversationDone=true. Falls er beleidigt: hart aber kurz reagieren und conversationDone=true.`,
          storylineComplete: true,
        },
        onComplete: () => advance(),
      });
      this.computerUI.openTeams();
      setTimeout(() => this.computerUI.teamsPanel.openContact(paKey), 400);
      this.ui.showObjective(`Antworte ${paName} auf das Abschlussgespräch`);
      return;
    }

    // Fallback: cutscene (no PA or player not sitting)
    this.ui.showCutscene(
      `${dept.id} ABSCHLUSS`,
      grade,
      `${paName || 'HR'}: "${comment}"\n\nDein Performance-Score: ${score}/100\nBewertung: ${grade}\n\n${score < 30 ? 'Du hast gerade so überlebt...' : 'Weiter gehts!'}`,
      () => advance()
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
      this.ui.hideObjective();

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
    // doDialog already routes target vs. non-target quests correctly, so there is nothing
    // to branch on here — just advance.
    this.processNext();
  }
}

function getAppLabel(appType) {
  const map = {
    ssms: 'SSMS',
    powerbi: 'Power BI',
    powerpoint: 'PowerPoint',
    tickets: 'Ticketsystem',
    email: 'Outlook',
    terminal: 'Terminal',
    devap: 'DEVAP',
    postman: 'Postman',
    avaloq: 'Avaloq',
  };
  return map[appType] || 'die richtige App';
}
