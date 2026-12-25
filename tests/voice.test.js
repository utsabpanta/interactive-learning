// Checks that what the app says has a recording, and that the clip joiner and speed change behave.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clips, fileOf, speakable } from '../js/lines.js';
import { stretch } from '../js/voice.js';
import { sampleLines, FIXED } from '../tools/voice/corpus.mjs';

const keys = (t) => clips(t).map((c) => c.key), have = new Set(fs.readFileSync(new URL('../voice/list.txt', import.meta.url), 'utf8').split('\n').filter(Boolean));

test('symbols are read as words', () => {
  assert.equal(speakable('538 − 434 = ?').replace(/\s+/g, ' '), '538 minus 434 equals what?');
  assert.equal(speakable('Set the clock to 11:05.'), 'Set the clock to eleven oh five.');
  assert.equal(speakable('It is 7:00 a.m. now'), "It is seven o'clock A M now");
  assert.equal(speakable('Pay 35¢ from a $20 bill, or $9.'), 'Pay 35 cents from a 20 dollar bill, or 9 dollars.');
});
test('lines split into the right clips', () => {
  assert.deepEqual(keys('What is 538 minus 434?'), ['what is|', '#538', '|minus|', '#434.']);
  assert.deepEqual(keys('2, 3, 4, and then?'), ['#2', '#3', '#4', 'and then?']);
  assert.deepEqual(keys('C, U, P. That spells cup.'), ['c,', 'u,', 'p.', 'that spells cup.']);
  assert.deepEqual(keys('Which one starts like rocket?'), ['which one starts like rocket?']);
});
test('every number has its two recordings, and every listed clip has a file', () => {
  for (let n = 0; n <= 1000; n++) for (const k of [`#${n}`, `#${n}.`]) assert.ok(have.has(fileOf(k)), k);
  const files = new Set(fs.readdirSync(new URL('../voice/', import.meta.url))); for (const f of have) assert.ok(files.has(f + '.mp3'), f);
});
test('what the app says is recorded', () => {
  for (const t of FIXED) for (const c of clips(t)) assert.ok(have.has(fileOf(c.key)), `${t} needs ${c.key}`);
  let n = 0; const miss = new Set(); sampleLines(400, (_, t) => { n++; for (const c of clips(t)) if (!have.has(fileOf(c.key))) miss.add(c.key); });
  assert.ok(miss.size < n / 2000, `${miss.size} of ${n} lines are not recorded, such as ${[...miss].slice(0, 5).join(' / ')}. See tools/voice.`);
});
test('changing the speed keeps the pitch', () => {
  const sr = 24000, x = Float32Array.from({ length: sr }, (_, i) => Math.sin((2 * Math.PI * 200 * i) / sr)), ups = (y) => { let c = 0; for (let i = 1; i < y.length; i++) if (y[i - 1] < 0 && y[i] >= 0) c++; return c / (y.length / sr); };
  for (const f of [0.7, 0.85, 1.2]) { const y = stretch(x, f, sr); assert.ok(Math.abs(y.length - sr / f) < 3); assert.ok(Math.abs(ups(y) - 200) < 8, `${f}: ${ups(y)}`); assert.ok(y.every((v) => Math.abs(v) < 1.3)); }
});
