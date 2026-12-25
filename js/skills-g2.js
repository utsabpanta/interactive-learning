// Second grade question makers. Same shape as skills-k.js.
import { R, near, range, cap, uniq, an } from './util.js';
import * as W from './words.js';
import { passage } from './stories.js';

const txt = (list) => list.map((x) => ({ id: String(x), text: String(x) }));
const M = '−';
const number = (o) => ({ kind: 'number', ...o });

/* ---------- Math ---------- */
const facts = (lvl) => {
  if (lvl === 4) {
    const c = R.int(8, 20), a = R.int(Math.max(1, c - 10), Math.min(10, c - 1)), b = c - a;
    return R.chance(0.5)
      ? number({ big: true, ask: `${a} + ? = ${c}`, say: `${a} plus what number makes ${c}?`, answer: b, hint: `Start at ${a}. How far do you jump to reach ${c}?`, why: `${a} + ${b} = ${c}`, check: [a, '+', b, c], sig: `ma${a}${c}` })
      : number({ big: true, ask: `${c} ${M} ? = ${a}`, say: `${c} minus what number leaves ${a}?`, answer: b, hint: `Think of adding. ${a} and what make ${c}?`, why: `${c} ${M} ${b} = ${a}`, check: [c, '-', b, a], sig: `ms${a}${c}` });
  }
  const minus = lvl === 3 || (lvl === 1 && R.chance(0.5)), max = lvl === 1 ? 10 : 20;
  let a, b;
  if (minus) { a = R.int(lvl === 1 ? 4 : 11, max); b = R.int(Math.max(1, lvl === 1 ? 1 : a - 10), Math.min(a - 1, 10)); } else if (lvl === 1) { a = R.int(1, 8); b = R.int(1, 10 - a); } else { a = R.int(3, 10); b = R.int(Math.max(2, 11 - a), 10); }
  const c = minus ? a - b : a + b;
  const hint = minus ? `Think of adding. ${b} and what make ${a}?` : a === b ? 'This is a double.' : c > 10 && a < 10 && b < 10 ? `Make a ten first. ${Math.max(a, b)} needs ${10 - Math.max(a, b)} more to be 10.` : `Start at ${Math.max(a, b)} and count up ${Math.min(a, b)}.`;
  return number({ big: true, ask: `${a} ${minus ? M : '+'} ${b} = ?`, say: `What is ${a} ${minus ? 'minus' : 'plus'} ${b}?`, answer: c, hint, why: `${a} ${minus ? M : '+'} ${b} = ${c}`, check: [a, minus ? '-' : '+', b, c], sig: `f${a}${minus ? '-' : '+'}${b}` });
};

const split = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
const expand = (n) => { const [H, T, O] = split(n); return [H * 100, T * 10, O].filter(Boolean).join(' + '); };
const twoDigit = (lvl) => {
  let a, b, minus = false;
  if (lvl === 1) { minus = R.chance(0.5); if (minus) { a = R.int(3, 9) * 10 + R.int(1, 9); b = R.int(1, Math.floor(a / 10) - 1) * 10; } else { b = R.int(1, 5) * 10; a = R.int(1, 9 - b / 10) * 10 + R.int(1, 9); } }
  else if (lvl === 2) { minus = R.chance(0.5); const t1 = R.int(minus ? 3 : 1, minus ? 9 : 6), o1 = R.int(minus ? 3 : 1, minus ? 9 : 7); const t2 = minus ? R.int(1, t1 - 1) : R.int(1, 9 - t1), o2 = minus ? R.int(1, o1) : R.int(1, 9 - o1); a = t1 * 10 + o1; b = t2 * 10 + o2; }
  else if (lvl === 3) { const o1 = R.int(3, 9), o2 = R.int(11 - o1 > 1 ? 10 - o1 : 1, 9), t1 = R.int(1, 6), t2 = R.int(1, 8 - t1); a = t1 * 10 + o1; b = t2 * 10 + o2; }
  else if (lvl === 4) { minus = true; const t1 = R.int(3, 9), o1 = R.int(0, 7); const t2 = R.int(1, t1 - 1), o2 = R.int(o1 + 1, 9); a = t1 * 10 + o1; b = t2 * 10 + o2; }
  else { minus = R.chance(0.4); if (minus) { a = R.int(300, 989); b = R.int(101, a - 100); } else { a = R.int(110, 640); b = R.int(105, 990 - a); } }
  const c = minus ? a - b : a + b, op = minus ? M : '+';
  const hint = lvl === 5 ? 'Start with the ones, then the tens, then the hundreds. Trade when you need to.' : lvl === 1 ? `Only the tens change. The ones stay ${a % 10}.` : minus ? (b % 10 > a % 10 ? `You need more ones. Trade one ten for ten ones first.` : `Take away the tens, then the ones.`) : (a % 10) + (b % 10) > 9 ? `Add the ones first. ${a % 10} + ${b % 10} makes a new ten.` : 'Add the tens, then add the ones.';
  return number({ show: { t: 'column', a, b, op }, ask: `${a} ${op} ${b} = ?`, say: `What is ${a} ${minus ? 'minus' : 'plus'} ${b}?`, answer: c, hint, why: `${a} ${op} ${b} = ${c}`, check: [a, minus ? '-' : '+', b, c], sig: `t${a}${op}${b}` });
};

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const inWords = (n) => { const H = Math.floor(n / 100), r = n % 100; const low = r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + ONES[r % 10] : ''); return [H ? ONES[H] + ' hundred' : '', low].filter(Boolean).join(' '); };
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const place = (lvl) => {
  if (lvl <= 2) {
    const n = lvl === 1 ? R.int(12, 99) : R.int(111, 989), [H, T, O] = split(n);
    return { kind: 'blocks', ask: `Build ${n} with blocks.`, places: lvl === 1 ? 2 : 3, answer: n, hint: `${n} has ${H ? `${pl(H, 'hundred')}, ` : ''}${pl(T, 'ten')} and ${pl(O, 'one')}.`, why: `${expand(n)} = ${n}`, check: ['blocks', n], sig: `bl${n}` };
  }
  if (lvl === 3) {
    const n = +R.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).join(''), i = R.int(0, 2), d = split(n)[i], v = d * [100, 10, 1][i];
    return { kind: 'choice', ask: `In ${n}, how much is the ${d} worth?`, show: { t: 'big', text: String(n) }, options: txt(R.shuffle(uniq([d, d * 10, d * 100]))), answer: String(v), hint: 'Is it in the hundreds place, the tens place, or the ones place?', why: `${n} = ${expand(n)}, so the ${d} is worth ${v}.`, check: ['worth', n, d], sig: `w${n}${i}` };
  }
  const n = R.int(101, 989), [H, T, O] = split(n);
  if (R.chance(0.5)) return number({ ask: `${expand(n)} = ?`, say: `What number is ${expand(n).replaceAll('+', 'plus')}?`, big: true, answer: n, hint: 'Watch for a place with nothing in it. It needs a zero.', why: `${expand(n)} = ${n}`, check: ['expand', n], sig: `ex${n}` });
  const alts = uniq([H * 100 + O * 10 + T, T * 100 + H * 10 + O, H * 100 + T * 10 + ((O + 3) % 10), ((H % 9) + 1) * 100 + T * 10 + O, H * 100 + ((T + 1) % 10) * 10 + O]).filter((x) => x !== n && x > 99);
  return { kind: 'choice', ask: `Which number is ${inWords(n)}?`, say: `Which number is ${n}?`, options: txt(R.shuffle([n, ...alts.slice(0, 3)])), answer: String(n), hint: 'Find the hundreds first. Then check the rest.', why: `${cap(inWords(n))} is ${n}.`, check: ['name', n], sig: `nm${n}` };
};

