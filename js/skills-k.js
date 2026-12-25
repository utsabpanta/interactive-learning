// Kindergarten question makers. Each skill has levels; make(level) builds a fresh question.
// Codes are Common Core State Standards.
import { R, near, range, cap, uniq } from './util.js';
import * as W from './words.js';
import { listenStory } from './stories.js';

const nums = (list) => list.map((n) => ({ id: String(n), text: String(n) }));
const pics = (list) => list.map((w) => ({ id: w, pic: w, say: w.replace('-', ' ') }));
const letters = (list) => list.map((c) => ({ id: c, text: c, say: c.toUpperCase() }));
const SHAPE_COLORS = ['coral', 'teal', 'sun', 'grape', 'leaf'];

const count = (lvl) => {
  const pic = R.pick(W.COUNT_PICS);
  const [a, b, layout] = [[1, 5, 'row'], [4, 10, 'row'], [4, 10, 'scatter'], [11, 20, 'tens']][lvl - 1];
  const n = R.int(a, b), many = W.plural(pic);
  return {
    kind: 'choice', ask: `How many ${many}?`, say: `How many ${many} do you see? You can tap each one to count.`,
    show: { t: 'objects', pic, n, layout, seed: R.int(1, 1e6) }, options: nums(near(n, { n: lvl === 1 ? 3 : 4, min: lvl === 4 ? 10 : 1, max: lvl === 4 ? 20 : b + 2 })), answer: String(n),
    hint: 'Tap each one and count out loud with me.', why: `There ${n === 1 ? 'is' : 'are'} ${n} ${W.plural(pic, n)}.`, check: ['count', n], sig: `count${pic}${n}`,
  };
};

const order = (lvl) => {
  if (lvl <= 2) {
    const n = lvl === 1 ? R.int(1, 9) : R.int(8, 19);
    return { kind: 'choice', ask: 'What comes next?', say: `What number comes after ${n}?`, show: { t: 'run', cells: [n - 1, n, null] }, options: nums(near(n + 1, { n: 3, min: 0, max: 21 })), answer: String(n + 1), hint: `Count with me. ${range(Math.max(0, n - 2), n).join(', ')}, and then?`, why: `${n + 1} comes after ${n}.`, check: ['run', n - 1, 1], sig: `next${n}` };
  }
  if (lvl === 3) {
    const s = R.int(1, 46), gap = R.int(1, 3), cells = range(s, s + 4).map((v, i) => (i === gap ? null : v));
    return { kind: 'choice', ask: 'Which number is missing?', show: { t: 'run', cells }, options: nums(near(s + gap, { n: 4, min: 0, max: 60, steps: [1, 2, 5, 10] })), answer: String(s + gap), hint: `Start at ${s} and count up by one.`, why: `${s + gap} fits. ${range(s, s + 4).join(', ')}.`, check: ['run', s, 1], sig: `gap${s}${gap}` };
  }
  const s = R.int(1, 6) * 10, gap = R.int(1, 4), cells = range(s, s + 40, 10).map((v, i) => (i === gap ? null : v));
  const ans = s + gap * 10;
  return { kind: 'choice', ask: 'Count by tens. Which is missing?', show: { t: 'run', cells }, options: nums(near(ans, { n: 4, min: 10, max: 110, steps: [10, 20, 1] })), answer: String(ans), hint: 'Counting by tens goes ten, twenty, thirty, forty.', why: `${range(s, s + 40, 10).join(', ')}.`, check: ['run', s, 10], sig: `tens${s}${gap}` };
};

