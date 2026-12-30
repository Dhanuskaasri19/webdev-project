// ui.js - shared helpers (saving, sound, confetti) and the Progress and Worksheet pages.

const $ = (selector) => document.querySelector(selector);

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
  let checked = false; // true after "Check my answers", so one sheet is counted only once

  // Shows the sheet with boxes to type in, or with the answers filled in
  const showView = () => {
    const showAnswers = $("#sheetAnswers").checked;
    $("#sheet").classList.toggle("answers-on", showAnswers);
    $("#sheetActions").hidden = showAnswers;
  };

  // Draws the questions. Every line has a box to type in and its answer (hidden until needed)
  const draw = () => {
    const list = $("#sheetList");
    list.innerHTML = "";
    checked = false;
    $("#sheetScore").textContent = "______";
    $("#sheetResult").textContent = "";

    questions.forEach((q) => {
      const item = document.createElement("li");
      item.innerHTML = `<span class="sum">${q.table} × ${q.times} =</span> ` +
        `<input class="sheet-input" type="text" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Answer for ${q.table} times ${q.times}"> ` +
        `<span class="mark"></span><span class="print-answer">${q.answer}</span>`;
      list.appendChild(item);
    });
    showView();
  };

  const newQuestions = () => {
    const count = Number($("#sheetCount").value);
    questions = selected.size ? Questions.round([...selected], count) : [];
    draw();
  };

  // Marks every answer, shows the score and saves the result in the progress
  const check = () => {
    if (checked) return;
    if (!questions.length) {
      $("#sheetResult").textContent = "Choose at least one table first.";
      return;
    }
    const inputs = [...document.querySelectorAll(".sheet-input")];
    let right = 0;
    let blank = 0;
    inputs.forEach((input, i) => {
      const q = questions[i];
      const mark = input.parentElement.querySelector(".mark");
      const text = input.value.trim();
      input.readOnly = true;
      if (text === "") {
        blank++;
        mark.textContent = `(${q.answer})`;
        mark.className = "mark blank";
        return;
      }
      const isRight = /^\d+$/.test(text) && Number(text) === q.answer;
      Store.record(q.table, isRight);
      if (isRight) {
        right++;
        mark.textContent = "✓";
        mark.className = "mark good";
      } else {
        mark.textContent = `✗ ${q.answer}`;
        mark.className = "mark bad";
      }
    });
    checked = true;

    const answered = inputs.length - blank;
    $("#sheetScore").textContent = `${right} / ${questions.length}`;
    $("#sheetResult").textContent = blank
      ? `You got ${right} right out of ${answered} answered. ${blank} left blank.`
      : `You got ${right} out of ${questions.length} right!`;
    if (right === questions.length) {
      confetti(80);
      Sound.play("win");
    }
  };

  // Prints the sheet with only the questions, or with the answers filled in.
  // The page goes back to normal when the print window closes.
  const printSheet = (withAnswers) => {
    const sheet = $("#sheet");
    const before = sheet.className;
    sheet.classList.toggle("answers-on", withAnswers);
    sheet.classList.toggle("questions-only", !withAnswers);
    window.addEventListener("afterprint", () => { sheet.className = before; }, { once: true });
    window.print();
  };

  makeTableButtons($("#sheetTables"), selected, newQuestions);
  $("#sheetCount").addEventListener("change", newQuestions);
  $("#sheetNew").addEventListener("click", newQuestions);
  $("#sheetAnswers").addEventListener("change", showView);
  $("#sheetCheck").addEventListener("click", check);
  $("#sheetClear").addEventListener("click", () => {
    draw();
    const first = document.querySelector(".sheet-input");
    if (first) first.focus();
  });
  $("#printQuestions").addEventListener("click", () => printSheet(false));
  $("#printAnswers").addEventListener("click", () => printSheet(true));

  // Enter jumps to the next box, so a child can type without using the mouse
  $("#sheetList").addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !event.target.classList.contains("sheet-input")) return;
    event.preventDefault();
    const boxes = [...document.querySelectorAll(".sheet-input")];
    const next = boxes[boxes.indexOf(event.target) + 1];
    if (next) next.focus();
    else $("#sheetCheck").focus();
  });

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