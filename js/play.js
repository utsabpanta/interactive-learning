// Runs a round of questions: shows one, checks it, helps, and moves on.
import { h, R } from './util.js';
import { draw, pic, clockFace, coin, coinName, blocks } from './visuals.js';
import { icon, acorn, comet } from './art.js';
import { speak, aloud, hush, sfx } from './voice.js';
import * as E from './engine.js';

const CHEERS = ['Yes!', 'You got it!', 'That is right!', 'Nice work!', 'Great thinking!', 'Way to go!'], TRY = ['Good try. Look again.', 'Not quite. Try one more time.', 'Almost. Here is a hint.'];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confetti(host, n = 26) {
  if (still()) return;
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' }), cols = ['#ff6f5e', '#23b5aa', '#ffc12e', '#8a6be0', '#5cc05a'];
  for (let i = 0; i < n; i++) box.append(h('i', { style: `left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * 0.25}s;--dx:${(Math.random() * 2 - 1) * 140}px;--r:${Math.random() * 700}deg` }));
  host.append(box); setTimeout(() => box.remove(), 2200);
}

/* ---- One answer area per kind of question. Each returns {el, read, answer(value) hooks} ---- */
function choiceArea(q, submit, p) {
  const el = h('div', { class: `choices n${q.options.length}${q.wide ? ' wide' : ''}${q.stack ? ' stack' : ''}` });
  const btns = q.options.map((o, i) => {
    const long = o.text && String(o.text).length > 14;
    const b = h('button', { class: `choice${o.pic || o.show ? ' haspic' : ''}${long ? ' long' : ''}`, type: 'button', 'aria-label': o.say || o.text }, o.pic ? pic(o.pic, 'pic') : o.show ? draw(o.show) : h('span', {}, String(o.text)), p === 'g2' && q.options.length > 1 ? h('kbd', { 'aria-hidden': 'true' }, String(i + 1)) : null);
    b.addEventListener('click', () => submit(o.id, b));
    const cell = h('div', { class: 'cell' }, b);
    // A way to hear a choice without choosing it. Not offered when hearing it would give the answer away.
    if (!q.noread && (p === 'k' || long)) cell.append(h('button', { class: 'hear', type: 'button', 'aria-label': `Hear ${o.say || o.text}`, onclick: (e) => { e.stopPropagation(); speak(o.say || o.text); } }, h('span', { html: icon.sound() })));
    return [cell, b, o];
  });
  el.append(...btns.map((x) => x[0]));
  return {
    el, lines: q.noread ? [] : btns.filter(([, , o]) => o.say && !/^\d+$/.test(o.say)).map(([, , o]) => o.say),
    spot: (i) => btns.forEach(([, b], k) => b.classList.toggle('spot', k === i)),
    miss: (v) => { const x = btns.find(([, , o]) => o.id === v); if (x) { x[1].classList.add('no'); x[1].disabled = true; } },
    show: () => btns.forEach(([, b, o]) => { b.disabled = true; b.classList.toggle('yes', o.id === String(q.answer)); }),
    key: (e) => { const i = Number(e.key) - 1; if (p === 'g2' && btns[i] && !btns[i][1].disabled) btns[i][1].click(); },
    label: (v) => { const o = q.options.find((x) => x.id === v); return o ? o.say || o.text : v; },
  };
}

