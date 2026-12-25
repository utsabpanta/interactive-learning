// Draws the pictures inside a question: objects to count, clocks, coins, blocks, shapes, graphs.
import { h, range } from './util.js';
import { PICTURES } from './pictures.js';

const urls = {};
export function picUrl(name) {
  if (!urls[name] && PICTURES[name]) urls[name] = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">${PICTURES[name]}</svg>`], { type: 'image/svg+xml' }));
  return urls[name] || '';
}
export const pic = (name, cls = 'pic', alt = '') => h('img', { class: cls, src: picUrl(name), alt, draggable: 'false' });
const svg = (vb, body, cls = '') => h('div', { class: `svgbox ${cls}`, html: `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>` });

export const COLORS = { coral: ['#ff6f5e', '#d94a3a'], teal: ['#23b5aa', '#128179'], sun: ['#ffc12e', '#d99300'], grape: ['#8a6be0', '#6245b8'], leaf: ['#5cc05a', '#358a3c'] };
const poly = (n, r = 42, start = -90) => range(0, n - 1).map((i) => { const a = ((start + (360 / n) * i) * Math.PI) / 180; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');

function shape({ name, rot = 0, color = 'teal' }) {
  const [f, d] = COLORS[color] || COLORS.teal, st = `fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"`;
  const flat = { circle: `<circle cx="50" cy="50" r="40" ${st}/>`, square: `<rect x="17" y="17" width="66" height="66" ${st}/>`, rectangle: `<rect x="7" y="27" width="86" height="46" ${st}/>`, triangle: `<polygon points="${poly(3, 45)}" ${st}/>`, pentagon: `<polygon points="${poly(5)}" ${st}/>`, hexagon: `<polygon points="${poly(6, 44, 0)}" ${st}/>` };
  const solid = {
    cube: `<path d="M50 10 86 28 50 46 14 28z" fill="#fff" opacity=".55"/><path d="M50 10 86 28 50 46 14 28z" ${st} fill-opacity=".45"/><path d="M14 28 50 46v44L14 72z" ${st}/><path d="M86 28 50 46v44l36-18z" fill="${d}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`,
    sphere: `<circle cx="50" cy="50" r="40" ${st}/><path d="M50 90a40 40 0 0 0 28-68c4 34-14 56-52 60a40 40 0 0 0 24 8z" fill="${d}" opacity=".75"/><ellipse cx="36" cy="32" rx="11" ry="7" transform="rotate(-35 36 32)" fill="#fff" opacity=".75"/><ellipse cx="50" cy="50" rx="40" ry="11" fill="none" stroke="${d}" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>`,
    cone: `<path d="M50 8 86 78c0 8-16 14-36 14S14 86 14 78z" ${st}/><path d="M50 8 86 78c0 8-14 13-30 14 6-24 4-54-6-84z" fill="${d}" opacity=".7"/>`,
    cylinder: `<path d="M18 24v52c0 8 14 14 32 14s32-6 32-14V24z" ${st}/><path d="M62 37v51c12-2 20-7 20-12V24c0 6-8 11-20 13z" fill="${d}" opacity=".7"/><ellipse cx="50" cy="24" rx="32" ry="13" fill="#fff"/><ellipse cx="50" cy="24" rx="32" ry="13" ${st} fill-opacity=".45"/>`,
  };
  return svg('0 0 100 100', flat[name] ? `<g transform="rotate(${rot} 50 50)">${flat[name]}</g>` : solid[name], 'shape');
}

function frac({ shape: sh, parts, shaded, color }) {
  const [f, d] = COLORS[color]; let o = '';
  if (sh === 'circle') for (let i = 0; i < parts; i++) { const a = (i / parts) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2; o += `<path d="M50 50 ${(50 + 42 * Math.cos(a)).toFixed(2)} ${(50 + 42 * Math.sin(a)).toFixed(2)}A42 42 0 ${parts === 1 ? 1 : 0} 1 ${(50 + 42 * Math.cos(b)).toFixed(2)} ${(50 + 42 * Math.sin(b)).toFixed(2)}z" fill="${i < shaded ? f : '#fff'}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`; }
  else for (let i = 0; i < parts; i++) o += `<rect x="${6 + (88 / parts) * i}" y="24" width="${88 / parts}" height="52" fill="${i < shaded ? f : '#fff'}" stroke="${d}" stroke-width="3"/>`;
  return svg('0 0 100 100', o, 'shape');
}

export function clockFace(H, M) {
  const ha = ((H % 12) + M / 60) * 30, ma = M * 6;
  const nums = range(1, 12).map((n) => { const a = ((n * 30 - 90) * Math.PI) / 180; return `<text x="${100 + 72 * Math.cos(a)}" y="${100 + 72 * Math.sin(a) + 7}" text-anchor="middle" class="cnum">${n}</text>`; }).join('');
  const ticks = range(0, 59).map((i) => `<line x1="100" y1="${i % 5 ? 11 : 9}" x2="100" y2="${i % 5 ? 14 : 18}" stroke="#2b2140" stroke-width="${i % 5 ? 1.5 : 3}" transform="rotate(${i * 6} 100 100)"/>`).join('');
  return svg('0 0 200 200', `<circle cx="100" cy="100" r="95" fill="#fff" stroke="#2b2140" stroke-width="7"/>${ticks}${nums}<g class="hh" transform="rotate(${ha} 100 100)"><line x1="100" y1="108" x2="100" y2="56" stroke="#e4523f" stroke-width="10" stroke-linecap="round"/></g><g class="mh" transform="rotate(${ma} 100 100)"><line x1="100" y1="112" x2="100" y2="28" stroke="#128179" stroke-width="6.5" stroke-linecap="round"/></g><circle cx="100" cy="100" r="7" fill="#2b2140"/>`, 'clock');
}

const COIN = { 25: ['quarter', '#cfd3de', '#8c92a6', 74], 10: ['dime', '#dfe3ec', '#979db0', 54], 5: ['nickel', '#c3c7d4', '#7f8599', 65], 1: ['penny', '#d98a4e', '#9c5522', 58] };
export function coin(v, label) {
  const [name, f, d, s] = COIN[v];
  const el = svg('0 0 100 100', `<circle cx="50" cy="50" r="47" fill="${d}"/><circle cx="50" cy="48" r="45" fill="${f}"/><circle cx="50" cy="48" r="37" fill="none" stroke="${d}" stroke-width="2.500" stroke-dasharray="${v === 1 || v === 5 ? '0' : '2 3'}"/><text x="50" y="${label ? 50 : 55}" text-anchor="middle" class="coinname" fill="${v === 1 ? '#4d2509' : '#2b2f42'}">${name}</text>${label ? `<text x="50" y="72" text-anchor="middle" class="coinval" fill="${v === 1 ? '#4d2509' : '#2b2f42'}">${v}¢</text>` : ''}`, 'coin');
  el.style.width = s + 'px'; return el;
}
export const coinName = (v) => COIN[v][0];

export function blocks(H, T, O) {
  const u = 7, parts = []; let x = 0;
  for (let i = 0; i < H; i++) { const bx = x + (i % 3) * 76, by = Math.floor(i / 3) * 76; parts.push(`<rect x="${bx}" y="${by}" width="70" height="70" fill="#23b5aa"/>${range(0, 10).map((k) => `<path d="M${bx + k * u} ${by}v70M${bx} ${by + k * u}h70" stroke="#0f6f68" stroke-width="1"/>`).join('')}`); }
  if (H) x += Math.min(H, 3) * 76 + 10;
  for (let i = 0; i < T; i++) { const bx = x + i * 13; parts.push(`<rect x="${bx}" y="0" width="9" height="90" rx="1" fill="#ffc12e"/>${range(0, 10).map((k) => `<path d="M${bx} ${k * 9}h9" stroke="#a86f00" stroke-width="1"/>`).join('')}<rect x="${bx}" y="0" width="9" height="90" fill="none" stroke="#a86f00"/>`); }
  if (T) x += T * 13 + 10;
  for (let i = 0; i < O; i++) parts.push(`<rect x="${x + (i % 3) * 15}" y="${Math.floor(i / 3) * 15}" width="11" height="11" rx="1" fill="#ff6f5e" stroke="#b83627"/>`);
  if (O) x += Math.min(O, 3) * 15;
  const ht = H > 6 ? 224 : H > 3 ? 148 : 92;
  return svg(`-2 -2 ${Math.max(x, 60) + 4} ${ht}`, parts.join(''), 'tenblocks');
}

function scatter(n, seed) { // spots on a loose grid, so nothing overlaps
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), cells = range(0, 14).map((i) => [i % 5, Math.floor(i / 5)]);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  return cells.slice(0, n).map(([c, r]) => [c * 20 + rnd() * 7, r * 33 + rnd() * 9]);
}

// onCount lets the player hear "one, two, three" while tapping.
export function draw(v, { onCount } = {}) {
  if (!v) return null;
  const objs = (name, n, cls = '', tap = true) => { let k = 0; return range(1, n).map(() => {
    const b = h(tap && onCount ? 'button' : 'span', { class: `obj ${cls}`, type: tap && onCount ? 'button' : null, 'aria-label': tap && onCount ? name : null }, pic(name));
    if (tap && onCount) b.addEventListener('click', () => { if (b.dataset.n) return; b.dataset.n = ++k; b.append(h('i', {}, String(k))); onCount(k); });
    return b;
  }); };
  switch (v.t) {
    case 'objects': {
      if (v.layout === 'scatter') { const pos = scatter(v.n, v.seed); const el = h('div', { class: 'objects scatter' }, objs(v.pic, v.n)); [...el.children].forEach((c, i) => { c.style.left = pos[i][0] + '%'; c.style.top = pos[i][1] + '%'; }); return el; }
      return h('div', { class: `objects ${v.layout}${v.n > 10 ? ' many' : ''}` }, objs(v.pic, v.n, '', v.layout !== 'five'));
    }
    case 'pairs': return h('div', { class: 'pairs' }, h('div', {}, objs(v.a.pic, v.a.n, '', false)), h('div', {}, objs(v.b.pic, v.b.n, '', false)));
    case 'sum': {
      if (v.op === '-') { const el = h('div', { class: 'objects row' }, objs(v.pic, v.a)); [...el.children].slice(-v.b).forEach((c) => { c.classList.add('gone'); c.disabled = true; }); return el; }
      return h('div', { class: 'sum' }, h('div', { class: 'objects five' }, objs(v.pic, v.a, '', false)), h('b', {}, '+'), h('div', { class: 'objects five' }, objs(v.pic, v.b, '', false)));
    }
    case 'frame': { const f = (n, size) => h('div', { class: `frame f${size}` }, range(1, size).map((i) => h('span', {}, i <= n ? h('i') : null))); return h('div', { class: 'frames' }, f(v.n, v.size), v.extra ? f(v.extra, 10) : null); }
    case 'run': return h('div', { class: 'run' }, v.cells.filter((c) => c == null || c >= 0).map((c) => h('span', { class: c == null ? 'blank' : '' }, c == null ? '?' : String(c))));
    case 'shape': return shape(v);
    case 'frac': return frac(v);
    case 'clock': return clockFace(v.h, v.m);
    case 'coins': return h('div', { class: 'coins' }, v.list.map((c) => coin(c, v.labels)));
    case 'price': return h('div', { class: 'price' }, pic(v.pic, 'pic big'), h('b', {}, v.text));
    case 'word': return h('div', { class: 'wordpic' }, pic(v.pic, 'pic big'));
    case 'gap': return h('div', { class: 'wordpic' }, pic(v.pic, 'pic big'), h('b', { class: 'gapword' }, v.text));
    case 'big': return h('div', { class: `bigtext${v.small ? ' small' : ''}` }, v.text);
    case 'column': return h('div', { class: 'column', role: 'img', 'aria-label': `${v.a} ${v.op} ${v.b}` }, h('span', {}, String(v.a)), h('span', {}, h('i', {}, v.op), String(v.b)));
    case 'place': { const el = h('div', { class: `place ${v.rel.replace(' ', '-')}` }, pic(v.who, 'pic who'), pic(v.base, 'pic base')); return el; }
    case 'array': { const el = h('div', { class: 'array' }, range(1, v.rows * v.cols).map(() => pic(v.pic))); el.style.gridTemplateColumns = `repeat(${v.cols}, auto)`; return el; }
    case 'grid': { const [f, d] = COLORS[v.color], s = 40; return svg(`-3 -3 ${v.cols * s + 6} ${v.rows * s + 6}`, range(0, v.rows * v.cols - 1).map((i) => `<rect x="${(i % v.cols) * s}" y="${Math.floor(i / v.cols) * s}" width="${s}" height="${s}" fill="${f}" fill-opacity=".55" stroke="${d}" stroke-width="3"/>`).join(''), 'gridbox'); }
    case 'bars': return h('div', { class: 'bars', role: 'img', 'aria-label': v.labels.map((l, i) => `${l} ${v.values[i]}`).join(', ') }, v.labels.map((l, i) => h('div', { class: 'bar' }, h('span', { class: 'blab' }, pic(l), l), h('span', { class: 'track' }, h('i', { style: `width:${v.values[i] * 10}%;background:${Object.values(COLORS)[i][0]}` })))), h('div', { class: 'bar axis' }, h('span', { class: 'blab' }), h('span', { class: 'track' }, range(0, 10).map((n) => h('em', { style: `left:${n * 10}%` }, String(n))))));
    case 'ruler': { const u = 40, x0 = 14; const el = h('div', { class: 'ruler' }, svg(`0 0 ${u * 12 + 28} 120`, `<g stroke="#ff6f5e" stroke-width="2" stroke-dasharray="5 4"><path d="M${x0 + v.from * u} 22V62M${x0 + v.to * u} 22V62"/></g><rect x="${x0 + v.from * u}" y="26" width="${(v.to - v.from) * u}" height="20" rx="3" fill="#ffc12e" stroke="#d99300" stroke-width="2"/><path d="M${x0 + v.to * u - 16} 26l16 10-16 10z" fill="#5c3a12"/><rect x="0" y="62" width="${u * 12 + 28}" height="54" rx="6" fill="#ffe6a8" stroke="#a86f00" stroke-width="2"/>${range(0, 12).map((n) => `<path d="M${x0 + n * u} 62v20" stroke="#5c3a12" stroke-width="2.500"/><text x="${x0 + n * u}" y="104" text-anchor="middle" class="rnum">${n}</text>`).join('')}`)); return el; }
    case 'passage': return h('div', { class: `passage${v.short ? ' short' : ''}` }, v.pic ? pic(v.pic, 'pic big') : null, h('div', {}, v.title ? h('h3', {}, v.title) : null, v.lines.map((l) => h('p', {}, l))));
  }
  return null;
}
