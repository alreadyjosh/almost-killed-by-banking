// Shared helpers for quest pools (was triplicated as pickRandomTasks/pickRandomTickets).

export function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Draw `count` random items from a pool without repetition.
export function pickRandom(pool, count) {
  return shuffle(pool).slice(0, count);
}
