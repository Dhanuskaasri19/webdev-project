// ui.js - shared helpers (saving, sound, confetti) and the Progress and Worksheet pages.

const $ = (selector) => document.querySelector(selector);

// ---------- Saving in the browser (localStorage) ----------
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

  // Date like "2026-12-25", using the computer's own clock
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
  }
};

// ---------- Sound (made by the browser, no audio files needed) ----------
const Sound = {
  context: null,
  isOn() { return Store.read("tables:sound", true); },

  play(name) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!this.isOn() || !Audio) return;
    this.context = this.context || new Audio();
    const notes = {
      good: [523, 784],
      bad: [247, 196],
      win: [523, 659, 784, 1047]
    }[name];
    notes.forEach((frequency, i) => {
      const start = this.context.currentTime + i * 0.11;
      const tone = this.context.createOscillator();
      const volume = this.context.createGain();
      tone.type = "triangle";
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.18, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      tone.connect(volume).connect(this.context.destination);
      tone.start(start);
      tone.stop(start + 0.2);
    });
  }
};

function setUpSoundButton() {
  const button = $("#soundBtn");
  const show = () => {
    button.textContent = Sound.isOn() ? "🔊 On" : "🔇 Off";
    button.setAttribute("aria-label", Sound.isOn() ? "Turn sound off" : "Turn sound on");
  };
  button.addEventListener("click", () => {
    Store.write("tables:sound", !Sound.isOn());
    show();
    Sound.play("good");
  });
  show();
}

function confetti(pieces = 30) {
  const colours = ["#ffb52e", "#ff6b6b", "#14c2a8", "#6c4ce0", "#2f86e0"];
  for (let i = 0; i < pieces; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colours[i % colours.length];
    piece.style.animationDelay = `${Math.random() * 0.3}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 2000);
  }
}

// Draws the 19 table buttons. `selected` is a Set that the buttons change.
function makeTableButtons(container, selected, onChange) {
  container.innerHTML = "";
  Questions.ALL_TABLES.forEach((table) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tile";
    button.textContent = table;
    button.setAttribute("aria-pressed", selected.has(table));
    button.addEventListener("click", () => {
      if (selected.has(table)) selected.delete(table);
      else selected.add(table);
      button.setAttribute("aria-pressed", selected.has(table));
      onChange();
    });
    container.appendChild(button);
  });
}

// ---------- Progress page ----------
function setUpProgressPage() {
  const draw = () => {
    const stats = Store.stats();
    $("#pToday").textContent = Store.todayCount();
    $("#pStreak").textContent = Store.streak();
    $("#pBest").textContent = Store.best().speed60;

    const grid = $("#progressGrid");
    grid.innerHTML = "";
    Questions.ALL_TABLES.forEach((table) => {
      const data = stats[table];
      let level = "none";
      let face = "🌰";
      let note = "Not tried";
      if (data && data.asked) {
        const percent = Math.round((data.correct / data.asked) * 100);
        level = percent >= 85 ? "high" : percent >= 60 ? "mid" : "low";
        face = { high: "🌻", mid: "🌿", low: "🌱" }[level];
        note = `${percent}% of ${data.asked}`;
      }
      const tile = document.createElement("a");
      tile.className = `garden level-${level}`;
      tile.href = `../index.html?table=${table}`;
      tile.innerHTML = `<span>${face}</span><strong>${table}</strong><span>${note}</span>`;
      grid.appendChild(tile);
    });
  };

  $("#resetBtn").addEventListener("click", () => {
    if (!confirm("Clear all your progress? This cannot be undone.")) return;
    try {
      localStorage.removeItem("tables:stats");
      localStorage.removeItem("tables:best");
    } catch {
      // Nothing was saved, so nothing to clear
    }
    draw();
  });
  draw();
}

// ---------- Worksheet page ----------
function setUpWorksheetPage() {
  const selected = new Set([2, 3, 4, 5]);
  let questions = [];

  const draw = () => {
    const showAnswers = $("#sheetAnswers").checked;
    const list = $("#sheetList");
    list.innerHTML = "";
    questions.forEach((q) => {
      const item = document.createElement("li");
      item.textContent = `${q.table} × ${q.times} = ${showAnswers ? q.answer : "______"}`;
      list.appendChild(item);
    });
    $("#sheetPrint").disabled = questions.length === 0;
  };

  const newQuestions = () => {
    const count = Number($("#sheetCount").value);
    questions = selected.size ? Questions.round([...selected], count) : [];
    draw();
  };

  makeTableButtons($("#sheetTables"), selected, newQuestions);
  $("#sheetCount").addEventListener("change", newQuestions);
  $("#sheetNew").addEventListener("click", newQuestions);
  $("#sheetAnswers").addEventListener("change", draw);
  $("#sheetPrint").addEventListener("click", () => window.print());
  newQuestions();
}

setUpSoundButton();
if (document.body.dataset.page === "progress") setUpProgressPage();
if (document.body.dataset.page === "worksheet") setUpWorksheetPage();
