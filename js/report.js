// report.js - the progress card (certificate) page and the parent/teacher report page.
// These pages only read what storage.js saved. They never change any progress.

// Same levels as the Progress page: 85% or more is mastered
function levelName(percent) {
  if (percent >= 85) return "Mastered";
  if (percent >= 60) return "Nearly there";
  return "Keep going";
}

// ---------- Progress card (certificate) ----------
function setUpCardPage() {
  const totals = Store.totals();
  const nameBox = $("#childName");
  nameBox.value = Store.read("tables:name", "");

  // Show the typed name on the card and remember it for next time
  const showName = () => {
    const name = nameBox.value.trim();
    $("#certName").textContent = name || "Your name here";
    Store.write("tables:name", name);
  };
  nameBox.addEventListener("input", showName);

  $("#certAnswered").textContent = totals.asked;
  $("#certMastered").textContent = totals.mastered;
  $("#certStreak").textContent = Store.streak();
  $("#certSpeed").textContent = Store.best().speed60;
  $("#certDate").textContent = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  $("#printBtn").addEventListener("click", () => window.print());
  showName();
}

// ---------- Report for parents and teachers ----------
function setUpReportPage() {
  const stats = Store.stats();
  const totals = Store.totals();
  const best = Store.best();
  const name = Store.read("tables:name", "");

  $("#reportTitle").textContent = name ? `Report for ${name}` : "Practice report";
  $("#rAnswered").textContent = totals.asked;
  $("#rAccuracy").textContent = totals.asked ? `${Math.round((totals.correct / totals.asked) * 100)}%` : "-";
  $("#rTried").textContent = totals.tried;
  $("#rMastered").textContent = totals.mastered;
  $("#rStreak").textContent = Store.streak();
  $("#rSpeed").textContent = best.speed60;
  $("#rLast").textContent = best.lastPracticed || "Not yet";

  // The last 7 days, newest first
  const dayRows = $("#dayRows");
  dayRows.innerHTML = "";
  for (let back = 0; back < 7; back++) {
    const key = Store.dayKey(-back);
    const data = stats[key];
    const asked = data ? data.asked : 0;
    const right = asked ? `${Math.round((data.correct / data.asked) * 100)}%` : "-";
    const row = document.createElement("tr");
    row.innerHTML = `<td>${back === 0 ? "Today" : key}</td><td>${asked}</td><td>${right}</td>`;
    dayRows.appendChild(row);
  }

  // One row for each table that was tried
  const tableRows = $("#tableRows");
  tableRows.innerHTML = "";
  const untried = [];
  Questions.ALL_TABLES.forEach((table) => {
    const data = stats[table];
    if (!data || !data.asked) {
      untried.push(table);
      return;
    }
    const percent = Math.round((data.correct / data.asked) * 100);
    const row = document.createElement("tr");
    row.innerHTML = `<td>${table}</td><td>${data.asked}</td><td>${percent}%</td><td>${levelName(percent)}</td>`;
    tableRows.appendChild(row);
  });
  $("#untried").textContent = untried.length ? `Not tried yet: ${untried.join(", ")}` : "Every table has been tried.";

  // One simple suggestion
  const weakest = Store.weakestTable();
  if (weakest) {
    $("#advice").textContent = `Suggestion: practise the ${weakest} table next. It has the lowest score.`;
  } else if (totals.asked) {
    $("#advice").textContent = "Suggestion: keep practising a little every day.";
  } else {
    $("#advice").textContent = "Nothing to show yet. Play a round first.";
  }

  $("#printBtn").addEventListener("click", () => window.print());
}

if (document.body.dataset.page === "card") setUpCardPage();
if (document.body.dataset.page === "report") setUpReportPage();