// questions.js - makes the questions and the wrong answers. No screen code here.
const Questions = {
  // All the tables a child can choose: 2 to 20
  ALL_TABLES: Array.from({ length: 19 }, (_, i) => i + 2),

  shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },

  pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  },

  // Make `count` questions from the chosen tables (times 1 to 10),
  // without repeating a question until all of them have been used.
  round(tables, count) {
    const pool = [];
    tables.forEach((table) => {
      for (let times = 1; times <= 10; times++) {
        pool.push({ table, times, answer: table * times });
      }
    });
    let result = [];
    while (result.length < count) result = result.concat(this.shuffle(pool));
    return result.slice(0, count);
  },

  // Four choices: the right answer and three mistakes children really make
  options({ table, times, answer }) {
    // Swapping digits only makes sense when the answer does not end in 0
    const swapped = answer % 10 === 0 ? 0 : Number(String(answer).split("").reverse().join(""));
    const mistakes = [
      table * (times - 1),   // one group too few
      table * (times + 1),   // one group too many
      (table - 1) * times,   // used the table before
      (table + 1) * times,   // used the table after
      table + times,         // added instead of multiplied
      swapped,               // digits the wrong way round
      answer + 1,
      answer - 1,
      answer + 10
    ];
    const wrong = [...new Set(mistakes)].filter((n) => n > 0 && n !== answer);
    const chosen = this.shuffle(wrong).slice(0, 3);
    for (let extra = 2; chosen.length < 3; extra++) {
      if (!chosen.includes(answer + extra)) chosen.push(answer + extra);
    }
    return this.shuffle([answer, ...chosen]);
  },

  // The same table all day, a new one tomorrow
  tableOfDay(date = new Date()) {
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    return this.ALL_TABLES[dayNumber % this.ALL_TABLES.length];
  }
};
