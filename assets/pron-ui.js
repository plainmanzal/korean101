/* KOR101 Pronunciation Lab — page behavior */
(function () {
"use strict";
const SETS = window.PRON_SETS, PS = window.PronScore;
const KEY = "kor101-pron-v1";
let store = {};
try { store = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { store = {}; }
store.best = store.best || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const canRec = !!SR, canTTS = "speechSynthesis" in window;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const $ = (s, el = document) => el.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

SETS.forEach(set => set.items.forEach((it, i) => { it.id = `${set.id}-${i}`; }));
const ALL = SETS.flatMap(s => s.items);
let current = SETS[0].id;
try { const h = location.hash.slice(1); if (SETS.some(s => s.id === h)) current = h; } catch (e) {}

/* ---------- speech out ---------- */
let koVoice = null;
function pickVoice() {
  if (!canTTS) return;
  const vs = speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang));
  koVoice = vs.find(v => /google/i.test(v.name)) || vs[0] || null;
}
if (canTTS) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speakKo(text, rate) {
  if (!canTTS) return;
  const u = new SpeechSynthesisUtterance(text); u.lang = "ko-KR"; u.rate = rate || 0.9;
  if (koVoice) u.voice = koVoice;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/* ---------- progress ---------- */
function updateProgress() {
  const done = ALL.filter(it => (store.best[it.id] || 0) >= 90).length;
  $("#pr-done").textContent = done; $("#pr-total").textContent = ALL.length;
  $("#pr-bar").style.width = (100 * done / ALL.length) + "%";
  SETS.forEach(set => {
    const t = document.getElementById("ptab-" + set.id); if (!t) return;
    const d = set.items.filter(it => (store.best[it.id] || 0) >= 90).length;
    t.querySelector(".n").textContent = `${d}/${set.items.length}`;
    t.classList.toggle("done", d === set.items.length);
  });
}

/* ---------- tabs ---------- */
function renderTabs() {
  const row = $("#ptabs"); row.innerHTML = "";
  SETS.forEach(set => {
    const b = el("button", "ptab", `${esc(set.tab)} <span class="n"></span>`);
    b.type = "button"; b.id = "ptab-" + set.id; b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(set.id === current));
    b.onclick = () => { current = set.id; try { history.replaceState(null, "", "#" + set.id); } catch (e) {} renderTabs(); renderSet(); };
    row.appendChild(b);
  });
  updateProgress();
}

/* ---------- cards ---------- */
function renderSet() {
  const set = SETS.find(s => s.id === current), main = $("#pset");
  main.innerHTML = "";
  main.appendChild(el("div", "pset-head", `<h2 class="sec" style="margin-top:8px">${esc(set.title)} <small>${esc(set.ko)}</small></h2><p class="lead">${esc(set.intro)}</p>`));
  const grid = el("div", "pgrid");
  let lastGroup = null;
  set.items.forEach(it => {
    if (it.group && it.group !== lastGroup) { grid.appendChild(el("div", "pgroup ko", esc(it.group))); }
    lastGroup = it.group || null;
    grid.appendChild(card(it));
  });
  main.appendChild(grid);
  updateProgress();
}

function card(it) {
  const c = el("div", "pcard"); c.id = "card-" + it.id;
  const best = store.best[it.id];
  c.innerHTML = `
    <div class="ptop">
      <div>
        <div class="pko ko">${esc(it.ko)}</div>
        <div class="pen">${esc(it.en)}</div>
        ${it.say ? `<div class="psay">Sounds like <b class="ko">[${esc(it.say)}]</b></div>` : ""}
      </div>
      <div class="pbest" title="Your best score">${best != null ? `<span>${best}</span><small>best</small>` : ""}</div>
    </div>
    <div class="ptags">${(it.focus || []).map(f => `<span class="tag">${esc(f)}</span>`).join("")}</div>
    <p class="pnote">${esc(it.note)}</p>
    <div class="pbtns">
      <button type="button" class="btn sm outline b-listen">▶ Listen</button>
      <button type="button" class="btn sm outline b-slow">🐢 Slow</button>
      <button type="button" class="btn sm b-rec">🎙 Record &amp; score</button>
    </div>
    <div class="pres" aria-live="polite"></div>`;
  $(".b-listen", c).onclick = () => speakKo(it.ko, 0.9);
  $(".b-slow", c).onclick = () => speakKo(it.ko, 0.55);
  $(".b-rec", c).onclick = () => record(it, c);
  if (!canTTS) { $(".b-listen", c).disabled = true; $(".b-slow", c).disabled = true; }
  return c;
}

/* ---------- record + recognize ---------- */
let active = null;
async function record(it, c) {
  const btn = $(".b-rec", c), res = $(".pres", c);
  if (active && active.it === it) { active.stop(); return; }
  if (active) active.stop();
  if (!canRec) {
    res.innerHTML = `<div class="pmsg warn">Scoring needs a browser with Korean speech recognition — please open this page in <b>Chrome</b> or <b>Edge</b> (or Safari on a Mac/iPhone). You can still use ▶ Listen.</div>`;
    return;
  }
  if (canTTS) speechSynthesis.cancel();

  // keep a copy of the student's own voice so they can compare with the model
  let rec = null, chunks = [], stream = null;
  try {
    if (navigator.mediaDevices && window.MediaRecorder) {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec = new MediaRecorder(stream); rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); }; rec.start();
    }
  } catch (e) { rec = null; }

  const r = new SR();
  r.lang = "ko-KR"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
  let alts = [], err = null, finished = false;
  r.onresult = e => {
    const list = e.results[0] || [];
    for (let i = 0; i < list.length; i++) alts.push({ transcript: list[i].transcript, confidence: list[i].confidence });
  };
  r.onerror = e => { err = e.error; };
  const done = () => {
    if (finished) return; finished = true;
    clearTimeout(timer);
    btn.classList.remove("rec"); btn.innerHTML = "🎙 Record &amp; score"; active = null;
    const finish = blob => { if (stream) stream.getTracks().forEach(t => t.stop()); showResult(it, c, alts, err, blob); };
    if (rec && rec.state !== "inactive") { rec.onstop = () => finish(chunks.length ? new Blob(chunks, { type: rec.mimeType || "audio/webm" }) : null); rec.stop(); }
    else finish(null);
  };
  r.onend = done;
  const timer = setTimeout(() => { try { r.stop(); } catch (e) {} }, 10000);
  active = { it, stop: () => { try { r.stop(); } catch (e) { done(); } } };
  btn.classList.add("rec"); btn.innerHTML = "■ Stop";
  res.innerHTML = `<div class="pmsg listening"><span class="dot"></span> Listening… say <b class="ko">${esc(it.ko)}</b></div>`;
  try { r.start(); } catch (e) { err = "start"; done(); }
}