function numberArea(q, submit) {
  let val = ''; const max = String(q.answer).length > 2 ? 4 : 3;
  const out = h('output', { class: 'numout', 'aria-live': 'polite' }), paint = () => { out.textContent = val || ' '; out.classList.toggle('empty', !val); };
  const put = (d) => { if (val.length < max) { val += d; sfx('tap'); paint(); } }, del = () => { val = val.slice(0, -1); paint(); }, ok = () => { if (val) submit(Number(val)); };
  const pad = h('div', { class: 'pad' }, '1234567890'.split('').map((d) => h('button', { type: 'button', onclick: () => put(d) }, d)), h('button', { type: 'button', class: 'del', 'aria-label': 'Delete', onclick: del, html: icon.undo() }), h('button', { type: 'button', class: 'go', onclick: ok }, 'Check'));
  paint();
  return { el: h('div', { class: 'number' }, h('div', { class: 'numrow' }, q.pre ? h('b', {}, q.unit) : null, out, q.unit && !q.pre ? h('b', {}, q.unit) : null), pad), miss: () => { val = ''; paint(); }, show: () => { val = String(q.answer); paint(); out.classList.add('yes'); pad.querySelectorAll('button').forEach((b) => (b.disabled = true)); }, key: (e) => { if (/^\d$/.test(e.key)) put(e.key); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter') { e.preventDefault(); ok(); } }, label: String };
}

function tilesArea(q, submit) {
  const need = q.answer.length, placed = [], slots = h('div', { class: `slots${q.words ? ' words' : ''}` }), tray = h('div', { class: 'tray' });
  const tiles = q.tiles.map((t) => { const b = h('button', { class: `tile${q.letters ? ' letter' : ''}`, type: 'button' }, t); b.addEventListener('click', () => { if (placed.includes(b)) { placed.splice(placed.indexOf(b), 1); sfx('pick'); } else if (placed.length < need) { placed.push(b); sfx('tap'); } paint(); }); return b; });
  // Dragging works too: a tile lands where it is dropped, and a placed tile can be moved.
  const before = (t, m) => { const r = t.getBoundingClientRect(); return m.clientY > r.bottom || (m.clientY > r.top - 20 && m.clientX > r.left + r.width / 2); };
  for (const b of tiles) dragTo(b, () => slots, (_, m) => {
    const at = placed.indexOf(b);
    if (at < 0 && placed.length >= need) return;
    if (at >= 0) placed.splice(at, 1);
    placed.splice(placed.filter((t) => before(t, m)).length, 0, b); sfx('tap'); paint();
  });
  const go = h('button', { class: 'go', type: 'button', onclick: () => placed.length === need && submit(placed.map((b) => b.textContent)) }, 'Check');
  const paint = () => {
    slots.replaceChildren(...(q.given || []).map((g) => h('span', { class: 'tile given' + (q.letters ? ' letter' : '') }, g)), ...Array.from({ length: need }, (_, i) => placed[i] || h('span', { class: `slot${q.letters ? ' letter' : ''}` })));
    tray.replaceChildren(...tiles.filter((b) => !placed.includes(b))); go.disabled = placed.length !== need;
  };
  paint();
  return { el: h('div', { class: 'tiles' }, slots, tray, go), miss: () => { slots.classList.add('shake'); setTimeout(() => { slots.classList.remove('shake'); placed.length = 0; paint(); }, 500); }, show: () => { slots.replaceChildren(...(q.given || []).map((g) => h('span', { class: 'tile given' + (q.letters ? ' letter' : '') }, g)), ...q.answer.map((t) => h('span', { class: `tile yes${q.letters ? ' letter' : ''}` }, t))); tray.replaceChildren(); go.remove(); }, key: (e) => { if (e.key === 'Enter' && !go.disabled && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); go.click(); } if (e.key === 'Backspace' && placed.length) { placed.pop(); paint(); } if (q.letters && /^[a-z]$/i.test(e.key)) { const t = tiles.find((b) => !placed.includes(b) && b.textContent === e.key.toLowerCase()); if (t && placed.length < need) { placed.push(t); sfx('tap'); paint(); } } }, label: (v) => v.join(q.join || ' ') };
}

// Pointer drag for any element. Falls back to a plain click when it barely moved.
export function dragTo(el, target, drop) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button || el.disabled) return;
    const x = e.clientX, y = e.clientY; let moved = false;
    const move = (m) => { const dx = m.clientX - x, dy = m.clientY - y; if (!moved && Math.hypot(dx, dy) < 8) return; moved = true; el.classList.add('drag'); el.style.transform = `translate(${dx}px,${dy}px)`; };
    const up = (m) => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.classList.remove('drag'); el.style.transform = ''; if (!moved) return; const kill = (c) => { c.stopImmediatePropagation(); c.preventDefault(); }; el.addEventListener('click', kill, true); setTimeout(() => el.removeEventListener('click', kill, true), 60); if (m.type === 'pointerup') { const hit = [target(m)].flat().find((t) => { const r = t?.getBoundingClientRect(); return r && m.clientX > r.left - 20 && m.clientX < r.right + 20 && m.clientY > r.top - 20 && m.clientY < r.bottom + 20; }); if (hit) drop(hit, m); } };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}

