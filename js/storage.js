// storage.js - saves and reads progress in localStorage. No screen code here.

const Store = {
  read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  },

  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Saving is blocked (private window). The game still works.
    }
  },

  // Date like "2026-12-26", using the computer's own clock
  dayKey(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const two = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  },

  stats() { return this.read("tables:stats", {}); },
  best() { return this.read("tables:best", { speed60: 0, streakDays: 0, lastPracticed: "" }); },

  // Remember one answer: for the table, for today, and for the streak
  record(table, wasRight) {
    const stats = this.stats();
    const today = this.dayKey();
    [String(table), today].forEach((key) => {
      stats[key] = stats[key] || { asked: 0, correct: 0 };
      stats[key].asked++;
      if (wasRight) stats[key].correct++;
    });
    this.write("tables:stats", stats);

    const best = this.best();
    if (best.lastPracticed !== today) {
      best.streakDays = best.lastPracticed === this.dayKey(-1) ? best.streakDays + 1 : 1;
      best.lastPracticed = today;
      this.write("tables:best", best);
    }
  },

  todayCount() {
    const day = this.stats()[this.dayKey()];
    return day ? day.asked : 0;
  },

  // A streak is lost if a whole day was missed
  streak() {
    const best = this.best();
    const alive = best.lastPracticed === this.dayKey() || best.lastPracticed === this.dayKey(-1);
    return alive ? best.streakDays : 0;
  },

  // The table with the lowest score, but only if it is not perfect and has 3 or more answers.
  // Gives 0 when there is no such table yet.
  weakestTable() {
    const stats = this.stats();
    let weakest = 0;
    let lowest = 100;
    Object.keys(stats).forEach((key) => {
      if (!/^\d+$/.test(key)) return; // skip the day entries like "2026-12-26"
      const data = stats[key];
      if (data.asked < 3) return;
      const percent = (data.correct / data.asked) * 100;
      if (percent < lowest) {
        lowest = percent;
        weakest = Number(key);
      }
    });
    return weakest;
  },

  // Totals for all tables together: answers, correct answers, tables tried, tables mastered
  totals() {
    const stats = this.stats();
    const result = { asked: 0, correct: 0, tried: 0, mastered: 0 };
    Object.keys(stats).forEach((key) => {
      if (!/^\d+$/.test(key)) return; // skip the day entries
      const data = stats[key];
      if (!data.asked) return;
      result.asked += data.asked;
      result.correct += data.correct;
      result.tried++;
      if (data.correct / data.asked >= 0.85) result.mastered++;
    });
    return result;
  }
};