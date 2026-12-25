// Remembers progress on this computer only, and decides what to ask next.
import { R, localDay } from './util.js';
import { K_SKILLS } from './skills-k.js';
import { G2_SKILLS, setFamilyWords } from './skills-g2.js';
import { setFamilyQuiz } from './movies.js';

const KEY = 'acorn-and-comet-v1';
export const SKILLS = { k: K_SKILLS, g2: G2_SKILLS };
export const ALL = Object.fromEntries([...K_SKILLS, ...G2_SKILLS].map((s) => [s.id, s]));

const freshPath = () => ({ name: '', skills: {}, missed: [], days: {}, stickers: [], scene: [], recent: [], rounds: 0 });
const fresh = () => ({ v: 2, k: freshPath(), g2: freshPath(), settings: { voice: '', rate: 0.9, sound: true, readAloud: true, breakMin: 20, words: [], quiz: [] } });
let state = fresh(), storageWorks = true;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = merge(JSON.parse(raw));
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { storageWorks = false; }
  applyFamily();
}
// Accept only what we expect, so an old or broken save can't stop the app.
export function merge(raw) {
  const f = fresh(), obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), arr = (x) => (Array.isArray(x) ? x : []);
  for (const p of ['k', 'g2']) {
    const r = obj(obj(raw)[p]), t = f[p];
    t.name = String(r.name || '').slice(0, 24); t.rounds = Number(r.rounds) || 0;
    t.missed = arr(r.missed).filter((m) => m && ALL[m.skill]).slice(-60); t.days = obj(r.days);
    t.stickers = arr(r.stickers).filter((s) => typeof s === 'string'); t.scene = arr(r.scene).filter((s) => s && typeof s.p === 'string'); t.recent = arr(r.recent).slice(-80);
    for (const s of SKILLS[p]) { const o = obj(r.skills)[s.id]; if (o) t.skills[s.id] = { lvl: Math.min(s.levels.length, Math.max(1, Number(o.lvl) || 1)), run: Number(o.run) || 0, hist: arr(o.hist).slice(-40), last: Number(o.last) || 0, done: !!o.done }; }
  }
  const s = obj(obj(raw).settings), d = f.settings;
  for (const k of Object.keys(d)) if (typeof s[k] === typeof d[k] && !Array.isArray(d[k])) d[k] = s[k];
  if (obj(raw).v !== 2) d.voice = ''; // saves from before the app had its own voice
  d.words = cleanWords(arr(s.words).join(' ')); d.quiz = arr(s.quiz).filter((q) => q && q.q && q.a && arr(q.wrong).length).slice(0, 60);
  return f;
}
export const cleanWords = (text) => [...new Set(String(text).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 1 && w.length < 13))].slice(0, 40);
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { storageWorks = false; } }
export const canSave = () => storageWorks;
export const settings = () => state.settings;
export const path = (p) => state[p];
export function applyFamily() { setFamilyWords(state.settings.words); setFamilyQuiz(state.settings.quiz); }
export function reset(p) { state[p] = { ...freshPath(), name: state[p].name }; save(); }
export const exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(state))));
export function importCode(code) { const raw = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!raw || !raw.k || !raw.g2) throw new Error('not a save'); state = merge(raw); applyFamily(); save(); }

export function skillState(p, id) { return (state[p].skills[id] ||= { lvl: 1, run: 0, hist: [], last: 0, done: false }); }

// Up after 4 first-try answers in a row at this level. Down after 3 misses in the last 5.
export function record(p, id, ok, now = Date.now()) {
  const s = skillState(p, id), max = ALL[id].levels.length;
  s.hist.push({ t: now, ok: ok ? 1 : 0, l: s.lvl }); s.hist = s.hist.slice(-40); s.last = now;
  s.run = ok ? s.run + 1 : 0;
  const at = s.hist.filter((h) => h.l === s.lvl).slice(-5);
  let moved = 0;
  if (s.run >= 4) { if (s.lvl < max) { s.lvl++; moved = 1; s.done = false; } else s.done = true; s.run = 0; }
  else if (!ok && at.filter((h) => !h.ok).length >= 3) { s.done = false; if (s.lvl > 1) { s.lvl--; moved = -1; s.hist.push({ t: now, ok: 1, l: 0 }); } }
  return moved;
}
export const strength = (p, id) => { const s = state[p].skills[id]; if (!s || !s.hist.length) return null; const h = s.hist.filter((x) => x.l).slice(-10); return h.length ? h.reduce((a, x) => a + x.ok, 0) / h.length : null; };

export function today(p) { return (state[p].days[localDay()] ||= { sec: 0, q: 0, ok: 0 }); }
export function logAnswer(p, ok) { const d = today(p); d.q++; if (ok) d.ok++; save(); }
export function logMiss(p, skill, q, picked) { state[p].missed.push({ t: Date.now(), skill, ask: q.ask, picked: String(picked), right: typeof q.answer === 'object' ? q.why : String(q.answer) }); state[p].missed = state[p].missed.slice(-60); }

// A new question for a skill, skipping ones seen lately.
export function makeQuestion(p, id, lvl = skillState(p, id).lvl) {
  const seen = state[p].recent; let q, age = Infinity;
  for (let i = 0; i < 30 && age >= 0; i++) { const c = ALL[id].make(lvl), a = seen.lastIndexOf(c.sig); if (a < age) { q = c; age = a; } } // the one seen longest ago
  seen.push(q.sig); if (seen.length > 80) seen.shift();
  return Object.assign(q, { skill: id, level: lvl });
}

// The daily mix: weak and not-seen-lately skills come up more, math and English take turns.
export function planMix(p, n, now = Date.now()) {
  const weigh = (s) => {
    const st = state[p].skills[s.id]; if (!st || !st.hist.length) return 2.2;
    const str = strength(p, s.id) ?? 0.5, days = Math.min(6, (now - st.last) / 864e5);
    return 0.6 + (1 - str) * 3 + days * 0.35 - (st.done ? 0.3 : 0);
  };
  const out = [], start = R.chance(0.5) ? 0 : 1;
  for (let i = 0; i < n; i++) {
    const pool = SKILLS[p].filter((s) => s.subject === ((i + start) % 2 ? 'math' : 'english') && !out.includes(s.id));
    let r = R.float() * pool.reduce((a, s) => a + weigh(s), 0); const hit = pool.find((s) => (r -= weigh(s)) <= 0) || pool[pool.length - 1];
    out.push(hit.id);
  }
  return out;
}