const compare = (lvl) => {
  if (lvl === 4) {
    const s = R.int(1, 8), list = uniq([s * 100 + R.int(10, 99), s * 100 + R.int(10, 99), (s + 1) * 100 + R.int(0, 99), s * 100 + R.int(0, 9)]).slice(0, 4);
    while (list.length < 4) { const v = R.int(101, 989); if (!list.includes(v)) list.push(v); }
    const right = [...list].sort((a, b) => a - b);
    return { kind: 'tiles', ask: 'Put them in order, smallest first.', tiles: R.scramble(right).map(String), answer: right.map(String), join: ', ', hint: 'Look at the hundreds first. If they match, look at the tens.', why: right.join(', '), check: ['asc', ...right], sig: `or${right}` };
  }
  let a, b;
  if (lvl === 1) { a = R.int(11, 99); b = R.chance(0.4) ? Number([...String(a)].reverse().join('')) || 45 : R.int(11, 99); if (b < 10) b = R.int(11, 99); }
  else if (lvl === 2) { a = R.int(101, 999); b = R.int(101, 999); } else { const H = R.int(1, 9), x = R.int(1, 9), y = R.int(0, 9); a = H * 100 + x * 10 + y; b = R.chance(0.2) ? a : H * 100 + (R.chance(0.5) ? y * 10 + x : x * 10 + R.int(0, 9)); }
  const ans = a > b ? '>' : a < b ? '<' : '=';
  return { kind: 'choice', ask: 'Which sign goes in the middle?', say: `Compare ${a} and ${b}. Which sign goes in the middle?`, show: { t: 'big', text: `${a}  ?  ${b}` }, options: [{ id: '<', text: '<', say: 'is less than' }, { id: '=', text: '=', say: 'is equal to' }, { id: '>', text: '>', say: 'is greater than' }], answer: ans, hint: 'The open side faces the bigger number.', why: `${a} ${ans} ${b}`, check: ['sign', a, b], sig: `c${a}${b}` };
};

const skip = (lvl) => {
  if (lvl === 3) {
    const by = R.pick([10, 100]), up = R.chance(0.5), n = R.int(by === 100 ? (up ? 100 : 201) : 111, by === 100 && up ? 899 : 889), c = up ? n + by : n - by;
    return number({ ask: `What is ${by} ${up ? 'more' : 'less'} than ${n}?`, show: { t: 'big', text: String(n) }, answer: c, hint: `Only the ${by === 10 ? 'tens' : 'hundreds'} digit needs to move${by === 10 && (up ? Math.floor(n / 10) % 10 === 9 : Math.floor(n / 10) % 10 === 0) ? ', and this time it crosses a hundred' : ''}.`, why: `${n} ${up ? '+' : M} ${by} = ${c}`, check: [n, up ? '+' : '-', by, c], sig: `ml${n}${by}${up}` });
  }
  const by = lvl === 1 ? R.pick([5, 10]) : lvl === 2 ? R.pick([100, 5]) : R.pick([5, 10]);
  const s = by === 100 ? R.int(0, 5) * 100 : lvl === 1 ? R.int(0, 8) * by : R.int(lvl === 2 ? 20 : 16, lvl === 2 ? 60 : 80) * by;
  const cells = range(s, s + by * 4, by), g = R.int(2, 4);
  return number({ ask: `Count by ${by}s. What goes in the space?`, show: { t: 'run', cells: cells.map((v, i) => (i === g ? null : v)) }, answer: cells[g], hint: `Each jump adds ${by}.`, why: cells.join(', '), check: ['run', s, by, g], sig: `sk${s}${by}${g}` });
};

