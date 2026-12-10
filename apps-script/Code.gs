/**
 * KOR101 assignment inbox
 * Receives submissions from the AI Practice pages (A-5 / B-5 assignments)
 * and saves them into the teachers' Google Drive folder.
 *
 * What it creates inside the folder:
 *   KOR 101 · Lesson 1-1 · Task B/        ← one subfolder per lesson + task
 *       KOR101_1-1_B_Maria_Gomez_2026-12-04_143012.webm   (the recording)
 *       KOR101_1-1_B_Maria_Gomez_2026-12-04_143012.txt    (name + typed sentences)
 *   Submissions log (Google Sheet)         ← one row per submission, with links
 *       tab "Practice log"                 ← one row per student per lesson: activities finished,
 *                                            score, and the kinds of mistakes they make (updated live)
 */

// ====== SETTINGS ======
const FOLDER_ID   = "1vUCPwc6xcrNokD9jrDE9IZkxA829QsEh"; // teachers' folder
const SUBMIT_CODE = "KOR101";                            // must match SUBMIT_CODE in the lesson page
const TIMEZONE    = "America/New_York";
const LOG_NAME    = "Submissions log";
// ======================

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const p = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    if (p.code !== SUBMIT_CODE) return reply({ ok: false, error: "bad-code" });
    if (p.type === "progress") return reply(saveProgress(p));
    if (!p.name || !p.lesson || !p.task || !Array.isArray(p.audios) || !p.audios.length) {
      return reply({ ok: false, error: "missing" });
    }

    // The page may send the same submission twice (once normally, once as a fallback).
    // Skip an exact repeat of the same send id.
    const cache = CacheService.getScriptCache();
    if (p.sid && cache.get("sid:" + p.sid)) return reply({ ok: true, duplicate: true });

    const root = DriveApp.getFolderById(FOLDER_ID);
    const sub = getOrMakeFolder(root, `${p.course || "KOR 101"} · Lesson ${p.lesson} · Task ${p.task}`);

    const when = new Date();
    const stamp = Utilities.formatDate(when, TIMEZONE, "yyyy-MM-dd_HHmmss");
    const who = String(p.name).trim().replace(/[\\/:*?"<>|#%]+/g, "").replace(/\s+/g, "_").slice(0, 60) || "student";
    const base = `${String(p.course || "KOR101").replace(/\s+/g, "")}_${p.lesson}_${p.task}_${who}_${stamp}`;

    // recordings
    const links = [];
    p.audios.forEach((a, i) => {
      const mime = a.mime || "audio/webm";
      const name = base + (p.audios.length > 1 ? `_${i + 1}` : "") + "." + extOf(mime);
      const blob = Utilities.newBlob(Utilities.base64Decode(a.data || ""), mime, name);
      links.push(sub.createFile(blob).getUrl());
    });

    // typed sentences (Option 1) — always save a small text file so each recording has a label
    const sents = (p.sentences || []).filter(s => s && String(s).trim());
    const txt = [
      `${p.course || "KOR 101"} · Lesson ${p.lesson} · Task ${p.task}`,
      `Name: ${p.name}`,
      `Submitted: ${Utilities.formatDate(when, TIMEZONE, "yyyy-MM-dd HH:mm")} (${TIMEZONE})`,
      `Method: ${p.method || ""}`,
      "",
      sents.length ? sents.map((s, i) => `${i + 1}. ${s}`).join("\n") : "(Recorded on phone and uploaded; no typed sentences.)",
      ""
    ].join("\n");
    sub.createFile(base + ".txt", txt, MimeType.PLAIN_TEXT);

    // log row
    logSheet(root).appendRow([
      when, p.name, p.lesson, p.task, p.method || "", sents.join(" / "), links.join("\n"), sub.getUrl()
    ]);

    if (p.sid) cache.put("sid:" + p.sid, "1", 21600); // remember for 6 hours
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: "server" });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

// Visiting the web app URL in a browser shows this — handy to check it is running.
function doGet() {
  return ContentService.createTextOutput("KOR101 submission inbox is running.");
}

