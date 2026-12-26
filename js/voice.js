// Reading aloud, and small sound effects made on the spot.
// The app's own recorded voice reads everything the app can say. Words a grown-up types in are read by one of the computer's voices.
import { settings } from './engine.js';
import { clips, fileOf, speakable } from './lines.js';

const synth = globalThis.speechSynthesis;
let voices = [], token = 0, ctx, playing = [];
const refresh = () => { voices = synth ? synth.getVoices().filter((v) => /^en/i.test(v.lang)) : []; };
if (synth) { refresh(); synth.addEventListener?.('voiceschanged', refresh); }
export const listVoices = () => { refresh(); return voices; };

/* ---- Recorded clips ---- */
const DIR = new URL('../voice/', import.meta.url), RECORDED_RATE = 0.9, cache = new Map();
let have = null;
const ready = (async () => { try { const r = await fetch(new URL('list.txt', DIR)); have = new Set(r.ok ? (await r.text()).match(/[a-z0-9]{8}/g) : []); } catch { have = new Set(); } })();
export const hasVoice = () => !have || have.size > 0 || listVoices().length > 0;

// iPhones treat page sound like a ringtone, so the silent switch mutes it. Ask to be treated like music instead.
const session = globalThis.navigator?.audioSession, oldPhone = !session && /iP(hone|ad|od)|Macintosh.*Mobile/.test(globalThis.navigator?.userAgent || '');
let quiet; // older iPhones have no such setting, but a silent sound file playing in the page does the same
function likeMusic() {
  try { if (session && session.type !== 'playback') session.type = 'playback'; } catch { /* not allowed here */ }
  if (!oldPhone) return;
  if (!quiet) { const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (at, t) => [...t].forEach((c, i) => (b[at + i] = c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); quiet = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); quiet.loop = true; }
  if (quiet.paused) quiet.play()?.catch(() => {});
}
function audio() {
  try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume()?.catch?.(() => {}); } catch { /* no audio here */ }
  return ctx;
}
// Browsers only allow sound after a tap or a key. Phones count the end of a tap, not its start, so listen for both.
const wake = () => { likeMusic(); audio(); };
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) globalThis.addEventListener?.(ev, wake, { capture: true, passive: true });
// A call, the lock screen or another app stops the sound, so start it again on the way back.
globalThis.document?.addEventListener?.('visibilitychange', () => { if (document.hidden) quiet?.pause(); else if (ctx) audio(); });
// Waits a moment for the sound to be awake.
async function awake() { for (let i = 0; i < 12 && audio()?.state !== 'running'; i++) await new Promise((go) => setTimeout(go, 50)); return ctx?.state === 'running'; }

function load(name) {
  const old = cache.get(name); if (old) return old;
  const job = (async () => {
    const r = await fetch(new URL(`${name}.mp3`, DIR)); if (!r.ok) throw new Error('no clip');
    const bytes = await r.arrayBuffer(), buf = await new Promise((ok, no) => audio().decodeAudioData(bytes, ok, no)), x = buf.getChannelData(0);
    let a = 0, b = x.length; while (a < b && Math.abs(x[a]) < 0.002) a++; while (b > a && Math.abs(x[b - 1]) < 0.002) b--; // drop the silence the file format adds
    return { x: x.subarray(a, b), sr: buf.sampleRate };
  })().catch(() => { cache.delete(name); return null; });
  cache.set(name, job); if (cache.size > 400) cache.delete(cache.keys().next().value);
  return job;
}
const mine = (line) => { const list = clips(line).map((c) => ({ ...c, file: fileOf(c.key) })); return !settings().voice && list.length && have?.size && list.every((c) => have.has(c.file)) ? list : null; };
// Fetch lines that are likely to be needed soon, so they play at once.
export async function warm(lines) { if (!audio()) return; await ready; for (const l of lines) if (l) mine(l)?.forEach((c) => load(c.file)); }

// Slower or faster without changing how high the voice is.
export function stretch(x, f, sr) {
  const w = Math.round(sr * 0.03) & ~1, hop = w / 2, seek = Math.round(sr * 0.008), n = Math.ceil(x.length / f), out = new Float32Array(n + w), src = new Float32Array(x.length + w * 2 + seek); src.set(x);
  for (let k = 0, prev = 0; k * hop < n; k++) {
    const want = Math.min(x.length, Math.round(k * hop * f)); let at = want;
    if (k) { let top = -Infinity; for (let p = Math.max(0, want - seek); p <= want + seek; p += 2) { let s = 0; for (let i = 0; i < hop; i += 4) s += src[p + i] * src[prev + hop + i]; if (s > top) { top = s; at = p; } } }
    for (let i = 0; i < w; i++) out[k * hop + i] += src[at + i] * (k === 0 && i < hop ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / w));
    prev = at;
  }
  return out.subarray(0, n);
}

