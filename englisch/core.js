/* Sternenenglisch – Kern: Hilfsfunktionen, Speicher, Töne, Sprachausgabe */
'use strict';
const D = window.DATA;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r1 = x => Math.round(x * 10) / 10;
const pad2 = n => String(n).padStart(2, '0');
let NOWF = () => new Date();
const dstr = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today0 = () => { const t = NOWF(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
const todayStr = () => dstr(today0());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dDiff = (a, b) => Math.round((b - a) / 864e5);
const deDate = s => { const d = parseD(s); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
function wpick(arr, wf) { const ws = arr.map(wf), tot = ws.reduce((a, b) => a + b, 0); let x = Math.random() * tot; for (let i = 0; i < arr.length; i++) { x -= ws[i]; if (x <= 0) return arr[i]; } return arr[arr.length - 1]; }
const STAR = 'M20 2l4.5 11.5L37 14l-9.8 7.8L30.6 34 20 27.3 9.4 34l3.4-12.2L3 14l12.5-.5z';
const starSvg = (c = '#ffc83d') => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${STAR}" fill="${c}"/></svg>`;

/* ================= Speicher (localStorage, pro Gerät und Browser) ================= */
const LSK = 'sternenenglisch-v1';
function fresh() { return { v: 1, stars: 0, t: {}, err: {}, werr: {}, days: {}, plan: { exam: null, start: null, set: false, done: [], examRes: null }, writings: [], sound: true, created: Date.now(), updated: 0 }; }
function norm(s) { const f = fresh(); if (!s || typeof s !== 'object') return f; for (const k in f) if (s[k] === undefined) s[k] = f[k]; for (const k in f.plan) if (s.plan[k] === undefined) s.plan[k] = f.plan[k]; return s; }
let state = fresh();
try { const raw = localStorage.getItem(LSK); if (raw) state = norm(JSON.parse(raw)); } catch (e) { }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
function save() { state.updated = Date.now(); try { localStorage.setItem(LSK, JSON.stringify(state)); } catch (e) { } }
function exportCode() { return 'STERNEN-EN1:' + btoa(unescape(encodeURIComponent(JSON.stringify(state)))); }
function importCode(c) {
  try { c = (c || '').replace(/\s+/g, ''); if (!c.startsWith('STERNEN-EN1:')) return false; const o = JSON.parse(decodeURIComponent(escape(atob(c.slice(12))))); if (!o || typeof o !== 'object' || o.v !== 1) return false; state = norm(o); save(); return true; } catch (e) { return false; }
}

/* ================= Töne ================= */
let AC = null;
function actx() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(fs, dur = .12, type = 'sine', gain = .07, force = false) {
  if (!state.sound && !force) return; const ac = actx(); if (!ac) return;
  try { const t0 = ac.currentTime; fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; const s = t0 + i * dur; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(gain, s + .015); g.gain.exponentialRampToValueAtTime(.0001, s + dur * 3); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + dur * 3.2); }); } catch (e) { }
}
const sGood = () => tone([784, 1175], .11, 'triangle');
const sSoft = () => tone([330], .16, 'sine', .05);
const sGoal = () => tone([523, 659, 784, 1047, 1319], .1, 'triangle');
// Signalton für Hör-Lücken: spielt immer (gehört zur Aufgabe)
function beep(cb) {
  const ac = actx(); if (ac) { try { const t0 = ac.currentTime + .02, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .02); g.gain.setValueAtTime(.12, t0 + .4); g.gain.linearRampToValueAtTime(0, t0 + .45); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + .5); } catch (e) { } }
  setTimeout(cb, 650);
}

/* ================= Sprachausgabe (Web Speech API) ================= */
// Status: wait | ok | none
const VO = { st: 'wait', A: null, B: null, list: [], forceRead: false, onchange: [] };
const BADV = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|pipe|junior|ralph|fred|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/i;
function scoreVoice(v) {
  let s = 0; const l = v.lang.replace('_', '-').toLowerCase();
  if (l === 'en-gb') s += 30; else if (l === 'en-us') s += 18; else if (l.startsWith('en-ie') || l.startsWith('en-au')) s += 14; else s += 8;
  if (/premium|enhanced|natural|neural/i.test(v.name)) s += 12;
  if (/daniel|serena|kate|arthur|martha|stephanie|oliver|libby|sonia|ryan|google uk|samantha|ava|allison|susan|tom/i.test(v.name)) s += 6;
  if (v.localService) s += 3;
  if (/compact/i.test(v.name)) s -= 3;
  if (BADV.test(v.name)) s -= 40;
  return s;
}
function pickVoices() {
  if (!('speechSynthesis' in window)) return false;
  let all = []; try { all = speechSynthesis.getVoices() || []; } catch (e) { }
  const en = all.filter(v => /^en([-_]|$)/i.test(v.lang || ''));
  if (!en.length) return false;
  en.sort((a, b) => scoreVoice(b) - scoreVoice(a));
  VO.list = en; VO.A = en[0];
  const others = en.filter(v => v.name !== VO.A.name && !BADV.test(v.name));
  VO.B = others.find(v => v.lang === VO.A.lang) || others[0] || VO.A;
  return true;
}
function setVO(st) { if (VO.st === st) return; VO.st = st; VO.onchange.forEach(f => { try { f(); } catch (e) { } }); }
function initVoices() {
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) { setVO('none'); return; }
  if (pickVoices()) { setVO('ok'); }
  try { speechSynthesis.addEventListener('voiceschanged', () => { if (pickVoices()) setVO('ok'); }); } catch (e) { speechSynthesis.onvoiceschanged = () => { if (pickVoices()) setVO('ok'); }; }
  let n = 0; const iv = setInterval(() => { n++; if (pickVoices()) { clearInterval(iv); setVO('ok'); } else if (n >= 12) { clearInterval(iv); if (VO.st !== 'ok') setVO('none'); } }, 250);
}
let speakTok = 0;
function stopSpeak() { speakTok++; try { speechSynthesis.cancel(); } catch (e) { } }
// segs: [{t:'text', sp:0|1|2}] oder {beep:true}; rate: 1 normal, .7 langsam
function speak(segs, rate, onDone) {
  if (VO.st !== 'ok') { onDone && onDone(); return; }
  const tok = ++speakTok; try { speechSynthesis.cancel(); } catch (e) { }
  actx();
  let i = 0;
  const step = () => {
    if (tok !== speakTok) return;
    if (i >= segs.length) { onDone && onDone(); return; }
    const s = segs[i++];
    if (s.beep) { beep(step); return; }
    if (s.pause) { setTimeout(step, s.pause); return; }
    const u = new SpeechSynthesisUtterance(s.t);
    const sp = s.sp || 0; const v = sp === 1 ? VO.B : VO.A;
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.pitch = sp === 1 ? (VO.B === VO.A ? 1.4 : 1.1) : sp === 2 ? .85 : 1;
    u.rate = (rate || 1) * .95;
    let fin = false; const next = () => { if (fin) return; fin = true; clearTimeout(wd); setTimeout(step, s.gap || 180); };
    u.onend = next; u.onerror = next;
    const wd = setTimeout(next, 2500 + s.t.length * 110 / (rate || 1));
    try { speechSynthesis.speak(u); } catch (e) { next(); }
  };
  step(); // erster Aufruf synchron im Tipp-Ereignis (iOS)
}