function sortArea(q, submit, p) {
  let held = null; const wrong = new Set();
  const say = (t) => p === 'k' && t && aloud(t);
  const bins = q.bins.map((b) => { const drop = h('div', { class: 'binitems' }), el = h('button', { class: 'bin', type: 'button', 'aria-label': `Put it in: ${b.text}` }, h('span', { class: 'binname' }, b.pic ? pic(b.pic) : null, b.text), drop); el.dataset.id = b.id; el.addEventListener('click', () => (held ? put(held, el) : say(b.say))); return el; });
  const tray = h('div', { class: 'tray' });
  const items = q.items.map((it) => { const el = h('button', { class: `item${it.pic ? ' haspic' : ''}`, type: 'button', 'aria-label': it.say || it.text }, it.pic ? pic(it.pic) : it.text); el.item = it; el.addEventListener('click', () => { held?.classList.remove('held'); held = held === el ? null : el; held?.classList.add('held'); if (held) { sfx('pick'); say(it.say); } }); dragTo(el, () => bins, (bin) => put(el, bin)); return el; });
  function put(el, bin) {
    el.classList.remove('held'); held = null;
    if (el.item.bin === bin.dataset.id) { sfx('count', bin.querySelector('.binitems').children.length + 1); bin.querySelector('.binitems').append(h('span', {}, el.item.pic ? pic(el.item.pic) : el.item.text)); el.remove(); if (!tray.children.length) submit(wrong.size === 0 ? 'all' : 'fixed'); } else { wrong.add(el.item.id); sfx('wrong'); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); bump(el.item); }
  }
  let bump = () => {};
  tray.append(...items);
  return { el: h('div', { class: 'sort' }, tray, h('div', { class: 'bins' }, bins)), onMiss: (f) => (bump = f), selfCheck: true, wrong, miss() {}, show() {}, label: () => [...wrong].join(', '), fix: () => q.items.filter((it) => wrong.has(it.id)).map((it) => `${it.id} goes with ${q.bins.find((b) => b.id === it.bin).text}`).join('; ') };
}

function clockArea(q, submit) {
  let hr = 12, mn = 0; const face = h('div', { class: 'setclock' }), read = h('div', { class: 'clockread', 'aria-live': 'polite' });
  const paint = () => { face.replaceChildren(clockFace(hr, mn)); read.replaceChildren(h('span', { class: 'hc' }, `hour ${hr}`), h('span', { class: 'mc' }, `minutes ${String(mn).padStart(2, '0')}`)); };
  const step = (dh, dm) => { mn = (mn + dm + 60) % 60; hr = ((hr - 1 + dh + 12) % 12) + 1; sfx('tap'); paint(); };
  face.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const at = (ev) => { const r = face.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2; return { a: ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360, d: Math.hypot(x, y) / (r.width / 2) }; };
    const s = at(e), ha = ((hr % 12) + mn / 60) * 30, ma = mn * 6, gap = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)), hourHand = s.d < 0.62 && gap(s.a, ha) < gap(s.a, ma) + 12;
    const move = (ev) => { const { a } = at(ev); if (hourHand) hr = (Math.round((a - mn / 2) / 30 + 12) % 12) || 12; else mn = (Math.round(a / 30) % 12) * 5; paint(); };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    move(e); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  const b = (t, l, f, c) => h('button', { type: 'button', class: `step ${c}`, 'aria-label': l, onclick: f }, t);
  const go = h('button', { class: 'go', type: 'button', onclick: () => submit(`${hr}:${String(mn).padStart(2, '0')}`) }, 'Check');
  paint();
  return { el: h('div', { class: 'clockset' }, face, h('div', { class: 'clockside' }, read, h('div', { class: 'steps' }, b('−', 'Hour back', () => step(-1, 0), 'hc'), h('span', {}, 'hour'), b('+', 'Hour forward', () => step(1, 0), 'hc')), h('div', { class: 'steps' }, b('−', 'Five minutes back', () => step(0, -5), 'mc'), h('span', {}, 'minutes'), b('+', 'Five minutes forward', () => step(0, 5), 'mc')), go)), right: (v) => v === `${q.answer.h}:${String(q.answer.m).padStart(2, '0')}`, miss() {}, show: () => { hr = q.answer.h; mn = q.answer.m; paint(); go.remove(); }, key: (e) => { if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); go.click(); } }, label: String };
}

