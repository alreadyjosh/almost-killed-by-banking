export class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.playerName = 'Lehrling';
    this.currentDept = 0;
    this.score = 50;
    this.totalScore = 0;
    this.flags = {};
    this.deptScores = {};
    this.phase = 'title';
    this.teamsAllowsDialogs = true;
  }

  addScore(amount) {
    this.score += amount;
    this.score = Math.max(0, Math.min(100, this.score));
  }

  setFlag(key, value = true) {
    this.flags[key] = value;
  }

  hasFlag(key) {
    return !!this.flags[key];
  }
}
