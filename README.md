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
- [x] Tables page, and a worksheet page that makes practice questions with or without answers
- [x] Keys 1 to 4 pick an answer
- [x] Table of the day (changes every day)
- [x] Mascot "Dhanu" shows different moods for right and wrong answers
- [ ] Voice reading of the question (planned)
- [ ] Printable certificate and parent/teacher report (planned)

## Tech Stack
HTML5 (semantic tags), CSS3 (Grid, Flexbox, custom properties, transitions, animations, media queries, print styles) and vanilla JavaScript (ES6+, classic scripts). Browser features used: localStorage, Web Audio API (sounds) and IntersectionObserver. No frameworks and no libraries.

## Screenshots
| Home | Progress |
|---|---|
| ![Home screen](assets/images/home.png) | ![Progress page](assets/images/progress.png) |

| Mobile (375px) | Drill with picture help |
|---|---|
| ![Home on a phone](assets/images/mobile.png) | ![Drill screen after a wrong answer](assets/images/drill.png) |

Worksheet print sample (answers hidden): [docs/worksheet-sample.pdf](docs/worksheet-sample.pdf)

## Folder Structure
```text
webdev-project/
  index.html          Home, Drill and Results screens
  pages/              tables.html, progress.html, worksheet.html
  css/                style.css (look), responsive.css (screen sizes and print)
  js/                 questions.js (makes questions)
                      storage.js (saves progress in localStorage)
                      ui.js (sound, mascot, confetti, other pages)
                      app.js (the game)
                      home.js (home screen)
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

## API Used
None. The app reads one local file, `data/seed.json`, for its praise and kind messages. If the file cannot be read, built-in messages are used.

## Known Limitations
- Progress is stored in the browser's localStorage. It is not synced across devices and is lost if the browser data is cleared.
- The game works without internet once the home page has loaded. Opening the Tables, Progress and Worksheet pages needs internet, because they are separate pages.
- "Table of the day" changes every day. It does not yet choose the table the child is weakest at.
- A worksheet is printed with the browser's Print command (Ctrl+P). The Tables page has its own Print button.
- Voice reading, a certificate and a teacher report are not built yet.

## AI Tool Usage Declaration
- **Tool:** Claude (Anthropic AI assistant).
- **Parts:** Claude helped plan the project, write the HTML, CSS and JavaScript, and explain the code to me. Some commits list Claude as co-author.
- **What I did myself:** set up Git, GitHub, Netlify and Vercel; moved the saving code into `js/storage.js`; fixed the page paths; decided to remove the print button from the worksheet page; tested on a phone and in two browsers; and wrote and checked this README and the proposal.
- I have read the code and I can explain it. I did not copy code from any other source or template.

## Acknowledgements
- Font: Baloo 2, SIL Open Font License (`assets/fonts/license.txt`)
- Mascot images `dhanu-*` in `assets/images`: downloaded from Google Images (original website not recorded). Not drawn by me.