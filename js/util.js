// Small helpers. Everything random goes through R so tests can seed it.
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let next = Math.random;
export const R = {
  seed(n) { next = n == null ? Math.random : mulberry(n); },
  float: () => next(),
  int: (a, b) => a + Math.floor(next() * (b - a + 1)),
  chance: (p) => next() < p,
  pick: (list) => list[Math.floor(next() * list.length)],
  shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  sample(list, n) { return R.shuffle(list).slice(0, n); },
  // Shuffle, but never hand back the original order (when another order exists).
  scramble(list) {
    const same = (x) => x.every((v, i) => v === list[i]);
    for (let i = 0; i < 40; i++) { const s = R.shuffle(list); if (!same(s)) return s; }
    return R.shuffle(list);
  },
};

export const uniq = (list) => [...new Set(list)];
// "a" or "an", by how the word sounds.
export const an = (w) => (/^[aeiou]/i.test(w) && !/^(uni|ufo)/i.test(w) ? 'an ' : 'a ') + w;
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const range = (a, b, step = 1) => { const o = []; for (let i = a; i <= b; i += step) o.push(i); return o; };

// Build an element. Text always goes in as text, never as markup.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'html') el.innerHTML = v; // only ever our own drawings
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid);
  return el;
}

export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Number options near the answer: always distinct, always inside [min, max].
export function near(ans, { n = 4, min = 0, max = Infinity, steps = [1, 2, 3] } = {}) {
  const pool = [];
  for (const s of steps) for (const v of [ans - s, ans + s]) if (v >= min && v <= max && v !== ans) pool.push(v);
  const out = R.sample(uniq(pool), n - 1);
  for (let d = 1; out.length < n - 1; d++) for (const v of [ans + d, ans - d]) {
    if (out.length < n - 1 && v >= min && v <= max && v !== ans && !out.includes(v)) out.push(v);
  }
  return R.shuffle([ans, ...out]);
}
