/* Sternenenglisch – Ansichten, Übungsablauf, Plan, Elternbereich */
'use strict';
const V = $('#view');
let view = 'home', S = null, PUN = false;

/* ================= Plan ================= */
// Jeder Abschnitt ≈ 15 Minuten und enthält immer eine Hörübung
const SECTIONS = [
  { n: 'Adverbien bilden', t: [['g1', 5], ['h1', 2], ['v1', 3]] },
  { n: 'Adjektiv oder Adverb?', t: [['g2', 6], ['h3', 2], ['v1', 2]] },
  { n: 'Wie oft?', t: [['g3', 5], ['h4', 3], ['v3', 2]] },
  { n: 'Komparativ', t: [['g4', 6], ['h2', 2], ['v2', 2]] },
  { n: 'Superlativ', t: [['g5', 6], ['h3', 2], ['v2', 2]] },
  { n: 'Theaterstück lesen', t: [['r1', 4], ['g2', 3], ['h1', 2]] },
  { n: 'Steigerung gemischt', t: [['g6', 5], ['h4', 3], ['v3', 2]] },
  { n: 'Alltagstexte & Mediation', t: [['r2', 4], ['m1', 2], ['h2', 2]] },
  { n: 'Schreiben', t: [['w1', 1], ['g5', 3], ['g2', 3], ['h4', 3]] },
  { n: 'Mediation & Vergleiche', t: [['m1', 2], ['g4', 3], ['g3', 3], ['h3', 2]] },
  { n: 'Wörter & Hören', t: [['v1', 3], ['v2', 3], ['h1', 2], ['h4', 2]] },
  { n: 'Schwerpunkte', t: [['g2', 3], ['g5', 2], ['g6', 2], ['m1', 1], ['v3', 2], ['h3', 2]] }
];
const pend = () => SECTIONS.map((_, i) => i).filter(i => !state.plan.done.includes(i));
const examD = () => state.plan.exam ? parseD(state.plan.exam) : null;
const dayGet = (k = todayStr()) => state.days[k] || { n: 0, ok: 0, sec: 0, goal: false, secs: [] };
const dayRec = () => { const k = todayStr(); return state.days[k] || (state.days[k] = { n: 0, ok: 0, sec: 0, goal: false, secs: [] }); };
function todayPlan() {
  const E = examD(), P = pend(), t0 = today0();
  if (!E) return P.length ? { kind: 'learn', idx: [P[0]] } : { kind: 'review' };
  const d = dDiff(t0, E);
  if (d < 0) return { kind: 'after' };
  if (d === 0) return { kind: 'examday' };
  if (d === 1) return { kind: 'light' };
  if (d === 2) return { kind: 'exam' };
  if (!P.length) return { kind: 'review' };
  const k = Math.min(3, Math.ceil(P.length / (d - 2)));
  return { kind: 'learn', idx: P.slice(0, k) };
}
function projection() {
  const E = examD(); const t0 = today0(); const out = {}; let P = pend(); const dg = dayGet();
  const n = E ? dDiff(t0, E) : 6; if (n < 0) return out;
  for (let i = 0; i <= Math.min(n, 60); i++) {
    const k = dstr(addDays(t0, i)); const left = E ? n - i : 99;
    if (i === 0 && dg.goal) { out[k] = { k: 'done', l: (dg.secs || []).join(' + ') || 'geschafft' }; continue; }
    if (left === 0) out[k] = { k: 'exam', l: 'Englischarbeit' };
    else if (left === 1) out[k] = { k: 'light', l: 'Leichte Wiederholung' };
    else if (left === 2) out[k] = { k: 'probe', l: 'Probearbeit' };
    else if (P.length) { const c = E ? Math.min(3, Math.ceil(P.length / (left - 2))) : 1; out[k] = { k: 'learn', l: P.slice(0, c).map(j => SECTIONS[j].n).join(' + ') }; P = P.slice(c); }
    else out[k] = { k: 'rev', l: 'Wiederholen' };
  }
  return out;
}
function daysLeft() { const E = examD(); return E ? dDiff(today0(), E) : null; }