export const clockText = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const time = (lvl) => {
  const h = R.int(1, 12);
  if (lvl === 5) {
    const [what, ap, at] = R.pick([['eat breakfast', 'a.m.', 7], ['go to bed', 'p.m.', 8], ['eat lunch at school', 'p.m.', 12], ['see the sunrise', 'a.m.', 6], ['eat dinner', 'p.m.', 6], ['get on the morning bus', 'a.m.', 8], ['play after school', 'p.m.', 4], ['look at the stars', 'p.m.', 9]]), m = R.int(0, 11) * 5, t = clockText(at, m);
    return { kind: 'choice', ask: `It is time to ${what}. Which time makes sense?`, show: { t: 'clock', h: at, m }, options: R.shuffle([{ id: 'a.m.', text: `${t} a.m.`, say: `${t}, A M` }, { id: 'p.m.', text: `${t} p.m.`, say: `${t}, P M` }]), answer: ap, hint: 'a.m. is midnight to noon. p.m. is noon to midnight.', why: `You ${what} at ${t} ${ap}`, check: ['in', ap], sig: `ap${what}` };
  }
  const m = lvl === 1 ? R.pick([0, 30]) : lvl === 2 ? R.pick([0, 15, 30, 45]) : R.int(0, 11) * 5;
  if (lvl === 4) return { kind: 'clock', ask: `Set the clock to ${clockText(h, m)}.`, answer: { h, m }, hint: `The long hand shows minutes. Each number is 5 more minutes, so ${m} is at the ${m === 0 ? 12 : m / 5}.`, why: `This is ${clockText(h, m)}.`, check: ['clock', h, m], sig: `set${h}${m}` };
  const wrong = uniq([clockText(h, (m + 30) % 60), clockText((h % 12) + 1, m), clockText(((h + 10) % 12) + 1, m), m % 5 === 0 && m > 0 ? clockText(Math.max(1, m / 5), (h % 12) * 5) : clockText(h, 15)]).filter((x) => x !== clockText(h, m));
  return { kind: 'choice', ask: 'What time is it?', show: { t: 'clock', h, m }, options: txt(R.shuffle([clockText(h, m), ...R.sample(wrong, 3)])), answer: clockText(h, m), hint: 'The short hand shows the hour. The long hand shows the minutes, counting by fives.', why: `The clock shows ${clockText(h, m)}.`, check: ['clock', h, m], sig: `tm${h}${m}` };
};

const coinsFor = (c, set = [25, 10, 5, 1]) => { const o = []; for (const v of set) while (c >= v) { o.push(v); c -= v; } return o; };
export const cents = (c) => (c >= 100 ? `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}` : `${c}¢`);
const money = (lvl) => {
  if (lvl <= 2) {
    const list = lvl === 1 ? [...Array(R.int(1, 4)).fill(10), ...Array(R.int(1, 5)).fill(1)] : R.sample([25, 25, 25, 10, 10, 5, 5, 1, 1, 1], R.int(3, 6)).sort((a, b) => b - a), c = list.reduce((a, b) => a + b, 0);
    return number({ ask: 'How many cents?', say: 'Count the coins. How many cents?', show: { t: 'coins', list, labels: lvl === 1 }, answer: c, unit: '¢', hint: lvl === 1 ? 'A dime is 10 cents. A penny is 1 cent.' : 'Start with the biggest coins. A quarter is 25, a dime is 10, a nickel is 5.', why: `${list.join(' + ')} = ${c}¢`, check: ['coins', c, ...list], sig: `co${list}` });
  }
  const pic = R.pick(['cookie', 'balloon', 'pencil', 'yoyo', 'cupcake', 'kite', 'apple', 'crayon', 'ticket', 'lollipop']);
  if (lvl === 3) { const c = R.int(12, 95); return { kind: 'money', ask: `Pay exactly ${c}¢ for the ${pic}.`, show: { t: 'price', pic, text: `${c}¢` }, coins: [25, 10, 5, 1], answer: c, hint: `One way to start: ${coinsFor(c).length > 1 ? `a ${{ 25: 'quarter', 10: 'dime', 5: 'nickel', 1: 'penny' }[coinsFor(c)[0]]}` : 'a big coin'}. Then see how much is left.`, why: `${coinsFor(c).join(' + ')} = ${c}¢`, check: ['pay', c], sig: `pay${c}` }; }
  const a = R.int(3, 18), b = R.int(2, 20 - Math.min(a, 17)), have = R.pick([20, 50, 100].filter((x) => x > a + b));
  return R.chance(0.5)
    ? number({ ask: `${cap(an(pic))} costs $${a}. You pay with a $${have} bill. How many dollars do you get back?`, show: { t: 'price', pic, text: `$${a}` }, unit: '$', pre: true, answer: have - a, hint: `Count up from ${a} to ${have}.`, why: `$${have} ${M} $${a} = $${have - a}`, check: [have, '-', a, have - a], sig: `ch${a}${have}` })
    : number({ ask: `One toy costs $${a}. Another costs $${b}. How many dollars for both?`, unit: '$', pre: true, show: { t: 'big', text: `$${a}  +  $${b}` }, answer: a + b, hint: 'Both together means add.', why: `$${a} + $${b} = $${a + b}`, check: [a, '+', b, a + b], sig: `bt${a}${b}` });
};

