// Stickers: earned at the end of a round or game, then placed in a scene the child builds.
import { h, R } from './util.js';
import { pic } from './visuals.js';
import { day, night, icon } from './art.js';
import { speak, aloud, sfx } from './voice.js';
import * as E from './engine.js';

const POOL = {
  k: ['cat', 'dog', 'pig', 'cow', 'duck', 'fox', 'bear', 'lion', 'frog', 'snail', 'bee', 'butterfly', 'owl', 'rabbit', 'mouse', 'horse', 'sheep', 'panda', 'penguin', 'turtle', 'hedgehog', 'chick', 'ladybug', 'deer', 'rainbow', 'snowman', 'tulip', 'sunflower', 'mushroom', 'kite', 'balloon', 'tent', 'house', 'tractor', 'train', 'teddy', 'umbrella', 'cupcake', 'strawberry', 'dinosaur', 'unicorn', 'giraffe', 'elephant', 'zebra', 'kangaroo', 'otter'],
  g2: ['rocket', 'ufo', 'alien', 'robot', 'satellite', 'planet', 'comet', 'star', 'full-moon', 'globe', 'telescope', 'castle', 'dragon', 'octopus', 'shark', 'whale', 'dolphin', 'dinosaur', 'unicorn', 'ghost', 'wizard', 'ninja', 'detective', 'volcano', 'island', 'trophy', 'medal', 'crown', 'gem', 'guitar', 'skateboard', 'tiger', 'wolf', 'raccoon', 'panda', 'fox', 'pizza', 'doughnut', 'taco', 'game', 'magnet', 'wand', 'parachute', 'helicopter', 'squid', 'parrot'],
};
export const total = (p) => POOL[p].length;

// Three wrapped gifts, the child picks one.
export function prize(p, onDone) {
  const own = E.path(p).stickers, fresh = POOL[p].filter((s) => !own.includes(s)), picks = R.sample(fresh.length >= 3 ? fresh : POOL[p], 3);
  const box = h('div', { class: 'gifts' });
  picks.forEach((s, i) => { const b = h('button', { class: 'giftbtn', type: 'button', 'aria-label': `Gift ${i + 1}`, onclick: () => { if (box.dataset.open) return; box.dataset.open = '1'; own.push(s); E.save(); sfx('win'); b.classList.add('opened'); b.replaceChildren(pic(s, 'pic big')); aloud(`You got a ${s.replace('-', ' ')}!`); [...box.children].forEach((x) => x !== b && x.classList.add('away')); onDone(s); } }, pic('gift', 'pic big')); box.append(b); });
  return box;
}

export function scene(root, p, onQuit) {
  const st = E.path(p), stage = h('div', { class: 'myscene' }, h('div', { html: p === 'k' ? day() : night() })), shelf = h('div', { class: 'shelf' });
  let sel = null;
  const pickUp = (el) => { sel?.classList.remove('sel'); sel = el; el?.classList.add('sel'); tools.hidden = !el; };
  const place = (rec) => {
    const el = h('button', { class: 'stk', type: 'button', 'aria-label': rec.p }, pic(rec.p)); el.rec = rec;
    const paint = () => { el.style.left = rec.x + '%'; el.style.top = rec.y + '%'; el.style.width = (rec.s || 1) * 11 + '%'; };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); pickUp(el); stage.append(el); const r = stage.getBoundingClientRect(), ox = e.clientX - (rec.x / 100) * r.width, oy = e.clientY - (rec.y / 100) * r.height; const mv = (m) => { rec.x = Math.max(3, Math.min(97, ((m.clientX - ox) / r.width) * 100)); rec.y = Math.max(4, Math.min(96, ((m.clientY - oy) / r.height) * 100)); paint(); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); st.scene = st.scene.filter((z) => z !== rec).concat(rec); E.save(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
    el.addEventListener('focus', () => pickUp(el));
    el.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (!d) return; e.preventDefault(); rec.x = Math.max(3, Math.min(97, rec.x + d[0])); rec.y = Math.max(4, Math.min(96, rec.y + d[1])); paint(); E.save(); });
    paint(); stage.append(el); return el;
  };
  const resize = (k) => { if (!sel) return; sel.rec.s = Math.max(0.5, Math.min(3, (sel.rec.s || 1) * k)); sel.style.width = sel.rec.s * 11 + '%'; E.save(); };
  const tools = h('div', { class: 'scenetools', hidden: true }, h('button', { type: 'button', 'aria-label': 'Bigger', onclick: () => resize(1.25) }, '+'), h('button', { type: 'button', 'aria-label': 'Smaller', onclick: () => resize(0.8) }, '−'), h('button', { type: 'button', 'aria-label': 'Put it back', html: icon.close(), onclick: () => { if (!sel) return; st.scene = st.scene.filter((z) => z !== sel.rec); sel.remove(); pickUp(null); E.save(); } }));
  st.scene.forEach(place);
  if (!st.stickers.length) shelf.append(h('p', {}, 'Finish a round or a game to win your first sticker.'));
  [...new Set(st.stickers)].forEach((s) => shelf.append(h('button', { type: 'button', 'aria-label': `Add ${s}`, onclick: () => { if (st.scene.length > 60) return; const rec = { p: s, x: R.int(25, 75), y: R.int(45, 80), s: 1 }; st.scene.push(rec); pickUp(place(rec)); sfx('pop'); if (p === 'k') aloud(s.replace('-', ' ')); E.save(); } }, pic(s))));
  const say = `This is your place. Tap a sticker, then move it anywhere.`;
  root.replaceChildren(h('main', { class: 'play scenepage' }, h('header', { class: 'topbar' }, h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Go back', html: icon.home(), onclick: onQuit }), h('h1', {}, p === 'k' ? 'My meadow' : 'My space station'), h('span', { class: 'gamestat' }, `${new Set(st.stickers).size} of ${total(p)} stickers`), h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Read it to me', html: icon.sound(), onclick: () => speak(say) })), h('div', { class: 'scenewrap' }, stage, tools), shelf));
  if (p === 'k') aloud(say);
}
