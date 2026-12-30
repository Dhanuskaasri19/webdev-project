// app.js - the game itself: Home, Drill and Results screens.

const PRACTICE_LENGTH = 10;
const SPEED_SECONDS = 60;

// Messages come from data/seed.json. These are used if the file cannot be read,
// for example when index.html is opened by double-clicking it.
let messages = {
  praise: ["Yes, you got it!", "Well done!", "That's right!", "Good thinking!"],
  kind: ["Not yet. Let's look at it together.", "Good try. Here is a picture to help."]
};
fetch("data/seed.json")
  .then((response) => response.json())
  .then((data) => { messages = data; })
  .catch(() => {});

const selected = new Set();
let answerMode = "choose";   // "choose" or "type"
let game = null;             // everything about the round being played

// ---------- Screens ----------
function showScreen(name) {
  ["home", "drill", "results"].forEach((id) => { $(`#${id}`).hidden = id !== name; });
  window.scrollTo({ top: 0, behavior: "instant" });
}

function showHome() {
  stopGame();
  $("#homeStreak").textContent = Store.streak();
  $("#homeToday").textContent = Store.todayCount();
  $("#homeBest").textContent = Store.best().speed60;
  showScreen("home");
}

// ---------- Starting and stopping ----------
function startGame(mode, questions) {
  if (!questions && selected.size === 0) {
    $("#pickWarning").hidden = false;
    $("#pickWarning").scrollIntoView({ block: "center" });
    return;
  }
  $("#pickWarning").hidden = true;
  stopGame();

  const tables = questions ? [...new Set(questions.map((q) => q.table))] : [...selected];
  game = {
    mode,                       // "practice" or "speed"
    tables,
    questions: questions || Questions.round(tables, mode === "speed" ? 50 : PRACTICE_LENGTH),
    index: 0,
    score: 0,
    right: 0,
    answered: 0,
    combo: 0,
    bestCombo: 0,
    missed: [],
    locked: false,
    retrying: false,
    timers: []
  };

  $("#score").textContent = 0;
  $("#meterFill").style.width = "0";
  $("#combo").hidden = true;
  showScreen("drill");

  if (mode === "speed") {
    const endTime = Date.now() + SPEED_SECONDS * 1000;
    const tick = () => {
      const left = Math.max(0, endTime - Date.now());
      $("#meterFill").style.width = `${(left / (SPEED_SECONDS * 1000)) * 100}%`;
      $("#meterLabel").textContent = `${Math.ceil(left / 1000)}s left`;
      if (left === 0) finishGame();
    };
    game.clock = setInterval(tick, 200);
    tick();
  }
  showQuestion();
}

function stopGame() {
  if (!game) return;
  clearInterval(game.clock);
  game.timers.forEach(clearTimeout);
  game = null;
}

function later(action, milliseconds) {
  game.timers.push(setTimeout(action, milliseconds));
}

// ---------- One question ----------
function showQuestion() {
  const q = game.questions[game.index];
  const typing = game.mode === "practice" && answerMode === "type";
  game.locked = false;
  game.solved = false;   // becomes true when this question is answered right
  game.advance = null;   // moves on to the next question (set when answered right)

  if (game.mode === "practice") {
    $("#meterFill").style.width = `${(game.index / game.questions.length) * 100}%`;
    $("#meterLabel").textContent = `${game.index + 1} / ${game.questions.length}`;
  }

  $("#question").textContent = `${q.table} × ${q.times} = ?`;
  $("#feedback").textContent = game.retrying ? "Your turn again!" : "You can do it!";
  $("#feedback").className = "bubble feedback";
  setMood($("#buddy"), "idle");
  window.scrollTo({ top: 0, behavior: "instant" });
  $("#questionCard").className = "card question-card";
  $("#help").hidden = true;
  $("#options").hidden = typing;
  $("#typeForm").hidden = !typing;
  $(".hint").hidden = typing;

  if (typing) {
    $("#typeInput").value = "";
    $("#typeInput").disabled = false;
    $("#typeInput").focus();
    return;
  }

  const box = $("#options");
  box.innerHTML = "";
  Questions.options(q).forEach((value, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.dataset.value = value;
    button.innerHTML = `<span class="key">${i + 1}</span>${value}`;
    button.addEventListener("click", () => answer(value, button));
    box.appendChild(button);
  });
}

function answer(value, button) {
  if (!game || game.locked) return;
  game.locked = true;

  const q = game.questions[game.index];
  const isRight = value === q.answer;

  // Only the first try counts for scores and progress
  if (!game.retrying) {
    game.answered++;
    Store.record(q.table, isRight);
    if (isRight) game.right++;
    else game.missed.push(q);
  }

  document.querySelectorAll(".option").forEach((option) => {
    option.disabled = true;
    // In practice, keep the answer hidden after a mistake so the child can work it out
    if (Number(option.dataset.value) === q.answer && (isRight || game.mode === "speed")) {
      option.classList.add("right");
    }
  });
  if (button && !isRight) button.classList.add("chosen-wrong");
  $("#typeInput").disabled = true;

  $("#questionCard").classList.add(isRight ? "correct" : "wrong");
  $("#feedback").className = `bubble feedback ${isRight ? "good" : "bad"}`;
  setMood($("#buddy"), isRight ? "cheer" : "try");
  Sound.play(isRight ? "good" : "bad");

  if (isRight) whenRight(q);
  else whenWrong(q);
}

