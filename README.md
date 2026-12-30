# Tasks

A customizable, offline-first task planner that installs on phone or desktop. No accounts, no tracking, and your data stays in your browser.

**Live:** https://task.notalive.in

## Features

- Daily routine with your own sections, times and weekdays
- Streaks: star the tasks that must be done for a day to count
- Weekly timetable and subject revision checklists
- Custom lists and roadmaps
- Weekly and monthly reviews
- Month-by-month goals
- AMOLED, dark and light themes, with accent colours, fonts and liquid glass
- JSON backup with import (replace or merge)

## Install

Open the site, then:

- **Android (Brave or Chrome):** menu → Add to Home screen → Install
- **Desktop (Chrome, Edge or Brave):** use the install icon in the address bar

After the first visit it works offline.

## Your data

Everything is saved in your browser's local storage. The app has no server-side storage and sends your data nowhere.

- Clearing site data erases your planner, so export a backup regularly.
- Backup files are not encrypted. Keep them private.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Updating

After changing any file, bump `VERSION` in `sw.js` (for example `tasks-v1` to `tasks-v2`) so installed apps offer a reload.

## Built with

Plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.
