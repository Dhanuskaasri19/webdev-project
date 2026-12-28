# Multiplication Table Trainer

A website where children practise the 2 to 20 times tables. It has picture help after every answer, a 60-second speed round, progress tracking and practice worksheets. Category: Education. It works without internet after the page has loaded.

## Live links
- Netlify (main): https://multiplicationtable-trainer.netlify.app/
- Vercel (backup): https://webdev-project-nine-black.vercel.app/

## Team
| Name | Register number | Role |
|------|-----------------|------|
| Dhanuskaasri P G | 25bcs016 | Planning, coding, testing and deployment |

## Features
- Choose any tables from 2 to 20
- Practice round (10 questions) with 4 options or a typed answer
- Wrong options are based on common mistakes
- Picture explanation with groups of dots, and "Try it again"
- 60-second speed round with combo points and sound
- Results screen that replays the missed questions
- Progress page with today's count, streak, personal best and a ring for each table
- Tables page, and a worksheet page that makes practice questions with or without answers
- Mascot "Dhanu" shows different moods for right and wrong answers

## Folder structure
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
  docs/               proposal.md, wireframes
  netlify.toml        Netlify settings
  vercel.json         Vercel settings
```

## How to run
Open the folder in VS Code and use the Live Server extension on `index.html`. No installation or build step is needed.

## Technology
HTML5, CSS3 and vanilla JavaScript only. No frameworks or libraries.

Progress is saved in the browser with localStorage:
- `tables:stats` - questions asked and correct, for each table and each day
- `tables:best` - best speed score, streak days and last practice day
- `tables:sound` - sound on or off

## Fonts and images
- Font: Baloo 2, SIL Open Font License (`assets/fonts/license.txt`)
- Mascot images `dhanu-*`: FILL IN (who made them and how)
- Mascot images `dhanu-*`: downloaded from Google Images (original website: FILL IN). Not drawn by me.
## Declaration
I used Claude, an AI assistant, to help plan the project and to write and explain the code. I have read the code and I can explain it. The Baloo 2 font is credited above. I did not copy code from any other source.