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
    button.textContent = Sound.isOn() ? "Sound on" : "Sound off";
    button.classList.toggle("off", !Sound.isOn());
    button.setAttribute("aria-label", Sound.isOn() ? "Turn sound off" : "Turn sound on");
  };
  button.addEventListener("click", () => {
    Store.write("tables:sound", !Sound.isOn());
    show();
    Sound.play("good");
  });
  show();
}

// ---------- Dhanu, the mascot ----------
// One bear for each mood, and CSS shows the right one:
// "hello" tongue out (front screen only), "idle" waiting,
// "cheer" star eyes (right answer), "try" sad (wrong answer).
// The paths start from this script, so they work from the pages folder too.
const picture = (file) => new URL(`../assets/images/${file}`, document.currentScript.src).href;
const MASCOT = `
<img class="hello-face" src="${picture("dhanu-wink.png")}" alt="">
<img class="calm-face" src="${picture("dhanu-calm.svg")}" alt="">
<img class="stars-face" src="${picture("dhanu-stars.png")}" alt="">
<img class="sad-face" src="${picture("dhanu-sad.svg")}" alt="">`;

// mood is "hello", "idle", "cheer" or "try"
function setMood(element, mood) {
  element.dataset.mood = "";
  void element.offsetWidth;   // lets the same animation play again
  element.dataset.mood = mood;
}

document.querySelectorAll("[data-mascot]").forEach((element) => {
  element.innerHTML = MASCOT;
  setMood(element, element.dataset.start || "idle");
});

// ---------- A small bounce when a button is tapped ----------
document.addEventListener("click", (event) => {
  const button = event.target.closest("button, .btn");
  if (!button) return;
  button.classList.remove("boing");
  void button.offsetWidth;
  button.classList.add("boing");
  button.addEventListener("animationend", () => button.classList.remove("boing"), { once: true });
}, true);

function confetti(pieces = 30) {
  const colours = ["#6ee58a", "#c3a6ff", "#ff9fd6", "#ffd23f", "#6fd0ff"];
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
      let percent = 0;
      let note = "Not tried";
      if (data && data.asked) {
        percent = Math.round((data.correct / data.asked) * 100);
        level = percent >= 85 ? "high" : percent >= 60 ? "mid" : "low";
        note = `${percent}% of ${data.asked}`;
      }
      const tile = document.createElement("a");
      tile.className = `garden level-${level}`;
      tile.href = `../index.html?table=${table}`;
      tile.innerHTML = `<span class="ring" style="--percent:${percent}"><strong>${table}</strong></span><span>${note}</span>`;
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
  newQuestions();
}

// ---------- Tables page: 1 to 20, up to x 12, then x 20 with Show more ----------
function setUpTablesPage() {
  const list = $("#tableList");
  const picker = $("#tablePicker");
  const hideButton = $("#hideBtn");
  const numbers = Array.from({ length: 20 }, (_, i) => i + 1);

  numbers.forEach((table) => {
    const card = document.createElement("section");
    card.className = "times-card";
    card.dataset.table = table;
    const rows = numbers.map((n) =>
      `<li${n > 12 ? ' class="extra"' : ""}>${table} × ${n} = <button type="button" class="ans">${table * n}</button></li>`
    ).join("");
    // The game starts at the 2 table, so table 1 has no practise link
    const link = table > 1
      ? `<a class="chip no-print" href="../index.html?table=${table}">Practise</a>`
      : "";
    const more = `<button type="button" class="chip more-btn no-print" aria-expanded="false">Show more</button>`;
    card.innerHTML = `<h2>Table of ${table}</h2><ul>${rows}</ul><div class="card-actions">${more}${link}</div>`;
    list.appendChild(card);
  });

  // "All" plus one button for each table
  ["All", ...numbers].forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = choice;
    button.setAttribute("aria-pressed", choice === "All");
    button.addEventListener("click", () => {
      picker.querySelectorAll("button").forEach((other) => {
        other.setAttribute("aria-pressed", other === button);
      });
      list.querySelectorAll(".times-card").forEach((card) => {
        card.hidden = choice !== "All" && Number(card.dataset.table) !== choice;
      });
      list.classList.toggle("solo", choice !== "All");
    });
    picker.appendChild(button);
  });

  // Self test: hide every answer, then tap one to check it
  hideButton.addEventListener("click", () => {
    const hide = list.classList.toggle("hide-answers");
    hideButton.setAttribute("aria-pressed", hide);
    hideButton.textContent = hide ? "Show answers" : "Hide answers";
    list.querySelectorAll(".ans.shown").forEach((answer) => answer.classList.remove("shown"));
  });
  list.addEventListener("click", (event) => {
    if (event.target.classList.contains("ans")) event.target.classList.add("shown");
    if (event.target.classList.contains("more-btn")) {
      const open = event.target.closest(".times-card").classList.toggle("open");
      event.target.textContent = open ? "Show less" : "Show more";
      event.target.setAttribute("aria-expanded", open);
    }
  });

  $("#tablesPrint").addEventListener("click", () => window.print());
}

setUpSoundButton();
if (document.body.dataset.page === "tables") setUpTablesPage();
if (document.body.dataset.page === "progress") setUpProgressPage();
if (document.body.dataset.page === "worksheet") setUpWorksheetPage();