const WHO = ['Maya', 'Leo', 'Ava', 'Sam', 'Zoe', 'Omar', 'Nina', 'Theo', 'Ruby', 'Kai'];
const THINGS = [['sticker', 'stickers'], ['shell', 'shells'], ['marble', 'marbles'], ['book', 'books'], ['grape', 'grapes'], ['crayon', 'crayons'], ['card', 'cards'], ['button', 'buttons'], ['stamp', 'stamps'], ['acorn', 'acorns']];
const story = (lvl) => {
  const [p, q] = R.sample(WHO, 2), [, t] = R.pick(THINGS), max = lvl === 1 ? 20 : 100, lo = lvl === 1 ? 2 : 11;
  if (lvl <= 2) {
    const c = R.int(lo * 2 + 2, max), a = R.int(lo, c - lo), b = c - a;
    const [ask, ans, chk, hint] = R.pick([
      [`${p} has ${a} ${t}. ${q} gives ${p} ${b} more. How many ${t} does ${p} have now?`, c, [a, '+', b, c], 'Getting more means you add.'],
      [`${p} had ${c} ${t} and gave ${b} to ${q}. How many ${t} does ${p} have left?`, a, [c, '-', b, a], 'Giving some away means you subtract.'],
      [`There are ${a} red ${t} and ${b} blue ${t} in a jar. How many ${t} are in the jar?`, c, [a, '+', b, c], 'Put both groups together.'],
      [`There were ${c} ${t} on a table. Now there are ${a}. How many ${t} are gone?`, b, [c, '-', a, b], `How far is it from ${a} up to ${c}?`],
      [`${p} has ${a} ${t} and wants ${c}. How many more does ${p} need?`, b, [c, '-', a, b], `Count up from ${a} to ${c}.`],
    ]);
    return number({ ask, answer: ans, hint, why: `${chk[0]} ${chk[1] === '-' ? M : '+'} ${chk[2]} = ${ans}`, check: chk, sig: `s${chk}${t}` });
  }
  if (lvl === 3) {
    const b = R.int(8, 60), d = R.int(3, 30), a = b + d;
    const [ask, ans, chk, hint] = R.pick([
      [`${p} has ${a} ${t}. ${q} has ${b} ${t}. How many more does ${p} have?`, d, [a, '-', b, d], 'How many more means find the difference.'],
      [`${q} has ${b} ${t}. ${p} has ${d} more than ${q}. How many does ${p} have?`, a, [b, '+', d, a], `${p} has the bigger number.`],
      [`${p} has ${a} ${t}. ${q} has ${d} fewer than ${p}. How many does ${q} have?`, b, [a, '-', d, b], `${q} has the smaller number.`],
      [`A blue ribbon is ${a} inches long. A red ribbon is ${b} inches long. How much longer is the blue one, in inches?`, d, [a, '-', b, d], 'How much longer means find the difference.'],
    ]);
    return number({ ask, answer: ans, hint, why: `${chk[0]} ${chk[1] === '-' ? M : '+'} ${chk[2]} = ${ans}`, check: chk, sig: `s3${chk}` });
  }
  const a = R.int(10, 40), b = R.int(5, 30), c = R.int(3, a - 3), kind = R.int(0, 2);
  const [ask, ans, why] = [
    [`${p} has ${a} ${t}. ${p} finds ${b} more, then gives ${c} to ${q}. How many are left?`, a + b - c, `${a} + ${b} ${M} ${c} = ${a + b - c}`],
    [`${p} had ${a} ${t} and lost ${c}. Then ${p} got ${b} more. How many now?`, a - c + b, `${a} ${M} ${c} + ${b} = ${a - c + b}`],
    [`${p} has ${a} ${t}, ${q} has ${b}, and their friend has ${c}. How many do they have in all?`, a + b + c, `${a} + ${b} + ${c} = ${a + b + c}`],
  ][kind];
  return number({ ask, answer: ans, hint: 'There are two steps. Do the first one, then use that answer.', why, check: ['two', kind, a, b, c], sig: `s4${a}${b}${c}${kind}` });
};

const groups = (lvl) => {
  if (lvl === 1) {
    const odd = R.sample(range(1, 19, 2), 3), even = R.sample(range(2, 20, 2), 3);
    return { kind: 'sort', ask: 'Sort the numbers. Even or odd?', bins: [{ id: 'even', text: 'even', say: 'even' }, { id: 'odd', text: 'odd', say: 'odd' }], items: R.shuffle([...odd.map((n) => ({ id: String(n), text: String(n), bin: 'odd' })), ...even.map((n) => ({ id: String(n), text: String(n), bin: 'even' }))]), hint: 'Even numbers split into two equal teams. They end in 0, 2, 4, 6 or 8.', why: `Even: ${even.sort((a, b) => a - b).join(', ')}. Odd: ${odd.sort((a, b) => a - b).join(', ')}.`, check: ['bins'], sig: `eo${odd}${even}` };
  }
  if (lvl === 4) { const d = R.int(1, 10); return number({ big: true, ask: `? + ? = ${2 * d}`, say: `The same number goes in both spaces. What number plus itself makes ${2 * d}?`, sub: 'The same number goes in both spaces. What is it?', answer: d, hint: `Share ${2 * d} between two friends.`, why: `${d} + ${d} = ${2 * d}`, check: [d, '+', d, 2 * d], sig: `db${d}` }); }
  const r = R.int(2, 5), c = R.int(2, 5), pic = R.pick(['cookie', 'star', 'apple', 'ladybug', 'cupcake', 'egg', 'strawberry']);
  if (lvl === 2) return number({ ask: `How many ${W.plural(pic)} in all?`, show: { t: 'array', rows: r, cols: c, pic }, answer: r * c, hint: `Each row has ${c}. Count by rows.`, why: `${Array(r).fill(c).join(' + ')} = ${r * c}`, check: ['arr', r, c], sig: `ar${r}${c}${pic}` });
  const good = Array(r).fill(c).join(' + '), bad = uniq([Array(r + 1).fill(c).join(' + '), Array(r).fill(c + 1).join(' + '), `${r} + ${c}`, Array(Math.max(1, r - 1)).fill(c).join(' + ')]).filter((x) => x !== good && x.includes('+') && x.split(' + ').reduce((a, b) => a + +b, 0) !== r * c);
  return { kind: 'choice', ask: 'Which one adds up the rows?', show: { t: 'array', rows: r, cols: c, pic }, options: txt(R.shuffle([good, ...bad.slice(0, 2)])), answer: good, hint: `There are ${r} rows, with ${c} in each row.`, why: `${good} = ${r * c}`, check: ['rows', r, c], sig: `rw${r}${c}${pic}` };
};

