# KOR 101 · Wellesley Online Textbook — AI Practice site

Live site: https://plainmanzal.github.io/korean101/
KOR 201 site (same structure, AI practice only): https://github.com/plainmanzal/korean201

There is no server and no Python: every page is a static HTML/JavaScript file served by GitHub Pages.
The only back-end piece is a small **Google Apps Script** (`apps-script/Code.gs`) that saves student work to Google Drive.

## Files

| File | What it is |
|---|---|
| `index.html`, `syllabus.html`, `textbook.html`, `assignment.html` | Course pages (content from the course Google Site) |
| `ai-practice.html` | Hub page listing the AI practice lessons |
| `lesson-1-1.html`, `lesson-6-3.html` | Interactive lesson workbooks (self-contained: all code, styles and audio are inside each file) |
| `lesson-1-1-v2.html` | Redirect to `lesson-1-1.html` (old link) |
| `pronunciation.html` + `assets/pron*.js` | Pronunciation Lab (browser speech recognition + sound-by-sound scoring) |
| `assets/site.css` | Shared styles for the course pages |
| `apps-script/Code.gs` | Google Apps Script web app that receives submissions and progress reports |

## How student data flows

1. **Practice progress** — each lesson page keeps the student's answers in the browser (`localStorage`).
   When a student types their name in the bar at the top, the page also sends a summary
   (activities finished, score, mistake types) to the Apps Script about every 30 seconds and when they leave the page.
2. **Assignments (A-5 / B-5)** — the recording (base64 audio) and typed sentences are POSTed to the same Apps Script.
3. **The Apps Script** (deployed as a web app, "Execute as: Me", "Who has access: Anyone") writes to the
   Google Drive folder **"AI Assignment Submissions"**:
   - one subfolder per course · lesson · task (e.g. `KOR 101 · Lesson 6-3 · Task A`) with the audio file and a `.txt` of the sentences
   - the **Submissions log** Google Sheet:
     - tab **Assignment Log** — one row per submission, with links to the recording
     - tab **Practice log** — one row per student per lesson, updated live

Each lesson page points at the web app with `const SUBMIT_URL = "…/exec"` and `const SUBMIT_CODE = "KOR101"`.

## Updating

- **New or revised lesson:** add the HTML file, set `SUBMIT_URL`, and add it to `ai-practice.html`.
- **Changing the Apps Script:** edit it at script.google.com, then *Deploy → Manage deployments → Edit → New version*
  (keeps the same URL, so the pages don't need to change).