function whenRight(q) {
  if (!game.retrying) {
    game.combo++;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    // Speed round: every 3 in a row raises the points, up to 3 per answer
    const points = game.mode === "speed" ? Math.min(3, 1 + Math.floor((game.combo - 1) / 3)) : 1;
    game.score += points;
  }
  $("#score").textContent = game.score;
  $("#question").textContent = `${q.table} × ${q.times} = ${q.answer}`;
  $("#feedback").textContent = Questions.pick(messages.praise);
  showCombo();
  if (game.combo > 0 && game.combo % 5 === 0) confetti();
  game.solved = true;

  // Practice round with sound on: say the whole sum aloud, then go to the next question.
  // The speed round stays quick, so it does not talk.
  if (game.mode === "practice" && Sound.isOn() && "speechSynthesis" in window) {
    const current = game;
    let moved = false;
    game.advance = () => {
      if (moved || game !== current) return;
      moved = true;
      nextQuestion();
    };
    later(game.advance, 4000); // in case the browser never says it has finished talking
    readQuestion();
    return;
  }
  later(nextQuestion, game.mode === "speed" ? 350 : 1100);
}

function whenWrong(q) {
  game.combo = 0;
  showCombo();

  if (game.mode === "speed") {
    $("#feedback").textContent = `Nearly! It is ${q.answer}`;
    later(nextQuestion, 900);
    return;
  }
  $("#feedback").textContent = Questions.pick(messages.kind);
  showPicture(q);
}

function showCombo() {
  const combo = $("#combo");
  combo.hidden = game.combo < 2;
  combo.textContent = `${game.combo} in a row`;
}

function nextQuestion() {
  game.retrying = false;
  game.index++;
  if (game.index >= game.questions.length) {
    if (game.mode === "practice") return finishGame();
    game.questions = game.questions.concat(Questions.round(game.tables, 50));
  }
  showQuestion();
}

// ---------- Picture help: "7 groups of 8 dots" ----------
function showPicture(q) {
  $("#helpTitle").textContent = `${q.table} × ${q.times} means ${q.table} groups of ${q.times}`;
  const picture = $("#picture");
  picture.innerHTML = "";
  let counted = 0;

  for (let i = 0; i < q.table; i++) {
    const group = document.createElement("button");
    group.type = "button";
    group.className = "group";
    group.setAttribute("aria-label", `Group of ${q.times}`);
    group.innerHTML = `<span class="dots">${'<span class="dot"></span>'.repeat(q.times)}</span><span class="count"></span>`;
    group.addEventListener("click", () => {
      if (group.classList.contains("counted")) return;
      counted++;
      group.classList.add("counted");
      group.querySelector(".count").textContent = counted * q.times;
    });
    picture.appendChild(group);
  }

  $("#help").hidden = false;
  $("#retryBtn").focus({ preventScroll: true });
}

function countForMe() {
  const groups = [...document.querySelectorAll(".group:not(.counted)")];
  groups.forEach((group, i) => {
    later(() => { if (group.isConnected) group.click(); }, i * 400);
  });
}

// ---------- Results ----------
function finishGame() {
  const finished = game;
  stopGame();

  const { mode, right, answered, score, bestCombo, missed, tables } = finished;
  const percent = answered ? Math.round((right / answered) * 100) : 0;
  const stars = percent >= 90 ? 3 : percent >= 70 ? 2 : percent >= 40 ? 1 : 0;

  let newBest = false;
  if (mode === "speed") {
    const best = Store.best();
    if (score > best.speed60) {
      best.speed60 = score;
      Store.write("tables:best", best);
      newBest = true;
    }
  }

  $("#stars").innerHTML = [1, 2, 3].map((n) => `<span class="${n <= stars ? "on" : ""}">★</span>`).join("");
  $("#stars").setAttribute("aria-label", `${stars} out of 3 stars`);
  $("#resultTitle").textContent = newBest ? "New best score!"
    : ["Keep practising!", "Good start!", "Great work!", "Amazing!"][stars];
  $("#resultText").textContent = `You got ${right} of ${answered} right on the first try.`;
  $("#resultStats").innerHTML = `
    <div class="stat stat-butter"><strong>${score}</strong><span>points</span></div>
    <div class="stat stat-lilac"><strong>${percent}%</strong><span>correct</span></div>
    <div class="stat stat-peach"><strong>${bestCombo}</strong><span>best combo</span></div>`;

  const unique = [...new Map(missed.map((q) => [`${q.table}x${q.times}`, q])).values()];
  $("#missedBox").hidden = unique.length === 0;
  $("#replayBtn").hidden = unique.length === 0;
  $("#missedList").innerHTML = unique.map((q) => `<li>${q.table} × ${q.times} = ${q.answer}</li>`).join("");

  $("#replayBtn").onclick = () => startGame("practice", Questions.shuffle(unique));
  $("#againBtn").onclick = () => {
    selected.clear();
    tables.forEach((t) => selected.add(t));
    drawTables();
    startGame(mode);
  };

  showScreen("results");
  setMood($("#resultBuddy"), stars >= 2 || newBest ? "cheer" : "try");
  if (stars >= 2 || newBest) {
    confetti(80);
    Sound.play("win");
  }
}