// Run this once from the editor (▶ Run) to grant permissions and check the folder.
function setup() {
  const root = DriveApp.getFolderById(FOLDER_ID);
  logSheet(root);
  console.log("OK — saving to folder: " + root.getName() + "  " + root.getUrl());
}

/* ---------- Practice log: one row per student per lesson, overwritten with the latest progress ---------- */
const PRACTICE_TAB = "Practice log";
const PRACTICE_HEAD = ["Key", "Last activity", "Name", "Course", "Lesson", "Correct", "Score %",
  "Activities", "Not finished yet", "Assignments", "Mistakes (fixed / total)", "Common mistake types", "Page", "Device"];

function saveProgress(p) {
  const name = String(p.name || "").trim().slice(0, 80);
  if (!name || !p.lesson) return { ok: false, error: "missing" };
  const root = DriveApp.getFolderById(FOLDER_ID);
  const ss = logSheet(root).getParent();
  let sh = ss.getSheetByName(PRACTICE_TAB);
  if (!sh) {
    sh = ss.insertSheet(PRACTICE_TAB, ss.getNumSheets());   // keep it after the submissions tab
    sh.appendRow(PRACTICE_HEAD);
    sh.setFrozenRows(1);
    sh.hideColumns(1);
    sh.getRange("B:B").setNumberFormat("yyyy-mm-dd hh:mm");
    sh.getRange(1, 1, 1, PRACTICE_HEAD.length).setFontWeight("bold");
  }
  const acts = Array.isArray(p.acts) ? p.acts : [];
  const practice = acts.filter(a => a.kind === "practice");
  const line = a => a.kind === "typing" ? `${a.tab}: stage ${a.done}/${a.of}`
    : a.kind === "assignment" ? `${a.tab}: ${a.submitted ? "submitted" : "not submitted"}`
    : `${a.tab}: ${a.done}/${a.of}`;
  const notDone = practice.filter(a => a.done < a.of).map(a => `${a.tab} (${a.done}/${a.of})`);
  const asg = acts.filter(a => a.kind === "assignment").map(a => `${a.tab}: ${a.submitted ? "✓" : "—"}`);
  const types = (Array.isArray(p.types) ? p.types : []).map(t => `${t.en} ×${t.n}`);
  const total = Number(p.total) || 0, done = Number(p.done) || 0;
  const key = [p.course || "", p.lesson, p.page || "", name.toLowerCase()].join("|");
  const row = [key, new Date(), name, p.course || "", p.lesson, `${done}/${total}`, total ? Math.round(100 * done / total) : 0,
    acts.map(line).join("\n"), notDone.length ? notDone.join("\n") : "All done ✓", asg.join("\n"),
    `${Number(p.fixed) || 0} / ${Number(p.wrong) || 0}`, types.join("\n"), p.page || "", p.device || ""];
  const hit = sh.getRange("A:A").createTextFinder(key).matchEntireCell(true).findNext();
  if (hit) sh.getRange(hit.getRow(), 1, 1, row.length).setValues([row]);
  else sh.appendRow(row);
  return { ok: true };
}

/* ---------- helpers ---------- */
function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function getOrMakeFolder(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
function logSheet(root) {
  const it = root.getFilesByName(LOG_NAME);
  let ss;
  if (it.hasNext()) {
    ss = SpreadsheetApp.open(it.next());
  } else {
    ss = SpreadsheetApp.create(LOG_NAME);
    const file = DriveApp.getFileById(ss.getId());
    file.moveTo(root);
    const sh = ss.getSheets()[0];
    sh.appendRow(["Submitted", "Name", "Lesson", "Task", "Method", "Sentences", "Recording", "Folder"]);
    sh.setFrozenRows(1);
    sh.getRange("A:A").setNumberFormat("yyyy-mm-dd hh:mm");
  }
  return ss.getSheets()[0];
}
function extOf(t) {
  t = t || "";
  return t.includes("webm") ? "webm" : t.includes("ogg") ? "ogg"
    : (t.includes("mp4") || t.includes("m4a") || t.includes("aac")) ? "m4a"
    : t.includes("mpeg") ? "mp3" : t.includes("wav") ? "wav" : "audio";
}