function showResult(it, c, alts, err, blob) {
  const res = $(".pres", c);
  if (!alts.length) {
    const msg = err === "not-allowed" || err === "service-not-allowed"
      ? "The microphone is blocked. Click the 🔒 / mic icon in the address bar, allow the microphone, and try again."
      : err === "network" ? "Speech recognition needs an internet connection. Check your connection and try again."
      : "I didn't catch anything. Get a bit closer to the mic, press Record, and start speaking right away.";
    res.innerHTML = `<div class="pmsg warn">${msg}</div>`;
    return;
  }
  const r = PS.score(it.ko, alts), b = PS.band(r.score), tips = PS.tips(r);
  if (store.best[it.id] == null || r.score > store.best[it.id]) { store.best[it.id] = r.score; save(); }
  const bestEl = $(".pbest", c); bestEl.innerHTML = `<span>${store.best[it.id]}</span><small>best</small>`;

  // syllable-by-syllable view of the target
  const marks = [];
  r.ops.forEach(o => {
    if (o.op === "ins") return;
    if (o.op === "del") { marks.push(`<span class="sy miss" title="not heard">${o.t.ch}</span>`); return; }
    const same = o.t.ch === o.h.ch || (PS.scoreOne(o.t.ch, o.h.ch).score === 100);
    marks.push(`<span class="sy ${same ? "ok" : "off"}" title="${same ? "sounded right" : "heard " + o.h.ch}">${o.t.ch}</span>`);
  });

  const tipHtml = tips.length
    ? `<ul class="ptips">${tips.map(t => `<li>${t}</li>`).join("")}</ul>`
    : `<p class="ptip-ok">Every sound came through clearly. Try it a little faster and smoother, like a native speaker would.</p>`;
  res.innerHTML = `
    <div class="pscore ${b.cls}">
      <div class="ring" style="--p:${r.score}"><span>${r.score}</span></div>
      <div class="pverdict"><b>${b.en}</b> <span class="ko">${b.ko}</span>
        <div class="heard">We heard: <b class="ko">${esc(r.heard || "—")}</b></div>
        <div class="sylls ko">${marks.join("")}</div>
      </div>
    </div>
    ${tipHtml}
    <div class="pbtns">
      ${blob ? `<button type="button" class="btn sm outline b-me">▶ Hear myself</button>` : ""}
      <button type="button" class="btn sm outline b-model">▶ Hear the model</button>
      <button type="button" class="btn sm b-again">🎙 Try again</button>
    </div>`;
  if (blob) { const url = URL.createObjectURL(blob); $(".b-me", res).onclick = () => { const a = new Audio(url); a.play(); }; }
  $(".b-model", res).onclick = () => speakKo(it.ko, 0.8);
  $(".b-again", res).onclick = () => record(it, c);
  updateProgress();
}

/* ---------- init ---------- */
if (!canRec) {
  $("#pr-support").innerHTML = `<div class="note"><b>Heads up:</b> this browser can't score speech. Open this page in <b>Chrome</b> or <b>Edge</b> on a computer or Android, or <b>Safari</b> on a Mac/iPhone. Listening still works here.</div>`;
}
$("#pr-reset").onclick = () => { if (Object.keys(store.best).length) { store.best = {}; save(); renderSet(); } };
renderTabs(); renderSet();
window.__pron = { showResult: (id, alts) => { const it = ALL.find(x => x.id === id); const c = document.getElementById("card-" + id); if (it && c) showResult(it, c, alts, null, null); } };
})();
