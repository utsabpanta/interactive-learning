import test from 'node:test';
import assert from 'node:assert/strict';
const mem = {}; globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => (mem[k] = v) };
const E = await import('../js/engine.js');
E.load();
test('moves up after four right in a row, down after three misses in five', () => {
  for (let i = 0; i < 3; i++) assert.equal(E.record('k', 'k-add', true), 0); assert.equal(E.record('k', 'k-add', true), 1); assert.equal(E.skillState('k', 'k-add').lvl, 2);
  E.record('k', 'k-add', false); E.record('k', 'k-add', true); E.record('k', 'k-add', false); assert.equal(E.record('k', 'k-add', false), -1); assert.equal(E.skillState('k', 'k-add').lvl, 1);
  for (let i = 0; i < 30; i++) E.record('k', 'k-rhyme', true); assert.equal(E.skillState('k', 'k-rhyme').lvl, 3); assert.ok(E.skillState('k', 'k-rhyme').done);
});
test('the daily mix alternates subjects and favors weak skills', () => {
  for (let i = 0; i < 10; i++) { E.record('g2', 'g-time', false); for (const s of E.SKILLS.g2) if (s.id !== 'g-time') E.record('g2', s.id, true); }
  let hit = 0; for (let i = 0; i < 400; i++) { const m = E.planMix('g2', 8); assert.equal(new Set(m).size, 8); for (let j = 1; j < 8; j++) assert.notEqual(E.ALL[m[j]].subject, E.ALL[m[j - 1]].subject); if (m.includes('g-time')) hit++; }
  assert.ok(hit > 250, `weak skill came up ${hit} of 400`);
});
test('does not repeat a question while others are left', () => { const s = new Set(); for (let i = 0; i < 40; i++) s.add(E.makeQuestion('g2', 'g-add', 3).sig); assert.equal(s.size, 40); });
test('backup code round trip, and junk is refused', () => { E.path('k').name = 'Zoë'; E.settings().words = ['garden']; const c = E.exportCode(); E.path('k').name = 'x'; E.importCode(c); assert.equal(E.path('k').name, 'Zoë'); assert.throws(() => E.importCode('hello')); assert.throws(() => E.importCode(btoa('{}'))); });
test('a damaged save still loads', () => { const s = E.merge({ k: { skills: { 'k-add': { lvl: 99, hist: 'no' }, nope: {} }, missed: [null, { skill: 'gone' }] }, settings: { rate: 'fast', quiz: [{}] } }); assert.equal(s.k.skills['k-add'].lvl, 4); assert.equal(s.k.missed.length, 0); assert.equal(s.settings.rate, 0.9); assert.equal(s.settings.quiz.length, 0); assert.ok(E.merge(null).k); });
test('spelling words are cleaned', () => assert.deepEqual(E.cleanWords('Garden, winter  thank; a 12 <b>'), ['garden', 'winter', 'thank']));