const POLY = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
export const FRACTION = { 2: ['halves', 'one half'], 3: ['thirds', 'one third'], 4: ['fourths', 'one fourth'] };
const shapes = (lvl) => {
  const color = R.pick(['coral', 'teal', 'sun', 'grape']);
  if (lvl === 1) {
    const list = ['triangle', 'pentagon', 'hexagon', R.pick(['square', 'rectangle'])], ans = R.pick(list), n = POLY[ans];
    return { kind: 'choice', ask: `Which shape has ${n} sides and ${n} angles?`, options: R.shuffle(list).map((s) => ({ id: s, show: { t: 'shape', name: s, rot: R.pick([0, 12, 340]), color }, say: s })), answer: ans, hint: 'Count the straight sides, one by one.', why: `A ${ans} has ${n} sides and ${n} angles.`, check: ['sides', ans, n], sig: `po${ans}${list[3]}` };
  }
  const n = R.pick([2, 3, 4]), shape = R.pick(['circle', 'rectangle']);
  if (lvl === 2) return { kind: 'choice', ask: 'What are the equal parts called?', show: { t: 'frac', shape, parts: n, shaded: 0, color }, options: R.shuffle(Object.values(FRACTION)).map(([x]) => ({ id: x, text: x, say: x })), answer: FRACTION[n][0], hint: 'Count the equal parts. Two are halves, three are thirds, four are fourths.', why: `${n} equal parts are called ${FRACTION[n][0]}.`, check: ['frac', n], sig: `fr${shape}${n}` };
  if (lvl === 3) return { kind: 'choice', ask: `Which one shows ${FRACTION[n][1]} colored in?`, options: R.shuffle([2, 3, 4]).map((k) => ({ id: String(k), show: { t: 'frac', shape, parts: k, shaded: 1, color }, say: FRACTION[k][1] })), answer: String(n), hint: `${cap(FRACTION[n][1])} is 1 of ${n} equal parts.`, why: `${cap(FRACTION[n][1])} means 1 part out of ${n} equal parts.`, check: ['frac', n], sig: `fs${shape}${n}` };
  const r = R.int(2, 5), c = R.int(2, 5);
  return number({ ask: 'How many small squares cover the rectangle?', show: { t: 'grid', rows: r, cols: c, color }, answer: r * c, hint: `Count one row, then add that number ${r} times.`, why: `${r} rows of ${c} make ${r * c}.`, check: ['arr', r, c], sig: `gr${r}${c}` });
};

const graph = (lvl) => {
  if (lvl === 4) {
    const from = R.int(0, 4), len = R.int(2, 7), pic = R.pick(['pencil', 'crayon']);
    return number({ ask: `How many inches long is the ${pic}?`, show: { t: 'ruler', from, to: from + len, pic }, unit: 'inches', answer: len, hint: from ? `It does not start at 0. Count the jumps from ${from} to ${from + len}.` : 'Look at where it ends.', why: `From ${from} to ${from + len} is ${len} inches.`, check: [from + len, '-', from, len], sig: `ru${from}${len}` });
  }
  const labels = R.sample(R.pick([['apple', 'banana', 'grapes', 'peach', 'pear'], ['dog', 'cat', 'fish', 'rabbit', 'turtle'], ['ball', 'kite', 'drum', 'puzzle', 'teddy']]), lvl === 1 ? 3 : 4), values = R.sample(range(1, 10), labels.length);
  const show = { t: 'bars', labels, values }, [i, j] = R.sample(labels.map((_, k) => k), 2);
  const who = 'Kids voted for a favorite.';
  if (lvl === 1) return number({ ask: `${who} How many picked ${W.plural(labels[i])}?`, show, answer: values[i], hint: `Find the ${labels[i]} bar. Slide across to the number.`, why: `The ${labels[i]} bar reaches ${values[i]}.`, check: ['bar', values[i], i], sig: `g1${values}${i}` });
  const [a, b] = values[i] > values[j] ? [i, j] : [j, i];
  if (lvl === 2) return number({ ask: `${who} How many more picked ${W.plural(labels[a])} than ${W.plural(labels[b])}?`, show, answer: values[a] - values[b], hint: 'Read both bars. Then find the difference.', why: `${values[a]} ${M} ${values[b]} = ${values[a] - values[b]}`, check: ['bardiff', a, b], sig: `g2${values}${i}${j}` });
  return number({ ask: `${who} How many picked ${W.plural(labels[a])} or ${W.plural(labels[b])} altogether?`, show, answer: values[a] + values[b], hint: 'Read both bars, then add them.', why: `${values[a]} + ${values[b]} = ${values[a] + values[b]}`, check: ['barsum', a, b], sig: `g3${values}${i}${j}` });
};

/* ---------- English ---------- */
const vowels = (lvl) => {
  if (lvl === 1) {
    const pairs = R.sample(Object.entries(W.LONG_SHORT), 3);
    return { kind: 'sort', ask: 'Short vowel or long vowel?', say: 'Sort the words. Does the vowel make a short sound, or does it say its own name?', bins: [{ id: 'short', text: 'short, like cat', say: 'short, like cat' }, { id: 'long', text: 'long, like cake', say: 'long, like cake' }], items: R.shuffle(pairs.flatMap(([s, l]) => [{ id: s, text: s, say: s, bin: 'short' }, { id: l, text: l, say: l, bin: 'long' }])), hint: 'A silent e at the end makes the vowel say its own name.', why: pairs.map(([s, l]) => `${s}, ${l}`).join('. ') + '.', check: ['bins'], sig: `vl${pairs[0][0]}${pairs[1][0]}${pairs[2][0]}` };
  }
  if (lvl <= 3) {
    const [w, a, t, b, clue] = R.pick(lvl === 2 ? W.TEAMS1 : W.TEAMS2), all = lvl === 2 ? ['ai', 'ay', 'oa', 'ee'] : ['oi', 'oy', 'ou', 'igh', 'oo'];
    const wrong = R.sample(all.filter((x) => x !== t && !W.TEAM_SOUND_TWINS[t].includes(x)), 2);
    return { kind: 'choice', ask: clue, say: `${clue} The word is ${w}. Which letters are missing?`, hideAsk: `${clue} Which letters are missing?`, show: { t: 'big', text: `${a}__${b}` }, options: txt(R.shuffle([t, ...wrong])), answer: t, hint: `Say the word: ${w}. Which letters make the middle sound?`, why: `${cap(w)} is spelled ${w}.`, check: ['team', a, t, b, w], sig: `vt${w}` };
  }
  const w = R.pick(Object.keys(W.TRICKY));
  return { kind: 'choice', listen: true, noread: true, ask: `Which one spells ${w}?`, hideAsk: 'Listen. Which spelling is right?', options: txt(R.shuffle([w, ...R.sample(W.TRICKY[w], 2)])), answer: w, hint: 'This word does not follow the rules. Which one have you seen in books?', why: `${w} is the right spelling.`, check: ['in', w], sig: `tr${w}` };
};

