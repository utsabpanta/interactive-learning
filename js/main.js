// Home, the two worlds, and moving between them.
import { h, R } from './util.js';
import { pic } from './visuals.js';
import { acorn, comet, day, night, icon } from './art.js';
import { speak, aloud, hush, sfx, hasVoice } from './voice.js';
import { playRound, confetti } from './play.js';
import { GAMES, playGame } from './games.js';
import { movieQuiz } from './movies.js';
import * as Story from './stories.js';
import { prize, scene } from './stickers.js';
import { gate, grownups } from './parents.js';
import * as E from './engine.js';

const root = document.getElementById('app');
let current = null; // which path is playing, for the time log
const show = (p, ...kids) => { hush(); current = p; document.documentElement.dataset.path = p || 'home'; root.replaceChildren(...kids); scrollTo(0, 0); };
const go = (p, f) => { hush(); current = p; document.documentElement.dataset.path = p || 'home'; f(); scrollTo(0, 0); };
const hover = (el, text) => { let t; el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && navigator.userActivation?.hasBeenActive) t = setTimeout(() => aloud(text), 350); }); el.addEventListener('pointerleave', () => clearTimeout(t)); return el; };

function home() {
  const side = (p, art, bg, title, sub) => { const name = E.path(p).name; return hover(h('button', { class: `side ${p}`, type: 'button', onclick: () => { sfx('tap'); world(p); } }, h('span', { class: 'bg', html: bg() }), h('span', { class: 'who' }, h('span', { class: 'buddybox', html: art() }), h('span', { class: 'sign' }, h('b', {}, name || title), h('small', {}, name ? title : sub)))), p === 'k' ? 'Play with Acorn' : 'Fly with Comet'); };
  show(null, h('main', { class: 'home' }, h('h1', { class: 'brand' }, 'Acorn & Comet'), side('k', acorn, day, 'Acorn', 'Kindergarten'), side('g2', comet, night, 'Comet', '2nd grade'), h('button', { class: 'grownbtn', type: 'button', onclick: () => go(null, () => gate(root, () => grownups(root, home), home)) }, h('span', { html: icon.lock() }), 'Grown-ups')));
}

const DOORS = {
  k: [['math', 'Numbers', 'abacus', 'sun'], ['english', 'Letters and words', 'letters', 'coral'], ['games', 'Games', 'balloon', 'grape'], ['movies', 'Movie quiz', 'popcorn', 'teal'], ['story', 'Story maker', 'book', 'leaf'], ['stickers', 'My meadow', 'butterfly', 'blue']],
  g2: [['math', 'Math deck', 'abacus', 'teal'], ['english', 'Word deck', 'books', 'coral'], ['games', 'Arcade', 'joystick', 'grape'], ['movies', 'Movie quiz', 'clapper', 'sun'], ['story', 'Story lab', 'wand', 'leaf'], ['stickers', 'My station', 'satellite', 'blue']],
};
const COLS = { 3: 3, 5: 3, 6: 3, 7: 4, 9: 5, 11: 4 };
const small = (tiles) => h('nav', { class: 'doors small', style: `--cols:${COLS[tiles.length] || 4}` }, tiles);
const tileBtn = (label, img, color, onclick, extra) => hover(h('button', { class: `door ${color || ''}`, type: 'button', onclick: () => { sfx('tap'); onclick(); } }, pic(img, 'pic big'), h('span', {}, label), extra || null), label);