// Plays one line. Resolves true when it reached the end, null when the clips could not be used.
async function playLine(list, line, f, me, onWord) {
  const got = await Promise.all(list.map((c) => load(c.file)));
  if (me !== token) return false; if (got.some((g) => !g?.x.length)) return null;
  const on = await awake(); if (me !== token) return false; if (!on) return null;
  const c = audio(), start = c.currentTime + 0.03, marks = []; let t = start, last;
  got.forEach((g, i) => {
    const x = Math.abs(f - 1) < 0.04 ? g.x : stretch(g.x, f, g.sr), buf = c.createBuffer(1, x.length, g.sr); buf.copyToChannel(x, 0);
    const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.start(t); playing.push(s); last = s;
    marks.push({ t: t - start, len: buf.duration, size: String(list[i].text).length + 1 }); t += buf.duration + (list[i].gap || 0) / f;
  });
  const timers = [];
  if (onWord) {
    const all = marks.reduce((a, m) => a + m.size, 0);
    for (const m of line.matchAll(/\S+/g)) { let pos = (m.index / line.length) * all, k = 0; while (k < marks.length - 1 && pos >= marks[k].size) pos -= marks[k++].size; timers.push(setTimeout(() => me === token && onWord(m.index), (marks[k].t + marks[k].len * Math.min(1, pos / marks[k].size)) * 1000 + 30)); }
  }
  await new Promise((done) => { last.onended = done; timers.push(setTimeout(done, (t - start) * 1000 + 1500)); }); // the timer covers a sleeping sound system
  timers.forEach(clearTimeout); return me === token;
}

/* ---- The computer's own voices ---- */
function best() {
  refresh();
  const set = settings().voice, picked = voices.find((v) => v.name === set);
  if (picked) return picked;
  const score = (v) => (v.localService ? 8 : 0) + (/US/i.test(v.lang) ? 4 : 0) + (/natural|enhanced|premium/i.test(v.name) ? 6 : 0) + (/samantha|ava|allison|aria|jenny|zira/i.test(v.name) ? 3 : 0) - (/compact|espeak|novelty|bad news|bells|boing|bubbles|cellos|jester|organ|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name) ? 9 : 0);
  return [...voices].sort((a, b) => score(b) - score(a))[0];
}
function computerLine(line, rate, me, onWord) {
  if (!synth) return Promise.resolve(false);
  return new Promise((done) => {
    const text = speakable(line), u = new SpeechSynthesisUtterance(text), v = best(); let ended = false;
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate; u.pitch = 1.05;
    const next = () => { if (ended) return; ended = true; clearTimeout(guard); done(me === token); };
    u.onend = next; u.onerror = next;
    if (onWord) u.onboundary = (e) => { if (me === token && (!e.name || e.name === 'word')) onWord(e.charIndex); };
    const guard = setTimeout(next, 4000 + text.length * 160); // some browsers never report the end
    synth.speak(u);
  });
}

export function hush() { token++; if (synth) synth.cancel(); playing.forEach((s) => { try { s.stop(); } catch { /* already over */ } }); playing = []; }
// Speaks one or more lines in order. onWord gets the character position inside line i.
export async function speak(lines, { onLine, onWord, rate } = {}) {
  hush(); const me = token, list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean).map(String);
  if (!list.length) return false;
  audio(); await ready; if (me !== token) return false;
  warm(list); const speed = rate || settings().rate;
  for (let i = 0; i < list.length; i++) {
    if (i) await new Promise((r) => setTimeout(r, 240)); if (me !== token) return false;
    const own = ctx && mine(list[i]), word = onWord && ((c) => onWord(i, c)); onLine?.(i);
    const ok = own ? await playLine(own, list[i], speed / RECORDED_RATE, me, word) : null;
    if (ok === null) await computerLine(list[i], speed, me, word);
    if (me !== token) return false;
  }
  return true;
}

// For anything the app says on its own. Quiet when a grown-up has turned reading aloud off.
export const aloud = (lines, opts) => (settings().readAloud ? speak(lines, opts) : Promise.resolve(false));

function tone(freq, at, len, type = 'triangle', vol = 0.16, to) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.03);
}
const FX = {
  tap: () => tone(520, 0, 0.07, 'sine', 0.1), right: () => { tone(660, 0, 0.13); tone(880, 0.1, 0.2); }, wrong: () => tone(300, 0, 0.18, 'sine', 0.1, 240),
  count: (n = 1) => tone(330 * 2 ** (((n - 1) % 12) / 12), 0, 0.14), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.26)), pop: () => tone(700, 0, 0.09, 'sine', 0.16, 1300), zap: () => tone(1200, 0, 0.16, 'sawtooth', 0.05, 260), launch: () => tone(90, 0, 1.3, 'sawtooth', 0.09, 520), pick: () => tone(440, 0, 0.06, 'sine', 0.09),
};
export function sfx(name, arg) {
  if (!settings().sound) return;
  try { if (audio()) FX[name](arg); } catch { /* no audio here */ }
}