const parts = (lvl) => {
  if (lvl <= 2) {
    const pool = lvl === 1 ? W.PREFIX : W.SUFFIX, x = R.pick(pool);
    const same = R.sample(pool.filter((y) => y !== x && (y.p || y.s) === (x.p || x.s)), 1), flip = pool.filter((y) => (y.p || y.s) !== (x.p || x.s));
    return { kind: 'choice', ask: `What does ${x.whole} mean?`, show: { t: 'big', text: x.whole }, options: txt(R.shuffle([x.means, same[0].means, R.pick(flip).means])), answer: x.means, hint: { un: 'un- means not.', re: 're- means again.', ful: '-ful means full of.', less: '-less means without.' }[x.p || x.s], why: `${cap(x.whole)} means ${x.means}.`, check: ['in', x.means], sig: `pt${x.whole}` };
  }
  const x = R.pick(R.chance(0.5) ? W.PREFIX : W.SUFFIX), other = x.p ? (x.p === 'un' ? 're' : 'un') : x.s === 'ful' ? 'less' : 'ful', part = x.p || x.s;
  const decoy = R.pick((x.p ? W.PREFIX : W.SUFFIX).filter((y) => y.base !== x.base)).base;
  return { kind: 'tiles', ask: `Build a word that means "${x.means}".`, tiles: R.scramble([part, x.base, other, ...(lvl === 4 ? [decoy] : [])]), answer: x.p ? [part, x.base] : [x.base, part], join: '', hint: { un: 'un- means not.', re: 're- means again.', ful: '-ful means full of.', less: '-less means without.' }[part], why: `${x.p ? `${part} + ${x.base}` : `${x.base} + ${part}`} = ${x.whole}`, check: ['join', x.whole], sig: `pb${x.whole}` };
};

const blank = (s, w) => s.replace('___', w);
const grammar = (lvl) => {
  if (lvl === 1) { const w = R.pick(Object.keys(W.IRREG_PLURAL)), p = W.IRREG_PLURAL[w]; return { kind: 'choice', ask: `One ${w}, two ___.`, say: `One ${w}, two what?`, options: txt(R.shuffle([p, ...W.IRREG_WRONG[w]])), answer: p, hint: 'This word changes in its own way. It does not just add s.', why: `One ${w}, two ${p}.`, check: ['in', p], sig: `ip${w}` }; }
  if (lvl === 2) { const v = R.pick(Object.keys(W.IRREG_PAST)), [p, a, b, s] = W.IRREG_PAST[v]; return { kind: 'choice', ask: s, say: s.replace('___', 'blank'), sub: `Use a form of "${v}".`, options: txt(R.shuffle([p, a, b])), answer: p, hint: 'It already happened. This word changes in its own way.', why: blank(s, p), check: ['in', p], sig: `pv${v}` }; }
  if (lvl === 3) {
    if (R.chance(0.5)) { const [s, a] = R.pick(W.REFLEXIVE), wrong = R.sample(['myself', 'yourself', 'herself', 'himself', 'ourselves', 'themselves', 'itself'].filter((x) => x !== a && !(a === 'yourself' && x === 'himself') && !(a === 'itself' && /^h/.test(x))), 2); return { kind: 'choice', ask: s, say: s.replace('___', 'blank'), options: txt(R.shuffle([a, ...wrong])), answer: a, hint: 'Who is the sentence about? The word should match.', why: blank(s, a), check: ['in', a], sig: `rf${a}` }; }
    const [s, a, wrong] = R.pick(W.COLLECTIVE);
    return { kind: 'choice', ask: s, say: s.replace('___', 'blank'), sub: 'Which word names the group?', options: txt(R.shuffle([a, ...wrong])), answer: a, hint: 'Say each one out loud. Which have you heard before?', why: blank(s, a), check: ['in', a], sig: `cl${a}` };
  }
  const [s, a, w] = R.pick(W.ADJ_ADV);
  return { kind: 'choice', ask: s, say: s.replace('___', 'blank'), options: txt(R.shuffle([a, w])), answer: a, hint: 'If it tells how something is done, it often ends in -ly. If it tells about a person or thing, it does not.', why: blank(s, a), check: ['in', a], sig: `aa${s}` };
};