function moneyArea(q, submit) {
  const got = [], tray = h('div', { class: 'paytray' }), total = h('b', { class: 'paytotal', 'aria-live': 'polite' });
  const paint = () => { tray.replaceChildren(...got.map((v, i) => h('button', { type: 'button', class: 'coinbtn', 'aria-label': `Take back a ${coinName(v)}`, onclick: () => { got.splice(i, 1); sfx('pick'); paint(); } }, coin(v)))); if (!got.length) tray.append(h('span', { class: 'empty' }, 'Tap coins to put them here')); total.textContent = `${got.reduce((a, b) => a + b, 0)}¢`; };
  const go = h('button', { class: 'go', type: 'button', onclick: () => got.length && submit(got.reduce((a, b) => a + b, 0)) }, 'Pay');
  const purse = h('div', { class: 'purse' }, q.coins.map((v) => h('button', { type: 'button', class: 'coinbtn', 'aria-label': `Add a ${coinName(v)}, ${v} cents`, onclick: () => { if (got.length < 24) { got.push(v); got.sort((a, b) => b - a); sfx('count', got.length); paint(); } } }, coin(v, true))));
  paint();
  return { el: h('div', { class: 'money' }, tray, purse, h('div', { class: 'payrow' }, total, go)), miss() {}, show: () => { got.length = 0; let c = q.answer; for (const v of q.coins) while (c >= v) { got.push(v); c -= v; } paint(); go.remove(); purse.remove(); }, label: (v) => `${v}¢` };
}

function blocksArea(q, submit) {
  const v = [0, 0, 0], view = h('div', { class: 'blockview' }), names = ['hundreds', 'tens', 'ones'], from = 3 - q.places;
  const nums = names.map(() => h('b', {}));
  const paint = () => { view.replaceChildren(blocks(...v)); nums.forEach((n, i) => (n.textContent = v[i])); };
  const add = (i, d) => { v[i] = Math.max(0, Math.min(9, v[i] + d)); sfx('tap'); paint(); };
  const go = h('button', { class: 'go', type: 'button', onclick: () => submit(v[0] * 100 + v[1] * 10 + v[2]) }, 'Check');
  const rows = h('div', { class: 'places' }, names.map((n, i) => (i < from ? null : h('div', { class: `placecol p${i}` }, h('button', { type: 'button', class: 'step', 'aria-label': `More ${n}`, onclick: () => add(i, 1) }, '+'), nums[i], h('button', { type: 'button', class: 'step', 'aria-label': `Fewer ${n}`, onclick: () => add(i, -1) }, '−'), h('span', {}, n)))));
  paint();
  return { el: h('div', { class: 'blocks' }, view, rows, go), miss() {}, show: () => { v[0] = Math.floor(q.answer / 100); v[1] = Math.floor(q.answer / 10) % 10; v[2] = q.answer % 10; paint(); go.remove(); }, label: String };
}

