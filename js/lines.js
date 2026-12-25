// Turns anything the app says into the names of recorded clips. The recorder in tools/voice uses this same file,
// so what gets recorded is exactly what gets asked for.
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = ' _ twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const small = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10) + 1] + (n % 10 ? '-' + ONES[n % 10] : ''));
const clock = (_, h, m) => `${small(+h)} ${+m === 0 ? "o'clock" : +m < 10 ? 'oh ' + small(+m) : small(+m)}`;

// Say it the way a teacher would: no symbols read as nonsense.
export const speakable = (t) => String(t).replace(/[’‘]/g, "'").replace(/[“”"]/g, '').replace(/___+/g, 'blank').replace(/_/g, ' blank ')
  .replace(/\bMrs\. /g, 'Missus ').replace(/\bMr\. /g, 'Mister ').replace(/, Inc\./g, ' Inc').replace(/\ba\.m\./gi, 'A M').replace(/\bp\.m\./gi, 'P M')
  .replace(/\b(\d{1,2}):(\d\d)\b/g, clock).replace(/\$(\d+) bill/g, '$1 dollar bill').replace(/\$1\b/g, '1 dollar').replace(/\$(\d+)/g, '$1 dollars')
  .replace(/\b(2|5|10|100)s\b/g, (_, n) => ({ 2: 'twos', 5: 'fives', 10: 'tens', 100: 'hundreds' })[n])
  .replace(/−/g, ' minus ').replace(/\s\+\s/g, ' plus ').replace(/\s=\s\?/g, ' equals what?').replace(/\s=\s/g, ' equals ').replace(/(\d+)¢/g, '$1 cents')
  .replace(/\bun-/g, 'un').replace(/\bre-/g, 'ree').replace(/(^|\s)-(ful|less|ly)\b/g, '$1$2').replace(/\.\.\.|…/g, '.').replace(/\s+/g, ' ').trim();

export const sentences = (t) => (speakable(t).match(/[^.!?]+[.!?]*/g) || []).map((s) => s.trim()).filter((s) => /[a-z0-9]/i.test(s));
const KIDS = /\b(Maya|Leo|Ava|Sam|Zoe|Omar|Nina|Theo|Ruby|Kai)\b/;

// One sentence becomes one clip, or several where the numbers or names change too much to record every mix.
// {key, text, gap}: gap is the pause after it, in seconds. '#12' is a number inside a sentence, '#12.' one at the end.
export function pieces(sentence) {
  let s = sentence; if (!/[.!?]$/.test(s)) s = s.replace(/[,;:]$/, '') + '.';
  const end = s.at(-1), body = s.replace(/[.!?]+$/, ''), items = body.split(/[,;] /);
  const num = (n, last) => ({ key: `#${n}${last ? '.' : ''}`, text: n });
  if (/^\d+$/.test(body)) return [num(body, true)];
  // Lists such as "1, 2, 3, and then?" or "C, U, P."
  if (items.length > 1 && items.every((x) => x.split(' ').length <= 2) && !/^like /.test(items[1])) return items.map((x, i) => { const last = i === items.length - 1; return { ...(/^\d+$/.test(x) ? num(x, last) : { key: (x + (last ? end : ',')).toLowerCase(), text: x + (last ? end : ',') }), gap: last ? 0 : 0.13 }; });
  const ns = body.match(/\d+/g) || [];
  if (ns.some((n) => +n > 20) || (/^(Compare|What is) /i.test(body) && ns.length > 1 && ns.every((n) => +n > 10)) || (ns.length && KIDS.test(body)) || (ns.length && /cents for|ribbon|jar|table|dollar|has \d+ (tens?|hundreds?)/.test(body))) {
    const out = [], bits = s.split(/(\d+)/);
    bits.forEach((b, i) => {
      if (i % 2) { const rest = bits.slice(i + 1).join(''); out.push(num(b, /^[.!?]*$/.test(rest))); return; }
      const t = b.trim(); if (!/[a-z]/i.test(t)) return;
      const first = i === 0, last = i === bits.length - 1; out.push({ key: `${first ? '' : '|'}${t}${last ? '' : '|'}`.toLowerCase(), text: t, gap: /,$/.test(t) ? 0.1 : 0 });
    });
    return out;
  }
  return [{ key: s.toLowerCase(), text: s }];
}
export function clips(text) {
  const list = sentences(text).map(pieces);
  list.forEach((p, i) => { p.at(-1).gap = i === list.length - 1 ? 0 : 0.28; });
  return list.flat();
}
// A short, steady file name for a clip.
export function fileOf(key) { let a = 0x811c9dc5, b = 0x1b873593; for (const c of key) { const x = c.codePointAt(0); a = Math.imul(a ^ x, 0x01000193); b = Math.imul(b ^ x, 0x85ebca6b) ^ (b >>> 13); } return ((a >>> 0) * 1048576 + ((b >>> 0) & 0xfffff)).toString(36).padStart(10, '0').slice(-8); }