const compare = (lvl) => {
  if (lvl === 3) {
    const [a, b] = R.sample(range(1, 10), 2), big = R.chance(0.6), ans = big ? Math.max(a, b) : Math.min(a, b);
    return { kind: 'choice', ask: big ? 'Which number is bigger?' : 'Which number is smaller?', options: nums([a, b]), answer: String(ans), hint: `Count up from one. Which number do you say ${big ? 'last' : 'first'}?`, why: `${Math.max(a, b)} is more than ${Math.min(a, b)}.`, check: ['cmp', a, b, big], sig: `cmp${a}${b}${big}` };
  }
  const [p, q] = R.sample(W.COUNT_PICS, 2);
  if (lvl === 4) {
    const a = R.int(3, 9), same = R.chance(0.5), b = same ? a : a + R.pick([-1, 1]);
    return { kind: 'choice', ask: 'Are there the same number?', say: `Look at the ${W.plural(p)}. Look at the ${W.plural(q)}. Are there the same number?`, show: { t: 'pairs', a: { pic: p, n: a }, b: { pic: q, n: b } }, options: [{ id: 'yes', text: 'Yes', say: 'yes', mark: 'yes' }, { id: 'no', text: 'No', say: 'no', mark: 'no' }], answer: same ? 'yes' : 'no', hint: 'Match them up, one to one. Is anyone left over?', why: same ? `Both have ${a}.` : `${a} and ${b} are not the same.`, check: ['same', a, b], sig: `same${a}${b}` };
  }
  const max = lvl === 1 ? 5 : 10, a = R.int(1, max), min = lvl === 1 ? 2 : 1;
  const b = R.pick(range(1, max).filter((x) => Math.abs(x - a) >= min)), more = lvl === 1 || R.chance(0.5);
  const ans = (a > b) === more ? 'a' : 'b';
  return { kind: 'choice', wide: true, ask: more ? 'Which has more?' : 'Which has fewer?', options: [{ id: 'a', show: { t: 'objects', pic: p, n: a, layout: 'five' }, say: W.plural(p) }, { id: 'b', show: { t: 'objects', pic: q, n: b, layout: 'five' }, say: W.plural(q) }], answer: ans, hint: 'Count one side. Then count the other side.', why: `${Math.max(a, b)} is more than ${Math.min(a, b)}.`, check: ['cmp', a, b, more], sig: `grp${a}${b}${more}` };
};

const addsub = (lvl) => {
  const max = lvl <= 2 ? 5 : 10, minus = lvl > 1 && R.chance(0.5), pic = R.pick(['frog', 'duck', 'bee', 'ladybug', 'cat', 'penguin', 'chick', 'crab', 'turtle', 'butterfly']);
  let a, b, c;
  if (minus) { a = R.int(2, max); b = R.int(1, a - (lvl <= 2 ? 1 : 0)); c = a - b; } else { c = R.int(2, max); a = R.int(1, c - 1); b = c - a; }
  const opts = nums(near(c, { n: lvl === 1 ? 3 : 4, min: 0, max: max + 1 }));
  const base = { kind: 'choice', options: opts, answer: String(c), why: `${a} ${minus ? 'take away' : 'and'} ${b} ${minus ? 'leaves' : 'makes'} ${c}.`, check: [a, minus ? '-' : '+', b, c], sig: `as${a}${minus ? '-' : '+'}${b}L${lvl}` };
  if (lvl === 4) return { ...base, ask: `${a} ${minus ? '−' : '+'} ${b} = ?`, say: `What is ${a} ${minus ? 'take away' : 'plus'} ${b}?`, show: null, big: true, hint: minus ? `Hold up ${a} fingers and fold down ${b}.` : `Start at ${Math.max(a, b)} and count up ${Math.min(a, b)} more.` };
  const s = minus
    ? `There ${a === 1 ? 'is' : 'are'} ${a} ${W.plural(pic, a)}. ${b} ${b === 1 ? 'goes' : 'go'} away. How many are left?`
    : `There ${a === 1 ? 'is' : 'are'} ${a} ${W.plural(pic, a)}. ${b} more ${b === 1 ? 'comes' : 'come'} to play. How many now?`;
  return { ...base, ask: s, show: { t: 'sum', pic, a, b, op: minus ? '-' : '+' }, hint: minus ? 'Count only the ones that are still here.' : 'Count all of them together.' };
};