function spellArea(q, submit) {
  let val = ''; const box = h('div', { class: 'slots' }), n = q.answer.length;
  const paint = () => { box.replaceChildren(...Array.from({ length: n }, (_, i) => h('span', { class: val[i] ? 'tile letter' : 'slot letter' }, val[i] || ''))); go.disabled = val.length !== n; };
  const put = (c) => { if (val.length < n) { val += c; sfx('tap'); paint(); } }, del = () => { val = val.slice(0, -1); paint(); };
  const go = h('button', { class: 'go', type: 'button', onclick: () => submit(val) }, 'Check');
  const kb = keyboard(put, del); paint();
  return { el: h('div', { class: 'spell' }, box, kb, go), miss: () => { box.classList.add('shake'); setTimeout(() => { box.classList.remove('shake'); let i = 0; while (val[i] === q.answer[i] && i < n) i++; val = val.slice(0, i); paint(); }, 500); }, show: () => { val = q.answer; paint(); [...box.children].forEach((c) => c.classList.add('yes')); kb.remove(); go.remove(); }, key: (e) => { if (/^[a-z]$/i.test(e.key)) put(e.key.toLowerCase()); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter' && !go.disabled) { e.preventDefault(); go.click(); } }, label: String };
}
export const keyboard = (put, del) => h('div', { class: 'keys' }, ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r, i) => h('div', {}, [...r].map((c) => h('button', { type: 'button', 'data-k': c, onclick: () => put(c) }, c)), i === 2 && del ? h('button', { type: 'button', class: 'del', 'aria-label': 'Delete', onclick: del, html: icon.undo() }) : null)));

export const AREAS = { choice: choiceArea, number: numberArea, tiles: tilesArea, sort: sortArea, clock: clockArea, money: moneyArea, blocks: blocksArea, spell: spellArea };

