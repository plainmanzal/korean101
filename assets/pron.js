/* KOR101 Pronunciation Lab
   How scoring works: the browser's speech recognizer (Korean) writes down what it heard.
   We compare that to the target sound by sound (initial consonant, vowel, final consonant),
   turn the differences into a 0–100 score, and pick tips for the exact sounds that were off. */
(function (root) {
"use strict";

/* ---------------- Hangul ---------------- */
const CHO  = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split("");
const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".split("");
const JONG = ["", "ㄱ","ㄲ","ㄳ","ㄴ","ㄵ","ㄶ","ㄷ","ㄹ","ㄺ","ㄻ","ㄼ","ㄽ","ㄾ","ㄿ","ㅀ","ㅁ","ㅂ","ㅄ","ㅅ","ㅆ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
// the 7 sounds a final consonant can actually make
const JONG_REP = { "":"", "ㄱ":"K","ㄲ":"K","ㅋ":"K","ㄳ":"K","ㄺ":"K", "ㄴ":"N","ㄵ":"N","ㄶ":"N",
  "ㄷ":"T","ㅅ":"T","ㅆ":"T","ㅈ":"T","ㅊ":"T","ㅌ":"T","ㅎ":"T", "ㄹ":"L","ㄼ":"L","ㄽ":"L","ㄾ":"L","ㅀ":"L",
  "ㅁ":"M","ㄻ":"M", "ㅂ":"P","ㅍ":"P","ㅄ":"P","ㄿ":"P", "ㅇ":"NG" };
const REP_NAME = { K: "ㄱ (k)", N: "ㄴ (n)", T: "ㄷ (t)", L: "ㄹ (l)", M: "ㅁ (m)", P: "ㅂ (p)", NG: "ㅇ (ng)" };

function dec(ch) {
  const c = ch.charCodeAt(0) - 0xAC00;
  if (c < 0 || c > 11171) return null;
  return { ch, cho: CHO[Math.floor(c / 588)], jung: JUNG[Math.floor((c % 588) / 28)], jong: JONG[c % 28] };
}
const DIGITS = { "0":"영","1":"일","2":"이","3":"삼","4":"사","5":"오","6":"육","7":"칠","8":"팔","9":"구" };
function norm(s) {
  return (s || "").normalize("NFC").replace(/[0-9]/g, d => DIGITS[d]).replace(/[^가-힣]/g, "");
}
const sylls = s => Array.from(norm(s)).map(dec).filter(Boolean);

/* ---------------- Compare ---------------- */
// cost of hearing syllable b when a was expected (0 = same sound, 1 = completely different)
// vowels that sound the same in modern Seoul Korean (and 에/예 after ㅇ, e.g. 이에요 ~ 이예요)
const V_SAME = { "ㅐ":"E","ㅔ":"E","ㅚ":"WE","ㅙ":"WE","ㅞ":"WE" };
function sameVowel(a, b) {
  if (a.jung === b.jung) return true;
  const va = V_SAME[a.jung], vb = V_SAME[b.jung];
  if (va && va === vb) return true;
  if (a.cho === "ㅇ" && b.cho === "ㅇ") { const e = x => ["ㅐ","ㅔ","ㅒ","ㅖ"].includes(x); if (e(a.jung) && e(b.jung)) return true; }
  return false;
}
function subCost(a, b) {
  let c = 0;
  if (a.cho !== b.cho) c += 0.35;
  if (!sameVowel(a, b)) c += 0.4;
  if (JONG_REP[a.jong] !== JONG_REP[b.jong]) c += 0.25;   // 낮 vs 낫 sound the same: no cost
  return c;
}
function align(T, H) {
  const n = T.length, m = H.length, D = [], B = [];
  for (let i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(0)); B.push(new Array(m + 1).fill("")); }
  for (let i = 1; i <= n; i++) { D[i][0] = i; B[i][0] = "del"; }
  for (let j = 1; j <= m; j++) { D[0][j] = j; B[0][j] = "ins"; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const s = D[i - 1][j - 1] + subCost(T[i - 1], H[j - 1]), d = D[i - 1][j] + 1, a = D[i][j - 1] + 1;
    if (s <= d && s <= a) { D[i][j] = s; B[i][j] = "sub"; } else if (d <= a) { D[i][j] = d; B[i][j] = "del"; } else { D[i][j] = a; B[i][j] = "ins"; }
  }
  const ops = []; let i = n, j = m;
  while (i > 0 || j > 0) {
    const b = B[i][j];
    if (b === "sub") { ops.unshift({ op: "sub", t: T[i - 1], h: H[j - 1] }); i--; j--; }
    else if (b === "del") { ops.unshift({ op: "del", t: T[i - 1] }); i--; }
    else { ops.unshift({ op: "ins", h: H[j - 1] }); j--; }
  }
  return { cost: D[n][m], ops };
}
function scoreOne(target, heard) {
  const T = sylls(target), H = sylls(heard);
  if (!T.length) return { score: 0, ops: [], heard };
  const { cost, ops } = align(T, H);
  // extra words before/after the phrase (e.g. "음…", or the recognizer adding a word) barely count
  let edge = 0;
  for (let k = ops.length - 1; k >= 0 && ops[k].op === "ins"; k--) edge++;
  for (let k = 0; k < ops.length && ops[k].op === "ins"; k++) edge++;
  const adj = cost - edge * 0.9;
  // every sound that came out wrong lowers the ceiling, so one slip in a long phrase can't still be "Excellent"
  let errs = 0;
  for (const o of ops) {
    if (o.op === "del") errs++;
    else if (o.op === "sub") errs += (o.t.cho !== o.h.cho) + !sameVowel(o.t, o.h) + (JONG_REP[o.t.jong] !== JONG_REP[o.h.jong]);
  }
  const cap = errs === 0 ? 100 : errs === 1 ? 89 : errs === 2 ? 79 : 69;
  const raw = Math.round(100 * (1 - adj / T.length));
  return { score: Math.max(0, Math.min(cap, raw)), errors: errs, ops, heard };
}
// alternatives: [{transcript, confidence}] — keep the best match
function score(target, alternatives) {
  let best = null;
  for (const a of alternatives || []) {
    const r = scoreOne(target, a.transcript || "");
    if (!best || r.score > best.score) best = r;
  }
  return best || { score: 0, ops: [], heard: "" };
}

/* ---------------- Tips (English first, with English example words) ---------------- */
const CONS_TIP = {
  "ㄱ": "ㄱ is a relaxed “k/g”: like the “k” in “skate” (no puff of air). Between vowels it softens to “g” as in “again”.",
  "ㅋ": "ㅋ is “k” in “kite” with a strong puff of air. Hold a tissue in front of your mouth — it should move.",
  "ㄲ": "ㄲ is a tense “k”: like the “k” in “sky”, but tighten your throat. No puff of air, slightly higher pitch.",
  "ㄷ": "ㄷ is a relaxed “t/d”: like the “t” in “stop”. Between vowels it sounds like the “d” in “idea”.",
  "ㅌ": "ㅌ is “t” in “top” with a strong puff of air.",
  "ㄸ": "ㄸ is a tense “t”: tongue pressed firmly, no air, sharp — like the “t” in “stay” but tighter.",
  "ㅂ": "ㅂ is a relaxed “p/b”: like the “p” in “spin”. Between vowels it sounds like the “b” in “about”.",
  "ㅍ": "ㅍ is “p” in “pie” with a strong puff of air.",
  "ㅃ": "ㅃ is a tense “p”: lips pressed together firmly, no puff — like the “p” in “spy” but tighter.",
  "ㅈ": "ㅈ is a soft “j” as in “jam” — relaxed, only a light breath.",
  "ㅊ": "ㅊ is “ch” in “church” with a strong puff of air.",
  "ㅉ": "ㅉ is a tense “j”: tight, no air — like the “tz” in “pizza”.",
  "ㅅ": "ㅅ is a soft, breathy “s”, like a sigh. Before ㅣ it becomes “sh” (시 sounds like “she”).",
  "ㅆ": "ㅆ is a sharp, tense “s”: tongue tight, a longer hiss — like hissing “sss!” at a cat.",
  "ㄹ": "ㄹ between vowels or at the start is a quick tongue tap, like the “tt” in American “butter” or “water”. It is not the English “r”.",
  "ㅎ": "ㅎ is the “h” in “hat”. Between vowels it often becomes very soft.",
  "ㄴ": "ㄴ is “n” as in “no”.",
  "ㅁ": "ㅁ is “m” as in “me”.",
  "ㅇ": "At the start of a syllable, ㅇ is silent — begin directly with the vowel."
};
const VOWEL_TIP = {
  "ㅏ": "ㅏ is “a” in “father”.",
  "ㅓ": "ㅓ is like the “u” in “cup” — mouth open, lips relaxed and NOT rounded.",
  "ㅗ": "ㅗ is like “oh” in “go”, with small round lips — and don't slide into “w” at the end.",
  "ㅜ": "ㅜ is “oo” in “food”, with round lips pushed forward.",
  "ㅡ": "ㅡ: say “oo” as in “good” while smiling — lips spread flat, tongue pulled back.",
  "ㅣ": "ㅣ is “ee” in “see”.",
  "ㅐ": "ㅐ is “e” in “bed” (most Seoul speakers say ㅐ and ㅔ the same).",
  "ㅔ": "ㅔ is “e” in “bed” (most Seoul speakers say ㅐ and ㅔ the same).",
  "ㅑ": "ㅑ is “ya” as in “yacht”.",
  "ㅕ": "ㅕ is “y” + ㅓ: like the “yu” in “young” — not “yo”.",
  "ㅛ": "ㅛ is “yo” as in “yoga”, lips round.",
  "ㅠ": "ㅠ is “you”.",
  "ㅒ": "ㅒ is “ye” as in “yes”.", "ㅖ": "ㅖ is “ye” as in “yes”.",
  "ㅘ": "ㅘ is “wa” as in “wander”.",
  "ㅝ": "ㅝ is “wo” as in “won”.",
  "ㅚ": "ㅚ is “we” as in “wet”.", "ㅙ": "ㅙ is “we” as in “wet”.", "ㅞ": "ㅞ is “we” as in “wet”.",
  "ㅟ": "ㅟ is “wee” as in “week”.",
  "ㅢ": "ㅢ slides quickly from ㅡ to ㅣ: “uh-ee”, lips spread the whole time."
};
const VOWEL_PAIR = {
  "ㅓ|ㅗ": "ㅓ and ㅗ both sound like “o” to English ears. ㅓ = open mouth, relaxed lips (“uh” in “cup”); ㅗ = small round lips (“oh”). Check in a mirror.",
  "ㅡ|ㅜ": "ㅡ has flat, smiling lips; ㅜ has round lips. Keep your lips spread for ㅡ.",
  "ㅕ|ㅛ": "ㅕ (“yuh”, as in “young”) has relaxed lips; ㅛ (“yo”) has round lips."
};
const JONG_TIP = {
  K:  "Final ㄱ (also ㅋ, ㄲ): stop the air at the back of your throat like the “k” in “book” — but don't let it pop. Say “back” and freeze just before the “k” releases.",
  T:  "Final ㄷ, ㅅ, ㅆ, ㅈ, ㅊ, ㅌ, ㅎ all sound like the same unreleased “t” — like the “t” in “hot dog”. Touch your tongue to the ridge behind your teeth and stop.",
  P:  "Final ㅂ / ㅍ: close your lips like the “p” in “top” and keep them closed — no puff, no “uh” after it.",
  N:  "Final ㄴ: “n” as in “sun” — tongue tip on the ridge behind your top teeth.",
  M:  "Final ㅁ: “m” as in “drum” — close your lips and hum.",
  NG: "Final ㅇ: “ng” as in “sing” — the back of your tongue goes up. Don't add a hard “g”.",
  L:  "Final ㄹ: “l” as in “feel”, with your tongue tip staying up behind your top teeth. Not an “r”."
};
const FAMILY = { "ㄱ":"K","ㅋ":"K","ㄲ":"K","ㄷ":"T","ㅌ":"T","ㄸ":"T","ㅂ":"P","ㅍ":"P","ㅃ":"P","ㅈ":"J","ㅊ":"J","ㅉ":"J","ㅅ":"S","ㅆ":"S" };
const PUFF = "Hand test: ㅋ ㅌ ㅍ ㅊ = big puff of air · ㄲ ㄸ ㅃ ㅉ ㅆ = no puff, tight throat · ㄱ ㄷ ㅂ ㅈ ㅅ = light, relaxed breath.";

function tips(result) {
  const out = [], seen = new Set();
  const add = (key, html) => { if (!seen.has(key)) { seen.add(key); out.push(html); } };
  let missing = [], extra = [];
  for (const o of result.ops) {
    if (o.op === "del") { missing.push(o.t.ch); continue; }
    if (o.op === "ins") { extra.push(o.h.ch); continue; }
    const t = o.t, h = o.h, where = `In <b class="ko">${t.ch}</b>`;
    if (t.cho !== h.cho) {
      const fam = FAMILY[t.cho] && FAMILY[t.cho] === FAMILY[h.cho];
      add("c" + t.cho + h.cho, `${where}, the first sound came out like <b class="ko">${h.cho}</b> instead of <b class="ko">${t.cho}</b>. ${CONS_TIP[t.cho] || ""}${fam ? `<span class="sub">${PUFF}</span>` : ""}`);
    }
    if (!sameVowel(t, h)) {
      const pair = VOWEL_PAIR[t.jung + "|" + h.jung] || VOWEL_PAIR[h.jung + "|" + t.jung];
      add("v" + t.jung + h.jung, `${where}, the vowel sounded like <b class="ko">${h.jung}</b> instead of <b class="ko">${t.jung}</b>. ${pair || VOWEL_TIP[t.jung] || ""}`);
    }
    const er = JONG_REP[t.jong], hr = JONG_REP[h.jong];
    if (er !== hr) {
      if (er && !hr) add("j-" + er, `${where}, the final consonant (받침 <b class="ko">${t.jong}</b>) was hard to hear. ${JONG_TIP[er]}`);
      else if (!er && hr) add("jx" + hr, `${where}, it sounded like there was an extra final sound (${REP_NAME[hr]}). End the syllable on the vowel.`);
      else add("j" + er + hr, `${where}, the final consonant sounded like ${REP_NAME[hr]} instead of ${REP_NAME[er]}. ${JONG_TIP[er]}`);
    }
  }
  if (missing.length) add("miss", `Part of it didn't come through (<b class="ko">${missing.join("")}</b>). Korean gives every syllable about the same length — tap a steady beat as you say each one.`);
  if (extra.length && !out.length) add("extra", `The recognizer heard something extra (<b class="ko">${extra.join("")}</b>). Pause before and after, and say only the phrase.`);
  return out.slice(0, 3);   // the three most useful tips, in order
}
function band(s) {
  if (s >= 90) return { cls: "great", en: "Excellent!", ko: "아주 좋아요!" };
  if (s >= 75) return { cls: "good", en: "Good — almost there", ko: "좋아요!" };
  if (s >= 50) return { cls: "ok", en: "Getting there", ko: "조금 더!" };
  return { cls: "low", en: "Let's try again", ko: "다시 해 봐요" };
}

const API = { norm, sylls, dec, score, scoreOne, tips, band, JONG_REP };
if (typeof module !== "undefined") module.exports = API;
root.PronScore = API;
})(typeof window !== "undefined" ? window : globalThis);
