// Reading aloud (the browser's own voices) and small sound effects made on the spot.
import { settings } from './engine.js';

const synth = globalThis.speechSynthesis;
let voices = [], token = 0;
const refresh = () => { voices = synth ? synth.getVoices().filter((v) => /^en/i.test(v.lang)) : []; };
if (synth) { refresh(); synth.addEventListener?.('voiceschanged', refresh); }
export const listVoices = () => { refresh(); return voices; };
export const hasVoice = () => !!synth && listVoices().length > 0;

// Prefer a natural-sounding voice that lives on this computer, then any US English one.
function best() {
  refresh();
  const set = settings().voice, picked = voices.find((v) => v.name === set);
  if (picked) return picked;
  const score = (v) => (v.localService ? 8 : 0) + (/US/i.test(v.lang) ? 4 : 0) + (/samantha|ava|allison|aria|jenny|zira|natural|enhanced|premium/i.test(v.name) ? 3 : 0) - (/compact|espeak|novelty|bad news|bells|boing|bubbles|cellos|jester|organ|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph/i.test(v.name) ? 9 : 0);
  return [...voices].sort((a, b) => score(b) - score(a))[0];
}
// Say it the way a teacher would: no symbols read as nonsense.
export const speakable = (t) => String(t).replace(/___+/g, 'blank').replace(/_/g, ' blank ').replace(/−/g, ' minus ').replace(/\s\+\s/g, ' plus ').replace(/\s=\s\?/g, ' equals what?').replace(/\s=\s/g, ' equals ').replace(/(\d+)¢/g, '$1 cents').replace(/\bun-/g, 'un').replace(/\bre-/g, 'ree').replace(/\s-(ful|less|ly)\b/g, ' $1');

export function hush() { token++; if (synth) synth.cancel(); }
// Speaks one or more lines in order. onWord gets the character position inside line i, when the browser reports it.
export function speak(lines, { onLine, onWord, rate } = {}) {
  hush(); const mine = token, list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean);
  if (!synth || !list.length) return Promise.resolve(false);
  const v = best();
  return new Promise((done) => {
    const go = (i) => {
      if (mine !== token) return done(false);
      if (i >= list.length) return done(true);
      onLine?.(i);
      const text = speakable(list[i]), u = new SpeechSynthesisUtterance(text); let ended = false;
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
      u.rate = rate || settings().rate; u.pitch = 1.05;
      const next = () => { if (ended) return; ended = true; clearTimeout(guard); go(i + 1); };
      u.onend = next; u.onerror = next;
      if (onWord) u.onboundary = (e) => { if (mine === token && (!e.name || e.name === 'word')) onWord(i, e.charIndex); };
      const guard = setTimeout(next, 4000 + text.length * 160); // some browsers never report the end
      synth.speak(u);
    };
    go(0);
  });
}

// For anything the app says on its own. Quiet when a grown-up has turned reading aloud off.
export const aloud = (lines, opts) => (settings().readAloud ? speak(lines, opts) : Promise.resolve(false));

let ctx;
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
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); FX[name](arg); } catch { /* no audio here */ }
}
