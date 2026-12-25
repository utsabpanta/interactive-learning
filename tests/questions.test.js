// Makes thousands of questions per level and works each answer out again, separately.
import test from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../js/util.js';
import { K_SKILLS, SIDES, rhymeSet } from '../js/skills-k.js';
import { G2_SKILLS, inWords, FRACTION } from '../js/skills-g2.js';
import * as W from '../js/words.js';
import { PICTURES } from '../js/pictures.js';
import { CAST, MOVIE_MAKERS, movieQuiz, setFamilyQuiz } from '../js/movies.js';
import * as Story from '../js/stories.js';

const N = 1500, sum = (l) => l.reduce((a, b) => a + b, 0);
const visuals = (q) => [q.show, ...(q.options || []).map((o) => o.show)].filter(Boolean);
const picsIn = (q) => [...(q.options || []).map((o) => o.pic), ...(q.items || []).map((o) => o.pic), ...(q.bins || []).map((o) => o.pic), ...visuals(q).flatMap((v) => [v.pic, v.who, v.base, v.a?.pic, v.b?.pic, ...(v.t === 'bars' ? v.labels : [])])].filter(Boolean);

function wellFormed(q) {
  const at = JSON.stringify(q);
  assert.ok(q.ask && q.hint !== undefined && q.why && q.sig, at);
  assert.doesNotMatch([q.ask, q.say, q.hideAsk, q.sub, q.hint, q.why, ...(q.options || []).map((o) => o.text)].join('|'), /undefined|NaN|null|\[object/, at);
  for (const p of picsIn(q)) assert.ok(PICTURES[p], 'no picture for ' + p);
  if (q.kind === 'choice') {
    const ids = q.options.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, 'repeated choice ' + at);
    assert.equal(ids.filter((i) => i === String(q.answer)).length, 1, 'one right answer ' + at);
    const seen = q.options.map((o) => o.text).filter(Boolean); assert.equal(new Set(seen).size, seen.length, at);
    assert.ok(ids.length >= 2 && ids.length <= 4, at);
  }
  if (q.kind === 'number') assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 1000, at);
  if (q.kind === 'tiles') { const pool = [...q.tiles]; for (const t of q.answer) { const i = pool.indexOf(t); assert.ok(i >= 0, 'tile missing ' + at); pool.splice(i, 1); } }
  if (q.kind === 'sort') for (const it of q.items) assert.ok(q.bins.some((b) => b.id === it.bin), at);
}

