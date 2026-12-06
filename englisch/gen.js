/* Sternenenglisch – Themen, Aufgaben-Generatoren, Erklärkarten */
'use strict';

/* ================= Prüf-Helfer ================= */
const normW = s => String(s == null ? '' : s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[„“”"]/g, '').replace(/\s+/g, ' ').trim();
const normS = s => normW(s).replace(/[.!?,;:–-]+/g, ' ').replace(/\s+/g, ' ').trim();
function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = [...Array(n + 1).keys()]; for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
// markiert, was im richtigen Wort anders ist (für die Lösung)
function diffMark(user, right) {
  const a = normW(user), b = right; const bl = b.toLowerCase(); const m = a.length, n = bl.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = a[i] === bl[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, out = ''; while (j < n) { if (i < m && a[i] === bl[j]) { out += esc(b[j]); i++; j++; } else if (i < m && L[i + 1][j] >= L[i][j + 1]) i++; else { out += `<mark>${esc(b[j])}</mark>`; j++; } }
  return out;
}
// Prüffunktion für Eingaben: acc = Liste richtiger Antworten; rules(v) → eigener Hinweis oder null
function typeCheck(acc, o = {}) {
  acc = [].concat(acc); const sent = !!o.sent; const N = sent ? normS : normW; const A = acc.map(N);
  return v => {
    const u = N(v); if (!u) return { empty: true };
    if (A.includes(u)) return { ok: true };
    if (o.rules) { const m = o.rules(u); if (m) return { ok: false, msg: m }; }
    if (sent) {
      const uw = u.split(' '), aw = A[0].split(' ');
      if (uw.slice().sort().join(' ') === aw.slice().sort().join(' ')) return { ok: false, msg: o.orderMsg || 'Alle Wörter stimmen, aber die <b>Reihenfolge</b> nicht.' };
      const bad = aw.filter((w, k) => uw[k] !== w).length;
      if (bad <= 2 && Math.abs(uw.length - aw.length) <= 1) return { ok: false, near: true, msg: 'Fast! Prüfe die <b>Rechtschreibung</b> – ein oder zwei Wörter stimmen noch nicht.' };
      return { ok: false };
    }
    const d = Math.min(...A.map(x => lev(u, x)));
    if (d <= (A[0].length > 6 ? 2 : 1)) return { ok: false, near: true, msg: 'Fast! Achte auf die <b>Rechtschreibung</b>.' };
    return { ok: false };
  };
}
const gapS = s => esc(s).replace('___', '<span class="gap">___</span>');
const en = h => `<div class="en">${h}</div>`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1);
const ww = w => 1 + 2 * Math.min(4, state.werr[w] || 0); // Wort-Gewicht (Fehler kommen öfter)

/* ================= Zahlen & Preise ================= */
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function numW(n) { if (n < 20) return ONES[n]; if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + numW(n % 100) : ''); return String(n); }
// Preis in Pence → gesprochen / geschrieben
function priceW(p) { const L = Math.floor(p / 100), c = p % 100; if (!L) return numW(c) + ' pence'; if (!c) return numW(L) + (L === 1 ? ' pound' : ' pounds'); return numW(L) + (L === 1 ? ' pound ' : ' pounds ') + numW(c); }
function priceT(p) { const L = Math.floor(p / 100), c = p % 100; if (!L) return c + 'p'; if (!c) return '£' + L; return '£' + L + '.' + pad2(c); }

/* ================= Zeichnungen (eigene SVGs) ================= */
function itemPic(p, size) {
  const s = size || 64;
  if (p.startsWith('JUMPER:')) { const c = p.slice(7); return `<svg viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><path d="M22 8 L12 12 L4 30 L12 34 L16 26 L16 56 L48 56 L48 26 L52 34 L60 30 L52 12 L42 8 Q32 16 22 8Z" fill="${c}" stroke="#18203f" stroke-width="2"/><path d="M16 50 H48" stroke="#fff" stroke-opacity=".5" stroke-width="3"/></svg>`; }
  if (p.startsWith('CHAIR:')) { const c = p.slice(6); return `<svg viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><rect x="16" y="6" width="32" height="26" rx="5" fill="${c}" stroke="#18203f" stroke-width="2"/><rect x="12" y="32" width="40" height="8" rx="3" fill="${c}" stroke="#18203f" stroke-width="2"/><path d="M16 40 V58 M48 40 V58" stroke="#18203f" stroke-width="4" stroke-linecap="round"/></svg>`; }
  if (p.startsWith('SCARF:')) { const c = p.slice(6); return `<svg viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><path d="M14 14 Q32 26 50 14 L52 22 Q32 34 12 22Z" fill="${c}" stroke="#18203f" stroke-width="2"/><path d="M36 26 L44 56 L36 58 L30 28Z" fill="${c}" stroke="#18203f" stroke-width="2"/><path d="M38 50 L45 48 M39 54 L46 52" stroke="#fff" stroke-width="2"/></svg>`; }
  return `<span class="emo" style="font-size:${Math.round(s * .8)}px">${p}</span>`;
}
function weekChart(n) {
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']; const on = n === 7 ? [0, 1, 2, 3, 4, 5, 6] : n === 6 ? [0, 1, 2, 3, 4, 6] : n === 4 ? [0, 2, 4, 5] : [1, 5];
  return `<div class="week">${days.map((d, i) => `<div class="wd ${on.includes(i) ? 'on' : ''}"><small>${d}</small><b>${on.includes(i) ? '✓' : ''}</b></div>`).join('')}</div>`;
}

/* ================= Wortlisten ================= */
const ADVR = D.ADV.filter(a => a[2] !== 'irr');
const ADVI = D.ADV.filter(a => a[2] === 'irr');
function advWrong(a) {
  const [b, , r] = a;
  if (r === 'ily') return [b + 'ly', b.slice(0, -1) + 'ly'];
  if (r === 'fully') return [b + 'y', b + 'l'];
  if (r === 'irr') return b === 'good' ? ['goodly', 'good'] : b === 'fast' ? ['fastly', 'faster'] : ['hardely', 'harder'];
  if (b.endsWith('e')) return [b.slice(0, -1) + 'ly', b + 'ley'];
  return [b + 'ely', b + 'lly'];
}
function advRules(a) {
  const [b, , r] = a;
  return u => {
    if (r === 'ily' && (u === b + 'ly')) return 'Endet das Adjektiv auf <b>-y</b>? Dann wird <b>y → i</b>, dann <b>-ly</b> (happy → happily).';
    if (r === 'fully' && (u === b + 'y')) return 'Bei <b>-ful</b> kommt <b>-ly</b> dazu. Am Ende stehen also <b>zwei l</b> (careful → carefully).';
    if (b === 'good' && (u === 'goodly' || u === 'good')) return '<b>good</b> ist besonders: Das Adverb heißt ganz anders.';
    if ((b === 'fast' || b === 'hard') && (u === b + 'ly')) return `<b>${b}</b> ist besonders: Das Adverb sieht genauso aus wie das Adjektiv.`;
    if (u === b) return 'Das ist das Adjektiv. Du brauchst das <b>Adverb</b> (meist mit <b>-ly</b>).';
    return null;
  };
}
const ruleTxt = { ly: 'Adjektiv + <b>-ly</b>: slow → slowly', ily: '<b>-y → -ily</b>: happy → happily', fully: '<b>-ful → -fully</b>: careful → carefully', irr: 'Sonderfälle: good → <b>well</b>, fast → <b>fast</b>, hard → <b>hard</b>' };

const CMAP = {}; D.COMP.forEach(c => CMAP[c[0]] = c);
const COMPF = new Set(D.COMP.map(c => c[1])), SUPF = new Set(D.COMP.map(c => c[2]));
function compWrong(c) {
  const [b, , , r] = c;
  if (r === 'er') return ['more ' + b, 'more ' + b + 'er'];
  if (r === 'e') return [b + 'er', 'more ' + b];
  if (r === 'dbl') return [b + 'er', 'more ' + b];
  if (r === 'y') return [b + 'er', 'more ' + b];
  if (r === 'more') { const st = b.replace(/e$/, ''); return [st + 'er', 'more ' + st + 'er']; }
  return b === 'good' ? ['gooder', 'more good'] : ['badder', 'more bad'];
}
function supWrong(c) {
  const [b, , s, r] = c;
  if (r === 'er') return ['the most ' + b, s];
  if (r === 'e') return ['the ' + b + 'est', s];
  if (r === 'dbl') return ['the ' + b + 'est', s];
  if (r === 'y') return ['the ' + b + 'est', s];
  if (r === 'more') return ['the ' + b.replace(/e$/, '') + 'est', s];
  return b === 'good' ? ['the goodest', 'best'] : ['the baddest', 'worst'];
}
const compRuleTxt = { er: 'Kurze Adjektive (1 Silbe): <b>-er</b> / <b>the -est</b>', e: 'Endet auf <b>-e</b>: nur <b>-r</b> / <b>-st</b> (nice → nicer → the nicest)', dbl: 'Kurzer Vokal + ein Konsonant: <b>Konsonant verdoppeln</b> (hot → hotter → the hottest)', y: 'Endet auf <b>-y</b>: <b>y → i</b> (funny → funnier → the funniest)', more: 'Lange Adjektive (ab 2 Silben): <b>more</b> / <b>the most</b>', irr: 'Unregelmäßig: good → better → the best, bad → worse → the worst' };
function compRules(c, sup) {
  const [b, cm, s, r] = c;
  const form = x => {
    if (r === 'y' && (x === b + (sup ? 'est' : 'er'))) return 'Bei <b>-y</b> wird <b>y → i</b> (funny → funnier → the funniest).';
    if (r === 'y' && (x.startsWith('more ') || x.startsWith('most '))) return 'Adjektive auf <b>-y</b> bekommen <b>-er/-est</b>, nicht more/most.';
    if (r === 'more' && [b + 'er', b + 'est', b.replace(/e$/, '') + 'er', b.replace(/e$/, '') + 'est'].includes(x)) return `<b>${b}</b> ist lang (ab 2 Silben). Nimm <b>${sup ? 'the most' : 'more'}</b>.`;
    if (r === 'more' && /^(more|most) /.test(x) && /(er|est)$/.test(x)) return 'Nicht doppelt steigern: entweder -er oder more.';
    if (r === 'dbl' && x === b + (sup ? 'est' : 'er')) return 'Kurzer Vokal + Konsonant: <b>Konsonant verdoppeln</b> (big → bigger).';
    if (r === 'e' && x === b + (sup ? 'est' : 'er')) return `Endet auf <b>-e</b>: nur ${sup ? '-st' : '-r'} anhängen.`;
    if ((r === 'er' || r === 'e' || r === 'dbl') && (x === 'more ' + b || x === 'most ' + b)) return `<b>${b}</b> ist kurz (1 Silbe). Hänge <b>${sup ? '-est' : '-er'}</b> an.`;
    if (r === 'irr' && /good|bad|better|worse|best|worst/.test(x)) return `<b>${b}</b> ist unregelmäßig: ${b === 'good' ? 'good → better → the best' : 'bad → worse → the worst'}.`;
    return null;
  };
  return u => {
    const noThe = sup && !u.startsWith('the '); const x = sup ? u.replace(/^the /, '') : u;
    if (sup && x === s) return 'Fast! Beim Superlativ steht immer <b>the</b> davor.';
    if (sup && x === cm) return 'Das ist der Komparativ. Du brauchst den <b>Superlativ</b> mit the.';
    if (!sup && x.replace(/^the /, '') === s) return 'Das ist der Superlativ. Hier vergleichst du <b>zwei</b> Dinge → Komparativ.';
    const m = form(x); if (m) return m + (noThe ? ' Und denk an <b>the</b>!' : '');
    if (noThe) return 'Beim Superlativ steht immer <b>the</b> davor.';
    if (!sup && x.startsWith('the ')) return 'Hier vergleichst du zwei Dinge: <b>Komparativ</b> ohne the.';
    return null;
  };
}
// Satz-Vorlagen: Komparativ (+) und Superlativ (++)
const CT = [['My jumper is ___ than your jumper.', 'comfortable'], ['Our kitchen is ___ than the bathroom.', 'dirty'], ['Max is ___ than his brother.', 'funny'], ['The film is ___ than the book.', 'good'], ['The weather today is ___ than yesterday.', 'bad'], ['An elephant is ___ than a horse.', 'big'], ['The red dress is ___ than the blue dress.', 'beautiful'], ['Spain is ___ than England.', 'hot'], ['The test was ___ than I thought.', 'easy'], ['The theatre tickets are ___ than the cinema tickets.', 'expensive'], ['Lisa is ___ than Tom.', 'tall'], ['My sister is ___ than me.', 'cheeky'], ['Today I am ___ than yesterday.', 'happy'], ['This band is ___ than the other band.', 'cool'], ['My little brother is ___ than me.', 'young'], ['The cat is ___ than the dog.', 'calm'], ['Maths is ___ than English for me.', 'hard'], ['This chair is ___ than the sofa.', 'comfortable'], ['My shoes are ___ than your shoes.', 'dirty'], ['This scene is ___ than the first scene.', 'exciting']];
const ST = [['This is ___ dress in the shop.', 'beautiful'], ['Ben is ___ boy in our class.', 'funny'], ['That was ___ concert of the year.', 'good'], ['Monday is ___ day of the week.', 'bad'], ['This is ___ chair in the house.', 'comfortable'], ['Lisa is ___ girl in our team.', 'tall'], ['The kitchen is ___ room in our flat.', 'dirty'], ['This is ___ film I know.', 'exciting'], ['Max is ___ dog in our street.', 'cheeky'], ['August is ___ month of the year.', 'hot'], ['English is ___ subject for me.', 'easy'], ['These are ___ tickets in the theatre.', 'expensive'], ['Leo is ___ actor in the play.', 'nervous'], ['This is ___ part in the play.', 'long'], ['Grandpa is ___ person in our family.', 'old'], ['Mia is ___ girl in our class.', 'happy'], ['This is ___ song on the album.', 'cool'], ['That was ___ mistake in my test.', 'bad']];

/* ================= Aufgaben-Fabriken ================= */
function ch(o) { const opts = o.noShuffle ? o.opts : shuffle(o.opts); return Object.assign({ kind: 'choice', check: v => ({ ok: v === o.ans }) }, o, { opts }); }
function typ(o) { return Object.assign({ kind: 'type' }, o, { check: typeCheck(o.acc || o.ans, o) }); }

/* ---- A1: Adverbien bilden ---- */
function advPick(pool) { pool = pool || D.ADV; return wpick(pool, a => ww(a[0]) * (a[2] === 'ily' || a[2] === 'fully' || a[2] === 'irr' ? 1.6 : 1)); }
const G = {};
G.g1form = () => { const a = advPick(); const opts = uniq([a[1], ...advWrong(a)]);
  return ch({ q: `Wie heißt das <b>Adverb</b>?${en(`${a[0]} → ?`)}`, opts, ans: a[1], words: [a[0]], hint: 'Schau auf das Ende des Adjektivs: -y, -ful oder ein Sonderfall?', sol: ruleTxt[a[2]] }); };
G.g1type = () => { const a = advPick(); return typ({ q: `Schreib das <b>Adverb</b>.${en(`${a[0]} <span class="muted">(${a[3]})</span> → ?`)}`, ans: a[1], words: [a[0]], rules: advRules(a), hint: 'Meist hängst du -ly an. Achte auf -y und -ful.', sol: ruleTxt[a[2]] }); };
G.g1irr = (lv) => {
  if (lv >= 2 || Math.random() < .5) {
    const items = [['Tim is a fast runner. He runs very ___ .', 'fast', ['fastly', 'faster']], ['Our team worked ___ for the show.', 'hard', ['hardly', 'hardely']], ['Emma is a good singer. She sings ___ .', 'well', ['good', 'goodly']], ['Leo is a good actor. He acts very ___ .', 'well', ['good', 'goodly']], ['My dad plays the guitar really ___ .', 'well', ['good', 'goodly']], ['The bus goes very ___ .', 'fast', ['fastly', 'fastely']], ['Is it raining ___ ?', 'hard', ['hardly', 'hardely']]];
    const it = pick(items); return ch({ q: `Welches Wort passt?${en(gapS(it[0]))}`, opts: [it[1], ...it[2]], ans: it[1], words: [it[1] === 'well' ? 'good' : it[1]], hint: 'Sonderfall! Denk an good, fast und hard.', sol: ruleTxt.irr + (it[1] === 'hard' ? '<br><i>hardly</i> bedeutet „kaum".' : '') });
  }
  const a = pick(ADVI); return ch({ q: `Sonderfall! Wie heißt das <b>Adverb</b>?${en(`${a[0]} → ?`)}`, opts: uniq([a[1], ...advWrong(a)]), ans: a[1], words: [a[0]], hint: 'Diese drei sind besonders: good, fast, hard.', sol: ruleTxt.irr });
};
G.g1table = (lv) => {
  const n = lv >= 3 ? 4 : 3; const rows = []; const used = new Set();
  while (rows.length < n) { const a = advPick(); if (used.has(a[0])) continue; used.add(a[0]); const rev = rows.length % 2 === 1 && a[2] !== 'irr'; rows.push(rev ? [{ ans: [a[0]], w: a[0] }, { txt: a[1] }] : [{ txt: a[0] }, { ans: [a[1]], w: a[0], rules: advRules(a) }]); }
  return { kind: 'fields', q: 'Fülle die Tabelle aus.', cols: ['Adjektiv', 'Adverb'], rows, words: [...used], hint: 'Adjektiv → Adverb: meist -ly. Adverb → Adjektiv: -ly weg (y → i rückgängig machen).', sol: Object.values(ruleTxt).join('<br>') };
};

/* ---- A2: Adjektiv oder Adverb? ---- */
const aoaPick = (ex) => wpick(D.AOA.filter(x => !ex || !ex.includes(x)), x => ww(x[1][0]) * (/happy|easy|clear|good/.test(x[1][0]) ? 1.8 : 1));
const AOARULE = '<b>Adjektiv</b> beschreibt eine Person, ein Tier oder eine Sache (Wie ist jemand?).<br><b>Adverb</b> beschreibt, <b>wie</b> jemand etwas tut (meist mit -ly).';
G.g2choice = () => { const x = aoaPick(); return ch({ q: `Adjektiv oder Adverb? Wähle das richtige Wort.${en(gapS(x[0]))}`, opts: x[1], noShuffle: true, ans: x[1][x[2]], words: [x[1][0]], hint: 'Frag dich: Beschreibt das Wort eine Person oder Sache – oder <b>wie</b> etwas passiert?', sol: `${x[3]}<br>${AOARULE}`, full: x[0].replace('___', x[1][x[2]]).replace(' .', '.') }); };
G.g2strike = () => { const x = aoaPick(); const wrong = x[1][1 - x[2]]; const s = esc(x[0]).replace('___', `( ${x[1][0]} / ${x[1][1]} )`);
  return ch({ q: `<b>Streiche das falsche Wort durch.</b> Tippe es an.${en(s)}`, opts: x[1], noShuffle: true, ans: wrong, strike: true, words: [x[1][0]], hint: 'Welches Wort passt <b>nicht</b>? Frag: Wie ist jemand – oder wie tut jemand etwas?', sol: `Richtig ist: <b>${x[1][x[2]]}</b>. ${x[3]}`, ansTxt: `${wrong} (durchstreichen) – richtig ist ${x[1][x[2]]}` }); };
G.g2gap = (lv) => { const xs = []; const pairs = new Set(); while (xs.length < (lv >= 3 ? 4 : 3)) { const x = aoaPick(xs); if (pairs.has(x[1][0])) continue; pairs.add(x[1][0]); xs.push(x); }
  return { kind: 'cloze', q: 'Setze die richtigen Wörter ein. Tippe erst auf eine Lücke, dann auf ein Wort.', text: xs.map((x, i) => x[0].replace('___', `{${i}}`).replace(' .', '.')).join('<br>'), box: shuffle(xs.flatMap(x => x[1])), gaps: xs.map(x => x[1][x[2]]), words: xs.map(x => x[1][0]), hint: 'Adjektiv: Wie ist jemand oder etwas? Adverb: Wie tut jemand etwas?', sol: xs.map(x => x[3]).join('<br>') }; };
G.g2not = () => { const na = shuffle(D.NOT_ADV).slice(0, ri(3, 4)); const ad = shuffle(D.IS_ADV).slice(0, 8 - na.length);
  return { kind: 'multi', q: 'Welche Wörter sind <b>keine</b> Adverbien? Tippe alle an.', opts: shuffle(na.concat(ad)), ans: na, hint: 'Nicht jedes Wort mit -ly ist ein Adverb! Gibt es dazu ein Adjektiv ohne -ly?', sol: `<b>${na.join(', ')}</b> enden auf -ly oder -y, sind aber Nomen oder Adjektive (family, July, friendly …).<br>Ein Adverb kommt von einem Adjektiv: slow → slowly. Und: <b>well</b> ist ein Adverb ohne -ly.` }; };
G.g2type = () => { const x = aoaPick(); const base = x[1][0]; return typ({ q: `Adjektiv oder Adverb? Schreib das Wort in der richtigen Form.${en(gapS(x[0]) + ` <span class="muted">(${base})</span>`)}`, ans: x[1][x[2]], words: [base], rules: u => u === x[1][1 - x[2]] ? (x[2] ? 'Hier fragst du: <b>Wie</b> tut jemand etwas? → Adverb.' : 'Hier beschreibst du eine Person oder Sache → Adjektiv.') : null, hint: 'Frag dich: Wie ist jemand – oder wie tut jemand etwas?', sol: `${x[3]}<br>${AOARULE}` }); };
G.g2which = () => { const r = Math.random(); let w, ans;
  if (r < .4) { const a = pick(D.ADV.filter(a => a[0] !== 'fast' && a[0] !== 'hard')); w = a[1]; ans = 'Adverb'; }
  else if (r < .8) { const a = pick(D.ADV.filter(a => a[0] !== 'fast' && a[0] !== 'hard')); w = a[0]; ans = 'Adjektiv'; }
  else { w = pick(['friendly', 'lovely', 'silly', 'ugly']); ans = 'Adjektiv'; }
  return ch({ q: `Ist das ein <b>Adjektiv</b> oder ein <b>Adverb</b>?${en(w)}`, opts: ['Adjektiv', 'Adverb'], noShuffle: true, ans, hint: 'Adverbien kommen von Adjektiven und enden meist auf -ly. Aber Achtung: friendly, lovely, silly sind Adjektive!', sol: ans === 'Adverb' ? `<b>${w}</b> sagt, wie jemand etwas tut. → Adverb` : `<b>${w}</b> beschreibt eine Person oder Sache. → Adjektiv` + (/ly$/.test(w) ? ' (auch wenn es auf -ly endet!)' : '') }); };

/* ---- A3: Häufigkeitsadverbien ---- */
function freqSent(third) { const act = pick(D.ACT); const f = pick(D.FREQ); const subj = third ? pick(D.SUBJ3) : pick(D.SUBJ); const time = pick(D.TIMES);
  const [v0, ...r0] = act[0].split(' '); const [v3, ...r3] = act[1].split(' ');
  return { act, f, subj, time, verb: third ? v3 : v0, wrongVerb: third ? v0 : v3, rest: (third ? r3 : r0).join(' ') }; }
const sentOf = (x, verb, order) => { const parts = order === 'after' ? [x.subj, verb || x.verb, x.f[0], x.rest] : order === 'mid' ? [x.subj, verb || x.verb, x.rest.split(' ')[0], x.f[0], ...x.rest.split(' ').slice(1)] : [x.subj, x.f[0], verb || x.verb, x.rest]; if (x.time) parts.push(x.time); return parts.join(' ') + '.'; };
const FREQRULE = 'Häufigkeitsadverbien (always, usually, often, sometimes) stehen <b>vor dem Vollverb</b>:<br><i>Katie <b>often</b> chats with friends.</i>';
G.g3order = (lv) => { const x = freqSent(Math.random() < .6); const tiles = [x.subj, x.f[0], x.verb, x.rest]; if (x.time) tiles.push(x.time); const ans = tiles.slice(); if (lv >= 3) tiles.push(x.wrongVerb);
  return { kind: 'order', q: `Bau den Satz. <span class="muted">${x.act[2]} ${x.act[3]} – ${x.f[0]} = ${x.f[2]}</span>`, tiles: shuffle(tiles), ans, words: [x.f[0]], hint: 'Wer? – wie oft? – Verb – Rest. Das Häufigkeitswort steht <b>vor dem Verb</b>.', sol: FREQRULE + (lv >= 3 ? `<br>Achte auf das Verb: ${x.subj.match(/^(I|We|They|You|My parents|Tom and Katie)$/) ? 'ohne -s' : 'he/she/it → mit -s'}.` : ''), ansTxt: ans.join(' ') + '.' }; };
G.g3choice = () => { const third = Math.random() < .6; const x = freqSent(third); const right = sentOf(x); const opts = [right, sentOf(x, null, 'after'), sentOf(x, x.wrongVerb)];
  return ch({ q: 'Welcher Satz ist richtig?', opts, ans: right, words: [x.f[0]], hint: 'Wo steht das Häufigkeitswort? Und hat das Verb das richtige -s?', sol: FREQRULE + '<br>he/she/it, Katie, my brother → Verb mit <b>-s</b>.', cls: 'long' }); };
G.g3meaning = () => { const x = freqSent(true); const f = x.f; return ch({ q: `${esc(x.subj)} – ${x.act[2]} <i>${x.act[1]}</i>. Wie oft? Schau auf die Woche.`, vis: weekChart(f[1]), opts: D.FREQ.map(a => a[0]), noShuffle: true, ans: f[0], hint: '7 von 7 Tagen = immer. Fast jeden Tag = meistens. Oft = mehrmals. Manchmal = nur ab und zu.', sol: D.FREQ.map(a => `<b>${a[0]}</b> = ${a[2]}`).join(' · ') + `<br>${esc(sentOf(x))}`, after: `<p>${esc(sentOf(x))}</p>` }); };
G.g3type = () => { const x = freqSent(Math.random() < .6); const right = sentOf(x); const plain = [x.subj, x.verb, x.rest].concat(x.time ? [x.time] : []).join(' ') + '.';
  return typ({ q: `Schreib den Satz neu – mit <b>${x.f[0]}</b>.${en(esc(plain))}`, ans: right, sent: true, words: [x.f[0]], orderMsg: `Alle Wörter stimmen. Aber <b>${x.f[0]}</b> muss <b>vor das Verb</b>.`, hint: 'Das Häufigkeitswort kommt direkt vor das Verb.', sol: FREQRULE }); };

/* ---- B1: Komparativ ---- */
const compPick = (pool) => wpick(pool || D.COMP, c => ww(c[0]) * (c[3] === 'y' || c[3] === 'more' || c[3] === 'irr' ? 1.8 : 1));
G.g4choice = () => { const c = compPick(); return ch({ q: `Wie heißt der <b>Komparativ</b>?${en(`${c[0]} → ?`)}`, opts: [c[1], ...compWrong(c)], ans: c[1], words: [c[0]], hint: 'Kurz oder lang? Endet es auf -y? Oder ist es ein Sonderfall?', sol: compRuleTxt[c[3]] }); };
G.g4type = () => { const c = compPick(); return typ({ q: `Schreib den <b>Komparativ</b>.${en(`${c[0]} <span class="muted">(${c[4]})</span> → ?`)}`, ans: c[1], words: [c[0]], rules: compRules(c, false), hint: 'Kurz: -er. Lang: more. -y → -ier.', sol: compRuleTxt[c[3]] }); };
function ctxPair(sup) { const C = pick(D.CTX.filter(c => !sup || c.name !== 'size')); const its = shuffle(C.items).slice(0, sup ? 3 : 2); const hi = Math.random() < .5; const adj = hi ? C.hi : C.lo; return { C, its, adj, hi }; }
const subjN = n => n; const objN = n => /^(A|An) /.test(n) || /^(Chocolate|Sugar|Pizza|Tea)$/.test(n) ? lc1(n) : n;
function ctxVis(C, its) { const mx = Math.max(...its.map(i => i[2])); return `<div class="cmpv">${its.map(i => `<div class="ci"><div class="ce" style="font-size:${C.name === 'size' ? Math.round(26 + 44 * i[2] / mx) : 48}px">${i[1]}</div><b>${esc(i[0])}</b>${C.unit ? `<span>${esc(C.unit(i[2]))}</span>` : ''}</div>`).join('')}</div>`; }
G.g4ctx = (lv) => { const { C, its, adj, hi } = ctxPair(false); const [a, b] = (hi ? its[0][2] > its[1][2] : its[0][2] < its[1][2]) ? its : [its[1], its[0]]; const c = CMAP[adj]; const opp = CMAP[hi ? C.lo : C.hi];
  const s = `${subjN(a[0])} is ___ than ${objN(b[0])}.`; const base = { q: `Vergleiche. Schreib die richtige Form von <b>${adj}</b>.${en(gapS(s))}`, vis: ctxVis(C, [a, b].sort(() => Math.random() - .5)), words: [adj], hint: `Wer ist ${adj}er? Dann: Komparativ + than.`, sol: compRuleTxt[c[3]] + `<br><i>${esc(s.replace('___', c[1]))}</i>` };
  if (lv >= 3) return typ(Object.assign(base, { ans: c[1], rules: compRules(c, false) }));
  return ch(Object.assign(base, { q: `Vergleiche. Welches Wort passt?${en(gapS(s))}`, opts: uniq([c[1], opp[1], compWrong(c)[0]]), ans: c[1] })); };
G.g4than = () => { const { C, its } = ctxPair(false); const [a, b] = its[0][2] > its[1][2] ? its : [its[1], its[0]]; const c = CMAP[C.hi]; const s = `${subjN(a[0])} is ${c[1]} ___ ${objN(b[0])}.`;
  return ch({ q: `Welches Wort fehlt?${en(gapS(s))}`, vis: ctxVis(C, [a, b]), opts: ['than', 'then', 'as'], noShuffle: true, ans: 'than', hint: 'Beim Vergleich mit -er oder more heißt „als" auf Englisch …', sol: 'Komparativ + <b>than</b> (= als). Nicht „then" (= dann) und nicht „as"!' }); };
G.g4order = (lv) => { const { C, its } = ctxPair(false); const hi = Math.random() < .6; const [a, b] = (hi ? its[0][2] > its[1][2] : its[0][2] < its[1][2]) ? its : [its[1], its[0]]; const c = CMAP[hi ? C.hi : C.lo];
  const tiles = [subjN(a[0]), 'is', ...c[1].split(' '), 'than', objN(b[0])]; const ans = tiles.slice(); const t2 = tiles.slice(); if (lv >= 3) t2.push(pick(['then', 'the', 'most']));
  return { kind: 'order', q: 'Bau den Satz.', vis: ctxVis(C, [a, b]), tiles: shuffle(t2), ans, words: [c[0]], hint: 'Wer? – is – Komparativ – than – wer/was?', sol: compRuleTxt[c[3]], ansTxt: ans.join(' ') + '.' }; };
function picSet(sup) { const P = pick(D.PICS); const props = Object.keys(P.items[0][2]); const prop = pick(props); const its = shuffle(P.items).slice(0, sup ? 3 : 2); const [hiA, loA, unit] = D.PROP[prop]; const hi = !loA || Math.random() < .55; return { P, prop, its, adj: hi ? hiA : loA, hi, unit }; }
function picVis(its, prop, unit) { return `<div class="cmpv">${its.map(i => `<div class="ci">${itemPic(i[1], 64)}<b>the ${esc(i[0])}</b><span>${prop === 'comf' ? '★'.repeat(i[2].comf) + '<span class="muted">' + '★'.repeat(3 - i[2].comf) + '</span>' : prop === 'price' ? '£' + i[2].price : prop === 'len' ? i[2].len + ' cm' : i[2].temp + ' °C'}</span></div>`).join('')}</div>${prop === 'comf' ? '<p class="note" style="text-align:center">★ = bequem (comfortable)</p>' : ''}`; }
G.g4pic = () => { const { prop, its, adj, hi, unit } = picSet(false); const v = i => i[2][prop]; const [a, b] = (hi ? v(its[0]) > v(its[1]) : v(its[0]) < v(its[1])) ? its : [its[1], its[0]]; const c = CMAP[adj];
  const s = `The ${a[0]} is ___ than the ${b[0]}.`; const opp = D.PROP[prop][1] && CMAP[hi ? D.PROP[prop][1] : D.PROP[prop][0]];
  return ch({ q: `Schau dir die Bilder an. Was passt?${en(gapS(s))}`, vis: picVis([a, b].sort(() => Math.random() - .5), prop, unit), opts: uniq([c[1], opp ? opp[1] : compWrong(c)[1], compWrong(c)[0]]), ans: c[1], words: [c[0]], hint: 'Schau genau auf die Zahlen oder Sterne. Dann: Komparativ.', sol: compRuleTxt[c[3]] + `<br><i>${esc(s.replace('___', c[1]))}</i>` }); };

/* ---- B2: Superlativ ---- */
G.g5choice = () => { const c = compPick(); return ch({ q: `Wie heißt der <b>Superlativ</b>?${en(`${c[0]} → ?`)}`, opts: ['the ' + c[2], ...supWrong(c)], ans: 'the ' + c[2], words: [c[0]], hint: 'Denk an <b>the</b>! Und: kurz → -est, lang → most.', sol: compRuleTxt[c[3]] + '<br>Superlativ immer mit <b>the</b>.' }); };
G.g5type = () => { const c = compPick(); return typ({ q: `Schreib den <b>Superlativ</b> – mit <b>the</b>!${en(`${c[0]} <span class="muted">(${c[4]})</span> → ?`)}`, ans: 'the ' + c[2], words: [c[0]], rules: compRules(c, true), hint: 'the + -est oder the most + Adjektiv.', sol: compRuleTxt[c[3]] + '<br>Superlativ immer mit <b>the</b>.' }); };
G.g5ctx = (lv) => { const { C, its, adj, hi } = ctxPair(true); const top = its.slice().sort((x, y) => hi ? y[2] - x[2] : x[2] - y[2])[0]; const c = CMAP[adj];
  const s = `${subjN(top[0])} is ___ of the three.`; const base = { q: `Wer oder was ist <b>am ${adj === 'old' ? 'ältesten' : adj === 'young' ? 'jüngsten' : adj === 'hot' ? 'heißesten' : adj === 'cold' ? 'kältesten' : adj === 'expensive' ? 'teuersten' : adj === 'cheap' ? 'billigsten' : adj === 'fast' ? 'schnellsten' : adj === 'slow' ? 'langsamsten' : adj === 'big' ? 'größten' : 'kleinsten'}</b>? Ergänze den Satz.${en(gapS(s))}`, vis: ctxVis(C, its), words: [adj], hint: 'Drei oder mehr Dinge → Superlativ mit <b>the</b>.', sol: compRuleTxt[c[3]] + `<br><i>${esc(s.replace('___', 'the ' + c[2]))}</i>` };
  if (lv >= 3) return typ(Object.assign(base, { ans: 'the ' + c[2], rules: compRules(c, true) }));
  return ch(Object.assign(base, { opts: uniq(['the ' + c[2], c[2], c[1]]), ans: 'the ' + c[2] })); };
G.g5fix = () => { const t = wpick(ST, x => ww(x[1]) * (x[1] === 'good' || x[1] === 'bad' || x[1] === 'beautiful' ? 1.6 : 1)); const c = CMAP[t[1]]; const right = t[0].replace('___', 'the ' + c[2]); const w = supWrong(c);
  return ch({ q: `Nur ein Satz ist richtig. Welcher?`, opts: [right, t[0].replace('___', w[1]), t[0].replace('___', w[0])], ans: right, words: [t[1]], cls: 'long', hint: 'Fehlt <b>the</b>? Stimmt die Form?', sol: compRuleTxt[c[3]] + '<br>Superlativ immer mit <b>the</b>.' }); };
G.g5pic = () => { const { prop, its, adj, hi } = picSet(true); const v = i => i[2][prop]; const top = its.slice().sort((x, y) => hi ? v(y) - v(x) : v(x) - v(y))[0]; const c = CMAP[adj];
  const s = `The ${top[0]} is ___ .`; return ch({ q: `Schau dir die drei Bilder an. Was passt?${en(gapS(s))}`, vis: picVis(its, prop), opts: uniq(['the ' + c[2], c[1], supWrong(c)[0]]), ans: 'the ' + c[2], words: [c[0]], hint: 'Bei drei Dingen: Superlativ mit <b>the</b>.', sol: compRuleTxt[c[3]] }); };

/* ---- B3: Steigerung gemischt ---- */
const TAB7 = ['cool', 'calm', 'hard', 'expensive', 'beautiful', 'good', 'bad'];
G.g6table = (lv) => { const n = lv >= 3 ? 3 : 2; const pool = Math.random() < .7 ? TAB7 : D.COMP.map(c => c[0]); const adjs = []; while (adjs.length < n) { const a = Math.random() < .6 ? pick(pool) : compPick()[0]; if (!adjs.includes(a)) adjs.push(a); }
  const rows = adjs.map(a => { const c = CMAP[a]; return [{ txt: a }, { ans: [c[1]], w: a, rules: compRules(c, false) }, { ans: ['the ' + c[2]], w: a, rules: compRules(c, true) }]; });
  return { kind: 'fields', q: 'Fülle die Tabelle aus. Denk beim Superlativ an <b>the</b>.', cols: ['Adjektiv', 'Komparativ', 'Superlativ'], rows, words: adjs, hint: 'Kurz: -er / the -est. Lang: more / the most. good und bad sind besonders.', sol: adjs.map(a => compRuleTxt[CMAP[a][3]]).filter((x, i, A) => A.indexOf(x) === i).join('<br>') }; };
G.g6plus = (lv) => { const sup = Math.random() < .5; const t = sup ? pick(ST) : pick(CT); const c = CMAP[t[1]]; const right = sup ? 'the ' + c[2] : c[1];
  const mark = `<span class="gap">___ <small>(${t[1]} ${sup ? '++' : '+'})</small></span>`; const s = esc(t[0]).replace('___', mark);
  const base = { q: `<b>+</b> = Komparativ, <b>++</b> = Superlativ. Was passt?${en(s)}`, words: [t[1]], hint: sup ? '++ → Superlativ mit the.' : '+ → Komparativ (mit than).', sol: compRuleTxt[c[3]] + `<br><i>${esc(t[0].replace('___', right))}</i>` };
  if (lv >= 3) return typ(Object.assign(base, { ans: right, rules: compRules(c, sup) }));
  return ch(Object.assign(base, { opts: uniq([c[1], 'the ' + c[2], sup ? supWrong(c)[0] : compWrong(c)[0]]), ans: right })); };
G.g6pic = () => Math.random() < .5 ? G.g4pic() : G.g5pic();
G.g6ctx = (lv) => Math.random() < .5 ? G.g4ctx(lv) : G.g5ctx(lv);

/* ---- C: Wortschatz ---- */
const VPOOL = { v1: D.VOC.filter(v => v[3] === 'media' || v[3] === 'theatre'), v2: D.VOC.filter(v => v[3] === 'daily' || v[3] === 'body') };
const PICOK = new Set(['sound', 'screen', 'singer', 'concert', 'band', 'tickets', 'chatted', 'scene', 'narrator', 'actor', 'theatre', 'nervous', 'costume', 'fire', 'leaflet', 'dream', 'presentation', 'glass', 'plate', 'pot', 'kitchen', 'waiter', 'bus stop', 'pounds', 'mouth', 'nose', 'eye', 'head', 'mistake']);
const VGROUP = [['actor', 'theatre', 'play', 'scene', 'show', 'narrator', 'costume', 'part'], ['singer', 'band', 'concert', 'sound'], ['glass', 'pot', 'plate', 'kitchen'], ['leaflet', 'blog', 'presentation']];
const sameGroup = (a, b) => VGROUP.some(g => g.includes(a) && g.includes(b));
const vocPick = (pool, f) => wpick(pool.filter(f || (() => true)), v => ww(v[0]));
function vocDistr(pool, v, n, f) { return shuffle(pool.filter(x => x[0] !== v[0] && !sameGroup(x[0], v[0]) && (!f || f(x)))).slice(0, n); }
const vocMk = {
  gap: (pool, lv) => { const v = vocPick(pool); const s = v[4]; const other = shuffle(pool.filter(x => x[0] !== v[0])).slice(0, 3);
    if (lv >= 3) return typ({ q: `Welches Wort fehlt? <span class="muted">(${esc(v[1])})</span>${en(gapS(s))}`, ans: v[0], words: [v[0]], hint: `Das Wort beginnt mit <b>${v[0][0]}</b>.`, sol: `<b>${v[0]}</b> = ${esc(v[1])}` });
    return ch({ q: `Welches Wort aus dem Wortkasten passt?${en(gapS(s))}`, opts: [v[0], ...other.map(x => x[0])], ans: v[0], words: [v[0]], cls: 'box', hint: 'Lies den ganzen Satz. Welches Wort ergibt einen Sinn?', sol: `<b>${v[0]}</b> = ${esc(v[1])}<br><i>${esc(s.replace('___', v[0]).replace(' .', '.'))}</i>` }); },
  pic: (pool) => { const v = vocPick(pool, x => PICOK.has(x[0])); const ds = vocDistr(pool, v, 3, x => PICOK.has(x[0]));
    if (Math.random() < .5) return ch({ q: 'Welches Wort passt zum Bild?', vis: `<div class="bigemo">${v[2]}</div>`, opts: [v[0], ...ds.map(x => x[0])], ans: v[0], words: [v[0]], hint: 'Schau genau hin. Was zeigt das Bild?', sol: `${v[2]} = <b>${v[0]}</b> (${esc(v[1])})` });
    return ch({ q: `Welches Bild passt?${en(v[0])}`, opts: [v[2], ...ds.map(x => x[2])], ans: v[2], cls: 'pics', words: [v[0]], hint: `${v[0]} heißt auf Deutsch … Denk nach!`, sol: `<b>${v[0]}</b> = ${esc(v[1])} ${v[2]}` }); },
  de: (pool) => { const v = vocPick(pool); const ds = vocDistr(pool, v, 3); return ch({ q: `Was heißt das auf Deutsch?${en(v[0])}`, opts: [v[1], ...ds.map(x => x[1])], ans: v[1], words: [v[0]], cls: 'long', hint: 'Denk an einen Satz, in dem das Wort vorkommt.', sol: `<b>${v[0]}</b> = ${esc(v[1])}<br><i>${esc(v[4].replace('___', v[0]).replace(' .', '.'))}</i>` }); },
  type: (pool, lv) => { const v = vocPick(pool); return typ({ q: `Wie heißt das auf Englisch?${en(`${esc(v[1])} ${v[2] && PICOK.has(v[0]) ? v[2] : ''}`)}${lv <= 2 ? `<p class="muted">Tipp: Es beginnt mit <b>${v[0][0]}</b> und hat ${v[0].length} Zeichen.</p>` : ''}`, ans: v[0], words: [v[0]], hint: `Es beginnt mit <b>${v[0].slice(0, 2)}</b>…`, sol: `<b>${v[0]}</b> = ${esc(v[1])}` }); }
};
['v1', 'v2'].forEach(k => { G[k + 'gap'] = lv => vocMk.gap(VPOOL[k], lv); G[k + 'pic'] = () => vocMk.pic(VPOOL[k]); G[k + 'de'] = () => vocMk.de(VPOOL[k]); G[k + 'type'] = lv => vocMk.type(VPOOL[k], lv); });
// Rechtschreibung
function misspell(w) {
  const out = new Set(); const R = [[/ll/, 'l'], [/ea/, 'ee'], [/eau/, 'eu'], [/re$/, 'er'], [/ou/, 'o'], [/ough/, 'off'], [/tion/, 'shion'], [/ch$/, 'k'], [/ck/, 'k'], [/tch/, 'ch'], [/ss/, 's'], [/c(?=o)/, 'k'], [/x/, 'cs'], [/ie/, 'ei'], [/ily$/, 'yly'], [/ier$/, 'yer'], [/able$/, 'ible'], [/ive$/, 'iv'], [/e$/, ''], [/ee/, 'e'], [/or$/, 'er'], [/rr/, 'r'], [/s(?=i)/, 'c'], [/ful/, 'full'], [/ou/, 'au']];
  R.forEach(([a, b]) => { if (a.test(w)) { const m = w.replace(a, b); if (m !== w) out.add(m); } });
  let k = 0; while (out.size < 3 && k++ < 20) { const i = ri(1, w.length - 2); const m = w.slice(0, i) + w.slice(i + 1); if (m !== w) out.add(m); }
  return shuffle([...out]).slice(0, 2);
}
const spPick = () => wpick(D.SPELL, s => ww(s[0]));
G.sType = (lv) => { const s = spPick(); return typ({ q: `Schreib das Wort richtig.${en(esc(s[1]))}${lv <= 1 ? `<p class="muted">Es beginnt mit <b>${s[0].slice(0, 2)}</b>…</p>` : ''}`, ans: s[0], words: [s[0]], hint: `Merkhilfe: ${esc(s[2])}`, sol: `<b>${s[0]}</b> – ${esc(s[2])}` }); };
G.sChoice = () => { const s = spPick(); return ch({ q: `Welches Wort ist richtig geschrieben? <span class="muted">(${esc(s[1])})</span>`, opts: [s[0], ...misspell(s[0])], ans: s[0], words: [s[0]], hint: `Merkhilfe: ${esc(s[2])}`, sol: `<b>${s[0]}</b> – ${esc(s[2])}` }); };
G.sGap = () => { const s = spPick(); const i = ri(1, Math.max(1, s[0].length - 3)); const len = Math.min(3, s[0].length - i); const miss = s[0].substr(i, len); const shown = s[0].slice(0, i) + '_'.repeat(len) + s[0].slice(i + len);
  return typ({ q: `Welche Buchstaben fehlen? Schreib das <b>ganze Wort</b>. <span class="muted">(${esc(s[1])})</span>${en(`<span style="letter-spacing:.12em">${shown}</span>`)}`, ans: s[0], words: [s[0]], hint: `Es fehlen ${len} Buchstaben. ${esc(s[2])}`, sol: `<b>${s[0]}</b> – es fehlte „${miss}"` }); };

/* ---- E: Hören ---- */
const say = (t, sp) => ({ t, sp: sp || 0 });
const audioTr = segs => segs.filter(s => s.t).map(s => esc(s.t)).join(' ');
G.hDictW = (lv) => { const useSp = Math.random() < .6; const w = useSp ? spPick() : vocPick(D.VOC, v => !v[0].includes(' ') && !['past', 'eye', 'nose', 'band', 'scene', 'direct'].includes(v[0])); const word = w[0], de = w[1];
  return typ({ q: 'Hör zu und schreib das Wort.', audio: { segs: [say(word)], tr: `<b>${esc(word)}</b> = ${esc(de)}` }, ans: word, words: [word], hint: `Auf Deutsch heißt es: ${esc(de)}. Hör nochmal genau hin.`, sol: `<b>${esc(word)}</b> = ${esc(de)}` }); };
G.hDictS = () => { const s = pick(D.DICT); return typ({ q: 'Hör zu und schreib den ganzen Satz.', audio: { segs: [say(s)], tr: esc(s) }, ans: s, sent: true, long: true, hint: 'Hör dir den Satz langsam an. Achte auf jedes Wort.', sol: esc(s), words: [] }); };
G.hPic = () => { const pool = D.VOC.filter(v => PICOK.has(v[0])); const v = vocPick(pool); const ds = vocDistr(pool, v, 3);
  return ch({ q: 'Hör zu. Welches Bild passt?', audio: { segs: [say(v[0])], tr: `<b>${v[0]}</b> = ${esc(v[1])}` }, opts: [v[2], ...ds.map(x => x[2])], ans: v[2], cls: 'pics', words: [v[0]], hint: 'Hör nochmal genau hin.', sol: `${v[2]} = <b>${v[0]}</b> (${esc(v[1])})` }); };
function priceSet() { const k = Math.random(); if (k < .2) return pick([5, 10, 20, 30, 40, 50, 60, 75, 80, 90, 99]); if (k < .45) return ri(1, 20) * 100; return ri(1, 19) * 100 + pick([10, 20, 30, 40, 50, 60, 70, 75, 80, 90, 99, 15, 25]); }
function priceDistr(p) { const L = Math.floor(p / 100), c = p % 100; const S = new Set();
  const swap = n => ({ 13: 30, 30: 13, 14: 40, 40: 14, 15: 50, 50: 15, 16: 60, 60: 16, 17: 70, 70: 17, 18: 80, 80: 18, 19: 90, 90: 19 })[n];
  if (swap(L)) S.add(swap(L) * 100 + c); if (swap(c)) S.add(L * 100 + swap(c));
  if (L > 1) S.add((L - 1) * 100 + c); if (L) S.add((L + 1) * 100 + c);
  if (c && L) S.add(L * 100 + (c >= 50 ? c - 20 : c + 20)); if (!L) S.add(c * 100); if (!c && L < 100) S.add(L);
  let out = shuffle([...S].filter(x => x !== p && x > 0)).slice(0, 3); let k = 0;
  while (out.length < 3 && k++ < 30) { const q = priceSet(); if (q !== p && !out.includes(q)) out.push(q); }
  return out; }
const PRICE_THINGS = ['The ticket costs', 'A glass of milk is', 'The scarf costs', 'The leaflet is', 'A cup of tea is', 'The costume costs', 'The bus ticket is', 'This plate costs'];
G.hPrice = (lv) => {
  if (lv >= 3 && Math.random() < .6) { const a = priceSet(), b = priceSet(); const [x, y] = shuffle([['the cake', a], ['the tea', b]]); const askFirst = Math.random() < .5; const tgt = askFirst ? x : y;
    const segs = [say(`How much is ${x[0]}, please?`, 0), say(`It's ${priceW(x[1])}.`, 1), say(`And how much is ${y[0]}?`, 0), say(`${cap(y[0])} is ${priceW(y[1])}.`, 1)];
    return ch({ q: `Hör zu. Wie viel kostet <b>${tgt[0]}</b>?`, audio: { segs, tr: segs.map((s, i) => `<b>${i % 2 ? 'Waiter' : 'Girl'}:</b> ${esc(s.t)}`).join('<br>') }, opts: uniq([priceT(tgt[1]), priceT(tgt === x ? y[1] : x[1]), ...priceDistr(tgt[1]).map(priceT)]).slice(0, 4), ans: priceT(tgt[1]), hint: `Achte auf das Wort <b>${tgt[0].replace('the ', '')}</b>.`, sol: `${tgt[0]}: <b>${priceW(tgt[1])}</b> = ${priceT(tgt[1])}<br>100 pence = 1 pound (£1).` }); }
  const p = priceSet(); const th = pick(PRICE_THINGS); const t = `${th} ${priceW(p)}.`;
  return ch({ q: 'Hör zu. Welcher Preis ist richtig?', audio: { segs: [say(t)], tr: esc(t) }, opts: [priceT(p), ...priceDistr(p).map(priceT)], ans: priceT(p), hint: 'Hör genau hin: thirteen (13) oder thirty (30)? fifteen (15) oder fifty (50)?', sol: `<b>${priceW(p)}</b> = ${priceT(p)}<br>-teen (13–19) wird hinten betont, -ty (30, 40 …) vorne.` }); };
const AGEW = n => numW(n);
G.hGap = () => {
  if (Math.random() < .5) { const x = aoaPick(); const [p1, p2] = x[0].split('___').map(s => s.trim()); const segs = []; if (p1) segs.push(say(p1)); segs.push({ beep: true }); if (p2 && p2 !== '.') segs.push(say(p2));
    const full = x[0].replace('___', x[1][x[2]]).replace(' .', '.');
    return ch({ q: 'Hör zu. Beim <b>Piep</b> fehlt ein Wort. Welches passt?', audio: { segs, tr: esc(full).replace(x[1][x[2]], `<b>${x[1][x[2]]}</b>`) }, opts: x[1], noShuffle: true, ans: x[1][x[2]], words: [x[1][0]], hint: 'Beschreibt das Wort eine Person oder Sache – oder wie etwas passiert?', sol: `${x[3]}` }); }
  const C = pick(D.CTX.filter(c => c.name === 'age' || c.name === 'temp' || c.name === 'price')); const sup = Math.random() < .4; const its = shuffle(C.items).slice(0, sup ? 3 : 2); const hi = Math.random() < .5; const adj = hi ? C.hi : C.lo; const c = CMAP[adj];
  const val = i => C.name === 'age' ? `${i[0]} is ${AGEW(i[2])}.` : C.name === 'temp' ? `In ${i[0]} it is ${numW(i[2])} degrees.` : C.name === 'price' ? `${i[0]} costs ${priceW(i[2] * 100)}.` : '';
  let segs = its.map(i => say(val(i))); let right, s1;
  const ord = its.slice().sort((x, y) => hi ? y[2] - x[2] : x[2] - y[2]);
  if (sup) { right = 'the ' + c[2]; s1 = `${subjN(ord[0][0])} is`; segs.push(say(s1), { beep: true }); }
  else { right = c[1]; s1 = `${subjN(ord[0][0])} is`; segs.push(say(s1), { beep: true }, say(`than ${objN(ord[1][0])}.`)); }
  const full = sup ? `${s1} ${right}.` : `${s1} ${right} than ${objN(ord[1][0])}.`;
  return ch({ q: 'Hör zu. Beim <b>Piep</b> fehlt ein Wort. Welches passt?', audio: { segs, tr: segs.filter(s => s.t).slice(0, its.length).map(s => esc(s.t)).join(' ') + ' ' + esc(full).replace(right, `<b>${right}</b>`) }, opts: uniq(sup ? ['the ' + c[2], c[1], c[2]] : [c[1], 'the ' + c[2], CMAP[hi ? C.lo : C.hi][1]]), ans: right, words: [adj], hint: sup ? 'Hier werden drei verglichen. Achte auf the.' : 'Zwei werden verglichen. Wer ist es mehr?', sol: (sup ? 'Mehr als zwei → Superlativ mit <b>the</b>. ' : 'Zwei → Komparativ + than. ') + compRuleTxt[c[3]] }); };
function tfTask(title, segs, st, tr, q) { const rows = shuffle(st).slice(0, 3).map(s => ({ lab: esc(s[0]), opts: ['true', 'false'], ans: s[1] ? 'true' : 'false' }));
  return { kind: 'match', q: q || 'Hör zu. Ist das <b>true</b> (richtig) oder <b>false</b> (falsch)?', rows, tf: true, audio: { segs, tr }, hint: 'Hör dir den Text nochmal an. Achte auf die Details.', sol: rows.map(r => `${r.lab} → <b>${r.ans}</b>`).join('<br>') }; }
G.hTF = () => { const t = pick(D.TF); const segs = t.text.map(x => say(x, t.sp)); return tfTask(t.title, segs, t.st, t.text.map(esc).join(' ')); };

/* Hörspiele */
function radioSegs(R, sc) { const out = []; R.scenes.forEach((s, i) => { if (sc !== undefined && sc !== i) return; out.push({ t: `Scene ${numW(i + 1)}.`, sp: 2, gap: 500 }); s.lines.forEach(l => out.push(say(l[1], l[0]))); out.push({ pause: 600 }); }); return out; }
function radioTr(R) { return R.scenes.map((s, i) => `<p><b>Scene ${i + 1}</b> <span class="muted">(${esc(s.place)})</span><br>${s.lines.map(l => `<b>${R.names[l[0]]}:</b> ${esc(l[1])}`).join('<br>')}</p>`).join(''); }
function radioAudio(R) { return { segs: radioSegs(R), scenes: R.scenes.map((_, i) => radioSegs(R, i)), tr: `<p><b>${esc(R.title)}</b></p>` + radioTr(R), radio: true }; }
const radioPick = mem => { if (mem && mem.radio) return D.RADIO.find(r => r.id === mem.radio); const R = pick(D.RADIO); if (mem) mem.radio = R.id; return R; };
G.rScenes = (lv, mem) => { const R = radioPick(mem); const pics = shuffle(R.scenes.map(s => s.pic).concat(lv >= 2 ? R.extra : R.extra.slice(0, 1)));
  return { kind: 'match', q: `Hörspiel: Hör zu. Welches Bild passt zu welcher Szene? <span class="muted">(Es gibt mehr Bilder als Szenen.)</span>`, audio: radioAudio(R), rows: R.scenes.map((s, i) => ({ lab: `Scene ${i + 1}`, opts: pics, ans: s.pic })), pics: true, hint: 'Wo sind die Personen? Achte auf Wörter wie park, kitchen, bus stop …', sol: R.scenes.map((s, i) => `Scene ${i + 1}: ${s.pic} ${esc(s.place)}`).join('<br>') }; };
G.rTitle = (lv, mem) => { const R = radioPick(mem); return ch({ q: 'Hörspiel: Hör zu. Welcher Titel passt am besten?', audio: radioAudio(R), opts: [R.title, ...R.wrongTitles], ans: R.title, cls: 'long', hint: 'Worum geht es in der ganzen Geschichte?', sol: `Der Titel ist <b>${esc(R.title)}</b>.` }); };
G.rTick = (lv, mem) => { const R = radioPick(mem); const qq = mem && mem.rq ? R.qs.filter(x => !mem.rq.includes(x[0])) : R.qs; const x = pick(qq.length ? qq : R.qs); if (mem) (mem.rq = mem.rq || []).push(x[0]);
  return ch({ q: `Hörspiel: Tick the right answer.${en(esc(x[0]))}`, audio: radioAudio(R), opts: x[1], ans: x[1][0], cls: 'long', hint: 'Hör dir die passende Szene nochmal an. Du kannst eine Szene einzeln abspielen.', sol: `${esc(x[0])} → <b>${esc(x[1][0])}</b>` }); };
G.rTick2 = (lv, mem) => { const R = radioPick(mem); const qs = shuffle(R.qs).slice(0, 3);
  return { kind: 'match', q: 'Hörspiel: Tick the right answers.', audio: radioAudio(R), rows: qs.map(x => ({ lab: esc(x[0]), opts: shuffle(x[1]), ans: x[1][0] })), hint: 'Hör nochmal genau hin. Du kannst einzelne Szenen abspielen.', sol: qs.map(x => `${esc(x[0])} → <b>${esc(x[1][0])}</b>`).join('<br>') }; };
G.rTF = (lv, mem) => { const R = radioPick(mem); const t = tfTask(R.title, null, R.tf, '', 'Hörspiel: Hör zu. <b>true</b> oder <b>false</b>?'); t.audio = radioAudio(R); return t; };

/* ---- D: Lesen ---- */
function playHtml() { const P = D.PLAY; return `<h3>${esc(P.title)}</h3><p class="muted">Roles: ${P.roles.join(', ')}</p>${P.scenes.map((s, i) => `<h4>Scene ${i + 1}</h4>${s.lines.map(l => `<p class="ln"><b>${l[0]}:</b> ${esc(l[1]).replace(/^\((.+?)\)/, '<i>($1)</i>')}</p>`).join('')}`).join('')}`; }
G.pScenes = (lv) => { const P = D.PLAY; const pics = shuffle(P.scenes.map(s => s.pic).concat(lv >= 2 ? P.extraPics : P.extraPics.slice(0, 1)));
  return { kind: 'match', q: 'Lies das Theaterstück. Welches Bild passt zu welcher Szene? <span class="muted">(Es gibt mehr Bilder als Szenen.)</span>', ctx: playHtml(), rows: P.scenes.map((s, i) => ({ lab: `Scene ${i + 1}`, opts: pics, ans: s.pic })), pics: true, hint: 'Wo spielt die Szene? Der Erzähler (Narrator) verrät es.', sol: P.scenes.map((s, i) => `Scene ${i + 1}: ${s.pic} ${esc(s.title.split('–')[1])}`).join('<br>') }; };
G.pWrong = (lv, mem) => { const P = D.PLAY; const pool = mem && mem.pw ? P.wrong.filter(w => !mem.pw.includes(w[0])) : P.wrong; const w = pick(pool.length ? pool : P.wrong); if (mem) (mem.pw = mem.pw || []).push(w[0]);
  return ch({ q: `Ein Wort im Satz ist falsch. Welches Wort ist richtig?${en(esc(w[0]).replace(w[1], `<s class="bad">${w[1]}</s>`))}`, ctx: playHtml(), opts: [w[2], ...w[3]], ans: w[2], hint: 'Such die Stelle im Text. Was steht dort?', sol: `<i>${esc(w[0].replace(w[1], w[2]))}</i>` }); };
G.pQ = (lv, mem) => { const P = D.PLAY; const pool = mem && mem.pq ? P.qs.filter(q => !mem.pq.includes(q[0])) : P.qs; const x = pick(pool.length ? pool : P.qs); if (mem) (mem.pq = mem.pq || []).push(x[0]);
  return ch({ q: `Lies das Theaterstück. Beantworte die Frage.${en(esc(x[0]))}`, ctx: playHtml(), opts: x[1], ans: x[1][0], cls: 'long', hint: 'Such die Antwort im Text.', sol: `${esc(x[0])} → <b>${esc(x[1][0])}</b>` }); };
G.pNext = () => { const N = D.PLAY.next; return { kind: 'build', q: 'What happens next? Bau zwei Sätze: Tippe zuerst <b>wer</b>, dann <b>was</b>.', ctx: playHtml(), groups: [['Wer?', N.who], ['Was?', N.what]], min: 2, model: N.model, hint: '', sol: '' }; };
const textPick = mem => { if (mem && mem.text) return D.TEXTS.find(t => t.id === mem.text); const T = pick(D.TEXTS); if (mem) mem.text = T.id; return T; };
const textHtml = (T, gaps) => `<h3>${T.pic} ${esc(T.title)}</h3><p class="muted">${T.kind}</p><p>${esc(T.text).replace(/\{(\d)\}/g, (_, i) => gaps ? esc(T.gaps[i]) : '___')}</p>`;
G.tCloze = (lv, mem) => { const T = textPick(mem); return { kind: 'cloze', q: `Lies den Text „${esc(T.title)}". Setze die Wörter ein. Tippe erst auf eine Lücke, dann auf ein Wort.`, text: esc(T.text), box: shuffle(T.box), gaps: T.gaps, hint: 'Adjektiv oder Adverb? Komparativ oder Superlativ (mit the)?', sol: 'Adjektiv: Wie ist jemand oder etwas? Adverb: Wie tut jemand etwas?<br>Komparativ + than, Superlativ mit the.' }; };
G.tQ = (lv, mem) => { const T = textPick(mem); const pool = mem && mem.tq ? T.qs.filter(q => !mem.tq.includes(q[0])) : T.qs; const x = pick(pool.length ? pool : T.qs); if (mem) (mem.tq = mem.tq || []).push(x[0]);
  return ch({ q: `Lies den Text. Beantworte die Frage.${en(esc(x[0]))}`, ctx: textHtml(T, true), opts: x[1], ans: x[1][0], cls: 'long', hint: 'Such die Antwort im Text.', sol: `${esc(x[0])} → <b>${esc(x[1][0])}</b>` }); };
G.tTF = (lv, mem) => { const T = textPick(mem); const rows = T.tf.map(s => ({ lab: esc(s[0]), opts: ['true', 'false'], ans: s[1] ? 'true' : 'false' }));
  return { kind: 'match', q: 'Lies den Text. <b>true</b> oder <b>false</b>?', ctx: textHtml(T, true), rows, tf: true, hint: 'Lies die Stelle im Text nochmal genau.', sol: rows.map(r => `${r.lab} → <b>${r.ans}</b>`).join('<br>') }; };

/* ---- F: Mediation ---- */
G.med = (lv, mem) => { const pool = mem && mem.med ? D.MED.filter(m => !mem.med.includes(m.id)) : D.MED; const M = wpick(pool.length ? pool : D.MED, m => ww('med:' + m.id)); if (mem) (mem.med = mem.med || []).push(M.id);
  const rows = M.parts.map(p => ({ lab: p[0], opts: shuffle(p[1]), ans: p[1][0] }));
  return { kind: 'match', med: true, q: `<b>Mediation:</b> Erkläre es ${esc(M.to)} auf Englisch. Wähle für jeden Teil den passenden Satz.`, ctx: `<h3>🗨️ ${esc(M.title)}</h3><p>${esc(M.de)}</p>`, rows, words: ['med:' + M.id], hint: 'Lies die Situation nochmal. Wer braucht Hilfe? Was ist das Problem? Und: Stimmt die Grammatik?', sol: 'Wichtig ist: Wer? Was ist das Problem? Was möchte die Person?', after: `<h3>Mustertext</h3><p class="model">${esc(M.model)}</p><h3>Checkliste</h3>${D.MED_CHECK.map((c, i) => `<label class="chk"><input type="checkbox"> <span>${c}</span></label>`).join('')}` }; };

/* ---- G: Schreiben ---- */
G.write = (lv, mem) => { const W = pick(D.WRITE); return { kind: 'write', W, q: `<b>Schreiben:</b> ${esc(W.title)}<br><span class="muted">${esc(W.de)}</span>` }; };

/* ================= Themen ================= */
const T = {
  g1: { name: 'Adverbien bilden', area: 'Grammatik', icon: '🐌', subs: [['g1form', [1, 2], 'Adverb wählen'], ['g1type', [2, 3], 'Adverb schreiben'], ['g1irr', [1, 2, 3], 'good → well, fast, hard'], ['g1table', [2, 3], 'Tabelle Adjektiv ↔ Adverb']] },
  g2: { name: 'Adjektiv oder Adverb?', area: 'Grammatik', icon: '⚖️', focus: true, subs: [['g2which', [1], 'Adjektiv oder Adverb erkennen'], ['g2choice', [1, 2, 3], 'Adjektiv/Adverb im Satz'], ['g2strike', [1, 2], 'Falsches Wort durchstreichen'], ['g2gap', [2, 3], 'Lückentext Adjektiv/Adverb'], ['g2not', [2, 3], 'Keine Adverbien (family, July …)'], ['g2type', [3], 'Adjektiv/Adverb schreiben']] },
  g3: { name: 'Wie oft? (always, often …)', area: 'Grammatik', icon: '📅', focus: true, subs: [['g3meaning', [1], 'Bedeutung der Häufigkeitswörter'], ['g3order', [1, 2, 3], 'Satzbau mit often & Co.'], ['g3choice', [1, 2], 'Richtiger Satz (Wortstellung)'], ['g3type', [3], 'Satz mit Häufigkeitswort schreiben']] },
  g4: { name: 'Komparativ (-er / more)', area: 'Grammatik', icon: '📈', focus: true, subs: [['g4choice', [1, 2], 'Komparativ wählen'], ['g4type', [2, 3], 'Komparativ schreiben'], ['g4than', [1, 2], 'than nicht vergessen'], ['g4ctx', [1, 2, 3], 'Vergleichen (Alter, Preis …)'], ['g4order', [2, 3], 'Vergleichssatz bauen'], ['g4pic', [1, 2, 3], 'Bilder vergleichen']] },
  g5: { name: 'Superlativ (the -est / the most)', area: 'Grammatik', icon: '🏆', focus: true, subs: [['g5choice', [1, 2], 'Superlativ wählen'], ['g5type', [2, 3], 'Superlativ schreiben (mit the)'], ['g5ctx', [1, 2, 3], 'Wer ist am …?'], ['g5fix', [2, 3], 'Richtigen Satz finden (the!)'], ['g5pic', [1, 2, 3], 'Drei Bilder vergleichen']] },
  g6: { name: 'Steigerung gemischt', area: 'Grammatik', icon: '🎯', focus: true, subs: [['g6plus', [1, 2, 3], '+ oder ++?'], ['g6table', [2, 3], 'Steigerungstabelle'], ['g6pic', [1, 2, 3], 'Bilder vergleichen'], ['g6ctx', [1, 2, 3], 'Vergleiche in Sätzen']] },
  v1: { name: 'Wörter: Medien & Theater', area: 'Wortschatz', icon: '🎭', subs: [['v1pic', [1, 2], 'Bild und Wort'], ['v1de', [1, 2], 'Englisch → Deutsch'], ['v1gap', [1, 2, 3], 'Wortkasten-Lückentext'], ['v1type', [2, 3], 'Deutsch → Englisch tippen']] },
  v2: { name: 'Wörter: Alltag & Körper', area: 'Wortschatz', icon: '🍽️', subs: [['v2pic', [1, 2], 'Bild und Wort'], ['v2de', [1, 2], 'Englisch → Deutsch'], ['v2gap', [1, 2, 3], 'Wortkasten-Lückentext'], ['v2type', [2, 3], 'Deutsch → Englisch tippen']] },
  v3: { name: 'Rechtschreibung', area: 'Wortschatz', icon: '✏️', focus: true, subs: [['sChoice', [1, 2], 'Richtig geschrieben?'], ['sGap', [1, 2, 3], 'Fehlende Buchstaben'], ['sType', [1, 2, 3], 'Wort schreiben']] },
  h1: { name: 'Hören: Wörter & Sätze', area: 'Hören', icon: '🎧', subs: [['hPic', [1, 2], 'Hören und Bild antippen'], ['hDictW', [1, 2, 3], 'Wort-Diktat'], ['hDictS', [2, 3], 'Satz-Diktat']] },
  h2: { name: 'Hören: Preise & Zahlen', area: 'Hören', icon: '💷', subs: [['hPrice', [1, 2, 3], 'Preise hören']] },
  h3: { name: 'Hören: Lücken & true/false', area: 'Hören', icon: '🔔', focus: true, subs: [['hGap', [1, 2, 3], 'Hören und Lücke wählen'], ['hTF', [1, 2, 3], 'true or false (Hören)']] },
  h4: { name: 'Hörspiele', area: 'Hören', icon: '📻', focus: true, subs: [['rScenes', [1, 2, 3], 'Hörspiel: Szenen und Bilder'], ['rTitle', [1, 2], 'Hörspiel: Titel'], ['rTick', [1, 2, 3], 'Hörspiel: Detailfrage'], ['rTick2', [2, 3], 'Hörspiel: mehrere Fragen'], ['rTF', [2, 3], 'Hörspiel: true or false']] },
  r1: { name: 'Lesen: Theaterstück', area: 'Lesen', icon: '👑', subs: [['pScenes', [1, 2, 3], 'Szenen und Bilder'], ['pWrong', [1, 2, 3], 'Falsches Wort korrigieren'], ['pQ', [1, 2, 3], 'Fragen zum Stück'], ['pNext', [2, 3], 'What happens next?']] },
  r2: { name: 'Lesen: Alltagstexte', area: 'Lesen', icon: '📰', subs: [['tCloze', [1, 2, 3], 'Lückentext im Text'], ['tQ', [1, 2, 3], 'Fragen zum Text'], ['tTF', [1, 2, 3], 'true or false (Lesen)']] },
  m1: { name: 'Mediation', area: 'Mediation', icon: '🗨️', focus: true, subs: [['med', [1, 2, 3], 'Mediation Deutsch → Englisch']] },
  w1: { name: 'Schreiben', area: 'Schreiben', icon: '📝', subs: [['write', [1, 2, 3], 'Schreibaufgabe']] }
};
const TIDS = Object.keys(T);
const SUBL = {}; TIDS.forEach(t => T[t].subs.forEach(s => SUBL[s[0]] = s[2]));
const AREAS = ['Grammatik', 'Wortschatz', 'Hören', 'Lesen', 'Mediation', 'Schreiben'];
// Schwerpunkte (typische Fehler) kommen öfter dran
const FOCUS = { g2choice: 2, g2strike: 1.5, g2gap: 1.8, g2type: 2, g1irr: 1.5, g5type: 2, g5fix: 2, g5choice: 1.5, g4type: 1.6, g6plus: 1.8, g6table: 1.5, g3order: 1.8, g3type: 1.6, sType: 1.6, sGap: 1.4, rTick: 1.8, rTick2: 1.6, hGap: 1.5, hTF: 1.4 };
const ts = t => state.t[t] || (state.t[t] = { n: 0, ok: 0, lv: 1, st: 0, fl: 0 });
function finish(t, tid, sub, lv) { t.topic = tid; t.sub = sub; t.lv = lv; t.area = T[tid].area; return t; }
function genSub(sub, lv, mem) { for (const tid of TIDS) for (const s of T[tid].subs) if (s[0] === sub) { const L = lv || s[1][0]; return finish(G[sub](L, mem), tid, sub, L); } }
function genTopic(tid, lv, mem, lastSub) {
  let subs = T[tid].subs.filter(s => s[1].includes(lv)); if (!subs.length) subs = T[tid].subs;
  if (subs.length > 1 && lastSub) { const f = subs.filter(s => s[0] !== lastSub); if (f.length) subs = f; }
  const s = wpick(subs, s => (FOCUS[s[0]] || 1) * (1 + Math.min(4, state.err[s[0]] || 0)));
  let t, k = 0; do { t = G[s[0]](lv, mem); k++; } while (k < 4 && mem && mem.lastQ === t.q);
  if (mem) mem.lastQ = t.q;
  return finish(t, tid, s[0], lv);
}

/* ================= Erklärkarten ================= */
const ex = (a, b) => `<tr><td>${a}</td><td>→</td><td><b>${b}</b></td></tr>`;
const CARDS = {
  g1: () => `<div class="cardx"><div><p class="merk">💡 <b>Merksatz:</b> Mit einem <b>Adverb</b> sagst du, <b>wie</b> jemand etwas tut.<br>Meist hängst du <b>-ly</b> an das Adjektiv.</p><p class="en2">The snail is slow. It moves <b>slowly</b>.</p></div>
    <table class="t">${ex('slow, quiet, loud, calm', 'slowly, quietly, loudly, calmly')}${ex('nervous, clear, excited', 'nervously, clearly, excitedly')}${ex('happy, easy, angry, cheeky <span class="muted">(-y)</span>', 'happily, easily, angrily, cheekily')}${ex('careful, beautiful <span class="muted">(-ful)</span>', 'carefully, beautifully')}${ex('good', 'well')}${ex('fast / hard', 'fast / hard')}</table></div>
    <p><b>-y → i + ly.</b> <b>-ful → -fully</b> (zwei l). <b>Sonderfälle:</b> good → well, fast → fast, hard → hard.</p>`,
  g2: () => `<div class="cardx"><div><p class="merk">💡 <b>Merksatz:</b> Das <b>Adjektiv</b> beschreibt eine <b>Person, ein Tier oder eine Sache</b>. Das <b>Adverb</b> beschreibt, <b>wie etwas geschieht</b>.</p>
    <p>Frag dich: <b>Wie ist</b> jemand? → Adjektiv.<br><b>Wie tut</b> jemand etwas? → Adverb (meist mit <b>-ly</b>).</p></div>
    <table class="t"><tr><th>Adjektiv</th><th>Adverb</th></tr><tr><td>Mia is <b>happy</b>.</td><td>Mia smiles <b>happily</b>.</td></tr><tr><td>The test is <b>easy</b>.</td><td>I can do it <b>easily</b>.</td></tr><tr><td>a <b>clear</b> voice</td><td>She speaks <b>clearly</b>.</td></tr><tr><td>a <b>good</b> singer</td><td>She sings <b>well</b>.</td></tr></table></div>
    <p>⚠️ <b>Nicht jedes Wort mit -ly ist ein Adverb:</b> family, July, Italy, friendly, lovely, silly.</p>`,
  g3: () => `<div class="cardx"><div><p class="merk">💡 <b>Merksatz:</b> always, usually, often, sometimes stehen <b>vor dem Vollverb</b>.</p><p class="en2">Katie <b>often</b> chats with friends.<br>I <b>sometimes</b> go to the cinema.<br>Tom <b>always</b> listens to music.</p><p>Bei he/she/it (Katie, Tom, my brother) bekommt das Verb ein <b>-s</b>.</p></div>
    <div>${D.FREQ.map(f => `<div class="frow"><b>${f[0]}</b> <span class="muted">${f[2]}</span>${weekChart(f[1])}</div>`).join('')}</div></div>`,
  g4: () => `<div class="cardx"><div><p class="merk">💡 <b>Merksatz:</b> Vergleichst du <b>zwei</b> Dinge, nimmst du den <b>Komparativ</b> und <b>than</b> (= als).</p><p class="en2">Chocolate is <b>more expensive than</b> sugar.<br>Tom is <b>younger than</b> Lisa.</p></div>
    <table class="t">${ex('kurz: cool, calm, hard', 'cooler, calmer, harder')}${ex('-e: nice', 'nicer')}${ex('hot, big', 'hotter, bigger')}${ex('-y: funny, dirty, happy', 'funnier, dirtier, happier')}${ex('lang: expensive, comfortable', 'more expensive, more comfortable')}${ex('good / bad', 'better / worse')}</table></div>
    <p>Ab <b>zwei Silben</b> nimmst du <b>more</b> – außer bei <b>-y</b>: funny → funn<b>ier</b>. Und: <b>than</b> nicht vergessen!</p>`,
  g5: () => `<div class="cardx"><div><p class="merk">💡 <b>Merksatz:</b> Der <b>Superlativ</b> sagt: am meisten von allen. Er steht <b>immer mit the</b>.</p><p class="en2">This is <b>the coolest</b> band.<br>It's <b>the most beautiful</b> dress.<br>That was <b>the best</b> concert!</p></div>
    <table class="t">${ex('einsilbig: cool, hard', 'the coolest, the hardest')}${ex('-y: funny, dirty', 'the funniest, the dirtiest')}${ex('ab 2 Silben: beautiful, expensive', 'the most beautiful, the most expensive')}${ex('good', 'the best')}${ex('bad', 'the worst')}</table></div>
    <p>⚠️ <b>Ohne the ist es falsch:</b> <s>worst</s> → <b>the worst</b>.</p>`,
  g6: () => `<div class="cardx"><table class="t"><tr><th>Adjektiv</th><th>+ Komparativ</th><th>++ Superlativ</th></tr>${['cool', 'calm', 'hard', 'funny', 'expensive', 'beautiful', 'good', 'bad'].map(a => `<tr><td>${a}</td><td>${CMAP[a][1]}</td><td>the ${CMAP[a][2]}</td></tr>`).join('')}</table>
    <div><p class="merk">💡 <b>+</b> zwei Dinge → Komparativ + <b>than</b>.<br><b>++</b> drei oder mehr → <b>the</b> + Superlativ.</p><p class="en2">The cap is <b>cheaper than</b> the top hat.<br>The cap is <b>the cheapest</b> hat.</p></div></div>`,
  v1: () => vocCard(['media', 'theatre']), v2: () => vocCard(['daily', 'body']),
  v3: () => `<p class="merk">💡 <b>So lernst du Wörter richtig schreiben:</b> Lies das Wort. Deck es zu. Schreib es. Vergleiche.</p><table class="t">${D.SPELL.slice(0, 12).map(s => `<tr><td><b>${s[0]}</b></td><td>${esc(s[1])}</td><td class="muted">${esc(s[2])}</td></tr>`).join('')}</table>`,
  h1: () => hearCard('Du hörst ein Wort oder einen Satz. Tippe es ab oder tippe das passende Bild an.'),
  h2: () => hearCard('Du hörst Preise. 100 pence = 1 pound (£1).') + `<table class="t">${ex('five pounds', '£5')}${ex('twenty pence', '20p')}${ex('three pounds fifty', '£3.50')}${ex('thirteen / thirty', '13 / 30')}${ex('fifteen / fifty', '15 / 50')}</table><p><b>-teen</b> (13–19) wird hinten betont: thir<b>teen</b>. <b>-ty</b> (30, 40 …) vorne: <b>thir</b>ty.</p>`,
  h3: () => hearCard('Beim <b>Piep</b> fehlt ein Wort. Wähle Komparativ/Superlativ oder Adjektiv/Adverb. Bei true/false entscheidest du, ob ein Satz zum Text passt.'),
  h4: () => hearCard('Ein Hörspiel hat 3 Szenen und zwei Sprecher. Hör erst alles einmal an. Dann kannst du einzelne Szenen nochmal hören.'),
  r1: () => `<p class="merk">💡 <b>Tipp:</b> Lies das Theaterstück zuerst einmal ganz. Der <b>Narrator</b> (Erzähler) sagt, wo und wann eine Szene spielt.</p><p>Dann liest du die Frage und suchst die Stelle im Text.</p>`,
  r2: () => `<p class="merk">💡 <b>Tipp:</b> Lies den ganzen Text. Bei Lücken fragst du: Adjektiv oder Adverb? Komparativ (+ than) oder Superlativ (the)?</p>`,
  m1: () => `<p class="merk">💡 <b>Mediation</b> heißt: Du erklärst jemandem auf Englisch, worum es geht. Du übersetzt <b>nicht Wort für Wort</b>.</p><p>Sag immer:</p><ol><li><b>Wer</b> braucht Hilfe?</li><li>Was ist das <b>Problem</b>?</li><li>Was <b>möchte</b> die Person?</li></ol><p class="en2">My friend Lena needs your help. She doesn't know … She wants to know …</p>`,
  w1: () => `<p class="merk">💡 <b>So schreibst du einen guten Text:</b> Schreib mindestens 3 Sätze. Nutze die Satzbausteine.</p><ul><li>Steigerung richtig? (funnier, more exciting + than)</li><li>Adverb auf -ly, wenn du sagst, wie etwas passiert?</li><li>the beim Superlativ? (the best, the most …)</li><li>always/often/sometimes vor dem Verb?</li></ul>`
};
function vocCard(fields) { return `<p class="merk">💡 Lerne die Wörter mit Bild und Satz. Mit <b>Karteikarten</b> und <b>Memory</b> geht es noch leichter.</p><div class="vgrid">${D.VOC.filter(v => fields.includes(v[3])).map(v => `<div class="vw"><span>${v[2]}</span><b>${esc(v[0])}</b><small>${esc(v[1])}</small></div>`).join('')}</div>`; }
function hearCard(t) { return `<p class="merk">🎧 ${t}</p><p>Tippe auf <b>▶ Abspielen</b>. Mit <b>↻ Nochmal</b> hörst du es noch einmal, mit <b>🐢 Langsam</b> langsamer. So oft du willst!</p><p class="muted">Den Text siehst du erst nach deiner Antwort.</p>`; }
