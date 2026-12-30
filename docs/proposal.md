# Project proposal: Multiplication Table Trainer

**Category:** Education
****Internet needed:** Only to open the site. The game works offline once the home page has loaded:** No, after the page has loaded
**Team:** Dhanuskaasri P G (register number 25bcs016)

## Problem
Children learn tables by repeating them aloud, but they often do not know which facts they get wrong. Many practice apps also distract them with adverts and animations.

## Target user
Schoolchildren aged about 7 to 12, on a phone or a school computer. Parents and teachers can use the worksheets.

## Features
**Must have**
1. Choose any tables from 2 to 20
2. Practice round with 4 options or a typed answer
3. Wrong options based on real mistakes
4. Picture explanation (7 groups of 8 dots) and "Try it again"
5. 60-second speed round with combo points and sound
6. Results with replay of missed questions
7. Progress grid, today's count, streak and personal best
8. Worksheet with or without answers

**Good to have**
- Table of the day (included)
- Keys 1 to 4 (included)
- Voice reading, certificate, teacher report (later)

**Out of scope**
- Login, database, sharing progress between devices

## Screens
Home, Drill and Results are sections of `index.html`. Progress, Tables and Worksheet are in `pages/`.

## Data model (localStorage)
- `tables:stats`: `{ "7": { "asked": 40, "correct": 33 }, "2026-12-25": { "asked": 20, "correct": 18 } }`
- `tables:best`: `{ "speed60": 24, "streakDays": 5, "lastPracticed": "2026-12-25" }`
- `tables:sound`: `true` or `false`

## API used
None. The app reads one local file, `data/seed.json`, for its messages.

## Task split
Dhanuskaasri P G (25bcs016): planning, coding, testing and deployment.

## Risks
| Risk | Plan |
| --- | --- |
| Only two days | Finish must-have features first |
| Browser data is cleared | Tell users that progress stays on this device |
| Pages look different in different browsers | Test in Chrome and Firefox |
