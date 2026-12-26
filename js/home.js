// home.js - the interactive parts of the home page: dot grid and scroll effects.

const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Dot grid: shows a × b as rows of dots ----------
const lab = { a: 6, b: 7, demo: null };

for (let row = 1; row <= 12; row++) {
  for (let col = 1; col <= 12; col++) {
    const dot = document.createElement("span");
    dot.dataset.row = row;
    dot.dataset.col = col;
    $("#labGrid").appendChild(dot);
  }
}

function showLab(a, b) {
  lab.a = a;
  lab.b = b;
  $("#labA").textContent = a;
  $("#labB").textContent = b;
  $("#labAnswer").textContent = a * b;
  $("#labWords").textContent = `${a} ${a === 1 ? "row" : "rows"} of ${b} ${b === 1 ? "dot" : "dots"}`;
  document.querySelectorAll("#labGrid span").forEach((dot) => {
    dot.classList.toggle("on", dot.dataset.row <= a && Number(dot.dataset.col) <= b);
  });
  // The game starts at the 2 table
  $("#labPractise").textContent = `Practise the ${Math.max(a, 2)} table`;
}

// The grid plays by itself until the child touches it
function stopDemo() {
  clearInterval(lab.demo);
  lab.demo = null;
}

["pointerover", "pointerdown"].forEach((type) => {
  $("#labGrid").addEventListener(type, (event) => {
    const { row, col } = event.target.dataset;
    if (!row) return;
    stopDemo();
    showLab(Number(row), Number(col));
  });
});

$("#labPractise").addEventListener("click", () => practiseTable(Math.max(lab.a, 2)));

showLab(6, 7);
if (!calm) {
  lab.demo = setInterval(() => {
    if (document.hidden || $("#home").hidden) return;
    const random = () => 2 + Math.floor(Math.random() * 11);   // 2 to 12
    showLab(random(), random());
  }, 2200);
}

// ---------- Sections slide in as you scroll to them ----------
if (!calm && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("waiting");
      watcher.unobserve(entry.target);
    });
  }, { threshold: 0.08 });

  document.querySelectorAll("[data-reveal]").forEach((section) => {
    if (section.getBoundingClientRect().top < window.innerHeight) return;
    section.classList.add("waiting");
    watcher.observe(section);
  });
}
