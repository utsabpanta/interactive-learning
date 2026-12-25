// Five games. Each is practice in disguise, none can be lost for good.
import { h, R, range, uniq, cap } from './util.js';
import { pic } from './visuals.js';
import { icon, comet } from './art.js';
import { speak, aloud, hush, sfx } from './voice.js';
import { keyboard, confetti } from './play.js';
import * as E from './engine.js';
import * as W from './words.js';

export const GAMES = {
  k: [{ id: 'match', name: 'Memory match', icon: 'puzzle' }, { id: 'catch', name: 'Basket catch', icon: 'basket' }, { id: 'bubble', name: 'Bubble pop', icon: 'whale' }],
  g2: [{ id: 'meteor', name: 'Meteor math', icon: 'comet' }, { id: 'speller', name: 'Rocket speller', icon: 'rocket' }, { id: 'bubble', name: 'Skip-count bubbles', icon: 'octopus' }, { id: 'match', name: 'Memory match', icon: 'puzzle' }, { id: 'catch', name: 'Rule catcher', icon: 'ufo' }],
};

function frame(root, p, title, onQuit) {
  let alive = true; const offs = [], ids = new Set();
  const status = h('div', { class: 'gamestat', 'aria-live': 'polite' }), field = h('div', { class: 'field' }), quit = () => { stop(); onQuit(); };
  const g = {
    p, field, status, on(t, f, el = window) { el.addEventListener(t, f); offs.push(() => el.removeEventListener(t, f)); },
    later(f, ms) { const t = setTimeout(() => { ids.delete(t); if (alive) f(); }, ms); ids.add(t); return t; },
    loop(f) { let last = performance.now(); const tick = (now) => { if (!alive || g.over) return; f(Math.min(50, now - last) / 1000); last = now; requestAnimationFrame(tick); }; requestAnimationFrame(tick); },
    say(t, always) { if (always || p === 'k') return aloud(t); return Promise.resolve(); },
  };
  function stop() { alive = false; offs.forEach((f) => f()); ids.forEach(clearTimeout); hush(); }
  g.stop = stop;
  const repeat = h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Say it again', html: icon.sound(), onclick: () => g.repeat?.() });
  root.replaceChildren(h('main', { class: 'play game' }, h('header', { class: 'topbar' }, h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Go back', html: icon.home(), onclick: quit }), h('h1', {}, title), status, repeat), field));
  return g;
}

const lvlOf = (p, id) => E.skillState(p, id).lvl;

/* 1. Memory match */
function match(g, done) {
  const { p } = g; let pairs, say;
  if (p === 'k') {
    const kind = R.pick(['letters', 'dots', 'first']);
    if (kind === 'letters') { pairs = R.sample('ABDEFGHKLMNQRT'.split(''), 6).map((c) => [c, c.toLowerCase(), c]); say = 'Match the big letter with the little letter.'; }
    else if (kind === 'dots') { pairs = R.sample(range(1, 9), 6).map((n) => [String(n), { dots: n }, String(n)]); say = 'Match the number with the dots.'; }
    else { pairs = R.sample(Object.keys(W.FIRST).filter((k) => k !== 'c'), 6).map((c) => { const w = R.pick(W.FIRST[c]); return [c.toUpperCase(), { pic: w }, w]; }); say = 'Match the letter with the picture that starts with it.'; }
  } else {
    const kind = R.pick(['facts', 'contr', 'opp']);
    if (kind === 'facts') { const sums = R.sample(range(5, 18), 8); pairs = sums.map((c) => { const a = R.int(Math.max(1, c - 9), Math.min(9, c - 1)); return R.chance(0.6) ? [`${a} + ${c - a}`, String(c)] : [`${c + 3} − 3`, String(c)]; }); say = 'Match each problem with its answer.'; }
    else if (kind === 'contr') { pairs = R.sample(Object.entries(W.CONTRACTIONS), 8); say = 'Match the short way with the long way.'; }
    else { pairs = R.sample(W.ANTONYMS, 8); say = 'Match the opposites.'; const seen = new Set(); pairs = R.shuffle(W.ANTONYMS).filter((x) => { if (x.some((w) => seen.has(w))) return false; x.forEach((w) => seen.add(w)); return true; }).slice(0, 8); }
  }
  let open = [], left = pairs.length, turns = 0, busy = false;
  const face = (f) => (typeof f === 'string' ? h('span', { class: f.length > 6 ? 'sm' : '' }, f) : f.pic ? pic(f.pic) : h('span', { class: 'dots' }, range(1, f.dots).map(() => h('i'))));
  const cards = R.shuffle(pairs.flatMap(([a, b, s], i) => [[a, i, s], [b, i, s]])).map(([f, i, s]) => {
    const c = h('button', { class: 'card', type: 'button', 'aria-label': 'Hidden card' }, h('span', { class: 'back', html: icon.star() }), h('span', { class: 'front' }, face(f)));
    c.addEventListener('click', () => {
      if (busy || c.classList.contains('up')) return; c.classList.add('up'); c.setAttribute('aria-label', typeof f === 'string' ? f : f.pic || `${f.dots} dots`); sfx('pick'); if (p === 'k') aloud(s || String(f)); open.push([c, i]);
      if (open.length < 2) return; turns++; const [[x, m], [y, n]] = open; open = [];
      if (m === n) { left--; g.later(() => { x.classList.add('won'); y.classList.add('won'); sfx('right'); }, 350); stat(); if (!left) { g.later(() => done({ stars: turns <= pairs.length * 2 ? 3 : 2, text: `You found every pair in ${turns} turns.` }), 1200); } } else { busy = true; stat(); g.later(() => { [x, y].forEach((k) => { k.classList.remove('up'); k.setAttribute('aria-label', 'Hidden card'); }); busy = false; }, p === 'k' ? 1500 : 1050); }
    }); return c;
  });
  const stat = () => (g.status.textContent = `${pairs.length - left} of ${pairs.length} pairs`); stat();
  g.repeat = () => speak(say); g.field.append(h('p', { class: 'gametip' }, say), h('div', { class: `cards c${cards.length}` }, cards)); g.say(say);
}

/* 2. Catch: things fall, the basket follows the mouse or arrow keys */
function catcher(g, done) {
  const { p, field } = g; let x = 50, drops = [], score = 0, goal = 12, since = 0, rule, keys = {}, sinceGood = 0;
  const rules = p === 'k'
    ? [() => { const n = R.int(1, lvlOf('k', 'k-nums') > 1 ? 20 : 10); return { text: `Catch the number ${n}`, good: () => String(n), bad: () => String(R.pick(range(1, 20).filter((k) => k !== n))) }; }, () => { const c = R.pick('ABCDEFGHJKLMNPRSTW'.split('')); return { text: `Catch the letter ${c}`, good: () => c, bad: () => R.pick('ABCDEFGHJKLMNPRSTW'.split('').filter((k) => k !== c)) }; }, () => { const c = R.pick(['b', 'd', 'f', 'h', 'l', 'm', 'p', 'r', 's', 't']); return { text: `Catch things that start like ${W.FIRST[c][0]}`, good: () => ({ pic: R.pick(W.FIRST[c]) }), bad: () => ({ pic: R.pick(W.FIRST[R.pick(Object.keys(W.FIRST).filter((k) => k !== c && !(W.SOUND_CLASH[c] || []).includes(k)))]) }) }; }]
    : [() => ({ text: 'Catch even numbers', good: () => String(R.int(1, 49) * 2), bad: () => String(R.int(0, 49) * 2 + 1) }), () => ({ text: 'Catch odd numbers', good: () => String(R.int(0, 49) * 2 + 1), bad: () => String(R.int(1, 49) * 2) }), () => { const n = R.int(3, 8) * 100 + 50; return { text: `Catch numbers greater than ${n}`, good: () => String(R.int(n + 1, 999)), bad: () => String(R.int(101, n - 1)) }; }, () => { const c = R.int(9, 16), prob = (s) => { const a = R.int(Math.max(1, s - 9), Math.min(9, s - 1)); return `${a} + ${s - a}`; }; return { text: `Catch what makes ${c}`, good: () => prob(c), bad: () => prob(R.pick([c - 1, c + 1, c + 2, c - 2])) }; }, () => ({ text: 'Catch words with a long vowel', good: () => R.pick(Object.values(W.LONG_SHORT)), bad: () => R.pick(Object.keys(W.LONG_SHORT)) })];
  const basket = h('div', { class: `basket ${p}` }, pic(p === 'k' ? 'basket' : 'ufo')), tip = h('p', { class: 'gametip big' }), sky = h('div', { class: 'sky' }, basket);
  const newRule = () => { rule = R.pick(rules)(); tip.textContent = rule.text; g.say(rule.text); drops.forEach((d) => d.el.remove()); drops = []; since = 0; };
  g.repeat = () => speak(rule.text);
  const stat = () => (g.status.textContent = `${score} of ${goal}`); stat(); field.append(tip, sky); newRule();
  g.on('pointermove', (e) => { const r = sky.getBoundingClientRect(); x = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100)); }); g.on('pointerdown', (e) => { const r = sky.getBoundingClientRect(); if (e.clientY > r.top) x = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100)); });
  g.on('keydown', (e) => { if (e.key.startsWith('Arrow')) { keys[e.key] = 1; e.preventDefault(); } }); g.on('keyup', (e) => delete keys[e.key]);
  g.loop((dt) => {
    if (keys.ArrowLeft) x = Math.max(6, x - 70 * dt); if (keys.ArrowRight) x = Math.min(94, x + 70 * dt); basket.style.left = x + '%';
    since += dt;
    if (since > (p === 'k' ? 1.7 : 1.35)) { since = 0; const good = sinceGood > 1 || R.chance(0.45); sinceGood = good ? 0 : sinceGood + 1; const v = good ? rule.good() : rule.bad(); const taken = drops.filter((d) => d.y < 45).map((d) => d.x); let dx = R.int(8, 92); for (let k = 0; k < 8 && taken.some((t) => Math.abs(t - dx) < 18); k++) dx = R.int(8, 92); const el = h('div', { class: 'drop' }, typeof v === 'string' ? v : pic(v.pic)); sky.append(el); drops.push({ el, x: dx, y: -12, good, v }); el.style.left = dx + '%'; }
    for (const d of [...drops]) {
      d.y += (p === 'k' ? 13 : 17) * dt; d.el.style.top = d.y + '%';
      if (d.y > 72 && d.y < 86 && Math.abs(d.x - x) < 9) { drops.splice(drops.indexOf(d), 1); if (d.good) { score++; sfx('count', score); d.el.classList.add('got'); g.later(() => d.el.remove(), 260); stat(); if (score >= goal) { g.over = true; return done({ stars: 3, text: `You caught ${goal}!` }); } if (score % 4 === 0) return newRule(); } else { sfx('wrong'); d.el.classList.add('oops'); g.later(() => d.el.remove(), 400); } } else if (d.y > 100) { d.el.remove(); drops.splice(drops.indexOf(d), 1); }
    }
  });
}