const ten = (lvl) => {
  if (lvl <= 2) {
    const size = lvl === 1 ? 5 : 10, n = R.int(1, size - 1);
    if (R.chance(0.4)) return { kind: 'choice', ask: `${n} and how many more make ${size}?`, show: { t: 'big', text: String(n) }, options: nums(near(size - n, { n: lvl === 1 ? 3 : 4, min: 0, max: size })), answer: String(size - n), hint: `Hold up ${n} ${n === 1 ? 'finger' : 'fingers'}. How many more to get to ${size}?`, why: `${n} and ${size - n} make ${size}.`, check: [n, '+', size - n, size], sig: `mkn${size}${n}` };
    return { kind: 'choice', ask: `How many more to make ${size}?`, show: { t: 'frame', size, n }, options: nums(near(size - n, { n: lvl === 1 ? 3 : 4, min: 0, max: size })), answer: String(size - n), hint: 'Count the empty boxes.', why: `${n} and ${size - n} make ${size}.`, check: [n, '+', size - n, size], sig: `mk${size}${n}` };
  }
  if (lvl === 3) {
    const n = R.int(1, 9);
    return { kind: 'choice', big: true, ask: `${n} + ? = 10`, say: `${n} and what number make 10?`, options: nums(near(10 - n, { n: 4, min: 0, max: 10 })), answer: String(10 - n), hint: `Start at ${n} and count up to 10 on your fingers.`, why: `${n} and ${10 - n} make 10.`, check: [n, '+', 10 - n, 10], sig: `mkt${n}` };
  }
  const o = R.int(1, 9);
  return { kind: 'choice', ask: 'Ten and some more. What number is it?', show: { t: 'frame', size: 10, n: 10, extra: o }, options: nums(near(10 + o, { n: 4, min: 10, max: 20 })), answer: String(10 + o), hint: 'The full box is ten. Count on from ten.', why: `10 and ${o} more make ${10 + o}.`, check: [10, '+', o, 10 + o], sig: `teen${o}` };
};

const FLAT = ['circle', 'square', 'triangle', 'rectangle', 'hexagon'], SOLID = ['cube', 'sphere', 'cone', 'cylinder'];
export const SIDES = { triangle: 3, square: 4, rectangle: 4, hexagon: 6 };
const shapes = (lvl) => {
  const mk = (name, rot) => ({ id: name, show: { t: 'shape', name, rot, color: R.pick(SHAPE_COLORS) }, say: name });
  if (lvl <= 3) {
    const pool = lvl === 1 ? FLAT.slice(0, 4) : lvl === 2 ? FLAT : SOLID, list = R.sample(pool, lvl === 1 ? 3 : 4);
    const ans = R.pick(list);
    // A square is also a rectangle, so never offer one as a wrong answer to "find the rectangle".
    if (ans === 'rectangle' && list.includes('square')) list[list.indexOf('square')] = pool.find((x) => !list.includes(x)) || 'hexagon';
    const tip = { circle: 'It is round, with no corners.', square: 'It has 4 sides that are all the same.', triangle: 'It has 3 sides.', rectangle: 'It has 2 long sides and 2 short sides.', hexagon: 'It has 6 sides.', cube: 'It looks like a block.', sphere: 'It looks like a ball.', cone: 'It has a point, like a party hat.', cylinder: 'It looks like a can.' }[ans];
    return { kind: 'choice', noread: true, ask: `Find the ${ans}.`, options: list.map((s) => mk(s, lvl === 2 ? R.pick([0, 15, 30, 340]) : 0)), answer: ans, hint: tip, why: tip, check: ['in', ans], sig: `shp${lvl}${ans}${list.join('')}` };
  }
  if (R.chance(0.6)) {
    const s = R.pick(Object.keys(SIDES)), n = SIDES[s];
    return { kind: 'choice', ask: 'How many sides?', say: `How many sides does this ${s} have?`, show: { t: 'shape', name: s, rot: R.pick([0, 20, 340]), color: R.pick(SHAPE_COLORS) }, options: nums(R.shuffle([3, 4, 5, 6])), answer: String(n), hint: 'Trace around the edge with your finger. Count each straight side.', why: `A ${s} has ${n} sides.`, check: ['sides', s], sig: `sid${s}` };
  }
  const solid = R.chance(0.5), s = R.pick(solid ? SOLID : FLAT);
  return { kind: 'choice', ask: 'Is it flat or solid?', say: `This is a ${s}. Is it flat, or is it solid?`, show: { t: 'shape', name: s, rot: 0, color: R.pick(SHAPE_COLORS) }, options: [{ id: 'flat', text: 'flat', say: 'flat' }, { id: 'solid', text: 'solid', say: 'solid' }], answer: solid ? 'solid' : 'flat', hint: 'Flat is like a drawing on paper. Solid is something you could hold.', why: `A ${s} is ${solid ? 'solid' : 'flat'}.`, check: ['flat', s], sig: `fls${s}` };
};