function rightAnswer(q) {
  const [k, ...a] = q.check, ans = q.answer, at = JSON.stringify(q);
  if (typeof k === 'number') { // plain arithmetic, one of the numbers may be the unknown
    const [x, op, y, z] = q.check; assert.equal(op === '+' ? x + y : x - y, z, at); assert.ok([y, z].includes(Number(ans)), at);
    if (/^[\d\s+−=?]+$/.test(q.ask) && !q.ask.startsWith('?')) { const [l, r] = q.ask.replaceAll('−', '-').split('=').map((s) => s.replace('?', String(ans))); assert.equal(eval(l), eval(r), at); }
    return;
  }
  switch (k) {
    case 'count': assert.equal(q.show.n, Number(ans)); break;
    case 'run': { const i = q.show.cells.indexOf(null), known = q.show.cells.findIndex((c) => c != null); assert.equal(q.show.cells[known] + (i - known) * a[1], Number(ans), at); q.show.cells.forEach((c, j) => c != null && assert.equal(c, q.show.cells[known] + (j - known) * a[1])); break; }
    case 'cmp': { const [x, y, more] = a, best = more ? Math.max(x, y) : Math.min(x, y); assert.notEqual(x, y); if (['a', 'b'].includes(ans)) assert.equal(q.options.find((o) => o.id === ans).show.n, best); else assert.equal(Number(ans), best); break; }
    case 'same': assert.equal(ans, q.show.a.n === q.show.b.n ? 'yes' : 'no'); break;
    case 'sides': assert.equal({ ...SIDES, pentagon: 5 }[a[0]], a[1] ?? Number(ans)); if (a[1]) assert.equal(q.options.filter((o) => ({ ...SIDES, pentagon: 5 })[o.id] === a[1]).length, 1, at); break;
    case 'flat': assert.equal(ans, ['cube', 'sphere', 'cone', 'cylinder'].includes(a[0]) ? 'solid' : 'flat'); break;
    case 'letter': assert.equal(ans.toLowerCase(), a[0]); break;
    case 'first': assert.ok(a[0].startsWith(ans)); q.options.filter((o) => o.id !== ans).forEach((o) => assert.ok(!(W.SOUND_CLASH[ans] || []).includes(o.id), at)); break;
    case 'samefirst': assert.equal(a[0][0], a[1][0]); q.options.filter((o) => o.id !== ans).forEach((o) => assert.ok(o.id[0] !== a[0][0] && !(W.SOUND_CLASH[a[0][0]] || []).includes(o.id[0]), at)); break;
    case 'last': assert.ok(a[0].endsWith(ans)); break;
    case 'mid': assert.equal(a[0][1], ans); assert.equal(a[0].length, 3); break;
    case 'rhyme': assert.ok(rhymeSet(a[0]).includes(ans)); a.slice(2).forEach((w) => assert.ok(!rhymeSet(a[0]).includes(w), at)); break;
    case 'norhyme': assert.ok(!rhymeSet(a[1]).includes(ans)); a.slice(2).forEach((w) => assert.ok(rhymeSet(a[1]).includes(w))); break;
    case 'spell': assert.equal([...(q.given || []), ...ans].join(''), a[0]); break;
    case 'join': assert.equal(ans.join(''), a[0]); break;
    case 'odd': { const g = Object.values(W.GROUPS).filter((x) => a.slice(1).every((w) => x.pics.includes(w))); assert.equal(g.length, 1); assert.ok(!g[0].pics.includes(ans)); break; }
    case 'opp': assert.ok(W.OPPOSITES.some((p) => p.includes(a[0]) && p.includes(ans))); q.options.filter((o) => o.id !== ans).forEach((o) => assert.ok(!W.OPPOSITES.some((p) => p.includes(a[0]) && p.includes(o.id)))); break;
    case 'bins': for (const it of q.items) { if (it.bin === 'even') assert.equal(Number(it.id) % 2, 0); else if (it.bin === 'odd') assert.equal(Number(it.id) % 2, 1); else if (it.bin === 'long') assert.ok(it.id.endsWith('e')); else if (it.bin === 'short') assert.ok(!it.id.endsWith('e')); else assert.ok(W.GROUPS[it.bin].pics.includes(it.id)); } break;
    case 'in': case 'listen': case 'read': assert.equal(ans, a[0]); break;
    case 'blocks': assert.equal(ans, a[0]); assert.ok(ans < 10 ** q.places); break;
    case 'worth': { const s = String(a[0]), i = s.indexOf(String(a[1])); assert.equal(Number(ans), a[1] * 10 ** (s.length - 1 - i), at); assert.equal(s.split(String(a[1])).length, 2); break; }
    case 'expand': assert.equal(sum(q.ask.split('=')[0].split('+').map(Number)), ans); break;
    case 'name': assert.equal(inWords(Number(ans)), a[0] && inWords(a[0])); break;
    case 'asc': for (let i = 1; i < ans.length; i++) assert.ok(+ans[i] > +ans[i - 1], at); assert.equal(ans.length, 4); break;
    case 'sign': assert.equal(ans, a[0] > a[1] ? '>' : a[0] < a[1] ? '<' : '='); break;
    case 'clock': { const t = q.kind === 'clock' ? ans : { h: Number(ans.split(':')[0]), m: Number(ans.split(':')[1]) }; assert.ok(t.h >= 1 && t.h <= 12 && t.m % 5 === 0 && t.m < 60); assert.deepEqual([t.h, t.m], a); break; }
    case 'coins': assert.equal(sum(q.show.list), ans); break;
    case 'pay': assert.ok(ans > 0 && ans < 100); break;
    case 'two': { const [t, x, y, z] = a; assert.equal(ans, [x + y - z, x - z + y, x + y + z][t]); assert.ok(ans <= 100, at); break; }
    case 'arr': assert.equal(q.show.rows * q.show.cols, ans); assert.ok(q.show.rows <= 5 && q.show.cols <= 5); break;
    case 'rows': assert.deepEqual(ans.split(' + ').map(Number), Array(a[0]).fill(a[1])); q.options.filter((o) => o.id !== ans).forEach((o) => assert.notEqual(sum(o.id.split(' + ').map(Number)), a[0] * a[1], at)); break;
    case 'frac': assert.ok(ans === FRACTION[a[0]][0] || Number(ans) === a[0]); break;
    case 'bar': assert.equal(ans, q.show.values[a[1]]); break;
    case 'bardiff': assert.equal(ans, q.show.values[a[0]] - q.show.values[a[1]]); assert.ok(ans > 0); break;
    case 'barsum': assert.equal(ans, q.show.values[a[0]] + q.show.values[a[1]]); break;
    case 'team': assert.equal(a[0] + ans + a[2], a[3]); break;
    case 'contr': { const full = W.CONTRACTIONS[a[0]]; assert.ok([a[0], full].includes(ans)); q.options.filter((o) => o.id !== ans).forEach((o) => assert.notEqual(W.CONTRACTIONS[o.id] || o.id, full)); break; }
    case 'sent': assert.equal(ans.join(' '), a[0]); assert.match(ans[0], /^[A-Z]/); assert.match(ans.at(-1), /[.!?]$/); assert.equal(ans.filter((w) => /[.!?]$/.test(w)).length, 1); break;
    case 'syn': case 'ant': assert.ok(W[k === 'syn' ? 'SYNONYMS' : 'ANTONYMS'].some((p) => p.includes(a[0]) && p.includes(ans))); break;
    case 'shade': assert.deepEqual(ans, a); break;
    default: assert.fail('unchecked kind ' + k);
  }
}