const marks = (lvl) => {
  const keys = Object.keys(W.CONTRACTIONS);
  if (lvl === 1) { const c = R.pick(keys), wrong = R.sample(keys.filter((k) => k !== c && W.CONTRACTIONS[k] !== W.CONTRACTIONS[c]), 2); return { kind: 'choice', ask: `Which is the short way to say "${W.CONTRACTIONS[c]}"?`, options: txt(R.shuffle([c, ...wrong])), answer: c, hint: 'The little mark takes the place of missing letters.', why: `${W.CONTRACTIONS[c]} = ${c}`, check: ['contr', c], sig: `ct${c}` }; }
  if (lvl === 2) { const c = R.pick(keys), wrong = R.sample(keys.filter((k) => k !== c).map((k) => W.CONTRACTIONS[k]).filter((x) => x !== W.CONTRACTIONS[c]), 2); return { kind: 'choice', ask: `What two words make "${c}"?`, options: txt(R.shuffle([W.CONTRACTIONS[c], ...wrong])), answer: W.CONTRACTIONS[c], hint: 'Put back the letters that the mark replaced.', why: `${c} = ${W.CONTRACTIONS[c]}`, check: ['contr', c], sig: `cx${c}` }; }
  if (lvl === 3) { const [m, a, b, c] = R.pick(W.POSSESSIVE); return { kind: 'choice', ask: `Which one means ${m}?`, options: txt(R.shuffle([a, b, c])), answer: a, noread: true, hint: "Add 's to the owner.", why: `${cap(m)} is ${a}.`, check: ['in', a], sig: `ps${a}` }; }
  const [a, b, c] = R.pick(W.CAPITALS); return { kind: 'choice', stack: true, noread: true, ask: 'Which sentence has the right capital letters?', options: txt(R.shuffle([a, b, c])), answer: a, hint: 'Capitals go on the first word, names of places, days and holidays.', why: a, check: ['in', a], sig: `cp${a}` };
};

const compound = (lvl) => {
  const list = lvl === 1 ? W.COMPOUNDS.filter(([a, b]) => W.COMPOUND_PICS[a + b]) : W.COMPOUNDS, [a, b, clue] = R.pick(list), pic = W.COMPOUND_PICS[a + b];
  const used = new Set([a, b]), whole = new Set(W.COMPOUNDS.map(([x, y]) => x + y)), decoys = [];
  for (const [x, y] of R.shuffle(W.COMPOUNDS)) for (const z of R.shuffle([x, y])) if (decoys.length < (lvl === 1 ? 1 : 2) && !used.has(z) && !whole.has(a + z) && !whole.has(z + b)) { decoys.push(z); used.add(z); }
  return { kind: 'tiles', ask: lvl === 1 ? 'Put two words together to name the picture.' : clue, sub: lvl === 1 ? null : 'Put two words together.', show: lvl === 1 ? { t: 'word', pic } : null, tiles: R.scramble([a, b, ...decoys]), answer: [a, b], join: '', hint: lvl === 1 ? clue : `The first word is ${a}.`, why: `${a} + ${b} = ${a + b}`, check: ['join', a + b], sig: `cm${lvl}${a}${b}` };
};

const sentence = (lvl) => {
  const s = R.pick(W.SENTENCES[lvl - 1]), w = s.split(' ');
  return { kind: 'tiles', ask: 'Put the words in order to make a sentence.', tiles: R.scramble(w), answer: w, join: ' ', words: true, hint: `Look for the capital letter first and the end mark last. It starts with "${w[0]}".`, why: s, check: ['sent', s], sig: `se${s}` };
};

const power = (lvl) => {
  if (lvl <= 2) {
    const pool = lvl === 1 ? W.SYNONYMS : W.ANTONYMS, pair = R.pick(pool), [w, m] = lvl === 1 ? R.shuffle(pair) : pair, wrong = R.sample(pool.filter((p) => p !== pair).flat().filter((x) => ![w, m].includes(x) && !related(x, m) && !related(x, w)), 3);
    return { kind: 'choice', ask: lvl === 1 ? `Which word means almost the same as ${w}?` : `Which word is the opposite of ${w}?`, options: txt(R.shuffle([m, ...wrong])), answer: m, hint: lvl === 1 ? `Try it in a sentence in place of ${w}.` : `If something is not ${w}, it might be...`, why: lvl === 1 ? `${cap(w)} and ${m} mean almost the same thing.` : `${cap(w)} is the opposite of ${m}.`, check: [lvl === 1 ? 'syn' : 'ant', w, m, ...wrong], sig: `wp${lvl}${w}` };
  }
  if (lvl === 3) { const s = R.pick(W.SHADES); return { kind: 'tiles', ask: 'Put the words in order, from weakest to strongest.', tiles: R.scramble(s), answer: s, join: ', ', hint: `Start with ${s[0]}.`, why: s.join(', '), check: ['shade', ...s], sig: `sh${s[0]}` }; }
  const [q, a, wrong] = R.pick(W.CONTEXT); return { kind: 'choice', ask: q, options: txt(R.shuffle([a, ...wrong])), answer: a, hint: 'Read the sentence again. What clue does it give?', why: `Here it means ${a}.`, check: ['in', a], sig: `cx${a}` };
};
const CLOSE = [['big', 'large'], ['small', 'tiny'], ['sleepy', 'tired'], ['silent', 'quiet'], ['quiet', 'noisy'], ['mad', 'angry'], ['finish', 'end'], ['brave', 'strong'], ['afraid', 'weak', 'scared'], ['heavy', 'strong'], ['fast', 'quick'], ['start', 'begin'], ['empty', 'light'], ['wide', 'deep'], ['narrow', 'shallow'], ['full', 'heavy']];
function related(a, b) { return CLOSE.some((c) => c.includes(a) && c.includes(b)); }

const reading = (lvl) => {
  const p = passage(), q = p.questions[Math.min(lvl, 3) - 1], pick = R.pick(q);
  return { kind: 'choice', stack: true, ask: pick.q, show: { t: 'passage', title: p.title, lines: p.lines, pic: p.pic }, options: txt(R.shuffle([pick.a, ...pick.wrong])), answer: pick.a, hint: pick.hint || 'Look back in the story. The answer is in there.', why: pick.why || pick.a, check: ['read', pick.a], sig: `rd${p.sig}${pick.q}` };
};

