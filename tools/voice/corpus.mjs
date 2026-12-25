// Lists every line the app can say, and the clips needed for them. Usage: node corpus.mjs [rounds] > clips.json
import { SKILLS } from '../../js/engine.js';
import { CAST, MOVIE_MAKERS } from '../../js/movies.js';
import * as Story from '../../js/stories.js';
import * as W from '../../js/words.js';
import { CHEERS, TRY, SHOW } from '../../js/phrases.js';
import { clips } from '../../js/lines.js';
import { ALL_STICKERS } from '../../js/stickerlist.js';
import { range, R, an } from '../../js/util.js';

export function linesOf(p, q) {
  const out = [q.say || q.ask, q.hint]; if (p === 'k') out.push(q.why);
  if (q.show?.t === 'passage' && p === 'k') out.push(...q.show.lines, q.ask);
  for (const o of q.options || []) if (p === 'k' || String(o.text || '').length > 14) out.push(o.say || o.text);
  for (const o of [...(q.items || []), ...(q.bins || [])]) if (o.say) out.push(o.say);
  return out.filter((x) => x != null && x !== '');
}
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const FIXED = [
  ...CHEERS, ...TRY, SHOW, 'Hello! Let us learn something new.', 'This is how fast I will talk.',
  'Hi there! Pick something to play.', 'Number games. Pick one.', 'Letters and words. Pick one.', 'Games! Pick one.', 'Pick a gift.', 'Play with Acorn', 'Fly with Comet', 'Play today’s adventure', 'Start today’s mission',
  'Numbers', 'Letters and words', 'Games', 'Movie quiz', 'Story maker', 'My meadow', 'Math deck', 'Word deck', 'Arcade', 'Story lab', 'My station',
  'You did it!', 'Mission complete!', 'Great game!', 'Every single one on the first try!', 'Those were tricky, and you stuck with it.', ...range(1, 8).map((n) => `${n} right on the first try, and you kept going.`),
  'Time to stretch!', 'Reach up high like a tree.', 'Hop on one foot ten times.', 'Look out a window and find something far away.', 'Get a drink of water.', 'Stomp like a dinosaur.', 'Give someone a high five.',
  'Who is the hero?', 'Where do they go?', 'What do they find?', 'Who do they meet?', 'This is your place. Tap a sticker, then move it anywhere.',
  'Memory match', 'Basket catch', 'Bubble pop', 'Meteor math', 'Rocket speller', 'Skip-count bubbles', 'Rule catcher',
  'Match the big letter with the little letter.', 'Match the number with the dots.', 'Match the letter with the picture that starts with it.', 'Match each problem with its answer.', 'Match the short way with the long way.', 'Match the opposites.',
  'Catch even numbers', 'Catch odd numbers', 'Catch words with a long vowel', ...range(1, 20).map((n) => `Catch the number ${n}`), ...range(9, 16).map((n) => `Catch what makes ${n}`), ...range(3, 8).map((n) => `Catch numbers greater than ${n * 100 + 50}`), ...[...ABC].flatMap((c) => [`Catch the letter ${c}`, c, `${c}, and then?`, `Pop the letters in A B C order. Start at ${c}.`]), ...Object.values(W.FIRST).flat().map((w) => `Catch things that start like ${w}`),
  'Pop the bubbles in order. Start at one.', 'Pop the bubbles in order. Start at eleven.', ...[2, 5, 10, 100].flatMap((by) => range(1, by === 100 ? 1 : 30).map((k) => `Count by ${by}s. Start at ${k * by}.`)),
  ...['The station is safe!', 'You popped them all in order.', 'You caught 12!', 'You launched 4 rockets.'], ...range(0, 12).map((n) => `You zapped ${n} meteors.`), ...range(6, 60).map((n) => `You found every pair in ${n} turns.`),
  ...Object.values(SKILLS).flat().map((s) => s.name), ...ALL_STICKERS.flatMap((s) => [`You got ${an(s.replace('-', ' '))}!`, s.replace('-', ' ')]),
  ...CAST.filter((c) => !c.name.includes(' ')).map((c) => `${c.name} goes first.`), ...range(2, 18).flatMap((a) => range(a + 1, 20).map((c) => `How far is it from ${a} up to ${c}?`)),
  ...range(0, 1000).flatMap((n) => [String(n), `${n}, and then?`]),
  ...[Story.HEROES, Story.PLACES, Story.FINDS, Story.FRIENDS].flat().flatMap(([a, b]) => [a.replace('-', ' '), b]), ...Object.values(W.FIRST).flat(),
];
export function sampleLines(rounds, add) {
  FIXED.forEach((t) => add('fixed', t));
  for (const p of ['k', 'g2']) for (const s of SKILLS[p]) for (let l = 1; l <= s.levels.length; l++) for (let i = 0; i < rounds; i++) { const q = s.make(l); linesOf(p, q).forEach((t) => add(p, t)); if (s.id === 'g-spell') [q.answer, `Spell ${q.answer}.`].forEach((t) => add(p, t)); }
  for (let i = 0; i < rounds; i++) {
    for (const m of ['kind', 'letter', 'who']) linesOf('k', MOVIE_MAKERS[m]()).forEach((t) => add('k-movie', t));
    for (const m of ['film', 'who', 'odd', 'abc']) linesOf('g2', MOVIE_MAKERS[m]()).forEach((t) => add('g2-movie', t));
    for (const grade of [1, 2]) { const st = Story.makeStory({ hero: R.pick(Story.HEROES), place: R.pick(Story.PLACES), find: R.pick(Story.FINDS), friend: R.pick(Story.FRIENDS), grade }), p = grade === 1 ? 'k' : 'g2'; st.pages.forEach((x) => add(p + '-story', x.text)); st.questions.forEach((q) => linesOf(p, q).forEach((t) => add(p + '-story', t))); }
  }
}
if (process.argv[1]?.endsWith('corpus.mjs')) {
  const all = new Map(), by = {}, order = { fixed: 0, k: 1, 'k-movie': 2, 'k-story': 3, g2: 4, 'g2-movie': 5, 'g2-story': 6 };
  sampleLines(Number(process.argv[2]) || 3000, (group, t) => { for (const c of clips(t)) { const o = all.get(c.key); if (!o) all.set(c.key, { key: c.key, text: c.text, group }); else if (order[group] < order[o.group]) o.group = group; } });
  const list = [...all.values()].sort((a, b) => order[a.group] - order[b.group]); for (const c of list) by[c.group] = (by[c.group] || 0) + 1;
  console.error(list.length, JSON.stringify(by)); console.log(JSON.stringify(list));
}