// ---------- Home screen buttons ----------
function drawTables() {
  makeTableButtons($("#tableGrid"), selected, showPicked);
  showPicked();
}

// Keeps the summary line, level cards and bottom bar in step with the choice
function showPicked() {
  const list = [...selected].sort((x, y) => x - y);
  if (list.length) $("#pickWarning").hidden = true;
  $("#pickedText").textContent = list.length ? `Chosen: ${list.join(", ")}` : "No tables chosen yet.";
  $("#dock").hidden = list.length === 0;
  $("#dockText").textContent = list.length === 1 ? `Table of ${list[0]}` : `${list.length} tables`;

  document.querySelectorAll(".level").forEach((card) => {
    const [from, to] = card.dataset.range.split("-").map(Number);
    const exact = list.length === to - from + 1 && list[0] === from && list[list.length - 1] === to;
    card.setAttribute("aria-pressed", exact);
  });
}

function practiseTable(table) {
  selected.clear();
  selected.add(table);
  drawTables();
  startGame("practice");
}

function setUpHome() {
  // A link like index.html?table=7 (from the Progress page) pre-selects that table
  const fromLink = Number(new URLSearchParams(location.search).get("table"));
  if (Questions.ALL_TABLES.includes(fromLink)) selected.add(fromLink);
  drawTables();

  document.querySelectorAll("[data-range]").forEach((button) => {
    button.addEventListener("click", () => {
      selected.clear();
      if (button.dataset.range !== "none") {
        const [from, to] = button.dataset.range.split("-").map(Number);
        for (let t = from; t <= to; t++) selected.add(t);
      }
      drawTables();
    });
  });

  document.querySelectorAll("[data-answer]").forEach((button) => {
    button.addEventListener("click", () => {
      answerMode = button.dataset.answer;
      document.querySelectorAll("[data-answer]").forEach((other) => {
        other.setAttribute("aria-pressed", other === button);
      });
    });
  });

  // Table of the day: the table you are weakest at.
  // If nothing is tried yet, it is a new table each day.
  const weakest = Store.weakestTable();
  const today = weakest || Questions.tableOfDay();
  const multiples = [1, 2, 3, 4, 5].map((n) => today * n).join(", ") + " …";
  $("#dayTitle").textContent = `Table of ${today}`;
  $("#dayLine").textContent = weakest ? `Needs practice: ${multiples}` : multiples;
  $("#dayBtn").addEventListener("click", () => practiseTable(today));

  $("#practiceBtn").addEventListener("click", () => startGame("practice"));
  $("#speedBtn").addEventListener("click", () => startGame("speed"));
  $("#dockPractice").addEventListener("click", () => startGame("practice"));
  $("#dockSpeed").addEventListener("click", () => startGame("speed"));
}

// ---------- Drill screen buttons and keyboard ----------
$("#quitBtn").addEventListener("click", showHome);
$("#homeBtn").addEventListener("click", showHome);
$("#retryBtn").addEventListener("click", () => {
  game.retrying = true;
  showQuestion();
});
$("#skipBtn").addEventListener("click", nextQuestion);
$("#countBtn").addEventListener("click", countForMe);

$("#typeForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("#typeInput").value.trim();
  if (/^\d+$/.test(text)) answer(Number(text));
});

document.addEventListener("keydown", (event) => {
  if (!game || event.target === $("#typeInput") || event.ctrlKey || event.metaKey || event.altKey) return;
  const button = document.querySelectorAll(".option")[Number(event.key) - 1];
  if (button && !$("#options").hidden) button.click();
});

// ---------- Read the question aloud (Web Speech API) ----------
function readQuestion() {
  if (!game) return;
  const q = game.questions[game.index];
  // After a right answer, say the answer too. Before that, say only the question.
  const words = game.solved ? `${q.table} times ${q.times} is ${q.answer}` : `${q.table} times ${q.times}`;
  speechSynthesis.cancel(); // stop anything still being read
  const speech = new SpeechSynthesisUtterance(words);
  speech.rate = 0.85; // a little slower for children
  if (game.advance) speech.onend = game.advance; // go to the next question when finished talking
  speechSynthesis.speak(speech);
}

if ("speechSynthesis" in window) {
  $("#speakBtn").addEventListener("click", readQuestion);
  document.addEventListener("keydown", (event) => {
    const typing = event.target === $("#typeInput");
    if (event.key.toLowerCase() === "r" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) readQuestion();
  });
} else {
  $("#speakBtn").hidden = true; // this browser cannot talk
}

setUpHome();
showHome();