const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
const LOOKALIKE = { b: 'dpq', d: 'bpq', p: 'bdq', q: 'bdp', m: 'nwu', n: 'mhu', u: 'nvm', w: 'mvn', i: 'jlt', l: 'itj', j: 'igl', f: 'tlk', t: 'fli', h: 'nbk', c: 'oea', o: 'cea', e: 'cao', a: 'oec', g: 'qjy', y: 'vgx', v: 'yuw', s: 'zce', z: 'sxn', r: 'nvm', k: 'xhy', x: 'kyz' };
const alphabet = (lvl) => {
  const c = R.pick(ABC), C = c.toUpperCase();
  const easy = R.sample(ABC.filter((x) => x !== c && !(LOOKALIKE[c] || '').includes(x) && !(c === 'i' && x === 'l') && !(c === 'l' && x === 'i')), 3), hard = [...LOOKALIKE[c]];
  const base = { kind: 'choice', noread: true, answer: null, hint: null, why: null, check: ['letter', c], sig: `abc${lvl}${c}` };
  if (lvl === 1) return { ...base, ask: `Find the letter ${C}.`, listen: true, hideAsk: 'Listen and find the letter.', options: letters(R.shuffle([c, ...easy.slice(0, 2)]).map((x) => x.toUpperCase())), answer: C, hint: `Listen again. ${C}.`, why: `This is ${C}.` };
  if (lvl === 2) return { ...base, ask: `Find little ${C}.`, say: `This is big ${C}. Can you find little ${C}?`, hideAsk: 'Find the little letter that matches.', show: { t: 'big', text: C }, options: letters(R.shuffle([c, ...easy])), answer: c, hint: `Big ${C} and little ${C} say the same name.`, why: `Big ${C}, little ${C}.` };
  if (lvl === 3) return { ...base, ask: `Find big ${C}.`, say: `This is little ${C}. Can you find big ${C}?`, hideAsk: 'Find the big letter that matches.', show: { t: 'big', text: c }, options: letters(R.shuffle([c, ...hard]).map((x) => x.toUpperCase())), answer: C, hint: `Listen for the name. ${C}.`, why: `Little ${C}, big ${C}.` };
  return { ...base, ask: `Find little ${C}.`, listen: true, hideAsk: 'Listen and find the little letter.', options: letters(R.shuffle([c, ...hard])), answer: c, hint: `Look closely. Some letters look alike. Find ${C}.`, why: `This is little ${C}.` };
};

const FKEYS = Object.keys(W.FIRST);
const clash = (a, b) => a === b || (W.SOUND_CLASH[a] || []).includes(b) || (W.SOUND_CLASH[b] || []).includes(a);
const sounds = (lvl) => {
  const other = (c, n, pool) => { const out = []; for (const x of R.shuffle(pool)) if (!clash(x, c) && !out.some((o) => clash(o, x))) { out.push(x); if (out.length === n) break; } return out; };
  if (lvl === 1) {
    const c = R.pick(FKEYS), w = R.pick(W.FIRST[c]);
    return { kind: 'choice', noread: true, ask: `What letter does ${w} start with?`, show: { t: 'word', pic: w, say: w }, options: letters(R.shuffle([c, ...other(c, 2, FKEYS)])), answer: c, hint: `Say it slowly. ${w}. What do you hear first?`, why: `${cap(w)} starts with ${c.toUpperCase()}.`, check: ['first', w], sig: `fs${w}` };
  }
  if (lvl === 2) {
    const c = R.pick(FKEYS.filter((k) => W.FIRST[k].length > 2)), [w, m] = R.sample(W.FIRST[c], 2);
    return { kind: 'choice', ask: `Which one starts like ${w}?`, show: { t: 'word', pic: w, say: w }, options: pics(R.shuffle([m, ...other(c, 2, FKEYS).map((k) => R.pick(W.FIRST[k]))])), answer: m, hint: `Say ${w}. Then say each picture. Which one starts the same way?`, why: `${cap(w)}, ${m}. They start the same way.`, check: ['samefirst', w, m], sig: `sf${w}${m}` };
  }
  if (lvl === 3) {
    const w = R.pick(Object.keys(W.LAST)), c = W.LAST[w];
    return { kind: 'choice', noread: true, ask: `What letter is at the end of ${w}?`, show: { t: 'word', pic: w, say: w }, options: letters(R.shuffle([c, ...other(c, 2, ['t', 'g', 'n', 'd', 'b', 'p', 'm', 's'])])), answer: c, hint: `Say it slowly. ${w}. What do you hear last?`, why: `${cap(w)} ends with ${c.toUpperCase()}.`, check: ['last', w], sig: `ls${w}` };
  }
  const w = R.pick(Object.keys(W.MIDDLE)), v = W.MIDDLE[w];
  return { kind: 'choice', noread: true, ask: `Which letter is in the middle of ${w}?`, show: { t: 'gap', pic: w, say: w, text: `${w[0]}_${w[2]}` }, options: letters(R.shuffle([v, ...R.sample(['a', 'e', 'i', 'o', 'u'].filter((x) => x !== v), 2)])), answer: v, hint: `Listen to the middle. ${w}. ${w}.`, why: `${[...w].join(', ').toUpperCase()}. That spells ${w}.`, check: ['mid', w], sig: `md${w}` };
};

