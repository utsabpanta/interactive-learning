// The grown-ups page: what each child practiced, what is hard, and settings.
import { h, localDay } from './util.js';
import { icon } from './art.js';
import { listVoices, speak, hasVoice } from './voice.js';
import * as E from './engine.js';

export function gate(root, onOk, onQuit) {
  const a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 7), input = h('input', { id: 'gate', inputmode: 'numeric', autocomplete: 'off', maxlength: '4' }), msg = h('p', { class: 'gatemsg', role: 'status' });
  const form = h('form', { onsubmit: (e) => { e.preventDefault(); if (Number(input.value) === a * b) onOk(); else { msg.textContent = 'That is not it. Please try again.'; input.value = ''; input.focus(); } } }, h('label', { for: 'gate' }, `What is ${a} × ${b}?`), h('div', { class: 'gaterow' }, input, h('button', { class: 'go', type: 'submit' }, 'Open')), msg);
  root.replaceChildren(h('main', { class: 'grown gate' }, h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Go back', html: icon.home(), onclick: onQuit }), h('h1', {}, 'For grown-ups'), h('p', {}, 'Answer this to see progress and settings.'), form)); input.focus();
}

const mins = (s) => (s < 60 ? 'under a minute' : `${Math.round(s / 60)} min`);
const ago = (t) => { const d = Math.floor((new Date().setHours(23, 59, 59, 999) - t) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
const TIPS = {
  'k-count': 'Count stairs, crackers or socks together, touching each one.', 'k-nums': 'Count on from a number you call out, like 14.', 'k-compare': 'Make two snack piles and ask which has more.', 'k-add': 'Act it out: 3 toy cars, 2 drive away.', 'k-ten': 'Show some fingers and ask how many are folded down.', 'k-shape': 'Hunt for circles and rectangles around the kitchen.', 'k-letters': 'Spot one letter on signs during a drive.', 'k-sounds': 'Play "I spy something that starts like ball".', 'k-rhyme': 'Swap in silly rhymes while reading a story.', 'k-words': 'Build three-letter words with magnets or paper letters.', 'k-sight': 'Pick one word and find it on every page of a book.', 'k-mean': 'Sort laundry by who wears it.', 'k-listen': 'After a bedtime page, ask who, what and where.',
  'g-facts': 'Roll two dice and add them, ten times fast.', 'g-add': 'Add two prices on a shopping trip.', 'g-place': 'Trade 10 pennies for a dime, then 10 dimes for a dollar.', 'g-compare': 'Compare page numbers or house numbers.', 'g-skip': 'Count by 5s while jumping rope.', 'g-time': 'Ask for the time on a clock with hands, twice a day.', 'g-money': 'Let them pay with coins at the store.', 'g-story': 'Make up a number story about dinner.', 'g-groups': 'Lay out muffins or eggs in rows and count by rows.', 'g-shape': 'Cut a sandwich into halves, thirds or fourths.', 'g-graph': 'Vote on a family movie and draw the bars.', 'g-vowels': 'Turn "cap" into "cape" with a paper e.', 'g-parts': 'Find words with un- or -ful in a book.', 'g-grammar': 'Tell the story of yesterday at dinner.', 'g-marks': 'Spot apostrophes on signs.', 'g-compound': 'Take turns naming words like sunflower.', 'g-sentence': 'Write a sentence on paper, cut it up and rebuild it.', 'g-power': 'Find a stronger word for "big" together.', 'g-read': 'Read a page aloud, then ask why something happened.', 'g-spell': 'Write two tricky words on the bathroom mirror.',
};

function report(p) {
  const st = E.path(p), days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d.toLocaleDateString('en-US', { weekday: 'short' }), st.days[localDay(d)] || { sec: 0, q: 0, ok: 0 }]; });
  const q = days.reduce((a, d) => a + d[1].q, 0), sec = days.reduce((a, d) => a + d[1].sec, 0), top = Math.max(5, ...days.map((d) => d[1].q));
  const seen = E.SKILLS[p].filter((s) => E.strength(p, s.id) != null), hard = seen.filter((s) => E.strength(p, s.id) < 0.7).sort((a, b) => E.strength(p, a.id) - E.strength(p, b.id)).slice(0, 3);
  const row = (s) => {
    const k = st.skills[s.id], str = E.strength(p, s.id), lvl = k?.lvl || 1, n = (k?.hist || []).filter((x) => x.l).slice(-10).length;
    const sel = h('select', { id: `lvl-${s.id}`, 'aria-label': `${s.name} level`, onchange: (e) => { const x = E.skillState(p, s.id); x.lvl = Number(e.target.value); x.run = 0; x.done = false; E.save(); } }, s.levels.map((l, i) => h('option', { value: String(i + 1), selected: i + 1 === lvl }, `${i + 1}. ${l}`)));
    return h('div', { class: 'skillrow' }, h('div', {}, h('b', {}, s.name), h('small', {}, s.std)), sel, h('div', { class: 'meter' }, h('span', { class: 'mtrack' }, h('i', { class: str == null ? '' : str >= 0.8 ? 'good' : str >= 0.6 ? 'mid' : 'low', style: `width:${str == null ? 0 : Math.max(4, str * 100)}%` })), h('small', {}, str == null ? 'Not tried yet' : `${Math.round(str * n)} of last ${n} right first try, ${ago(k.last)}`)));
  };
  const table = (sub) => h('section', {}, h('h3', {}, sub === 'math' ? 'Math' : 'English'), E.SKILLS[p].filter((s) => s.subject === sub).map(row));
  const missed = st.missed.slice(-8).reverse();
  return h('div', { class: 'report' },
    h('div', { class: 'figures' }, h('div', {}, h('b', {}, String(q)), h('span', {}, 'questions this week')), h('div', {}, h('b', {}, sec < 60 ? '0' : String(Math.round(sec / 60))), h('span', {}, 'minutes this week')), h('div', { class: 'week', role: 'img', 'aria-label': days.map(([d, x]) => `${d} ${x.q}`).join(', ') }, days.map(([d, x]) => h('span', {}, h('em', {}, x.q ? String(x.q) : ''), h('i', { style: `height:${(x.q / top) * 64}px`, title: `${x.q} questions, ${mins(x.sec)}` }), h('small', {}, d))))),
    hard.length ? h('section', { class: 'needs' }, h('h3', {}, 'Could use some help'), hard.map((s) => h('p', {}, h('b', {}, s.name + ': '), `${s.levels[(st.skills[s.id].lvl || 1) - 1]}. `, h('span', {}, 'Away from the screen: ' + TIPS[s.id])))) : seen.length ? h('section', { class: 'needs fine' }, h('h3', {}, 'Nothing stands out as hard right now'), h('p', {}, 'The app moves each skill up after 4 right in a row, so harder questions will come.')) : h('section', { class: 'needs fine' }, h('h3', {}, 'No practice yet'), h('p', {}, 'After the first round, this page shows what went well and what was hard.')),
    missed.length ? h('section', {}, h('h3', {}, 'Recent misses'), h('ul', { class: 'missed' }, missed.map((m) => h('li', {}, h('b', {}, m.ask), h('span', {}, ` Picked ${m.picked}. Right answer: ${m.right}`))))) : null,
    table('math'), table('english'));
}