/* ---- The round ---- */
// questions: list of questions, or functions that make one when it is needed (so difficulty can move mid-round).
export function playRound(root, { p, title, questions, onDone, onQuit, track = true }) {
  const n = questions.length, queue = [...questions], log = []; let i = 0, alive = true, timers = [], area, q, tries = 0, over = false, again = false, at = 0;
  const later = (f, ms) => { const t = setTimeout(() => alive && f(), ms); timers.push(t); };
  const pips = h('div', { class: 'pips', role: 'img' }), stage = h('div', { class: 'stage' }), foot = h('div', { class: 'foot' });
  const guide = h('div', { class: 'guide', html: p === 'k' ? acorn() : comet() }), bubble = h('div', { class: 'bubble', role: 'status', 'aria-live': 'polite' });
  const quit = h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Go back', onclick: () => { stop(); onQuit(); }, html: icon.home() });
  root.replaceChildren(h('main', { class: 'play' }, h('header', { class: 'topbar' }, quit, h('h1', {}, title), pips), stage, h('div', { class: 'helper' }, guide, bubble), foot));
  const mood = (m) => (guide.dataset.mood = m);
  const paintPips = () => { pips.replaceChildren(...Array.from({ length: n }, (_, k) => h('i', { class: k < log.length ? (log[k] ? 'on' : 'half') : k === log.length ? 'now' : '' }))); pips.setAttribute('aria-label', `Question ${Math.min(log.length + 1, n)} of ${n}`); };
  const tell = (t, cls = '') => { bubble.textContent = t; bubble.className = `bubble show ${cls}`; bubble.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); };
  function stop() { alive = false; timers.forEach(clearTimeout); removeEventListener('keydown', onKey); hush(); }

  function ask() {
    const next = queue[i]; q = typeof next === 'function' ? next() : next; tries = 0; over = false; hush(); mood('happy'); bubble.className = 'bubble'; bubble.textContent = '';
    area = AREAS[q.kind](q, submit, p); area.onMiss?.(() => { if (tries++ === 0) { mood('think'); tell(q.hint); if (p === 'k') aloud(q.hint); } });
    const shown = q.hideAsk || q.ask, say = q.say || q.ask, readIt = () => readAll(true);
    const readAll = (withOptions) => { const opts = withOptions && p === 'k' && area.lines ? area.lines : []; const lead = q.show?.t === 'passage' && p === 'k' ? [...q.show.lines, q.ask] : [say]; speak([...lead, ...opts], { onLine: (k) => { area.spot?.(k - lead.length); stage.querySelectorAll('.passage p').forEach((x, j) => x.classList.toggle('now', lead.length > 1 && j === k)); } }).then(() => { area.spot?.(-1); stage.querySelectorAll('.passage p').forEach((x) => x.classList.remove('now')); }); };
    const big = q.listen, vis = draw(q.show, { onCount: (c) => { sfx('count', c); if (p === 'k') aloud(String(c)); } });
    const prompt = h('div', { class: `prompt${q.big ? ' bigask' : ''}` }, h('button', { class: `say${big ? ' bigsay' : ''}`, type: 'button', 'aria-label': 'Read it to me', onclick: readIt, html: icon.sound() }), h('div', {}, h('h2', {}, shown), q.sub ? h('p', { class: 'sub' }, q.sub) : null));
    const side = vis && (q.show.t === 'passage' || ['number', 'spell', 'money'].includes(q.kind));
    stage.replaceChildren(prompt, h('div', { class: `board${side ? ' side' : ''}` }, vis ? h('div', { class: 'visual' }, vis) : null, area.el));
    foot.replaceChildren(h('button', { class: 'hintbtn', type: 'button', onclick: () => { tell(q.hint); mood('think'); aloud(q.hint); } }, h('span', { html: icon.hint() }), 'Hint'));
    paintPips(); stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in');
    if (E.settings().readAloud && (p === 'k' || q.listen)) later(() => readAll(true), 350);
  }

  function submit(v, from) {
    if (over || !alive) return;
    const ok = area.selfCheck ? true : area.right ? area.right(v) : Array.isArray(q.answer) ? v.length === q.answer.length && v.every((x, k) => x === q.answer[k]) : String(v) === String(q.answer);
    if (ok) return finish(area.selfCheck ? area.wrong.size === 0 : tries === 0, true);
    tries++; sfx('wrong'); mood('think');
    if (tries === 1 && track && q.skill) E.logMiss(p, q.skill, q, area.label(v));
    const last = tries >= 2 || (q.kind === 'choice' && q.options.length <= 2);
    area.miss(v);
    if (last) return finish(false, false);
    const t = R.pick(TRY); tell(`${t} ${q.hint}`); if (p === 'k') aloud([t, q.hint]);
  }

  function finish(first, solved) {
    over = true; at = Date.now(); hush(); area.show();
    if (area.selfCheck && !first && track && q.skill) E.logMiss(p, q.skill, { ...q, answer: area.fix() }, area.label());
    let moved = 0; if (track) { E.logAnswer(p, first); if (q.skill) moved = E.record(p, q.skill, first); E.save(); }
    log.push(first); paintPips();
    if (solved) { sfx('right'); mood('cheer'); if (first) confetti(stage); } else mood('happy');
    const lead = solved ? R.pick(CHEERS) : 'Here is the answer.'; tell(`${lead} ${q.why}`, solved ? 'good' : 'soft');
    if (moved > 0) foot.append(h('span', { class: 'levelup' }, h('span', { html: icon.star() }), 'Level up!'));
    const nextBtn = h('button', { class: 'go next', type: 'button', onclick: advance }, i + 1 < queue.length ? 'Next' : 'Finish'); foot.replaceChildren(...[...foot.children].filter((c) => c.classList.contains('levelup')), nextBtn); nextBtn.focus({ preventScroll: true });
    if (p === 'k') aloud([lead, q.why]).then((ended) => { if (ended) later(advance, solved ? 700 : 1600); });
    // A missed skill comes back two questions later, with new numbers or words.
    if (!first && track && q.skill && !again && i + 2 < n) { again = true; const id = q.skill; queue[i + 2] = () => E.makeQuestion(p, id); }
  }
  let went = -1;
  function advance() { if (!over || went === i || Date.now() - at < 250) return; went = i; i++; if (i < queue.length) ask(); else { stop(); onDone({ log }); } }
  function onKey(e) { if (e.ctrlKey || e.metaKey || e.altKey) return; if (over) { if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') advance(); return; } area.key?.(e); }
  addEventListener('keydown', onKey); ask();
  return stop;
}