export const rhymeSet = (w) => W.RHYMES.find((f) => f.includes(w)) || [w];
const rhyme = (lvl) => {
  const f = R.pick(lvl === 3 ? W.RHYMES.filter((x) => x.length > 2) : W.RHYMES), [w, m, k] = R.shuffle(f);
  const others = [...W.NO_RHYME, ...W.RHYMES.filter((x) => x !== f).flat()];
  if (lvl === 3) {
    const odd = R.pick(others);
    return { kind: 'choice', ask: 'Which one does not rhyme?', options: pics(R.shuffle([w, m, k, odd])), answer: odd, hint: 'Tap the speaker on each picture. Three of them end the same way.', why: `${cap(w)}, ${m}, ${k}. They rhyme.`, check: ['norhyme', odd, w, m, k], sig: `nr${w}${odd}` };
  }
  let wrong = R.sample(others, 2);
  if (lvl === 2) { const alike = others.filter((x) => x[0] === w[0]); if (alike.length) wrong = uniq([R.pick(alike), ...R.sample(others, 3)]).slice(0, 3); else wrong = R.sample(others, 3); }
  return { kind: 'choice', ask: `What rhymes with ${w}?`, show: { t: 'word', pic: w, say: w }, options: pics(R.shuffle([m, ...wrong])), answer: m, hint: `Rhyming words end the same way. ${w}, ${m}.`, why: `${cap(w)}, ${m}. They rhyme.`, check: ['rhyme', w, m, ...wrong], sig: `rh${w}${m}` };
};

const build = (lvl) => {
  const w = R.pick(lvl === 4 ? W.CCVC : W.CVC), ls = [...w];
  const extra = lvl === 3 ? R.sample('abdegimnoprstu'.split('').filter((c) => !ls.includes(c)), 2) : lvl === 4 ? R.sample('aeiou'.split('').filter((c) => !ls.includes(c)), 1) : [];
  const fixed = lvl === 1 ? 1 : 0, rest = ls.slice(fixed);
  return { kind: 'tiles', ask: `Build the word ${w}.`, hideAsk: 'Build the word you hear.', show: { t: 'word', pic: w, say: w }, tiles: R.scramble([...rest, ...extra]), given: ls.slice(0, fixed), answer: rest, join: '', letters: true, hint: `Say it slowly. ${w}. The first letter is ${ls[0].toUpperCase()}.`, why: `${ls.join(', ').toUpperCase()}. That spells ${w}.`, check: ['spell', w], sig: `bw${lvl}${w}` };
};