export function grownups(root, onQuit) {
  const S = E.settings(); let tab = 'k';
  const body = h('div'), note = h('p', { class: 'savemsg', role: 'status' });
  const name = (p) => E.path(p).name || (p === 'k' ? 'Kindergarten' : '2nd grade');
  const field = (id, label, el, help) => { el.id = id; return h('div', { class: 'setting' }, h('label', { for: id }, label), el, help ? h('small', {}, help) : null); };
  const set = (k, v) => { S[k] = v; E.save(); };
  const check = (k, id, label, help) => { const el = h('input', { type: 'checkbox', id, checked: S[k] }); el.onchange = () => set(k, el.checked); return h('div', { class: 'setting check' }, h('label', { for: id }, el, label), help ? h('small', {}, help) : null); };
  function settingsPage() {
    const nm = (p, l) => { const el = h('input', { maxlength: '24', autocomplete: 'off', value: E.path(p).name }); el.oninput = () => { E.path(p).name = el.value.trim(); E.save(); paintTabs(); }; return field(`name-${p}`, l, el); };
    const vs = listVoices(), voice = h('select', {}, h('option', { value: '' }, 'Best one on this computer'), vs.map((v) => h('option', { value: v.name, selected: v.name === S.voice }, `${v.name}${v.localService ? '' : ' (online)'}`))); voice.onchange = () => { set('voice', voice.value); speak('Hello! Let us learn something new.'); };
    const rate = h('input', { type: 'range', min: '0.6', max: '1.2', step: '0.05', value: String(S.rate) }); rate.onchange = () => { set('rate', Number(rate.value)); speak('This is how fast I will talk.'); };
    const brk = h('select', {}, [0, 10, 15, 20, 30, 45].map((m) => h('option', { value: String(m), selected: m === S.breakMin }, m ? `After ${m} minutes` : 'Never'))); brk.onchange = () => set('breakMin', Number(brk.value));
    const words = h('textarea', { rows: '3', placeholder: 'garden, winter, thank' }); words.value = S.words.join(', '); words.onchange = () => { S.words = E.cleanWords(words.value); words.value = S.words.join(', '); E.applyFamily(); E.save(); note.textContent = `${S.words.length} spelling words saved.`; };
    const list = h('ul', { class: 'missed' }), qq = h('input', { id: 'fq', maxlength: '120', placeholder: 'What is our dog afraid of?' }), qa = h('input', { id: 'fa', maxlength: '40', placeholder: 'The vacuum' }), qw = h('input', { id: 'fw', maxlength: '120', placeholder: 'The mailbox, The couch' });
    const paintQ = () => list.replaceChildren(...S.quiz.map((q, i) => h('li', {}, h('b', {}, q.q), h('span', {}, ` ${q.a}`), h('button', { type: 'button', class: 'linkbtn', onclick: () => { S.quiz.splice(i, 1); E.applyFamily(); E.save(); paintQ(); } }, 'Remove')))); paintQ();
    const add = h('form', { class: 'famform', onsubmit: (e) => { e.preventDefault(); const wrong = qw.value.split(',').map((x) => x.trim()).filter((x) => x && x.toLowerCase() !== qa.value.trim().toLowerCase()).slice(0, 3); if (!qq.value.trim() || !qa.value.trim() || !wrong.length) { note.textContent = 'A question needs a right answer and at least one wrong one.'; return; } S.quiz.push({ q: qq.value.trim(), a: qa.value.trim(), wrong }); [qq, qa, qw].forEach((x) => (x.value = '')); E.applyFamily(); E.save(); paintQ(); note.textContent = 'Question added to the movie quiz.'; } }, h('label', { for: 'fq' }, 'Question'), qq, h('label', { for: 'fa' }, 'Right answer'), qa, h('label', { for: 'fw' }, 'Wrong answers, with commas between'), qw, h('button', { class: 'go', type: 'submit' }, 'Add question'));
    const code = h('textarea', { rows: '3', id: 'code', 'aria-label': 'Backup code' });
    const wipe = (p) => { const b = h('button', { type: 'button', class: 'plain danger' }, `Clear ${name(p)} progress`); let armed = false; b.onclick = () => { if (!armed) { armed = true; b.textContent = 'Press again to clear it for good'; setTimeout(() => { armed = false; b.textContent = `Clear ${name(p)} progress`; }, 4000); } else { E.reset(p); note.textContent = 'Cleared.'; armed = false; b.textContent = `Clear ${name(p)} progress`; } }; return b; };
    return h('div', { class: 'settings' },
      h('section', {}, h('h3', {}, 'Names'), nm('k', 'Kindergarten path'), nm('g2', '2nd grade path'), h('small', {}, 'Optional. Names and progress stay in this browser on this computer, and are never read aloud or sent anywhere.')),
      h('section', {}, h('h3', {}, 'Sound'), check('readAloud', 'readAloud', 'Read questions aloud'), check('sound', 'soundfx', 'Sound effects'), field('voice', 'Voice', voice, hasVoice() ? 'Voices marked online are made on the voice maker’s servers, so the words being read go there.' : 'This browser has no English voice yet. The kindergarten path needs one, so try Chrome, Edge or Safari.'), field('rate', 'Speaking speed', rate)),
      h('section', {}, h('h3', {}, 'Breaks'), field('brk', 'Suggest a stretch', brk)),
      h('section', {}, h('h3', {}, 'This week’s spelling words'), field('words', 'Words from school, with commas between', words, 'Half the words in Spelling and Rocket speller will come from this list.')),
      h('section', {}, h('h3', {}, 'Your own quiz questions'), h('p', {}, 'Add questions about your family’s favorite movies or people. They show up in the movie quiz.'), list, add),
      h('section', {}, h('h3', {}, 'Move progress to another computer'), h('div', { class: 'btnrow' }, h('button', { type: 'button', class: 'plain', onclick: () => { code.value = E.exportCode(); code.select(); navigator.clipboard?.writeText(code.value).then(() => (note.textContent = 'Backup code copied.'), () => (note.textContent = 'Copy the code in the box.')); } }, 'Make a backup code'), h('button', { type: 'button', class: 'plain', onclick: () => { try { E.importCode(code.value); note.textContent = 'Progress loaded.'; paint(); } catch { note.textContent = 'That code did not work.'; } } }, 'Load the code in the box')), code),
      h('section', {}, h('h3', {}, 'Start over'), h('div', { class: 'btnrow' }, wipe('k'), wipe('g2'))));
  }
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const paintTabs = () => tabs.replaceChildren(...[['k', name('k')], ['g2', name('g2')], ['set', 'Settings']].map(([id, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === id), onclick: () => { tab = id; paint(); } }, l)));
  const paint = () => { paintTabs(); body.replaceChildren(tab === 'set' ? settingsPage() : report(tab)); };
  root.replaceChildren(h('main', { class: 'grown' }, h('header', {}, h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Go back', html: icon.home(), onclick: onQuit }), h('h1', {}, 'For grown-ups')), E.canSave() ? null : h('p', { class: 'warn' }, 'This browser is not letting the app save, so progress will be lost when the page closes.'), tabs, note, body)); paint();
}