/* ================= Grundgerüst ================= */
function setNav() { $$('#nav [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === view && !S)); $('#cntn').textContent = state.stars; $('#snd').innerHTML = state.sound ? '🔔<span class="lb"> Töne an</span>' : '🔕<span class="lb"> Töne aus</span>'; }
function go(v, arg) {
  view = v; S = null; stopSpeak(); document.body.classList.remove('prac'); VO.onchange = [];
  if (!state.plan.set && v !== 'parents') { view = 'setup'; renderSetup(); setNav(); window.scrollTo(0, 0); return; }
  ({ home: renderHome, topics: renderTopics, topic: renderTopic, sky: renderSky, parents: renderParents, flash: renderFlash, memory: renderMemory, exam: renderExamIntro, texts: renderTexts })[v](arg);
  setNav(); window.scrollTo(0, 0);
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function fitH() { const h = document.querySelector('header'); if (h) document.documentElement.style.setProperty('--hh', h.offsetHeight + 'px'); }

/* ================= Winterhimmel ================= */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function skySVG(n, lit, isNew) {
  const R = rng(11); let s = `<defs><radialGradient id="mg"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#fff1b8"/></radialGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081230"/><stop offset=".7" stop-color="#16306c"/><stop offset="1" stop-color="#2a4a8f"/></linearGradient></defs><rect width="1000" height="520" fill="url(#bg)"/>`;
  for (let i = 0; i < 70; i++) s += `<circle cx="${r1(R() * 1000)}" cy="${r1(R() * 380)}" r="${r1(.6 + R() * .8)}" fill="#fff" opacity=".35"/>`;
  s += `<circle cx="140" cy="90" r="70" fill="url(#gl)"/><circle cx="140" cy="90" r="40" fill="url(#mg)"/><circle cx="156" cy="80" r="36" fill="#0c1a40" opacity=".9"/>`;
  const R2 = rng(77); const shown = Math.min(n, 600);
  for (let i = 0; i < shown; i++) { let x, y; do { x = 20 + R2() * 960; y = 14 + R2() * 360; } while (Math.hypot(x - 140, y - 90) < 70); const big = (i + 1) % 10 === 0; const nw = isNew && i >= n - isNew;
    if (big) s += `<g class="${nw ? 'st-new' : 'tw2'}"><path transform="translate(${r1(x - 14)} ${r1(y - 14)}) scale(.7)" d="${STAR}" fill="#ffc83d"/></g>`;
    else s += `<circle class="${nw ? 'st-new' : (i % 3 ? 'tw1' : 'tw2')}" cx="${r1(x)}" cy="${r1(y)}" r="${r1(2.2 + R2() * 1.6)}" fill="${i % 4 ? '#fff6d6' : '#ffe08a'}"/>`; }
  s += `<path d="M0,430 C180,380 320,420 500,400 C680,380 820,420 1000,395 V520 H0Z" fill="#e9eef8"/><path d="M0,455 C220,430 420,470 620,445 C780,428 900,452 1000,440 V520 H0Z" fill="#f7f9fd"/>`;
  const tree = (x, y, h) => `<path d="M${x},${y - h} l${h * .32},${h * .45} h-${h * .12} l${h * .26},${h * .4} h-${h * .14} l${h * .2},${h * .32} h-${h * 1.04} l${h * .2},-${h * .32} h-${h * .14} l${h * .26},-${h * .4} h-${h * .12}z" fill="#1d6a50"/><rect x="${x - 4}" y="${y + h * .17}" width="8" height="${h * .12}" fill="#5a3b22"/>`;
  s += tree(70, 425, 80) + tree(930, 410, 84) + tree(870, 425, 60);
  // Theater mit Fenstern (leuchten bei Tageszielen)
  const houses = [[180, 400, 110, 80], [320, 380, 150, 110], [500, 404, 100, 76], [640, 392, 120, 90]]; let w = 0;
  houses.forEach(([x, y, hw, hh], hi) => {
    s += `<path d="M${x},${y} h${hw} v${hh} h-${hw}z" fill="#2b2f4f"/>`;
    s += hi === 1 ? `<path d="M${x - 12},${y} L${x + hw / 2},${y - 50} L${x + hw + 12},${y}z" fill="#e9eef8"/><path d="M${x - 6},${y} L${x + hw / 2},${y - 44} L${x + hw + 6},${y}z" fill="#8a2c5a"/><text x="${x + hw / 2}" y="${y - 12}" text-anchor="middle" font-size="16" font-weight="900" fill="#ffe08a" font-family="Nunito,system-ui,sans-serif">THEATRE</text>` : `<path d="M${x - 10},${y} L${x + hw / 2},${y - 46} L${x + hw + 10},${y}z" fill="#e9eef8"/><path d="M${x - 4},${y} L${x + hw / 2},${y - 40} L${x + hw + 4},${y}z" fill="#7b2e2a"/>`;
    for (let k = 0; k < 3; k++) { const on = w < lit; s += `<rect x="${x + 12 + k * (hw - 24 - 22) / 2}" y="${y + 18}" width="22" height="26" rx="3" fill="${on ? '#ffcf5a' : '#1a1d33'}" ${on ? 'filter="drop-shadow(0 0 6px #ffcf5a)"' : ''}/>`; w++; }
  });
  for (let i = 0; i < 26; i++) { const x = r1(R() * 1000), d = r1(6 + R() * 8), dl = r1(-R() * 10); s += `<circle class="flake" style="animation-duration:${d}s;animation-delay:${dl}s" cx="${x}" cy="0" r="${r1(1.2 + R() * 1.8)}" fill="#fff" opacity=".8"/>`; }
  return `<svg viewBox="0 0 1000 520" role="img" aria-label="Winterhimmel mit ${n} Sternen">${s}</svg>`;
}
const litCount = () => Math.min(12, Object.values(state.days).filter(d => d.goal).length);

/* ================= Ersteinrichtung (Elternbereich) ================= */
function renderSetup() {
  const min = todayStr(); const sug = dstr(addDays(today0(), 14));
  V.innerHTML = `<div class="sky">${skySVG(state.stars, 0, 0)}</div><div class="card"><h1>Willkommen bei Sternenenglisch! ⭐</h1>
   <p>Hier übst du für die Englischarbeit: <b>Orange Line 2, Unit 2 „In the spotlight"</b>.</p>
   <div class="pbox"><h2>Für Eltern: Wann ist die Englischarbeit?</h2><p>Die App plant ab heute bis zu diesem Tag. Etwa 15 Minuten am Tag. Den Termin kannst du später im Elternbereich ändern.</p>
   <label class="lbl" for="ed">Termin der Englischarbeit</label><input type="date" id="ed" class="ti" min="${min}" value="${sug}">
   <div class="row" style="margin-top:12px"><button class="btn main" id="ok">Plan erstellen</button><button class="btn sec" id="nod">Termin noch unbekannt</button></div><p id="em" class="note"></p></div></div>`;
  $('#ok').onclick = () => { const v = $('#ed').value; if (!v || v < min) { $('#em').textContent = 'Bitte ein Datum ab heute wählen.'; return; } state.plan.exam = v; state.plan.start = todayStr(); state.plan.set = true; save(); go('home'); };
  $('#nod').onclick = () => { state.plan.exam = null; state.plan.start = todayStr(); state.plan.set = true; save(); go('home'); };
}

/* ================= Startseite ================= */
function renderHome() {
  const p = todayPlan(), dg = dayGet(), dl = daysLeft(); const pr = projection();
  let title = '', btn = 'Los geht\'s', note = '', chips = '';
  if (p.kind === 'learn') { title = dg.goal ? 'Tagesziel geschafft! Magst du noch vorarbeiten?' : 'Heute übst du:'; chips = p.idx.map(i => `<span class="chip">${SECTIONS[i].n}</span>`).join(''); btn = dg.goal ? 'Vorarbeiten' : 'Los geht\'s'; note = 'Mit Hörübung, Wörtern und kurzer Wiederholung.'; }
  else if (p.kind === 'exam') { title = state.plan.examRes && state.plan.examRes.date === todayStr() ? 'Probearbeit geschafft!' : 'Heute: Probearbeit'; btn = 'Probearbeit starten'; note = 'Alle Themen: Hören, Lesen, Wörter, Grammatik und Mediation. Ohne Zeitdruck.'; }
  else if (p.kind === 'light') { title = 'Morgen ist die Englischarbeit. Heute nur leicht wiederholen.'; note = 'Ein paar leichte Aufgaben. Dann ausruhen. Du schaffst das!'; }
  else if (p.kind === 'examday') { title = 'Heute ist die Englischarbeit. Viel Glück! 🍀'; btn = 'Kurz aufwärmen'; note = 'Nur 5 leichte Aufgaben – wenn du magst.'; }
  else if (p.kind === 'after') { title = 'Die Englischarbeit ist vorbei. Super gemacht!'; btn = 'Freies Üben'; note = 'Du kannst weiter Sterne sammeln. Im Elternbereich kann ein neuer Termin eingetragen werden.'; }
  else { title = dg.goal ? 'Tagesziel geschafft! Noch eine Runde?' : 'Heute: Wiederholen'; note = 'Die Aufgaben, die noch schwer sind, kommen öfter dran.'; }
  const goalN = 12, prog = Math.min(100, Math.round(dg.n / goalN * 100));
  const weak = Object.entries(state.err).filter(e => e[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 4);
  // Kalender
  const E = examD(); let cal = '';
  if (E) { const st = state.plan.start ? parseD(state.plan.start) : today0(); const from = dDiff(st, today0()) > 10 ? addDays(today0(), -3) : st; const days = Math.min(70, dDiff(from, E));
    for (let i = 0; i <= days; i++) { const d = addDays(from, i), k = dstr(d), rec = state.days[k], isT = k === todayStr(), past = d < today0(); const pj = pr[k];
      const lbl = past ? (rec && rec.n ? (rec.secs && rec.secs.length ? rec.secs.join(', ') : rec.n + ' Aufgaben') : 'frei') : pj ? pj.l : '';
      cal += `<div class="day ${isT ? 'today' : ''} ${rec && rec.goal ? 'done' : ''} ${past && !(rec && rec.goal) ? 'past' : ''} ${pj && pj.k === 'exam' ? 'exam' : ''} ${pj && pj.k === 'probe' ? 'probe' : ''}"><b>${WD[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.${rec && rec.goal ? ' ✓' : ''}</b>${isT ? '<i>heute</i><br>' : ''}${esc(lbl)}</div>`; } }
  V.innerHTML = `<div class="sky">${skySVG(state.stars, litCount(), 0)}<div class="skyinfo"><span class="pill"><b>${state.stars}</b> Sterne</span>${dl === null ? '' : dl > 0 ? `<span class="pill">Noch <b>${dl}</b> ${dl === 1 ? 'Tag' : 'Tage'} bis zur Englischarbeit</span>` : dl === 0 ? '<span class="pill"><b>Heute</b> ist die Englischarbeit!</span>' : ''}</div></div>
  <div class="card"><h1>${title}</h1><div class="chips">${chips}</div>${note ? `<p>${note}</p>` : ''}
   <div class="row"><b>Heute: ${dg.n} von ${goalN} Aufgaben</b>${dg.goal ? '<span class="tag ok">Tagesziel ✓</span>' : ''}</div><div class="bar"><i style="width:${prog}%"></i></div>
   <p class="muted">Etwa 15 Minuten. Kein Zeitdruck. Für jede richtige Aufgabe bekommst du einen Stern.</p>
   <div class="row"><button class="btn main" id="start">${btn}</button><button class="btn sec" id="tp">Thema selbst wählen</button>${p.kind === 'exam' ? '' : '<button class="btn sec" id="ex">Probearbeit</button>'}</div></div>
  ${weak.length ? `<div class="card"><h2>Das üben wir öfter</h2><p>${weak.map(w => esc(SUBL[w[0]] || w[0])).join(' · ')}</p><p class="muted">Diese Aufgaben kommen häufiger dran, bis sie gut klappen.</p></div>` : ''}
  ${E ? `<div class="card"><h2>Dein Plan bis zur Englischarbeit</h2><p class="muted">Verpasst du einen Tag, ist das kein Problem. Der Plan verteilt sich von selbst neu.</p><div class="cal">${cal}</div></div>` : `<div class="card"><h2>Dein Plan</h2><p class="muted">Noch kein Termin eingetragen. Jeden Tag kommt ein neuer Abschnitt dran (${pend().length} von ${SECTIONS.length} offen).</p></div>`}`;
  $('#start').onclick = () => {
    if (p.kind === 'learn') startSession('today', { idx: p.idx });
    else if (p.kind === 'exam') renderExamIntro();
    else if (p.kind === 'light') startSession('light', {});
    else if (p.kind === 'examday') startSession('examday', {});
    else startSession('review', {});
  };
  $('#tp').onclick = () => go('topics'); if ($('#ex')) $('#ex').onclick = () => go('exam');
}

/* ================= Themen ================= */
function lvStars(l) { return `<span class="lvl">${[1, 2, 3].map(i => starSvg(i <= l ? '#ffc83d' : '#ddd6c4')).join('')}</span>`; }
function renderTopics() {
  const sec = a => `<h2 class="sect">${a}</h2><div class="grid">${TIDS.filter(t => T[t].area === a).map(t => { const s = ts(t); const rate = s.n ? Math.round(s.ok / s.n * 100) : null;
    return `<button class="tc" data-t="${t}"><span class="ti2">${T[t].icon}</span><b>${T[t].name}</b>${lvStars(s.lv)}<small>${s.n ? `${s.n} Aufgaben · ${rate}% beim 1. Versuch` : 'Noch nicht geübt'}</small>${T[t].focus ? '<span class="tag">Schwerpunkt</span>' : ''}</button>`; }).join('')}</div>`;
  V.innerHTML = `<h1>Themen</h1><p>Tippe auf ein Thema. Du siehst zuerst eine kurze Erklärung.</p>${AREAS.map(sec).join('')}
   <h2 class="sect">Wörter lernen</h2><div class="grid"><button class="tc" data-fl="v1"><span class="ti2">🃏</span><b>Karteikarten</b><small>Medien & Theater</small></button><button class="tc" data-fl="v2"><span class="ti2">🃏</span><b>Karteikarten</b><small>Alltag & Körper</small></button><button class="tc" data-me="all"><span class="ti2">🧠</span><b>Wörter-Memory</b><small>Englisch ↔ Deutsch</small></button></div>`;
  V.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('topic', b.dataset.t));
  V.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => go('flash', b.dataset.fl));
  V.querySelectorAll('[data-me]').forEach(b => b.onclick = () => go('memory', b.dataset.me));
}
function renderTopic(tid) {
  const s = ts(tid); const vocab = tid === 'v1' || tid === 'v2';
  V.innerHTML = `<button class="ib" id="bk">‹ Themen</button><div class="card"><h1>${T[tid].icon} ${T[tid].name}</h1>${CARDS[tid]()}</div>
  <div class="card"><h2>Üben</h2><p>Wähle eine Stufe. Stufe ${s.lv} passt gerade gut zu dir.</p><div class="row">${[1, 2, 3].map(l => `<button class="btn ${l === s.lv ? 'main' : ''}" data-l="${l}">Stufe ${l}</button>`).join('')}</div>
  ${vocab ? `<div class="row" style="margin-top:12px"><button class="btn sec" id="fl">🃏 Karteikarten</button><button class="btn sec" id="me">🧠 Memory</button></div>` : ''}
  ${tid === 'w1' ? `<div class="row" style="margin-top:12px"><button class="btn sec" id="tx">📂 Meine Texte (${state.writings.length})</button></div>` : ''}</div>`;
  $('#bk').onclick = () => go('topics');
  V.querySelectorAll('[data-l]').forEach(b => b.onclick = () => startSession('topic', { tid, lv: +b.dataset.l }));
  if (vocab) { $('#fl').onclick = () => go('flash', tid); $('#me').onclick = () => go('memory', tid); }
  if (tid === 'w1') $('#tx').onclick = () => go('texts');
}
function renderTexts() {
  V.innerHTML = `<button class="ib" id="bk">‹ Schreiben</button><h1>Meine Texte</h1>${state.writings.length ? state.writings.slice().reverse().map(w => `<div class="card"><p class="muted">${deDate(w.d)} · ${esc(w.title)}</p><p class="model">${esc(w.text).replace(/\n/g, '<br>')}</p></div>`).join('') : '<div class="card"><p>Noch keine Texte gespeichert.</p></div>'}`;
  $('#bk').onclick = () => go('topic', 'w1');
}
function renderSky() {
  V.innerHTML = `<h1>Dein Winterhimmel</h1><div class="sky">${skySVG(state.stars, litCount(), 0)}</div>
  <div class="card"><p><b>${state.stars} Sterne</b> leuchten schon. Jeder 10. Stern wird ein großer Weihnachtsstern.</p><p>Für jedes geschaffte Tagesziel geht im Dorf ein Fenster an: <b>${litCount()} von 12</b> Fenstern leuchten.</p></div>`;
}

/* ================= Karteikarten ================= */
function renderFlash(pool) {
  const P = pool === 'v1' ? VPOOL.v1 : pool === 'v2' ? VPOOL.v2 : D.VOC; let deck = shuffle(P).sort((a, b) => (state.werr[b[0]] || 0) - (state.werr[a[0]] || 0)).slice(0, 10); deck = shuffle(deck);
  let i = 0, flip = false, dir = 'en', known = 0, rounds = 0;
  const draw = () => {
    if (i >= deck.length) { const st = 2; state.stars += st; save(); setNav(); sGoal();
      V.innerHTML = `<button class="ib" id="bk">‹ Zurück</button><div class="card"><h1>Stapel geschafft! 🃏</h1><p>Du hast alle Karten durchgearbeitet. Dafür gibt es <b>${st} Sterne</b>.</p><div class="row"><button class="btn main" id="again">Neuer Stapel</button><button class="btn sec" id="hm">Zur Startseite</button></div></div>`;
      $('#bk').onclick = () => go('topics'); $('#again').onclick = () => renderFlash(pool); $('#hm').onclick = () => go('home'); return; }
    const v = deck[i]; const front = dir === 'en' ? `<b>${esc(v[0])}</b>` : `<b>${esc(v[1])}</b>`; const back = dir === 'en' ? `${esc(v[1])}` : `<b>${esc(v[0])}</b>`;
    V.innerHTML = `<button class="ib" id="bk">‹ Zurück</button><div class="card"><div class="row"><h1 style="margin-right:auto">Karteikarten</h1><button class="btn sec" id="dir">${dir === 'en' ? 'EN → DE' : 'DE → EN'} ⇄</button></div>
     <p class="muted">Karte ${i + 1} von ${deck.length}. Tippe auf die Karte zum Umdrehen.</p>
     <button class="fcard ${flip ? 'back' : ''}" id="fc"><span class="fe">${v[2]}</span><span class="fw">${flip ? back : front}</span>${flip ? `<span class="fs">${esc(v[4].replace('___', v[0]).replace(' .', '.'))}</span>` : '<span class="fs muted">?</span>'}</button>
     <div class="row" style="justify-content:center;margin-top:12px"><button class="btn sec" id="sp">🔊 Anhören</button></div>
     <div class="row" style="justify-content:center;margin-top:12px">${flip ? '<button class="btn" id="no">↻ Nochmal üben</button><button class="btn main" id="yes">✓ Gewusst</button>' : ''}</div></div>`;
    $('#bk').onclick = () => go('topics');
    $('#fc').onclick = () => { flip = !flip; draw(); };
    $('#dir').onclick = () => { dir = dir === 'en' ? 'de' : 'en'; flip = false; draw(); };
    $('#sp').onclick = () => { if (VO.st === 'ok') speak([{ t: v[0] }], .9); else toast('Keine englische Stimme gefunden.'); };
    if (flip) { $('#yes').onclick = () => { known++; state.werr[v[0]] = Math.max(0, (state.werr[v[0]] || 0) - .5); save(); i++; flip = false; draw(); };
      $('#no').onclick = () => { state.werr[v[0]] = Math.min(6, (state.werr[v[0]] || 0) + 1); save(); deck.push(v); i++; flip = false; draw(); }; }
  };
  draw();
}

/* ================= Memory ================= */
function renderMemory(pool) {
  const P = pool === 'v1' ? VPOOL.v1 : pool === 'v2' ? VPOOL.v2 : D.VOC; const words = shuffle(P).slice(0, 6);
  const cards = shuffle(words.flatMap((w, k) => [{ k, txt: w[0], en: true }, { k, txt: w[1].split(',')[0], en: false }]));
  let open = [], found = new Set(), moves = 0, busy = false;
  const draw = () => {
    V.innerHTML = `<button class="ib" id="bk">‹ Zurück</button><div class="card"><h1>Wörter-Memory 🧠</h1><p class="muted">Finde die Paare: Englisch und Deutsch. Züge: ${moves}</p>
    <div class="mem">${cards.map((c, i) => `<button class="mc ${open.includes(i) || found.has(c.k) ? 'up' : ''} ${found.has(c.k) ? 'got' : ''} ${c.en ? 'en' : ''}" data-i="${i}">${open.includes(i) || found.has(c.k) ? esc(c.txt) : '⭐'}</button>`).join('')}</div></div>`;
    $('#bk').onclick = () => go('topics');
    V.querySelectorAll('.mc').forEach(b => b.onclick = () => {
      const i = +b.dataset.i; if (busy || open.includes(i) || found.has(cards[i].k)) return; open.push(i); if (cards[i].en && VO.st === 'ok') speak([{ t: cards[i].txt }], .9);
      if (open.length === 2) { moves++; const [a, c] = open; if (cards[a].k === cards[c].k) { found.add(cards[a].k); open = []; sGood(); if (found.size === words.length) { state.stars += 3; save(); setNav(); sGoal();
            setTimeout(() => { V.innerHTML = `<div class="card"><h1>Alle Paare gefunden! 🎉</h1><p>Du hast ${moves} Züge gebraucht. Dafür gibt es <b>3 Sterne</b>.</p><div class="row"><button class="btn main" id="again">Nochmal spielen</button><button class="btn sec" id="hm">Zur Startseite</button></div></div>`; $('#again').onclick = () => renderMemory(pool); $('#hm').onclick = () => go('home'); }, 700); } }
        else { busy = true; setTimeout(() => { open = []; busy = false; draw(); }, 1100); } }
      draw();
    });
  };
  draw();
}

/* ================= Elternbereich ================= */
function renderParents() {
  if (!PUN) { const a = ri(6, 9), b = ri(6, 9);
    V.innerHTML = `<div class="card"><h1>Elternbereich 🔒</h1><p>Bitte kurz rechnen: Wie viel ist <b>${a} × ${b}</b>?</p><input id="pz" class="ti" inputmode="numeric" pattern="[0-9]*" autocomplete="off" style="max-width:160px"><div class="row" style="margin-top:10px"><button class="btn main" id="pk">Öffnen</button></div><p id="pm" class="note"></p></div>`;
    const tryIt = () => { if (+$('#pz').value === a * b) { PUN = true; go('parents'); } else $('#pm').textContent = 'Das stimmt leider nicht.'; };
    $('#pk').onclick = tryIt; $('#pz').onkeydown = e => { if (e.key === 'Enter') tryIt(); }; return; }
  const days = Object.entries(state.days).filter(([, d]) => d.n > 0).sort();
  const rows = days.map(([k, d]) => `<tr><td>${deDate(k)}</td><td class="r">${d.n}</td><td class="r">${d.n ? Math.round(d.ok / d.n * 100) : 0}%</td><td class="r">${Math.round(d.sec / 60)} min</td><td>${d.goal ? '✓' : ''}</td></tr>`).join('');
  const st = TIDS.map(t => ({ t, s: ts(t) })).filter(x => x.s.n >= 4).map(x => ({ ...x, r: x.s.ok / x.s.n }));
  const strong = st.filter(x => x.r >= .8).sort((a, b) => b.r - a.r), weakT = st.filter(x => x.r < .65).sort((a, b) => a.r - b.r);
  const errs = Object.entries(state.err).filter(e => e[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const werr = Object.entries(state.werr).filter(e => e[1] >= 1 && !e[0].startsWith('med:')).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const ex = state.plan.examRes;
  const exH = ex ? `<h3>Probearbeit vom ${deDate(ex.date)}: ${ex.ok} von ${ex.n} Aufgaben ganz richtig</h3>${areaBars(ex.res)}` : '<p class="muted">Noch keine Probearbeit geschrieben.</p>';
  V.innerHTML = `<h1>Elternübersicht</h1>
  <div class="card"><h2>Termin der Englischarbeit</h2><p>${state.plan.exam ? `Eingetragen: <b>${deDate(state.plan.exam)}${parseD(state.plan.exam).getFullYear()}</b>` : 'Noch kein Termin eingetragen.'}</p>
   <label class="lbl" for="ed">Neuer Termin</label><input type="date" id="ed" class="ti" value="${state.plan.exam || ''}" min="${todayStr()}"><div class="row" style="margin-top:8px"><button class="btn main" id="es">Termin speichern</button><span id="esm" class="note"></span></div>
   <p class="note">Der Plan verteilt die offenen Abschnitte (${pend().length} von ${SECTIONS.length}) automatisch auf die Tage bis zum Termin. 2 Tage vorher: Probearbeit. 1 Tag vorher: leichte Wiederholung.</p></div>
  <div class="card"><h2>Geübte Tage</h2>${rows ? `<div class="scroll"><table class="t"><tr><th>Tag</th><th class="r">Aufgaben</th><th class="r">1. Versuch richtig</th><th class="r">Zeit</th><th>Ziel</th></tr>${rows}</table></div>` : '<p class="muted">Noch keine Übungstage.</p>'}
   <p class="muted">Insgesamt ${state.stars} Sterne · ${days.length} Übungstage</p></div>
  <div class="card"><h2>Stärken</h2><p>${strong.length ? strong.map(x => `${T[x.t].name} (${Math.round(x.r * 100)}%)`).join(' · ') : '<span class="muted">Noch zu wenig Daten (ab 4 Aufgaben je Thema).</span>'}</p>
   <h2>Schwächen</h2><p>${weakT.length ? weakT.map(x => `${T[x.t].name} (${Math.round(x.r * 100)}%)`).join(' · ') : '<span class="muted">Keine auffälligen Schwächen.</span>'}</p>
   ${errs.length ? `<h3>Häufige Fehler (kommen öfter dran)</h3><p>${errs.map(e => esc(SUBL[e[0]] || e[0])).join(' · ')}</p>` : ''}
   ${werr.length ? `<h3>Wörter mit Fehlern</h3><p>${werr.map(e => esc(e[0])).join(', ')}</p>` : ''}
   <p class="note">Prozent = beim ersten Versuch richtig.</p></div>
  <div class="card"><h2>Probearbeit</h2>${exH}</div>
  <div class="card"><h2>Gespeicherte Texte</h2>${state.writings.length ? state.writings.slice(-5).reverse().map(w => `<p><span class="muted">${deDate(w.d)} · ${esc(w.title)}</span><br>${esc(w.text)}</p>`).join('') : '<p class="muted">Noch keine Texte.</p>'}</div>
  <div class="card"><h2>Speicherort</h2><p>Der Lernstand wird <b>auf diesem Gerät in diesem Browser</b> gespeichert (localStorage). Er bleibt nach dem Schließen erhalten. Auf einem anderen Gerät oder in einem anderen Browser ist er nicht automatisch da. Kopiere zur Sicherheit ab und zu den Sicherungscode (z. B. in die Notizen).</p>
   <h3>Sicherungscode</h3><textarea id="code" readonly></textarea><div class="row" style="margin-top:8px"><button class="btn sec" id="cp">Code kopieren</button></div>
   <h3>Code einfügen</h3><textarea id="imp" placeholder="Sicherungscode hier einfügen"></textarea><div class="row" style="margin-top:8px"><button class="btn sec" id="ld">Lernstand laden</button><span id="ldm" class="note"></span></div>
   <h3>Einstellungen</h3><div class="row"><button class="btn sec" id="snd2">${state.sound ? 'Töne ausschalten' : 'Töne einschalten'}</button><button class="btn" id="rst">Alles zurücksetzen</button><span id="rsm" class="note"></span></div>
   <p class="note">Stimme für das Hören: ${VO.st === 'ok' ? esc(VO.A.name + ' (' + VO.A.lang + ')') + (VO.B && VO.B !== VO.A ? ' und ' + esc(VO.B.name) : '') : 'keine englische Stimme gefunden'}.</p></div>`;
  $('#code').value = exportCode();
  $('#es').onclick = () => { const v = $('#ed').value; if (!v || v < todayStr()) { $('#esm').textContent = 'Bitte ein Datum ab heute wählen.'; return; } state.plan.exam = v; state.plan.set = true; if (!state.plan.start) state.plan.start = todayStr(); save(); $('#esm').textContent = 'Gespeichert. Der Plan ist angepasst.'; setTimeout(() => go('parents'), 900); };
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(exportCode()); toast('Code kopiert'); } catch (e) { $('#code').select(); toast('Bitte den markierten Text kopieren'); } };
  $('#ld').onclick = () => { const r = importCode($('#imp').value); $('#ldm').textContent = r ? 'Geladen!' : 'Der Code ist leider nicht gültig.'; if (r) { setNav(); setTimeout(() => go('parents'), 700); } };
  $('#snd2').onclick = () => { state.sound = !state.sound; save(); go('parents'); };
  let arm = false; $('#rst').onclick = () => { if (!arm) { arm = true; $('#rsm').textContent = 'Wirklich? Alle Sterne, Texte und der Plan werden gelöscht. Nochmal tippen zum Bestätigen.'; return; } state = fresh(); save(); PUN = false; go('home'); toast('Zurückgesetzt'); };
}
function areaBars(res) { return AREAS.map(a => { const r = res[a]; if (!r || !r[1]) return ''; const p = Math.round(r[0] / r[1] * 100); return `<div class="hb"><span class="hbl">${a}</span><span class="hbar"><i style="width:${p}%;background:${p >= 75 ? '#17834f' : p >= 50 ? '#e0a21b' : '#c9372f'}"></i></span><span>${p}%</span></div>`; }).join(''); }

/* ================= Probearbeit ================= */
const EXAM = [['h4', 'rScenes'], ['h4', 'rTick'], ['h1', 'hDictW'], ['h2', 'hPrice'], ['h3', 'hGap'],
  ['r1', 'pQ'], ['r1', 'pWrong'], ['r2', 'tCloze'], ['r2', 'tQ'],
  ['v1', 'v1gap'], ['v2', 'v2type'], ['v1', 'v1pic'], ['v3', 'sType'],
  ['g1', 'g1type'], ['g2', 'g2choice'], ['g2', 'g2gap'], ['g3', 'g3order'], ['g4', 'g4type'], ['g4', 'g4than'], ['g5', 'g5type'], ['g6', 'g6plus'],
  ['m1', 'med']];
function renderExamIntro() {
  view = 'exam'; setNav();
  V.innerHTML = `<div class="card"><h1>Probearbeit 📝</h1><p>${EXAM.length} Aufgaben aus allen Bereichen: <b>Hören, Lesen, Wortschatz, Grammatik und Mediation</b>.</p><p>Wie in der echten Arbeit gibt es keine Tipps und nur einen Versuch. Es gibt keinen Zeitdruck. Mach Pausen, wenn du willst.</p><p>Am Ende siehst du, was schon gut klappt und was du noch üben kannst.</p><div class="row"><button class="btn main" id="go">Starten</button><button class="btn sec" id="bk">Zurück</button></div></div>`;
  $('#go').onclick = () => startSession('exam', {}); $('#bk').onclick = () => go('home');
}

/* ================= Übungs-Ablauf ================= */
function genReview(light, mem, area) {
  let pool = []; TIDS.forEach(t => { if (area && T[t].area !== area) return; if (t === 'w1') return; const L = light ? 1 : ts(t).lv; T[t].subs.forEach(s => { if (s[0] === 'pNext' || !s[1].includes(L)) return; pool.push([t, s]); }); });
  const touched = pool.filter(([t]) => ts(t).n > 0); if (touched.length >= 4 && !area) pool = touched.concat(pool.filter(([t]) => T[t].focus));
  const [tid, s] = wpick(pool, ([t, s]) => (FOCUS[s[0]] || 1) * (light ? 1 : 1 + 1.5 * Math.min(4, state.err[s[0]] || 0)));
  const lv = light ? s[1][0] : Math.min(Math.max(ts(tid).lv, s[1][0]), s[1][s[1].length - 1]);
  return finish(G[s[0]](lv, mem), tid, s[0], lv);
}
function startSession(type, o) {
  const items = []; let title = '';
  if (type === 'today') {
    const merged = {}; o.idx.forEach(i => SECTIONS[i].t.forEach(([t, n]) => merged[t] = (merged[t] || 0) + n));
    const tot = Object.values(merged).reduce((a, b) => a + b, 0); const f = Math.min(1, 12 / tot);
    Object.entries(merged).forEach(([t, n], k) => { if (k === 0 || ts(t).n < 6) items.push({ k: 'card', t }); const c = Math.max(1, Math.round(n * f)); for (let i = 0; i < c; i++) items.push({ k: 'task', t }); });
    items.push({ k: 'task', rev: true }, { k: 'task', rev: true }); title = o.idx.map(i => SECTIONS[i].n).join(' + ');
  } else if (type === 'topic') { for (let i = 0; i < (o.tid === 'w1' ? 1 : o.tid === 'm1' ? 3 : 8); i++) items.push({ k: 'task', t: o.tid, lv: o.lv }); title = T[o.tid].name; }
  else if (type === 'exam') { EXAM.forEach(([t, sub]) => items.push({ k: 'task', t, sub, lv: 2 })); title = 'Probearbeit'; }
  else if (type === 'light') { items.push({ k: 'task', t: 'h1', lv: 1 }); for (let i = 0; i < 7; i++) items.push({ k: 'task', rev: true, light: true }); items.push({ k: 'task', t: 'h3', lv: 1 }); title = 'Leichte Wiederholung'; }
  else if (type === 'examday') { for (let i = 0; i < 4; i++) items.push({ k: 'task', rev: true, light: true }); items.push({ k: 'task', t: 'h2', lv: 1 }); title = 'Aufwärmen'; }
  else { for (let i = 0; i < 4; i++) items.push({ k: 'task', rev: true }); items.push({ k: 'task', t: 'h4', lv: Math.min(3, ts('h4').lv) }); for (let i = 0; i < 4; i++) items.push({ k: 'task', rev: true }); items.push({ k: 'task', t: 'h3' }); for (let i = 0; i < 2; i++) items.push({ k: 'task', rev: true }); title = 'Wiederholen'; }
  S = { type, o, items, i: -1, title, stars0: state.stars, ok: 0, n: 0, res: {}, wrongs: [], mem: {}, lastSub: '' }; view = 'practice'; setNav(); next();
}
function next() {
  stopSpeak(); VO.onchange = [];
  S.i++; if (S.i >= S.items.length) return endSession(); const it = S.items[S.i];
  if (it.k === 'card') { renderShell(`<h1>${T[it.t].icon} ${T[it.t].name}</h1>${CARDS[it.t]()}<div class="act stick"><button class="btn main" id="nx">Verstanden – los!</button></div>`); $('#nx').onclick = next; return; }
  let t; const mem = S.mem;
  if (it.rev) t = genReview(it.light, mem); else if (it.sub) t = genSub(it.sub, it.lv, mem); else t = genTopic(it.t, it.lv || ts(it.t).lv, mem, S.lastSub);
  S.lastSub = t.sub; S.task = t; S.att = 0; S.t0 = Date.now(); S.locked = false;
  renderShell('<div id="task"></div>'); mountTask();
}
function renderShell(inner) {
  document.body.classList.add('prac'); fitH();
  const tasks = S.items.filter(x => x.k === 'task').length, doneT = S.items.slice(0, S.i).filter(x => x.k === 'task').length;
  V.innerHTML = `<div class="ph"><span class="t">${esc(S.title)}</span><span class="cntr">${Math.min(doneT + 1, tasks)} / ${tasks}</span><span class="dots">${S.items.filter(x => x.k === 'task').map((_, i) => `<i class="${i < doneT ? 'd' : i === doneT ? 'c' : ''}"></i>`).join('')}</span><button class="ib" id="ps">Pause</button></div><div class="card pc">${inner}</div>`;
  $('#ps').onclick = () => { stopSpeak(); if (S && S.type === 'today' && S.n >= 6) markSections(); go('home'); };
}
function audioPanel(a) {
  return `<div class="aud" id="aud"><div class="ahead">🎧 <b>Hörtext</b><span id="ast" class="ast"></span></div>
   <div class="abtn" id="abtn"><button class="btn main" id="aPlay">▶ Abspielen</button><button class="btn sec" id="aAgain">↻ Nochmal</button><button class="btn sec" id="aSlow">🐢 Langsam</button></div>
   ${a.scenes ? `<div class="ascn" id="ascn"><span>Einzelne Szene:</span>${a.scenes.map((_, i) => `<button class="btn sec sm" data-sc="${i}">Szene ${i + 1}</button>`).join('')}</div>` : ''}
   <div id="ano" class="ano hide"><p><b>Auf diesem Gerät ist keine englische Stimme installiert.</b></p><p>So geht es auf dem iPad/iPhone: <b>Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Englisch</b> (z. B. eine britische Stimme laden). Danach die Seite neu laden.</p><p>Bis dahin kannst du den Text lesen:</p><button class="btn sec" id="ashow">📖 Text anzeigen</button><div id="atxt" class="atxt hide">${a.tr}</div></div></div>`;
}
function mountAudio(t) {
  const a = t.audio; let last = a.segs, lastRate = 1;
  const st = $('#ast'); const busy = on => { if (st) st.innerHTML = on ? '<span class="wave">🔊 läuft …</span>' : ''; };
  const play = (segs, rate) => { last = segs; lastRate = rate; busy(true); speak(segs, rate, () => busy(false)); };
  $('#aPlay').onclick = () => play(a.segs, 1);
  $('#aAgain').onclick = () => play(last, lastRate);
  $('#aSlow').onclick = () => play(last, .7);
  $$('#ascn [data-sc]').forEach(b => b.onclick = () => play(a.scenes[+b.dataset.sc], 1));
  $('#ashow').onclick = () => { $('#atxt').classList.toggle('hide'); };
  const upd = () => { const none = VO.st === 'none'; $('#ano').classList.toggle('hide', !none); $('#abtn').classList.toggle('hide', none); const sc = $('#ascn'); if (sc) sc.classList.toggle('hide', none); if (VO.st === 'wait' && st) st.textContent = 'Stimme wird geladen …'; else if (st && !st.querySelector('.wave')) st.textContent = ''; };
  VO.onchange.push(upd); upd();
}
function mountTask() {
  const t = S.task, box = $('#task'); const hasVis = !!(t.vis || t.audio || t.ctx);
  box.innerHTML = `<div class="q">${t.q}</div><div class="tw ${hasVis ? 'two' : 'novis'} ${t.ctx ? 'hasctx' : ''}"><div class="vis" id="vis">${t.audio ? audioPanel(t.audio) : ''}${t.ctx ? `<div class="ctx"><button class="ctxt" id="ctxt">📖 Text ausblenden</button><div class="ctxb" id="ctxb">${t.ctx}</div></div>` : ''}${t.vis ? `<div class="pic">${t.vis}</div>` : ''}</div><div class="side" id="side"><div class="inp" id="inp"></div><div class="fbk" id="fbk" aria-live="polite"></div><div class="act stick" id="act"></div></div></div>`;
  if (t.audio) mountAudio(t);
  if (t.ctx) $('#ctxt').onclick = () => { const b = $('#ctxb'); b.classList.toggle('hide'); $('#ctxt').textContent = b.classList.contains('hide') ? '📖 Text einblenden' : '📖 Text ausblenden'; };
  const inp = $('#inp'); t.get = null;
  const chkBtn = (label) => { $('#act').innerHTML = `<button class="btn main" id="chk">${label || 'Prüfen'}</button>`; $('#chk').onclick = () => { if (S.locked) return; submit(t.get()); }; };
  if (t.kind === 'choice') {
    inp.innerHTML = `<div class="opts ${t.cls || ''} ${t.strike ? 'strike' : ''}">${t.opts.map((o, i) => `<button class="opt" data-i="${i}">${t.cls === 'pics' ? `<span class="emo">${o}</span>` : esc(o)}</button>`).join('')}</div>`;
    inp.onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled || S.locked) return; submit(t.opts[+b.dataset.i], b); };
    t.showSol = () => $$('.opt').forEach((b, i) => { if (t.opts[i] === t.ans) b.classList.add(t.strike ? 'struck' : 'yes'); });
  } else if (t.kind === 'type') {
    inp.innerHTML = `<input id="ti" class="ti ${t.long ? 'long' : ''}" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Deine Antwort" placeholder="Hier schreiben …">`;
    const el = $('#ti'); el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#chk') && $('#chk').click(); } };
    if (matchMedia('(pointer:fine)').matches && !t.audio) setTimeout(() => el.focus(), 50);
    t.get = () => el.value; chkBtn();
    t.lock = () => { el.readOnly = true; };
  } else if (t.kind === 'order') {
    let seq = []; const N = t.ans.length;
    const draw = () => { inp.innerHTML = `<div class="sline">${[...Array(N)].map((_, k) => `<button class="slot ${seq[k] !== undefined ? 'f' : ''}" data-s="${k}">${seq[k] !== undefined ? esc(t.tiles[seq[k]]) : ''}</button>`).join('')}<span class="dot">.</span></div><div class="tiles">${t.tiles.map((x, i) => `<button class="tile" data-i="${i}" ${seq.includes(i) ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div><p class="note">Tippe die Wörter der Reihe nach an. Tippe ein Wort im Satz an, um es zurückzulegen.</p>`; };
    draw();
    inp.onclick = e => { if (S.locked) return; const a = e.target.closest('[data-i]'), s = e.target.closest('[data-s]'); if (a && !a.disabled && seq.length < N) { seq.push(+a.dataset.i); draw(); } else if (s && seq[+s.dataset.s] !== undefined) { seq.splice(+s.dataset.s, 1); draw(); } };
    t.get = () => seq.length < N ? { empty: 'Lege zuerst alle Lücken im Satz voll.' } : seq.map(i => t.tiles[i]);
    t.check = v => ({ ok: normS(v.join(' ')) === normS(t.ans.join(' ')) });
    t.reset = () => { seq = []; draw(); };
    chkBtn();
  } else if (t.kind === 'cloze') {
    const vals = t.gaps.map(() => ''); const lock = t.gaps.map(() => false); let act = 0;
    const draw = () => {
      const txt = t.text.replace(/\{(\d+)\}/g, (_, i) => `<button class="gapb ${+i === act ? 'act' : ''} ${vals[i] ? 'f' : ''} ${lock[i] ? 'yes' : ''} ${t._bad && t._bad[i] ? 'no' : ''}" data-g="${i}">${vals[i] ? esc(vals[i]) : '&nbsp;' + (+i + 1) + '&nbsp;'}</button>`);
      inp.innerHTML = `<div class="ctext">${txt}</div><div class="wbox"><small>Wortkasten</small>${t.box.map((w, i) => `<button class="wb" data-w="${i}">${esc(w)}</button>`).join('')}</div>`;
    };
    draw();
    inp.onclick = e => { if (S.locked) return; const g = e.target.closest('[data-g]'), w = e.target.closest('[data-w]');
      if (g) { const i = +g.dataset.g; if (lock[i]) return; act = i; draw(); }
      else if (w) { if (act < 0 || lock[act]) return; vals[act] = t.box[+w.dataset.w]; if (t._bad) t._bad[act] = false; let nx = -1; for (let k = 1; k <= vals.length; k++) { const j = (act + k) % vals.length; if (!vals[j] && !lock[j]) { nx = j; break; } } act = nx >= 0 ? nx : act; draw(); } };
    t.get = () => vals.some(v => !v) ? { empty: 'Fülle zuerst alle Lücken.' } : vals.slice();
    t.check = v => { const per = v.map((x, i) => normW(x) === normW(t.gaps[i])); return { ok: per.every(Boolean), per, score: per.filter(Boolean).length / per.length }; };
    t.partial = per => { per.forEach((ok, i) => { if (ok) lock[i] = true; else vals[i] = ''; }); t._bad = per.map(x => !x); act = per.findIndex(x => !x); draw(); };
    t.showSol = () => { t.gaps.forEach((g, i) => { if (!lock[i]) { vals[i] = g; } lock[i] = true; }); t._bad = null; draw(); $$('.gapb').forEach(b => b.classList.add('yes')); };
    t.ansTxt = t.gaps.map((g, i) => `${i + 1}. ${esc(g)}`).join(' · ');
    chkBtn();
  } else if (t.kind === 'match') {
    const sel = t.rows.map(() => null); const lock = t.rows.map(() => false);
    const show = o => t.tf ? (o === 'true' ? '✓ true' : '✗ false') : t.pics ? `<span class="emo">${o}</span>` : esc(o);
    const draw = () => { inp.innerHTML = `<div class="mrows ${t.pics ? 'pics' : ''} ${t.tf ? 'tf' : ''}">${t.rows.map((r, i) => `<div class="mrow ${lock[i] ? 'ok' : ''}"><div class="mlab">${r.lab}</div><div class="mopts">${r.opts.map((o, k) => `<button class="mo ${sel[i] === o ? 'sel' : ''} ${lock[i] && sel[i] === o ? 'yes' : ''} ${t._bad && t._bad[i] && sel[i] === o ? 'no' : ''}" data-r="${i}" data-k="${k}">${show(o)}</button>`).join('')}</div></div>`).join('')}</div>`; };
    draw();
    inp.onclick = e => { if (S.locked) return; const b = e.target.closest('[data-r]'); if (!b) return; const i = +b.dataset.r; if (lock[i]) return; sel[i] = t.rows[i].opts[+b.dataset.k]; if (t._bad) t._bad[i] = false; draw(); };
    t.get = () => sel.some(x => x === null) ? { empty: 'Wähle zuerst in jeder Zeile eine Antwort.' } : sel.slice();
    t.check = v => { const per = v.map((x, i) => x === t.rows[i].ans); return { ok: per.every(Boolean), per, score: per.filter(Boolean).length / per.length }; };
    t.partial = per => { per.forEach((ok, i) => { if (ok) lock[i] = true; }); t._bad = per.map(x => !x); draw(); };
    t.showSol = () => { t.rows.forEach((r, i) => { sel[i] = r.ans; lock[i] = true; }); t._bad = null; draw(); };
    t.ansTxt = t.rows.map(r => `${r.lab}: ${show(r.ans)}`).join('<br>');
    chkBtn();
  } else if (t.kind === 'multi') {
    const on = new Set(); const draw = () => { inp.innerHTML = `<div class="opts multi">${t.opts.map((o, i) => `<button class="opt ${on.has(o) ? 'sel' : ''}" data-i="${i}">${esc(o)}</button>`).join('')}</div>`; }; draw();
    inp.onclick = e => { if (S.locked) return; const b = e.target.closest('[data-i]'); if (!b) return; const o = t.opts[+b.dataset.i]; on.has(o) ? on.delete(o) : on.add(o); draw(); };
    t.get = () => on.size ? [...on] : { empty: 'Tippe zuerst Wörter an.' };
    t.check = v => { const A = new Set(t.ans); const okN = t.opts.filter(o => A.has(o) === v.includes(o)).length; return { ok: v.length === A.size && v.every(x => A.has(x)), score: okN / t.opts.length }; };
    t.showSol = () => $$('.opt').forEach((b, i) => { const o = t.opts[i]; b.classList.remove('sel'); if (t.ans.includes(o)) b.classList.add('yes'); else b.classList.add('no'); });
    t.ansTxt = t.ans.join(', ');
    chkBtn();
  } else if (t.kind === 'fields') {
    inp.innerHTML = `<div class="scroll"><table class="ft"><tr>${t.cols.map(c => `<th>${c}</th>`).join('')}</tr>${t.rows.map((r, i) => `<tr>${r.map((c, k) => c.txt !== undefined ? `<td class="given">${esc(c.txt)}</td>` : `<td><input class="ti fi" data-r="${i}" data-c="${k}" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="${t.cols[k]}"></td>`).join('')}</tr>`).join('')}</table></div>`;
    const cells = () => $$('.fi');
    t.get = () => { const v = cells().map(e => e.value); return v.some(x => !x.trim()) ? { empty: 'Fülle zuerst alle Felder aus.' } : v; };
    const defs = t.rows.flatMap(r => r.filter(c => c.ans));
    t.check = v => { let msg = null; const per = v.map((x, i) => { const r = typeCheck(defs[i].ans, { rules: defs[i].rules })(x); if (!r.ok && !msg && r.msg) msg = r.msg; return !!r.ok; }); return { ok: per.every(Boolean), per, msg, score: per.filter(Boolean).length / per.length }; };
    t.partial = per => cells().forEach((e, i) => { e.classList.toggle('yes', per[i]); e.classList.toggle('no', !per[i]); if (per[i]) e.readOnly = true; });
    t.showSol = () => cells().forEach((e, i) => { const right = defs[i].ans[0]; if (normW(e.value) !== normW(right)) { e.insertAdjacentHTML('afterend', `<div class="solx">${diffMark(e.value, right)}</div>`); } e.readOnly = true; });
    t.ansTxt = defs.map(d => d.ans[0]).join(', ');
    $$('.fi').forEach((e, i, A) => e.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (A[i + 1]) A[i + 1].focus(); else $('#chk').click(); } });
    chkBtn();
  } else if (t.kind === 'build') {
    const sents = []; let who = null;
    const draw = () => { inp.innerHTML = `<div class="bsents">${sents.length ? sents.map((s, i) => `<div class="bs">${esc(s)} <button class="x" data-x="${i}" aria-label="Satz löschen">✕</button></div>`).join('') : '<p class="muted">Noch keine Sätze.</p>'}${who ? `<div class="bs cur">${esc(who)} …</div>` : ''}</div>
      ${t.groups.map((g, gi) => `<div class="bgrp ${(gi === 0) === !!who ? 'dim' : ''}"><small>${g[0]}</small>${g[1].map((c, k) => `<button class="wb" data-g="${gi}" data-k="${k}">${esc(c)}</button>`).join('')}</div>`).join('')}`; };
    draw();
    inp.onclick = e => { if (S.locked) return; const x = e.target.closest('[data-x]'); if (x) { sents.splice(+x.dataset.x, 1); draw(); return; } const b = e.target.closest('[data-g]'); if (!b) return; const g = +b.dataset.g, c = t.groups[g][1][+b.dataset.k]; if (g === 0) { who = c; } else if (who) { sents.push(who + ' ' + c); who = null; } else { toast('Tippe zuerst, wer etwas tut.'); } draw(); };
    t.get = () => sents.length < t.min ? { empty: `Bau mindestens ${t.min} Sätze.` } : sents;
    t.check = () => ({ ok: true });
    t.after = `<h3>Deine Sätze</h3><p class="model" id="mysent"></p><h3>So könnte es weitergehen</h3><p class="model">${esc(t.model)}</p>`;
    t.onOk = v => { const m = $('#mysent'); if (m) m.textContent = v.join(' '); };
    chkBtn('Fertig');
  } else if (t.kind === 'write') { mountWrite(t); }
}
function mountWrite(t) {
  const W = t.W, inp = $('#inp');
  inp.innerHTML = `<div class="wbox"><small>Satzbausteine (antippen)</small>${W.chunks.map((c, i) => `<button class="wb" data-c="${i}">${esc(c)}</button>`).join('')}</div><textarea id="wt" class="wt" placeholder="Schreib hier auf Englisch …" autocapitalize="sentences" spellcheck="false"></textarea>`;
  const ta = $('#wt');
  inp.onclick = e => { const b = e.target.closest('[data-c]'); if (!b || S.locked) return; const c = W.chunks[+b.dataset.c]; const v = ta.value; ta.value = v + (v && !/\s$/.test(v) ? ' ' : '') + c + (/[.!?:]$/.test(c) ? ' ' : ' '); };
  $('#act').innerHTML = '<button class="btn main" id="wchk">Fertig – prüfen</button>';
  $('#wchk').onclick = () => {
    const txt = ta.value.trim(); if (txt.length < 15) { fb('hint', 'Schreib noch ein bisschen mehr – mindestens 3 Sätze.'); return; }
    const hs = writeHints(txt);
    fb(hs.length ? 'hint' : 'good', `${hs.length ? '<b>Schau nochmal hier:</b><ul>' + hs.map(h => `<li>${h}</li>`).join('') + '</ul>' : '<b>Super!</b> Ich finde keine typischen Fehler.'}<h3>Checkliste</h3>${D.WRITE_CHECK.map(c => `<label class="chk"><input type="checkbox"> <span>${c}</span></label>`).join('')}<h3>Mustertext</h3><p class="model">${esc(W.model)}</p>`);
    $('#act').innerHTML = '<button class="btn" id="wfix">Noch verbessern</button><button class="btn main" id="wsave">Speichern</button>';
    $('#wfix').onclick = () => { ta.focus(); };
    $('#wsave').onclick = () => { if (S.locked) return; S.locked = true; state.writings.push({ d: todayStr(), id: W.id, title: W.title, text: ta.value.trim() }); state.writings = state.writings.slice(-40); ta.readOnly = true;
      record(t, true, true); for (let i = 0; i < 3; i++) addStar(i ? null : $('#wsave')); sGood(); fb('good', '<b>Gespeichert!</b> Du bekommst 3 Sterne. Deine Texte findest du unter Themen → Schreiben → Meine Texte.'); done(); };
  };
}
function writeHints(txt) {
  const h = []; const low = ' ' + txt.toLowerCase().replace(/[^a-z' ]+/g, ' ') + ' ';
  const sents = txt.split(/[.!?]+/).filter(s => s.trim().split(/\s+/).length >= 3); if (sents.length < 3) h.push('Schreib mindestens <b>3 Sätze</b> (mit Punkt am Ende).');
  const bad = []; D.COMP.forEach(([b, c, s, r]) => { if (r === 'more') bad.push(b + 'er', b + 'est', b.replace(/e$/, '') + 'er', b.replace(/e$/, '') + 'est'); if (r === 'irr') bad.push(b + 'er', b + 'est'); if (r === 'y') bad.push(b + 'er', b + 'est'); if (r === 'dbl') bad.push(b + 'er', b + 'est'); });
  const bf = uniq(bad.filter(w => low.includes(' ' + w + ' '))); if (bf.length) h.push(`Steigerung prüfen: <b>${bf.join(', ')}</b> – richtig ist z. B. ${bf.map(w => { const c = D.COMP.find(c => [c[0] + 'er', c[0] + 'est', c[0].replace(/e$/, '') + 'er', c[0].replace(/e$/, '') + 'est'].includes(w)); return c ? (w.endsWith('est') ? 'the ' + c[2] : c[1]) : w; }).join(', ')}.`);
  const dbl = [...low.matchAll(/ (more|most) (\w+) /g)].filter(m => COMPF.has(m[2]) || SUPF.has(m[2])); if (dbl.length) h.push(`Nicht doppelt steigern: <b>${dbl[0][1]} ${dbl[0][2]}</b>. Entweder -er/-est oder more/most.`);
  const supNoThe = [...low.matchAll(/ (\w+'?\w*) (most \w+|\w+est) /g)].filter(m => (SUPF.has(m[2]) || m[2].startsWith('most ')) && !['the', 'my', 'your', 'his', 'her', 'our', 'their', 'its'].includes(m[1]) && !/'s$/.test(m[1]));
  if (supNoThe.length) h.push(`Superlativ ohne <b>the</b>? „${supNoThe[0][2]}" → <b>the ${supNoThe[0][2]}</b>`);
  const adv = ['goodly', 'fastly', 'happyly', 'easyly', 'carefuly', 'beautifuly', 'angryly'].filter(w => low.includes(' ' + w + ' ')); if (adv.length) h.push(`Adverb prüfen: <b>${adv.join(', ')}</b> (good → well, happy → happily, careful → carefully).`);
  if (/ (sings?|sang|plays?|played|speaks?|spoke|dances?|danced|acts?|acted|reads?) (very |really )?good /.test(low)) h.push('Wie jemand etwas tut: <b>well</b>, nicht good (She sings <b>well</b>).');
  const fq = low.match(/ (watch|watches|go|goes|stream|streams|listen|listens|chat|chats|meet|meets|play|plays|read|reads) (often|always|usually|sometimes) /); if (fq) h.push(`Wortstellung: <b>${fq[2]}</b> steht <b>vor</b> dem Verb („${fq[2]} ${fq[1]}").`);
  if (/ (than) /.test(low) === false && / (\w+er|more \w+) (as|then) /.test(low)) h.push('Beim Vergleich heißt es <b>than</b> (nicht as/then).');
  return h;
}
function fb(cls, html) { const f = $('#fbk'); f.className = 'fbk ' + cls; f.innerHTML = html; }
function submit(v, btn) {
  const t = S.task; if (S.locked) return;
  if (v && v.empty) { fb('hint', v.empty); return; }
  const r = t.check(v) || { ok: false };
  if (r.empty) { fb('hint', 'Gib zuerst eine Antwort ein.'); return; }
  if (S.type === 'exam') {
    S.locked = true; const sc = r.ok ? 1 : (r.score || 0); record(t, r.ok, r.ok); const a = t.area; const rr = S.res[a] || (S.res[a] = [0, 0]); rr[0] += sc; rr[1]++; S.n++;
    if (r.ok) { S.ok++; addStar(); } else S.wrongs.push({ t, v });
    if (btn) btn.classList.add('sel'); if (t.lock) t.lock(); fb('sol', 'Antwort gespeichert.'); done(true); return;
  }
  if (r.ok) {
    S.locked = true; if (btn) btn.classList.add(t.strike ? 'struck' : 'yes'); if (t.lock) t.lock(); if (t.partial && r.per) t.partial(r.per);
    record(t, S.att === 0, true); addStar(btn || $('#chk')); sGood();
    fb('good', `<b>${S.att === 0 ? pick(['Super!', 'Richtig!', 'Stark gemacht!', 'Genau!', 'Klasse!', 'Well done!', 'Great!']) : 'Jetzt stimmt es!'}</b> Du bekommst einen Stern.${t.strike ? ` Richtig heißt es: <b>${esc(t.opts.find(o => o !== t.ans))}</b>.` : ''}`);
    if (t.onOk) setTimeout(() => t.onOk(v), 0);
    done(); return;
  }
  S.att++;
  if (btn) { btn.classList.add('no'); btn.disabled = true; }
  if (S.att === 1) {
    sSoft(); if (t.partial && r.per) t.partial(r.per);
    const part = r.per ? ` ${r.per.filter(Boolean).length} von ${r.per.length} stimmen schon (grün).` : '';
    fb('hint', `<b>Noch nicht ganz.</b>${part} ${r.msg || t.hint || ''} Versuch es nochmal.`);
    if (t.kind === 'order' && t.reset) t.reset();
    return;
  }
  S.locked = true; record(t, false, false); if (t.showSol) t.showSol(v); if (t.lock) t.lock();
  const mine = t.kind === 'type' ? `<p>Du hast geschrieben: <s>${esc(v)}</s><br>Richtig: <b>${diffMark(v, [].concat(t.acc || t.ans)[0])}</b></p>` : '';
  fb('sol', `<b>Schau mal, so geht es:</b>${mine || `<p>Lösung: <b>${t.ansTxt || esc(t.ans)}</b></p>`}${t.sol ? `<p class="rule">${t.sol}</p>` : ''}`);
  done();
}
function done(exam) {
  const sd = $('#side'); if (sd) sd.classList.add('resolved'); const t = S.task;
  let extra = '';
  if (!exam && t.audio) extra += `<details class="trd" open><summary><b>So hieß der Hörtext</b></summary><div>${t.audio.tr}</div></details>`;
  if (!exam && t.after) extra += t.after;
  if (extra) $('#fbk').insertAdjacentHTML('beforeend', `<div class="after">${extra}</div>`);
  $('#act').innerHTML = '<button class="btn main" id="nx">Weiter</button>'; $('#nx').onclick = next;
  if (!matchMedia('(pointer:coarse)').matches) $('#nx').focus();
}
function record(t, first, fin) {
  const s = ts(t.topic), d = dayRec(); s.n++; d.n++; d.sec += Math.min(240, Math.round((Date.now() - S.t0) / 1000)); if (first) { s.ok++; d.ok++; } if (t.area === 'Hören') d.hear = (d.hear || 0) + 1;
  if (S.type !== 'exam' || !first) {
    if (first) { state.err[t.sub] = Math.max(0, (state.err[t.sub] || 0) - .5); if (!state.err[t.sub]) delete state.err[t.sub]; }
    else state.err[t.sub] = Math.min(6, (state.err[t.sub] || 0) + (fin ? .5 : 1));
    (t.words || []).forEach(w => { if (first) { state.werr[w] = Math.max(0, (state.werr[w] || 0) - .5); if (!state.werr[w]) delete state.werr[w]; } else state.werr[w] = Math.min(6, (state.werr[w] || 0) + 1); });
  }
  if (S.type !== 'exam' && !(S.items[S.i] && S.items[S.i].light) && t.lv) {
    if (first) { s.st++; s.fl = 0; if (s.st >= 4 && s.lv < 3 && t.lv >= s.lv) { s.lv++; s.st = 0; setTimeout(() => toast(`Neue Stufe ${s.lv}: ${T[t.topic].name}`), 400); } }
    else { s.st = 0; if (!fin) { s.fl++; if (s.fl >= 2 && s.lv > 1) { s.lv--; s.fl = 0; } } }
  }
  S.n += S.type === 'exam' ? 0 : 1; if (first && S.type !== 'exam') S.ok++;
  save();
}
function addStar(el) {
  state.stars++; save(); $('#cntn').textContent = state.stars; if (!el) return;
  try { const a = el.getBoundingClientRect(), b = $('#cnt').getBoundingClientRect(); const f = document.createElement('div'); f.className = 'fly'; f.innerHTML = starSvg(); f.style.left = (a.left + a.width / 2 - 20) + 'px'; f.style.top = (a.top - 10) + 'px'; document.body.appendChild(f);
    requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transform = `translate(${b.left - a.left - a.width / 2 + 20}px,${b.top - a.top + 10}px) scale(.6)`; f.style.opacity = '.2'; })); setTimeout(() => f.remove(), 1000); } catch (e) { }
}
function markSections() { const d = dayRec(); (S.o.idx || []).forEach(i => { if (!state.plan.done.includes(i)) state.plan.done.push(i); const n = SECTIONS[i].n; d.secs = d.secs || []; if (!d.secs.includes(n)) d.secs.push(n); }); save(); }
function endSession() {
  stopSpeak(); document.body.classList.remove('prac'); const got = state.stars - S.stars0; let extra = '', bonus = 0; const d = dayRec();
  const isPlan = ['today', 'exam', 'light', 'examday', 'review'].includes(S.type) || d.n >= 15;
  if (S.type === 'today') markSections();
  if (isPlan && !d.goal) { d.goal = true; bonus = 3; state.stars += 3; extra = `<p><b>Tagesziel geschafft!</b> Du bekommst 3 Bonus-Sterne und im Dorf geht ein Fenster an.</p>`; sGoal(); }
  let exH = '';
  if (S.type === 'exam') {
    state.plan.examRes = { date: todayStr(), ok: S.ok, n: S.n, res: S.res };
    const weakA = AREAS.filter(a => S.res[a] && S.res[a][0] / S.res[a][1] < .8);
    exH = `<h2>${S.ok} von ${S.n} Aufgaben ganz richtig</h2>${areaBars(S.res)}<h3>${weakA.length ? 'Das kannst du noch üben:' : 'Alles stark – wow!'}</h3><p>${weakA.join(' · ')}</p>
    ${S.wrongs.length ? `<details><summary><b>Lösungen ansehen</b></summary>${S.wrongs.map(({ t, v }) => `<div class="wr"><div>${t.q}</div><div>Lösung: <b>${t.ansTxt || esc(t.ans)}</b></div>${t.sol ? `<div class="rule">${t.sol}</div>` : ''}</div>`).join('')}</details>` : ''}`;
  }
  save(); setNav();
  V.innerHTML = `<div class="sky">${skySVG(state.stars, litCount(), got + bonus)}</div><div class="card"><h1>${S.type === 'exam' ? 'Probearbeit fertig!' : 'Geschafft!'} ⭐</h1><p>Du hast <b>${got + bonus}</b> neue Sterne gesammelt. Insgesamt leuchten ${state.stars} Sterne.</p>${extra}${exH}<div class="row"><button class="btn main" id="hm">Zur Startseite</button></div></div>`;
  $('#hm').onclick = () => go('home'); S = null; view = 'done'; window.scrollTo(0, 0);
}

/* ================= Start ================= */
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); });
$('#snd').onclick = () => { state.sound = !state.sound; save(); setNav(); if (state.sound) sGood(); };
addEventListener('resize', fitH); addEventListener('orientationchange', () => setTimeout(fitH, 250));
window.__app = { showSub: (sub, lv) => { const tid = TIDS.find(t => T[t].subs.some(x => x[0] === sub)); startSession('topic', { tid, lv }); const t = genSub(sub, lv, S.mem); S.task = t; S.att = 0; S.locked = false; renderShell('<div id="task"></div>'); mountTask(); return t; }, T, TIDS, G, genTopic, genSub, genReview, todayPlan, projection, SECTIONS, EXAM, exportCode, importCode, getState: () => state, setState: s => { state = norm(s); save(); }, setDate: d => { NOWF = () => new Date(d); }, go, startSession, getS: () => S, submit: v => submit(v), VO, speak, initVoices, CMAP };
initVoices(); fitH(); go('home');