/* 3. Bubble pop: pop in order */
function bubble(g, done) {
  const { p, field } = g, l = p === 'k' ? lvlOf('k', 'k-nums') : 0; let seq, say;
  if (p === 'k') [seq, say] = R.pick([[range(1, 10), 'Pop the bubbles in order. Start at one.'], l > 1 ? [range(11, 20), 'Pop the bubbles in order. Start at eleven.'] : [range(1, 10), 'Pop the bubbles in order. Start at one.'], (() => { const s = R.int(0, 16); return ['ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(s, s + 10).split(''), `Pop the letters in A B C order. Start at ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[s]}.`]; })()]);
  else { const by = R.pick([5, 10, 100, 2]), s = by === 100 ? 100 : R.int(1, by === 2 ? 20 : 30) * by; seq = range(s, by === 100 ? 1000 : s + by * 9, by); say = `Count by ${by}s. Start at ${s}.`; }
  seq = seq.map(String); let at = 0, slips = 0; const pool = h('div', { class: 'pool' }), next = h('div', { class: 'trail' });
  const spots = R.shuffle(range(0, 11)).slice(0, seq.length).map((i) => [(i % 4) * 25 + R.int(3, 8), Math.floor(i / 4) * 33 + R.int(2, 9)]);
  const paint = () => { next.replaceChildren(...seq.map((s, i) => h('span', { class: i < at ? 'on' : '' }, i < at ? s : ''))); g.status.textContent = `${at} of ${seq.length}`; };
  seq.forEach((s, i) => { const b = h('button', { class: `bub b${i % 4}`, type: 'button', style: `left:${spots[i][0]}%;top:${spots[i][1]}%;animation-delay:-${R.float() * 4}s` }, s); b.addEventListener('click', () => { if (seq[at] === s) { at++; sfx('pop'); if (p === 'k') aloud(s); b.classList.add('popped'); b.disabled = true; paint(); if (at === seq.length) g.later(() => done({ stars: slips < 3 ? 3 : 2, text: 'You popped them all in order.' }), 700); } else { slips++; sfx('wrong'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); if (slips % 2 === 0) { const good = [...pool.children].find((x) => x.textContent === seq[at]); good.classList.add('glow'); g.later(() => good.classList.remove('glow'), 1500); if (at) g.say(`${seq[at - 1]}, and then?`); } } }); pool.append(b); });
  g.repeat = () => speak(say); paint(); field.append(h('p', { class: 'gametip' }, say), next, pool); g.say(say);
}

/* 4. Meteor math: aim at the rock with the answer */
function meteor(g, done) {
  const { field } = g; let shield = 5, hits = 0, n = 0, rocks = [], q, y = 0, speed = 7, missed = false, locked = false; const goal = 12;
  const sky = h('div', { class: 'sky space' }), prob = h('div', { class: 'problem', 'aria-live': 'polite' }), beam = h('div', { class: 'beam' });
  const stat = () => { g.status.replaceChildren(`${hits} of ${goal} `, h('span', { class: 'shield', role: 'img', 'aria-label': `${shield} shields` }, range(1, 5).map((i) => h('i', { class: i <= shield ? 'on' : '' })))); };
  const wave = () => { rocks.forEach((r) => r.el.remove()); if (hits >= goal || n >= 22) return end(); n++; missed = false; locked = false; q = E.makeQuestion('g2', 'g-facts'); prob.textContent = q.ask; y = -6; const c = q.answer, near = uniq([c + 1, c - 1, c + 2, c - 2, c + 10, c + 3].filter((v) => v >= 0)); rocks = R.shuffle([c, ...R.sample(near, 3)]).map((v, i) => { const el = h('button', { class: `rock r${i}`, type: 'button', style: `left:${12.5 + i * 25}%` }, h('b', {}, String(v)), h('kbd', { 'aria-hidden': 'true' }, String(i + 1))); el.addEventListener('click', () => shoot(i)); sky.append(el); return { el, v, i }; }); g.repeat = () => speak(q.say); };
  const shoot = (i) => {
    const r = rocks[i]; if (locked || !r || r.dead) return;
    if (r.v === q.answer) { locked = true; hits++; sfx('zap'); const a = sky.getBoundingClientRect(), b = r.el.getBoundingClientRect(), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = a.bottom - b.top - b.height / 2 - 30, len = Math.hypot(dx, dy); beam.style.cssText = `height:${len}px;transform:translateX(-50%) rotate(${(Math.atan2(dx, dy) * 180) / Math.PI}deg)`; beam.classList.add('on'); r.el.classList.add('boom'); if (!missed) speed = Math.min(11, speed + 0.4); note(!missed); stat(); g.later(() => { beam.classList.remove('on'); wave(); }, 520); } else { r.dead = true; r.el.classList.add('dud'); sfx('wrong'); if (!missed) E.logMiss('g2', 'g-facts', q, r.v); missed = true; speed = Math.max(4, speed - 1); }
  };
  const note = (ok) => { E.record('g2', 'g-facts', ok); E.logAnswer('g2', ok); };
  const end = () => { g.over = true; done({ stars: shield >= 4 ? 3 : shield >= 2 ? 2 : 1, text: hits >= goal ? 'The station is safe!' : `You zapped ${hits} meteors.` }); };
  g.on('keydown', (e) => { if (/^[1-4]$/.test(e.key)) shoot(Number(e.key) - 1); });
  sky.append(h('div', { class: 'gunner', html: comet() }), beam); field.append(h('p', { class: 'gametip' }, 'Zap the meteor with the right answer. Click it, or press 1 to 4.'), prob, sky); stat(); wave();
  g.loop((dt) => { if (locked) return; y += speed * dt; rocks.forEach((r) => (r.el.style.top = y + (r.i % 2) * 5 + '%')); if (y > 64) { locked = true; shield--; stat(); sfx('wrong'); note(false); if (!missed) E.logMiss('g2', 'g-facts', q, 'ran out of time'); speed = Math.max(4, speed - 1.5); prob.textContent = q.why; g.later(() => (shield <= 0 ? end() : wave()), 1900); } });
}

/* 5. Rocket speller: hear a word, find its letters, fill the rocket */
function speller(g, done) {
  const { field } = g; let round = 0, w, got, fuel, stars = 0; const total = 4;
  const rocket = h('div', { class: 'ship' }, pic('rocket')), tank = h('div', { class: 'tank', role: 'img' }), slots = h('div', { class: 'slots' }), msg = h('p', { class: 'gametip' }), pad = h('div', { class: 'launch' }, tank, rocket);
  let kb; const seen = new Set();
  const paint = () => { slots.replaceChildren(...[...w].map((c, i) => h('span', { class: got.has(i) ? 'tile letter' : 'slot letter' }, got.has(i) ? c : ''))); tank.replaceChildren(h('i', { style: `height:${(got.size / w.length) * 100}%` })); tank.setAttribute('aria-label', `Fuel ${got.size} of ${w.length}`); g.status.textContent = `Rocket ${round} of ${total}`; };
  const start = () => { round++; const q = (() => { for (let i = 0; i < 40; i++) { const x = E.makeQuestion('g2', 'g-spell'); if (!seen.has(x.answer)) return x; } return E.makeQuestion('g2', 'g-spell'); })(); w = q.answer; seen.add(w); got = new Set(); fuel = 0; const nw = keyboard(tryIt); kb.replaceWith(nw); kb = nw; msg.textContent = 'Listen, then type the word one letter at a time.'; rocket.classList.remove('fly'); paint(); g.repeat = () => speak([w, w], { rate: 0.75 }); g.later(() => speak([`Spell ${w}.`, w]), 300); };
  const tryIt = (c) => {
    if (got.size === w.length) return; const i = got.size;
    if (w[i] === c) { got.add(i); sfx('count', i + 1); fuel = 0; paint(); if (got.size === w.length) { stars += 1; sfx('launch'); rocket.classList.add('fly'); msg.textContent = `${cap(w)}! Blast off!`; speak(w); const ok = !kb.dataset.slip; E.record('g2', 'g-spell', ok); E.logAnswer('g2', ok); g.later(() => (round < total ? start() : done({ stars: 3, text: `You launched ${total} rockets.` })), 2000); } } else { fuel++; sfx('wrong'); if (!kb.dataset.slip) { kb.dataset.slip = '1'; E.logMiss('g2', 'g-spell', { ask: `Spell ${w}`, answer: w }, w.slice(0, i) + c); } const k = kb.querySelector(`[data-k="${c}"]`); k?.classList.add('no'); g.later(() => k?.classList.remove('no'), 500); if (fuel >= 2) { const r = kb.querySelector(`[data-k="${w[i]}"]`); r?.classList.add('glow'); g.later(() => r?.classList.remove('glow'), 1500); msg.textContent = 'Listen again. The next letter is glowing.'; } }
  };
  kb = keyboard(tryIt); g.on('keydown', (e) => { if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) tryIt(e.key.toLowerCase()); });
  field.append(msg, h('div', { class: 'spellgame' }, pad, h('div', { class: 'spell' }, h('button', { class: 'say bigsay', type: 'button', 'aria-label': 'Hear the word', html: icon.sound(), onclick: () => g.repeat() }), slots, kb))); start();
}

const RUN = { match, catch: catcher, bubble, meteor, speller };
export function playGame(root, p, id, { onDone, onQuit }) {
  const info = GAMES[p].find((x) => x.id === id), g = frame(root, p, info.name, onQuit);
  RUN[id](g, (r) => { g.over = true; confetti(g.field, 40); sfx('win'); g.later(() => { g.stop(); onDone(r); }, 900); });
  return g.stop;
}