const sight = (lvl) => {
  if (lvl === 4) {
    const v = R.pick(['I see a', 'Look at the', 'We like the', 'Here is my', 'I have a', 'This is a']), pool = ['cat', 'dog', 'hat', 'bug', 'pig', 'bus', 'cup', 'bed', 'fox', 'box', 'sun', 'map', 'van'];
    const [w, ...o] = R.sample(pool, 3);
    return { kind: 'choice', noread: true, ask: `${v} ${w}.`, say: 'Read the words. Then find the picture.', show: { t: 'big', text: `${v} ${w}.`, small: true }, hideAsk: 'Read it. Then find the picture.', options: pics(R.shuffle([w, ...o])), answer: w, hint: `Look at the last word. It starts with ${w[0].toUpperCase()}.`, why: `${v} ${w}.`, check: ['in', w], sig: `rd${v}${w}` };
  }
  const set = W.SIGHT[lvl - 1], w = R.pick(Object.keys(set));
  let wrong = Object.keys(set).filter((x) => x !== w);
  if (lvl === 3) { const mix = W.SIGHT_MIX.find((m) => m.includes(w)); if (mix) wrong = [...R.shuffle(mix.filter((x) => x !== w)), ...R.shuffle(wrong.filter((x) => !mix.includes(x)))]; } else wrong = R.shuffle(wrong);
  return { kind: 'choice', noread: true, listen: true, ask: `Find the word ${w}.`, hideAsk: 'Listen and find the word.', say: `Find the word: ${w}. ${set[w]} ${cap(w)}.`, options: R.shuffle([w, ...wrong.slice(0, lvl === 1 ? 2 : 3)]).map((x) => ({ id: x, text: x, say: x })), answer: w, hint: `It starts with the letter ${w[0].toUpperCase()}.`, why: `This word is ${w}. ${set[w]}`, check: ['in', w], sig: `sw${w}` };
};

const meaning = (lvl) => {
  if (lvl === 1) {
    const [a, b] = R.sample(Object.values(W.GROUPS), 2), three = R.sample(a.pics, 3), odd = R.pick(b.pics);
    return { kind: 'choice', ask: 'Which one does not belong?', options: pics(R.shuffle([...three, odd])), answer: odd, hint: `Three of these are ${a.say}.`, why: `The others are ${a.say}.`, check: ['odd', odd, ...three], sig: `odd${odd}${three[0]}` };
  }
  if (lvl === 2) {
    const [a, b] = R.sample(Object.entries(W.GROUPS).filter(([, g]) => g.pics.length > 4), 2);
    const items = R.shuffle([...R.sample(a[1].pics, 3).map((p) => ({ id: p, pic: p, say: p, bin: a[0] })), ...R.sample(b[1].pics, 3).map((p) => ({ id: p, pic: p, say: p, bin: b[0] }))]);
    return { kind: 'sort', ask: `Sort them. ${cap(a[1].say)}, or ${b[1].say}?`, hideAsk: 'Put each one in the right basket.', bins: [a, b].map(([id, g]) => ({ id, text: g.say, pic: g.pics.find((p) => !items.some((i) => i.id === p)), say: g.say })), items, hint: `Pick one up. Is it ${a[1].say}, or ${b[1].say}?`, why: 'Everything is in its place.', check: ['bins'], sig: `srt${a[0]}${b[0]}${items[0].id}` };
  }
  if (lvl === 3) {
    const [who, base] = [R.pick(['cat', 'duck', 'frog', 'teddy', 'ball', 'bird']), R.pick(['box', 'chair', 'tree', 'house', 'bed'])], rel = R.pick(['above', 'below', 'next to']);
    return { kind: 'choice', noread: true, ask: `Where is the ${who} ${rel} the ${base}?`, say: `Find the picture with the ${who} ${rel} the ${base}.`, hideAsk: `Find the ${who} ${rel} the ${base}.`, options: R.shuffle(['above', 'below', 'next to']).map((r) => ({ id: r, show: { t: 'place', who, base, rel: r }, say: `${who} ${r} the ${base}` })), answer: rel, hint: { above: 'Above means up high, over it.', below: 'Below means down low, under it.', 'next to': 'Next to means beside it.' }[rel], why: `The ${who} is ${rel} the ${base}.`, check: ['in', rel], sig: `pos${who}${base}${rel}` };
  }
  const pair = R.pick(W.OPPOSITES), [w, o] = R.shuffle(pair), wrong = R.sample(W.OPPOSITES.filter((p) => p !== pair), 2).map((p) => R.pick(p));
  return { kind: 'choice', ask: `What is the opposite of ${w}?`, options: R.shuffle([o, ...wrong]).map((x) => ({ id: x, text: x, say: x })), answer: o, hint: `If it is not ${w}, it is...`, why: `${cap(w)} and ${o} are opposites.`, check: ['opp', w, o], sig: `op${w}` };
};

