# Multiplication Table Trainer

> Web Development Project | Batch 2025–28

A website where children practise the 2 to 20 times tables, with picture help after every answer, a 60-second speed round, progress tracking and practice worksheets. Category: Education.

## Live Demo
- Netlify (main): https://multiplicationtable-trainer.netlify.app/
- Vercel (backup): https://webdev-project-nine-black.vercel.app/

## Team
| Name | Register number | Role |
|------|-----------------|------|
| Dhanuskaasri P G | 25bcs016 | Planning, coding, testing and deployment |

## Problem Statement
Children learn the times tables by repeating them aloud, but they often do not know which tables they get wrong. Many practice apps are full of adverts and distractions. This app gives schoolchildren a calm, colourful place to practise, shows a picture of why an answer is right, and tracks which tables need more work.

## Features
- [x] Choose any tables from 2 to 20
- [x] Practice round of 10 questions, with 4 options or a typed answer
- [x] Wrong options based on common mistakes (one group too few or too many, adjacent table, digits swapped)
- [x] Picture explanation with groups of dots, and a "Try it again" button
- [x] 60-second speed round with combo points and sound
- [x] Results screen that replays only the missed questions
- [x] Progress page: questions answered today, practice streak, personal best and a ring for each table
- [x] Tables page, and a worksheet page: type your answers in the boxes, press Check my answers to see what is right, or print the sheet with only the questions or with the answers
- [x] Keys 1 to 4 pick an answer
- [x] Table of the day: the table the child is weakest at (a new table each day until something is practised)
- [x] Mascot "Dhanu" shows different moods for right and wrong answers
- [x] Voice reading of the question (Hear it button, or press R), using the Web Speech API. After a right answer in practice, it also says the full sum, for example "6 times 7 is 42", before the next question
- [x] Printable certificate-style progress card
- [x] Report page for parents and teachers (totals, table by table, last 7 days, one suggestion) that can be printed

## Tech Stack
HTML5 (semantic tags), CSS3 (Grid, Flexbox, custom properties, transitions, animations, media queries, print styles) and vanilla JavaScript (ES6+, classic scripts). Browser features used: localStorage, Web Audio API (sounds), Web Speech API (reads the question aloud) and IntersectionObserver. No frameworks and no libraries.

## Screenshots
| Home | Progress |
|---|---|
| ![Home screen](assets/images/home.png) | ![Progress page](assets/images/progress.png) |

| Mobile (375px) | Drill with picture help |
|---|---|
| ![Home on a phone](assets/images/mobile.png) | ![Drill screen after a wrong answer](assets/images/drill.png) |

| Progress card | Report for parents and teachers |
|---|---|
| ![Printable progress card](assets/images/card.png) | ![Parent and teacher report](assets/images/report.png) |

Worksheet print sample (answers hidden): [docs/worksheet-sample.pdf](docs/worksheet-sample.pdf)

## Folder Structure
```text
webdev-project/
  index.html          Home, Drill and Results screens
  pages/              tables.html, progress.html, worksheet.html,
                      card.html (progress card), report.html (parent report)
  css/                style.css (look), responsive.css (screen sizes and print)
  js/                 questions.js (makes questions)
                      storage.js (saves progress in localStorage)
                      ui.js (sound, mascot, confetti, other pages)
                      app.js (the game)
                      home.js (home screen)
                      report.js (progress card and report pages)
  assets/             images, icons, fonts
  data/seed.json      praise and kind messages
  docs/               proposal.md, worksheet-sample.pdf
  netlify.toml        Netlify settings
  vercel.json         Vercel settings
```

## How to Run Locally
1. `git clone https://github.com/Dhanuskaasri19/webdev-project.git`
2. Open the folder in VS Code and open `index.html` with Live Server (right-click, then Open with Live Server).

No installation or build step is needed.

## Data Stored in the Browser
- `tables:stats`: questions asked and correct, for each table and each day
- `tables:best`: best speed score, streak days and last practice day
- `tables:sound`: sound on or off
- `tables:name`: the name typed on the progress card

## API Used
None. The app reads one local file, `data/seed.json`, for its praise and kind messages. If the file cannot be read, built-in messages are used.

## Known Limitations
- Progress is stored in the browser's localStorage. It is not synced across devices and is lost if the browser data is cleared.
- The game works without internet once the home page has loaded. Opening the Tables, Progress and Worksheet pages needs internet, because they are separate pages.
- "Table of the day" needs at least 3 answers on a table before it can call it the weakest. Until then it picks a new table each day.
- The worksheet has two print buttons (questions only, or with answers). They open the browser's print window, so the paper size and margins are set there. The Tables page has its own Print button. Answers typed on the worksheet are not saved if the page is closed.
- Voice reading depends on the voices installed in the browser. If the browser cannot speak, the "Hear it" button is hidden. The report only shows practice saved in the same browser, so it cannot be opened on another device.

## AI Tool Usage Declaration
- **Tool:** Claude (Anthropic AI assistant).
- **Parts:** Claude helped plan the project, write the HTML, CSS and JavaScript (including the voice reading, the typed-answer worksheet, progress card and report page), and explain the code to me. Some commits list Claude as co-author.
- **What I did myself:** set up Git, GitHub, Netlify and Vercel; moved the saving code into `js/storage.js`; fixed the page paths; decided the worksheet should let me type answers and print with or without answers; tested on a phone and in two browsers; and wrote and checked this README and the proposal.
- I have read the code and I can explain it. I did not copy code from any other source or template.

## Acknowledgements
- Font: Baloo 2, SIL Open Font License (`assets/fonts/license.txt`)
- Mascot images `dhanu-*` in `assets/images`: downloaded from Google Images (original website not recorded). Not drawn by me.