for (const s of [...K_SKILLS, ...G2_SKILLS]) for (let l = 1; l <= s.levels.length; l++) {
  test(`${s.id} level ${l}: ${s.levels[l - 1]}`, () => {
    const sigs = new Set(); R.seed(s.id.length * 100 + l);
    for (let i = 0; i < N; i++) { const q = s.make(l); wellFormed(q); rightAnswer(q); sigs.add(q.sig); }
    assert.ok(sigs.size >= 6, `only ${sigs.size} different questions`);
  });
}
test('kindergarten numbers stay in kindergarten range', () => {
  R.seed(5); const make = (id, l) => K_SKILLS.find((s) => s.id === id).make(l);
  for (let i = 0; i < N; i++) { for (const l of [1, 2]) { const c = make('k-add', l).check; assert.ok(Math.max(c[0], c[2], c[3]) <= 5); } for (const l of [3, 4]) { const c = make('k-add', l).check; assert.ok(Math.max(c[0], c[2], c[3]) <= 10); } }
});
test('2nd grade sums stay within the grade', () => {
  R.seed(6); const make = (id, l) => G2_SKILLS.find((s) => s.id === id).make(l);
  for (let i = 0; i < N; i++) {
    for (const l of [1, 2, 3, 4]) { const c = make('g-facts', l).check; assert.ok(Math.max(c[0], c[2], c[3]) <= 20 && Math.min(c[0], c[2], c[3]) >= 0); }
    for (const l of [1, 2, 3, 4]) { const [a, op, b, c] = make('g-add', l).check; assert.ok(Math.max(a, b, c) < 100, `${a}${op}${b}`); const trade = op === '+' ? (a % 10) + (b % 10) > 9 : a % 10 < b % 10; assert.equal(trade, l > 2, `L${l} ${a}${op}${b}`); }
  }
});
test('a kindergarten question that hides its answer never prints it', () => {
  R.seed(8); for (const s of K_SKILLS) for (let l = 1; l <= s.levels.length; l++) for (let i = 0; i < 300; i++) { const q = s.make(l); if (q.hideAsk && q.kind === 'choice' && typeof q.answer === 'string' && !['k-mean'].includes(s.id) && !(s.id === 'k-sight' && l === 4)) assert.ok(!new RegExp(`(^|\\W)${q.answer}(\\W|$)`).test(q.hideAsk.replace(/^(Listen|Find|Build)[^:]*/, '')), JSON.stringify(q)); }
});
test('movie questions', () => {
  R.seed(9); const names = CAST.map((c) => c.name); assert.equal(new Set(names).size, names.length);
  for (const c of CAST) if (c.kind) assert.ok(PICTURES[c.kind], c.kind);
  for (const [k, make] of Object.entries(MOVIE_MAKERS)) for (let i = 0; i < N; i++) { const q = make(); wellFormed(q); if (k === 'film' || k === 'who') assert.ok(CAST.some((c) => (k === 'film' ? c.film : c.name) === q.answer)); if (k === 'abc') assert.deepEqual(q.answer, [...q.answer].sort()); if (k === 'kind') { const c = CAST.find((x) => q.ask === `What is ${x.name}?`); assert.equal(c.kind, q.answer); assert.ok(!new RegExp(`\\b${q.answer}\\b`, 'i').test(q.hint), q.hint); } }
  for (const g of [1, 2]) for (let i = 0; i < 300; i++) { const z = movieQuiz(g, g === 1 ? 5 : 8); assert.equal(z.length, g === 1 ? 5 : 8); assert.equal(new Set(z.map((q) => q.sig)).size, z.length); }
  setFamilyQuiz([{ q: 'Who snores?', a: 'The dog', wrong: ['The cat'] }]); let own = 0; for (let i = 0; i < 50; i++) { const z = movieQuiz(1, 5); assert.equal(z.length, 5); own += z.filter((q) => q.sig.startsWith('own')).length; } assert.equal(own, 50); setFamilyQuiz([]);
});
test('stories and passages', () => {
  R.seed(10); const seen = new Set();
  for (let i = 0; i < N; i++) {
    for (const p of Story.allPassages()) { seen.add(p.sig); assert.ok(PICTURES[p.pic], p.pic); assert.equal(p.questions.length, 3); for (const x of p.questions.flat()) { assert.ok(!x.wrong.includes(x.a), JSON.stringify(x)); assert.equal(new Set(x.wrong).size, x.wrong.length, JSON.stringify(x)); assert.ok(x.wrong.length >= 1); } }
    const st = Story.makeStory({ hero: R.pick(Story.HEROES), place: R.pick(Story.PLACES), find: R.pick(Story.FINDS), friend: R.pick(Story.FRIENDS), grade: R.pick([1, 2]) });
    for (const pg of st.pages) for (const x of pg.pics) assert.ok(PICTURES[x], x); st.questions.forEach(wellFormed);
  }
  assert.ok(seen.size > 500, String(seen.size));
});