const listening = (lvl) => {
  const s = listenStory(lvl);
  return { kind: 'choice', ask: s.q, say: `Listen to the story. ${s.lines.join(' ')} ${s.q}`, show: { t: 'passage', lines: s.lines, pic: 'book', short: true }, options: pics(s.options), answer: s.a, hint: s.lines[s.line], why: s.lines[s.line], check: ['listen', s.a], sig: `li${s.lines[1]}${s.q}` };
};

export const K_SKILLS = [
  { id: 'k-count', subject: 'math', icon: 'ladybug', name: 'Counting', std: 'K.CC.4, K.CC.5', levels: ['Counts up to 5', 'Counts up to 10', 'Counts up to 10, scattered', 'Counts 11 to 20'], make: count },
  { id: 'k-nums', subject: 'math', icon: 'train', name: 'Number order', std: 'K.CC.1, K.CC.2', levels: ['What comes next, to 10', 'What comes next, to 20', 'Missing numbers to 50', 'Counts by tens to 100'], make: order },
  { id: 'k-compare', subject: 'math', icon: 'cookie', name: 'More or fewer', std: 'K.CC.6, K.CC.7', levels: ['More, up to 5', 'More or fewer, up to 10', 'Bigger and smaller numerals', 'Same or not the same'], make: compare },
  { id: 'k-add', subject: 'math', icon: 'frog', name: 'Add and take away', std: 'K.OA.1, K.OA.2, K.OA.5', levels: ['Adds up to 5 with pictures', 'Adds and takes away within 5', 'Adds and takes away within 10', 'Number sentences within 10'], make: addsub },
  { id: 'k-ten', subject: 'math', icon: 'egg', name: 'Make ten', std: 'K.OA.4, K.NBT.1', levels: ['Makes 5', 'Makes 10 with a ten frame', 'Makes 10 with numbers', 'Ten and some more, 11 to 19'], make: ten },
  { id: 'k-shape', subject: 'math', icon: 'kite', name: 'Shapes', std: 'K.G.2, K.G.3, K.G.4', levels: ['Circle, square, triangle, rectangle', 'Turned shapes and hexagons', 'Cube, sphere, cone, cylinder', 'Sides, flat and solid'], make: shapes },
  { id: 'k-letters', subject: 'english', icon: 'letters', name: 'Letters', std: 'RF.K.1d', levels: ['Finds capital letters', 'Matches big to little', 'Matches little to big', 'Letters that look alike'], make: alphabet },
  { id: 'k-sounds', subject: 'english', icon: 'drum', name: 'Letter sounds', std: 'RF.K.2d, RF.K.3a', levels: ['First letter of a word', 'Words that start the same', 'Last letter of a word', 'Middle vowel'], make: sounds },
  { id: 'k-rhyme', subject: 'english', icon: 'bell', name: 'Rhymes', std: 'RF.K.2a', levels: ['Finds a rhyme', 'Rhymes with tricky choices', 'Finds the one that does not rhyme'], make: rhyme },
  { id: 'k-words', subject: 'english', icon: 'puzzle', name: 'Build a word', std: 'RF.K.2d, L.K.2d', levels: ['Finishes a 3 letter word', 'Builds 3 letter words', 'Builds words with extra letters', 'Builds 4 letter words'], make: build },
  { id: 'k-sight', subject: 'english', icon: 'book', name: 'Words I know', std: 'RF.K.3c, RF.K.4', levels: ['First sight words', 'More sight words', 'Sight words that look alike', 'Reads a short sentence'], make: sight },
  { id: 'k-mean', subject: 'english', icon: 'basket', name: 'Sort and match', std: 'L.K.1e, L.K.5a, L.K.5b', levels: ['Finds what does not belong', 'Sorts into groups', 'Above, below, next to', 'Opposites'], make: meaning },
  { id: 'k-listen', subject: 'english', icon: 'ear', name: 'Listen and find', std: 'RL.K.1', levels: ['Who is in the story', 'What and where', 'Little details'], make: listening },
];
