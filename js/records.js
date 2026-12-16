// What the player has done, kept in this browser (localStorage): a top-10 board for each song at each level,
// and every play for the Stats tab. Nothing leaves the machine.

const BOARD_SIZE = 10, PLAYS_KEPT = 1000;

export class Records {
  constructor(store) { this.store = store; }

  get name() { return this.store.get('name', 'PLAYER'); }
  set name(v) { this.store.set('name', String(v || 'PLAYER').slice(0, 12)); }

  /** A song's board at a level. A song whose charts were remade by other rules (song.json chartsVersion) has new ones. */
  key(def, level) { return `board.${def.id}${def.chartsVersion ? `@${def.chartsVersion}` : ''}.${level}`; }
  board(def, level) { return this.store.get(this.key(def, level), []); }
  best(def, level) { return this.board(def, level)[0] ?? null; }
  plays() { return this.store.get('plays', []); }

  /** One finished play. Returns its place on the song's board (1-10), or 0 (failed, or not high enough). */
  add(def, level, r, secs) {
    const at = Date.now();
    const plays = this.plays();
    plays.push({ id: def.id, title: def.title, level, score: r.score, acc: r.accuracy, bonus: r.bonus, grade: r.grade, lamp: r.lamp, failed: r.failed,
      fail: r.failMode, stray: r.stray, combo: r.maxCombo, counts: r.counts, secs: Math.round(secs), at });
    if (plays.length > PLAYS_KEPT) plays.splice(0, plays.length - PLAYS_KEPT);
    this.store.set('plays', plays);
    if (r.failed) return 0;
    const board = this.board(def, level);
    const entry = { name: this.name, score: r.score, acc: r.accuracy, bonus: r.bonus, grade: r.grade, lamp: r.lamp, combo: r.maxCombo, fail: r.failMode, stray: r.stray, at };
    board.push(entry);
    board.sort((a, b) => b.score - a.score || a.at - b.at);
    board.length = Math.min(board.length, BOARD_SIZE);
    this.store.set(this.key(def, level), board);
    return board.indexOf(entry) + 1;
  }

  /** Totals over every play, for the Stats tab. */
  totals() {
    const plays = this.plays(), t = { plays: plays.length, clears: 0, fails: 0, secs: 0, best: 0, notes: 0,
      j: { marvelous: 0, perfect: 0, great: 0, good: 0, miss: 0 }, grades: {}, lamps: { mfc: 0, pfc: 0, fc: 0 }, songs: new Map() };
    for (const p of plays) {
      t.secs += p.secs || 0;
      if (p.failed) t.fails++; else t.clears++;
      t.best = Math.max(t.best, p.combo || 0);
      for (const k of Object.keys(t.j)) { t.j[k] += p.counts?.[k] ?? 0; if (k !== 'miss') t.notes += p.counts?.[k] ?? 0; }
      t.grades[p.grade] = (t.grades[p.grade] ?? 0) + 1;
      if (p.lamp) t.lamps[p.lamp]++;
      const s = t.songs.get(p.id) ?? { title: p.title, plays: 0, last: 0 };
      s.plays++; s.last = Math.max(s.last, p.at);
      t.songs.set(p.id, s);
    }
    return t;
  }

  clear() {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      const p = this.store.prefix ?? 'beatboxed.';
      if (k.startsWith(`${p}board.`) || k === `${p}plays`) localStorage.removeItem(k);
    }
  }
}

export const GRADES = ['AAA', 'AA', 'A', 'B', 'C', 'D', 'E'];
export const LAMP_SHORT = { mfc: 'MFC', pfc: 'PFC', fc: 'FC' };