function top(p, title, back) { return h('header', { class: 'topbar' }, h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Go back', html: back === home ? icon.back() : icon.home(), onclick: back }), h('h1', {}, title), h('span', { class: 'count' }, pic('gift'), `${new Set(E.path(p).stickers).size}`)); }

function world(p) {
  const k = p === 'k', open = { math: () => skills(p, 'math'), english: () => skills(p, 'english'), games: () => arcade(p), movies: () => movies(p), story: () => storyMaker(p), stickers: () => go(p, () => scene(root, p, () => world(p))) };
  const big = h('button', { class: 'bigplay', type: 'button', onclick: () => { sfx('tap'); mixed(p); } }, h('span', { class: 'buddybox', html: k ? acorn() : comet() }), h('span', { class: 'bigtext2' }, h('b', {}, k ? 'Play today’s adventure' : 'Start today’s mission'), h('small', {}, k ? 'A little of everything' : '8 questions picked for you')));
  hover(big, k ? 'Play today’s adventure' : 'Start today’s mission');
  show(p, h('main', { class: 'worldpage' }, h('div', { class: 'bg', html: k ? day() : night() }), top(p, E.path(p).name ? `Hi, ${E.path(p).name}!` : k ? 'Acorn’s meadow' : 'Mission control', home), k && !hasVoice() ? h('p', { class: 'warn' }, 'A grown-up may need to turn the sound on, or try another browser. This path reads everything aloud.') : null, big, h('nav', { class: 'doors' }, DOORS[p].map(([id, l, img, c]) => tileBtn(l, img, c, open[id])))));
  if (k) aloud('Hi there! Pick something to play.');
}

function skills(p, subject) {
  const back = () => world(p);
  show(p, h('main', { class: 'worldpage' }, h('div', { class: 'bg', html: p === 'k' ? day() : night() }), top(p, DOORS[p].find((d) => d[0] === subject)[1], back), small(E.SKILLS[p].filter((s) => s.subject === subject).map((s) => { const st = E.path(p).skills[s.id], n = st ? (st.done ? s.levels.length : st.lvl - 1) : 0; return tileBtn(s.name, s.icon, '', () => practice(p, s.id), h('span', { class: 'stars', role: 'img', 'aria-label': `Level ${st?.lvl || 1} of ${s.levels.length}` }, s.levels.map((_, i) => h('i', { class: i < n ? 'on' : '', html: icon.star() })))); }))));
  if (p === 'k') aloud(subject === 'math' ? 'Number games. Pick one.' : 'Letters and words. Pick one.');
}

const run = (p, title, questions, again, opts = {}) => go(p, () => playRound(root, { p, title, questions, onQuit: opts.back || (() => world(p)), onDone: ({ log }) => finish(p, log, again), track: opts.track }));
const practice = (p, id) => { const s = E.ALL[id]; run(p, s.name, Array.from({ length: p === 'k' ? 5 : 6 }, () => () => E.makeQuestion(p, id)), () => practice(p, id), { back: () => skills(p, s.subject) }); };
const mixed = (p) => run(p, p === 'k' ? 'Adventure' : 'Mission', E.planMix(p, p === 'k' ? 6 : 8).map((id) => () => E.makeQuestion(p, id)), () => mixed(p));
const movies = (p) => run(p, 'Movie quiz', movieQuiz(p === 'k' ? 1 : 2, p === 'k' ? 5 : 8), () => movies(p));

function finish(p, log, again) {
  const ok = log.filter(Boolean).length; E.path(p).rounds++; E.save(); sfx('win');
  const line = ok === log.length ? 'Every single one on the first try!' : ok >= log.length / 2 ? `${ok} right on the first try, and you kept going.` : 'Those were tricky, and you stuck with it.';
  reward(p, p === 'k' ? 'You did it!' : 'Mission complete!', line, again);
}
function reward(p, title, line, again) {
  const after = h('div', { class: 'after', hidden: true }, h('button', { class: 'go', type: 'button', onclick: () => go(p, () => scene(root, p, () => world(p))) }, 'Use my sticker'), h('button', { class: 'plain', type: 'button', onclick: again }, 'Play again'), h('button', { class: 'plain', type: 'button', onclick: () => world(p) }, 'Something else'));
  const ask = h('p', { class: 'pick' }, 'Pick a gift.');
  const page = h('main', { class: 'worldpage done' }, h('div', { class: 'bg', html: p === 'k' ? day() : night() }), h('div', { class: 'donecard' }, h('div', { class: 'buddybox cheer', html: p === 'k' ? acorn() : comet() }), h('h1', {}, title), h('p', {}, line), ask, prize(p, () => { ask.textContent = 'It is yours to keep!'; after.hidden = false; after.firstChild.focus({ preventScroll: true }); }), after));
  show(p, page); confetti(page, 50); if (p === 'k') aloud([title, line, 'Pick a gift.']);
}

function arcade(p) {
  show(p, h('main', { class: 'worldpage' }, h('div', { class: 'bg', html: p === 'k' ? day() : night() }), top(p, p === 'k' ? 'Games' : 'Arcade', () => world(p)), small(GAMES[p].map((g) => tileBtn(g.name, g.icon, '', () => startGame(p, g.id))))));
  if (p === 'k') aloud('Games! Pick one.');
}
const startGame = (p, id) => go(p, () => playGame(root, p, id, { onQuit: () => arcade(p), onDone: (r) => { E.path(p).rounds++; E.save(); reward(p, 'Great game!', r.text, () => startGame(p, id)); } }));

/* Story maker: pick four things, hear or read the story, answer about it. */
function storyMaker(p) {
  const steps = [['hero', 'Who is the hero?', Story.HEROES, (x) => x[0]], ['place', 'Where do they go?', Story.PLACES, (x) => x[1]], ['find', 'What do they find?', Story.FINDS, (x) => x[1]], ['friend', 'Who do they meet?', Story.FRIENDS, (x) => x[1]]], got = {}; let i = 0;
  const step = () => {
    if (i === steps.length) return readStory(p, Story.makeStory({ ...got, grade: p === 'k' ? 1 : 2 }));
    const [key, q, all, label] = steps[i], list = R.sample(all, 6);
    show(p, h('main', { class: 'worldpage' }, h('div', { class: 'bg', html: p === 'k' ? day() : night() }), top(p, q, () => world(p)), h('div', { class: 'chosen' }, steps.map(([k], j) => h('span', { class: j === i ? 'now' : '' }, got[k] ? pic(got[k][0]) : String(j + 1)))), small(list.map((x) => tileBtn(label(x), x[0], '', () => { got[key] = x; i++; step(); })))));
    if (p === 'k') aloud(q);
  };
  step();
}

function readStory(p, st) {
  let i = 0; const again = () => storyMaker(p);
  const page = () => {
    const pg = st.pages[i], words = pg.text.split(' '); let pos = 0;
    const spans = words.map((w) => { const s = h('span', {}, w); s.at = pos; pos += w.length + 1; return s; });
    const read = () => speak(pg.text, { onWord: (_, c) => spans.forEach((s, k) => s.classList.toggle('now', c >= s.at && (k === spans.length - 1 || c < spans[k + 1].at))) }).then(() => spans.forEach((s) => s.classList.remove('now')));
    const last = i === st.pages.length - 1;
    show(p, h('main', { class: 'worldpage storypage' }, h('div', { class: 'bg', html: p === 'k' ? day() : night() }), top(p, st.title, () => world(p)), h('article', { class: 'book' }, h('div', { class: `storypics s${pg.pics.length}` }, pg.pics.map((x) => pic(x, 'pic big'))), h('p', {}, spans.flatMap((s) => [s, ' '])), h('div', { class: 'booknav' }, h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Page back', disabled: i === 0, html: icon.back(), onclick: () => { i--; page(); } }), h('button', { class: 'say', type: 'button', 'aria-label': 'Read it to me', html: icon.sound(), onclick: read }), h('button', { class: 'go', type: 'button', onclick: () => { if (last) run(p, 'About the story', st.questions, again); else { i++; page(); } } }, last ? 'Quiz me' : 'Next page')))));
    if (p === 'k' && E.settings().readAloud) read();
  };
  page();
}

/* Time spent, and a gentle nudge to stretch. */
let active = 0, lastMove = Date.now(), resting = false;
for (const ev of ['pointermove', 'pointerdown', 'keydown']) addEventListener(ev, () => (lastMove = Date.now()), { passive: true });
setInterval(() => {
  if (!current || document.hidden || resting || Date.now() - lastMove > 60000) return;
  E.today(current).sec += 5; active += 5; if (active % 30 === 0) E.save();
  const limit = E.settings().breakMin * 60; if (limit && active >= limit) rest();
}, 5000);
const MOVES = ['Reach up high like a tree.', 'Hop on one foot ten times.', 'Look out a window and find something far away.', 'Get a drink of water.', 'Stomp like a dinosaur.', 'Give someone a high five.'];
function rest() {
  resting = true; const list = R.sample(MOVES, 3), box = h('div', { class: 'rest', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Time to stretch' }, h('div', {}, h('div', { class: 'buddybox cheer', html: current === 'k' ? acorn() : comet() }), h('h2', {}, 'Time to stretch!'), h('ul', {}, list.map((m) => h('li', {}, m))), h('button', { class: 'go', type: 'button', onclick: () => { box.remove(); resting = false; active = 0; hush(); } }, 'I’m back')));
  document.body.append(box); aloud(['Time to stretch!', ...list]); box.querySelector('button').focus();
}
addEventListener('pagehide', () => { E.save(); hush(); });

E.load(); home();
