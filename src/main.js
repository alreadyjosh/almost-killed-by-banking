import { Game } from './game/Game.js';
import { DEPARTMENTS } from './data/departments.js';

const game = new Game();
window.__game = game;

function ensureStarted(name = 'DevTester') {
  if (game.state.phase === 'title' || game.state.phase === 'nameInput') {
    game.ui.hideTitle();
    game.ui.hideNameInput();
    game.state.playerName = name;
    game.startGame();
    return true;
  }
  return false;
}

function resolveIndex(target) {
  if (typeof target === 'number') return target;
  if (typeof target === 'string') {
    const upper = target.toUpperCase();
    const byId = DEPARTMENTS.findIndex(d => d.id === upper);
    if (byId !== -1) return byId;
    const semMatch = upper.match(/^S(\d)$/);
    if (semMatch) return parseInt(semMatch[1], 10) - 1;
  }
  return -1;
}

window.dev = {
  list() {
    console.table(DEPARTMENTS.map((d, i) => ({
      idx: i,
      shortcut: `s${i + 1}`,
      id: d.id,
      name: d.name,
      year: d.year,
      semester: d.sem,
      pa: d.pa || '—',
    })));
    console.log('%cUsage: dev.goto(0..7) or dev.goto("DISD") or dev.goto("s3")', 'color:#4488ff');
    console.log('%cAlso: dev.next(), dev.setScore(80), dev.state(), dev.help()', 'color:#4488ff');
  },

  goto(target) {
    const idx = resolveIndex(target);
    if (idx < 0 || idx >= DEPARTMENTS.length) {
      console.warn(`[dev] Unknown target "${target}". Use dev.list() to see all.`);
      return;
    }
    ensureStarted();
    game.state.score = 50;
    game.loadDepartment(idx);
    const d = DEPARTMENTS[idx];
    console.log(`%c[dev] → Semester ${d.sem} (${d.id} — ${d.name})`, 'color:#44ff44');
  },

  next() {
    const idx = (game.state.currentDept ?? -1) + 1;
    if (idx >= DEPARTMENTS.length) {
      console.warn('[dev] Already at last semester.');
      return;
    }
    this.goto(idx);
  },

  prev() {
    const idx = (game.state.currentDept ?? 1) - 1;
    if (idx < 0) {
      console.warn('[dev] Already at first semester.');
      return;
    }
    this.goto(idx);
  },

  setScore(n) {
    game.state.score = Math.max(0, Math.min(100, n));
    game.ui.updateHUD(game.state);
    console.log(`[dev] Score set to ${game.state.score}`);
  },

  passCurrent() {
    this.setScore(85);
    console.log('[dev] Score set to 85 — you\'ll pass the Abschlussgespräch.');
  },

  state() {
    const s = game.state;
    console.log({
      phase: s.phase,
      player: s.playerName,
      currentDept: s.currentDept,
      currentDeptId: DEPARTMENTS[s.currentDept]?.id,
      score: s.score,
      flags: s.flags,
      deptScores: s.deptScores,
    });
    return s;
  },

  setName(name) {
    game.state.playerName = name;
    console.log(`[dev] Name set to ${name}`);
  },

  teleport(x, z) {
    if (!game.player) return console.warn('[dev] No player yet.');
    game.player.position.set(x, 0, z);
    game.player.mesh.position.copy(game.player.position);
  },

  help() {
    console.log('%c=== DEV CONSOLE ===', 'color:#ff8844;font-weight:bold');
    console.log('%cdev.list()             ', 'color:#4488ff', '— show all semesters');
    console.log('%cdev.goto(idx|id|"s3")  ', 'color:#4488ff', '— jump to semester');
    console.log('%cdev.next() / dev.prev()', 'color:#4488ff', '— navigate semesters');
    console.log('%cdev.setScore(n)        ', 'color:#4488ff', '— set performance (0-100)');
    console.log('%cdev.passCurrent()      ', 'color:#4488ff', '— guarantee current Abschluss pass');
    console.log('%cdev.setName("Xy")      ', 'color:#4488ff', '— rename player');
    console.log('%cdev.teleport(x, z)     ', 'color:#4488ff', '— teleport player');
    console.log('%cdev.state()            ', 'color:#4488ff', '— inspect state');
    console.log('%cwindow.__game          ', 'color:#4488ff', '— full game instance');
  },
};

console.log('%c🏦 Almost Killed by Banking — Dev Mode', 'color:#ff4444;font-size:14px;font-weight:bold');
console.log('%cType %cdev.help()%c for commands.', 'color:#aaa', 'color:#44ff44', 'color:#aaa');