export const spellQ = (w) => ({ kind: 'spell', ask: 'Spell the word you hear.', say: `Spell the word: ${w}.`, listen: true, answer: w, hint: `It has ${w.length} letters. It starts with ${w[0].toUpperCase()}.`, why: `${w} is spelled ${[...w].join(', ').toUpperCase()}.`, check: ['spell', w], sig: `sp${w}` });
let family = [];
export const setFamilyWords = (list) => { family = list; };
export const familyWords = () => family;
const spelling = (lvl) => spellQ(family.length && R.chance(0.5) ? R.pick(family) : R.pick(W.SPELL[lvl - 1]));

export const G2_SKILLS = [
  { id: 'g-facts', subject: 'math', icon: 'rocket', name: 'Fast facts', std: '2.OA.2', levels: ['Facts within 10', 'Adding within 20', 'Subtracting within 20', 'Missing numbers within 20'], make: facts },
  { id: 'g-add', subject: 'math', icon: 'abacus', name: 'Big adding and subtracting', std: '2.NBT.5, 2.NBT.7', levels: ['Adds and subtracts tens', 'Two digits, no trading', 'Adds with a new ten', 'Subtracts by trading a ten', 'Three digits'], make: twoDigit },
  { id: 'g-place', subject: 'math', icon: 'brick', name: 'Hundreds, tens and ones', std: '2.NBT.1, 2.NBT.3', levels: ['Builds two-digit numbers', 'Builds three-digit numbers', 'What a digit is worth', 'Expanded form and number names'], make: place },
  { id: 'g-compare', subject: 'math', icon: 'crocodile', name: 'Greater, less, equal', std: '2.NBT.4', levels: ['Two-digit numbers', 'Three-digit numbers', 'Close three-digit numbers', 'Puts four numbers in order'], make: compare },
  { id: 'g-skip', subject: 'math', icon: 'kangaroo', name: 'Skip counting', std: '2.NBT.2, 2.NBT.8', levels: ['By 5s and 10s', 'By 5s and 100s, bigger numbers', '10 or 100 more or less', 'By 5s and 10s past 100'], make: skip },
  { id: 'g-time', subject: 'math', icon: 'clock', name: 'Telling time', std: '2.MD.7', levels: ['Hour and half hour', 'Quarter hours', 'To 5 minutes', 'Sets the clock', 'a.m. and p.m.'], make: time },
  { id: 'g-money', subject: 'math', icon: 'coin', name: 'Money', std: '2.MD.8', levels: ['Dimes and pennies', 'Mixed coins', 'Pays the exact amount', 'Dollar problems'], make: money },
  { id: 'g-story', subject: 'math', icon: 'detective', name: 'Number stories', std: '2.OA.1, 2.MD.5', levels: ['One step, within 20', 'One step, within 100', 'How many more or fewer', 'Two steps'], make: story },
  { id: 'g-groups', subject: 'math', icon: 'egg', name: 'Even, odd and rows', std: '2.OA.3, 2.OA.4', levels: ['Sorts even and odd', 'Counts rows', 'Rows as adding', 'Doubles'], make: groups },
  { id: 'g-shape', subject: 'math', icon: 'pizza', name: 'Shapes and fractions', std: '2.G.1, 2.G.2, 2.G.3', levels: ['Shapes by their sides', 'Halves, thirds, fourths', 'Finds one part of a whole', 'Covers a rectangle with squares'], make: shapes },
  { id: 'g-graph', subject: 'math', icon: 'chart', name: 'Graphs and rulers', std: '2.MD.1, 2.MD.10', levels: ['Reads a bar graph', 'How many more on a graph', 'Adds from a graph', 'Measures with a ruler'], make: graph },
  { id: 'g-vowels', subject: 'english', icon: 'trumpet', name: 'Vowel sounds', std: 'RF.2.3a, RF.2.3b, RF.2.3f', levels: ['Short and long vowels', 'ai, ay, oa, ee', 'oi, oy, ou, oo, igh', 'Words that break the rules'], make: vowels },
  { id: 'g-parts', subject: 'english', icon: 'puzzle', name: 'Word parts', std: 'RF.2.3d, L.2.4b', levels: ['un- and re-', '-ful and -less', 'Builds words from parts', 'Builds with extra parts'], make: parts },
  { id: 'g-grammar', subject: 'english', icon: 'mouse', name: 'Word changes', std: 'L.2.1a to L.2.1e', levels: ['Special plurals', 'Special past tense', 'Myself, ourselves and group words', 'slow or slowly'], make: grammar },
  { id: 'g-marks', subject: 'english', icon: 'pencil', name: 'Marks and capitals', std: 'L.2.2a, L.2.2c', levels: ['Makes contractions', 'Opens up contractions', 'Who owns it', 'Capital letters'], make: marks },
  { id: 'g-compound', subject: 'english', icon: 'butterfly', name: 'Two-part words', std: 'L.2.4d', levels: ['Names the picture', 'Solves the clue'], make: compound },
  { id: 'g-sentence', subject: 'english', icon: 'train', name: 'Sentence builder', std: 'L.2.1f', levels: ['Short sentences', 'Longer sentences', 'Joined sentences'], make: sentence },
  { id: 'g-power', subject: 'english', icon: 'light-bulb', name: 'Word power', std: 'L.2.4a, L.2.5b', levels: ['Words that mean the same', 'Opposites', 'Weakest to strongest', 'Clues in a sentence'], make: power },
  { id: 'g-read', subject: 'english', icon: 'books', name: 'Read and find out', std: 'RL.2.1, RF.2.4', levels: ['Finds who and what', 'Finds where and when', 'Explains why'], make: reading },
  { id: 'g-spell', subject: 'english', icon: 'bee', name: 'Spelling', std: 'L.2.2d', levels: ['Short vowel words', 'Long vowel words', 'Endings and two-part words', 'Words to remember'], make: spelling },
];
