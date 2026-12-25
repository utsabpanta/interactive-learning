// Movie and character trivia, in our own words. Names only: no pictures, songs or lines from the films.
// kind: a picture name from pictures.js that fits what the character is.
import { R, cap, uniq } from './util.js';

const C = (name, film, clue, kind = null, what = kind) => ({ name, film, clue, kind, what });
export const CAST = [
  C('Nemo', 'Finding Nemo', 'a little fish with one small fin', 'fish'), C('Dory', 'Finding Nemo', 'a blue fish who forgets things very fast', 'fish'),
  C('Olaf', 'Frozen', 'a snowman who dreams about summer', 'snowman'), C('Elsa', 'Frozen', 'a queen who makes ice and snow with her hands'), C('Anna', 'Frozen', 'a princess who climbs a snowy mountain to find her sister', 'princess'), C('Sven', 'Frozen', 'a reindeer who loves carrots', 'deer', 'reindeer'),
  C('Woody', 'Toy Story', 'a toy cowboy who belongs to a boy named Andy', 'cowboy'), C('Buzz Lightyear', 'Toy Story', 'a toy space ranger with wings that pop out'), C('Rex', 'Toy Story', 'a toy dinosaur who worries a lot', 'dinosaur'), C('Hamm', 'Toy Story', 'a piggy bank with a lot to say', 'pig', 'piggy bank'),
  C('Lightning McQueen', 'Cars', 'a red race car who learns to slow down', 'car', 'race car'), C('Mater', 'Cars', 'a rusty tow truck who is a very good friend', 'truck', 'tow truck'),
  C('Simba', 'The Lion King', 'a lion cub who grows up to be king', 'lion'), C('Zazu', 'The Lion King', 'a bird who works for the king', 'bird'),
  C('Moana', 'Moana', 'a girl who sails across the ocean to save her island'), C('Maui', 'Moana', 'a shape-shifter with a giant magic fishhook'), C('Heihei', 'Moana', 'a silly rooster who ends up on a boat', 'rooster'), C('Pua', 'Moana', 'a small pet pig on an island', 'pig'),
  C('Mirabel', 'Encanto', 'a girl in glasses who saves her family’s magic house'), C('Bruno', 'Encanto', 'an uncle who can see the future'),
  C('Joy', 'Inside Out', 'a bright yellow feeling who wants every day to be happy'), C('Sadness', 'Inside Out', 'a blue feeling who cries, and helps more than anyone expects'), C('Anger', 'Inside Out', 'a red feeling whose head shoots out flames'),
  C('Judy Hopps', 'Zootopia', 'a rabbit who becomes a police officer', 'rabbit'), C('Nick Wilde', 'Zootopia', 'a clever fox who helps solve a case', 'fox'),
  C('Po', 'Kung Fu Panda', 'a panda who loves noodles and learns kung fu', 'panda'), C('Master Shifu', 'Kung Fu Panda', 'a small, strict kung fu teacher'),
  C('Toothless', 'How to Train Your Dragon', 'a black dragon who becomes a boy’s best friend', 'dragon'), C('Hiccup', 'How to Train Your Dragon', 'a Viking boy who makes friends with a dragon'),
  C('Remy', 'Ratatouille', 'a rat who is a wonderful cook', 'rat'), C('Sulley', 'Monsters, Inc.', 'a big, furry blue monster with purple spots'), C('Mike Wazowski', 'Monsters, Inc.', 'a round green monster with one big eye'),
  C('WALL-E', 'WALL-E', 'a small robot who cleans up trash on Earth', 'robot'), C('Baymax', 'Big Hero 6', 'a soft, puffy robot who takes care of people', 'robot'),
  C('Stitch', 'Lilo & Stitch', 'a small blue alien who crashes into Hawaii', 'alien'), C('Lilo', 'Lilo & Stitch', 'a girl in Hawaii who adopts a very odd pet'),
  C('Shrek', 'Shrek', 'a green ogre who lives in a swamp'), C('Puss in Boots', 'Shrek 2', 'a cat with a hat, a sword and big sad eyes', 'cat'),
  C('Paddington', 'Paddington', 'a polite bear who loves marmalade', 'bear'), C('Rapunzel', 'Tangled', 'a girl in a tower with very, very long hair', 'princess'), C('Pascal', 'Tangled', 'a tiny chameleon who changes color', 'lizard', 'chameleon'),
  C('Ariel', 'The Little Mermaid', 'a mermaid who wants to walk on land'), C('Sebastian', 'The Little Mermaid', 'a red crab who loves music', 'crab'), C('Flounder', 'The Little Mermaid', 'a yellow fish with blue stripes', 'fish'),
  C('Cinderella', 'Cinderella', 'a girl who loses a glass slipper at the ball'), C('Belle', 'Beauty and the Beast', 'a girl who loves books and finds a magic castle'), C('Mrs. Potts', 'Beauty and the Beast', 'a kind teapot who can talk', 'teapot'), C('Cogsworth', 'Beauty and the Beast', 'a clock who can talk and likes rules', 'clock'),
  C('Aladdin', 'Aladdin', 'a boy who finds a magic lamp'), C('Abu', 'Aladdin', 'a monkey who likes shiny things', 'monkey'), C('Rajah', 'Aladdin', 'a pet tiger who lives in a palace', 'tiger'),
  C('Dumbo', 'Dumbo', 'a baby elephant who flies with his huge ears', 'elephant'), C('Bambi', 'Bambi', 'a young deer who grows up in the forest', 'deer'), C('Thumper', 'Bambi', 'a rabbit who taps his foot very fast', 'rabbit'),
  C('Baloo', 'The Jungle Book', 'a big bear who likes to relax', 'bear'), C('Kaa', 'The Jungle Book', 'a sneaky snake in the jungle', 'snake'), C('Shere Khan', 'The Jungle Book', 'a tiger everyone in the jungle fears', 'tiger'),
  C('Winnie the Pooh', 'Winnie the Pooh', 'a bear who is always looking for honey', 'bear'), C('Tigger', 'Winnie the Pooh', 'a tiger who bounces everywhere', 'tiger'), C('Piglet', 'Winnie the Pooh', 'a very small pig who can be very brave', 'pig'), C('Eeyore', 'Winnie the Pooh', 'a gloomy gray donkey who keeps losing his tail'),
  C('Bluey', 'Bluey', 'a blue puppy who plays pretend with her sister', 'dog'), C('Bingo', 'Bluey', 'an orange puppy with a big sister', 'dog'),
  C('Chase', 'PAW Patrol', 'a police puppy who is ready to help', 'dog'), C('Marshall', 'PAW Patrol', 'a firefighter puppy who trips a lot', 'dog'), C('Skye', 'PAW Patrol', 'a puppy who flies a helicopter', 'dog'),
  C('Peppa', 'Peppa Pig', 'a little pig who loves jumping in muddy puddles', 'pig'),
  C('Mario', 'The Super Mario Bros. Movie', 'a plumber in a red hat who jumps very high'), C('Luigi', 'The Super Mario Bros. Movie', 'a plumber in a green hat, and the younger brother'),
  C('Gru', 'Despicable Me', 'a grumpy villain who adopts three girls'), C('Miguel', 'Coco', 'a boy who plays guitar and visits the Land of the Dead'), C('Carl', 'Up', 'an old man whose house flies with balloons'), C('Dug', 'Up', 'a dog whose collar lets him talk', 'dog'),
  C('Dash', 'The Incredibles', 'a boy who can run faster than anyone can see'), C('Violet', 'The Incredibles', 'a girl who can turn invisible'),
  C('Merida', 'Brave', 'a princess with curly red hair and a bow', 'princess'), C('Mulan', 'Mulan', 'a girl who takes her father’s place in the army'), C('Mushu', 'Mulan', 'a tiny dragon who talks a lot', 'dragon'),
  C('Snoopy', 'The Peanuts Movie', 'a dog who sleeps on top of his doghouse', 'dog'), C('Woodstock', 'The Peanuts Movie', 'a tiny yellow bird and a dog’s best friend', 'bird'),
  C('Curious George', 'Curious George', 'a little monkey who wants to know about everything', 'monkey'), C('Clifford', 'Clifford the Big Red Dog', 'a dog as tall as a house', 'dog'),
  C('SpongeBob', 'SpongeBob SquarePants', 'a yellow sponge who lives in a pineapple'), C('Gary', 'SpongeBob SquarePants', 'a pet snail who meows', 'snail'), C('Mr. Krabs', 'SpongeBob SquarePants', 'a crab who runs a restaurant', 'crab'),
  C('Stuart Little', 'Stuart Little', 'a mouse who is adopted by a human family', 'mouse'),
];

const LETTER = (n) => n.replace(/^(Mr\.|Mrs\.|Master) /, '')[0].toUpperCase();
// Pictures too close to each other to be fair wrong answers.
const NEAR = { rat: ['mouse'], mouse: ['rat'], dragon: ['dinosaur', 'lizard'], dinosaur: ['dragon', 'lizard'], lizard: ['dragon', 'dinosaur', 'crocodile'], bear: ['panda'], panda: ['bear'], lion: ['tiger'], tiger: ['lion'], bird: ['rooster', 'owl'], rooster: ['bird'], robot: [], car: ['truck'], truck: ['car'] };
const KIND_PICS = uniq(CAST.map((c) => c.kind).filter(Boolean));
const art = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const names = (list) => R.shuffle(list).map((c) => ({ id: c.name, text: c.name, say: c.name }));
const sameFamily = (a, b) => a.film === b.film || a.film.replace(/ 2$/, '') === b.film.replace(/ 2$/, '');
const clash = (a, b) => a.name === b.name || (a.kind && a.kind === b.kind) || sameFamily(a, b);

export const MOVIE_MAKERS = {
  kind(c = R.pick(CAST.filter((x) => x.kind))) {
    const wrong = R.sample(KIND_PICS.filter((k) => k !== c.kind && !(NEAR[c.kind] || []).includes(k)), 2);
    return { kind: 'choice', ask: `What is ${c.name}?`, sub: `from ${c.film}`, options: R.shuffle([c.kind, ...wrong]).map((k) => ({ id: k, pic: k, say: k === c.kind ? c.what : k })), answer: c.kind, hint: `Think about ${c.clue.replace(/^an? /, 'the ')}.`.replace(new RegExp(`\\b(${c.what}|${c.kind})\\b`, 'i'), 'one'), why: `${c.name} is ${art(c.what)}.`, sig: `mk${c.name}` };
  },
  letter(c = R.pick(CAST)) {
    const l = LETTER(c.name), wrong = R.sample('ABCDEFGHJKLMNOPRSTW'.split('').filter((x) => x !== l && !(l === 'C' && x === 'K') && !(l === 'K' && x === 'C') && !(l === 'G' && x === 'J') && !(l === 'J' && x === 'G')), 2);
    return { kind: 'choice', noread: true, ask: `What letter does ${c.name.replace(/^(Mr\.|Mrs\.|Master) /, '')} start with?`, options: R.shuffle([l, ...wrong]).map((x) => ({ id: x, text: x, say: x })), answer: l, hint: `Say the name slowly. ${c.name}.`, why: `${c.name.replace(/^(Mr\.|Mrs\.|Master) /, '')} starts with ${l}.`, sig: `ml${c.name}` };
  },
  who(c = R.pick(CAST), n = 2) {
    const wrong = []; for (const o of R.shuffle(CAST)) if (wrong.length < n && o.name[0] !== c.name[0] && !clash(o, c) && !wrong.some((w) => clash(w, o))) wrong.push(o);
    return { kind: 'choice', ask: `Who is ${c.clue}?`, options: names([c, ...wrong]), answer: c.name, hint: `The name starts with ${c.name[0]}.`, why: `${c.name} is from ${c.film}.`, sig: `mw${c.name}` };
  },
  film(c = R.pick(CAST.filter((x) => !x.film.includes(x.name.split(' ')[0])))) {
    const wrong = R.sample(uniq(CAST.filter((o) => !sameFamily(o, c)).map((o) => o.film)), 3);
    return { kind: 'choice', ask: `Where would you meet ${c.name}?`, options: R.shuffle([c.film, ...wrong]).map((f) => ({ id: f, text: f, say: f })), answer: c.film, hint: `${c.name} is ${c.clue}.`, why: `${c.name} is from ${c.film}.`, sig: `mf${c.name}` };
  },
  odd() {
    const films = uniq(CAST.map((c) => c.film)).filter((f) => CAST.filter((c) => c.film === f).length >= 3 && f !== 'PAW Patrol'), f = R.pick(films), three = R.sample(CAST.filter((c) => c.film === f), 3), odd = R.pick(CAST.filter((c) => !sameFamily(c, three[0])));
    return { kind: 'choice', ask: `Who is not from ${f}?`, options: names([...three, odd]), answer: odd.name, hint: `${odd.name[0]} is the first letter of the name.`, why: `${odd.name} is from ${odd.film}.`, sig: `mo${f}${odd.name}` };
  },
  abc() {
    const seen = new Set(), pickd = []; for (const c of R.shuffle(CAST.filter((x) => !x.name.includes(' ')))) if (pickd.length < 4 && !seen.has(c.name[0])) { seen.add(c.name[0]); pickd.push(c.name); }
    const right = [...pickd].sort((a, b) => a.localeCompare(b));
    return { kind: 'tiles', ask: 'Put these characters in ABC order.', tiles: R.scramble(right), answer: right, join: ', ', hint: `${right[0]} goes first. Say the alphabet to find the next one.`, why: right.join(', '), sig: `ma${right}` };
  },
};

let family = [];
export const setFamilyQuiz = (list) => { family = list; };
const own = () => { const q = R.pick(family); return { kind: 'choice', ask: q.q, options: R.shuffle([q.a, ...q.wrong]).map((x) => ({ id: x, text: x, say: x })), answer: q.a, hint: 'This one is from your own family. Think hard.', why: q.a, sig: `own${q.q}` }; };

// One quiz: a mix of question types, never the same character twice.
export function movieQuiz(grade, n) {
  const plan = grade === 2 ? ['film', 'who', 'odd', 'film', 'who', 'abc', 'film', 'who'] : ['kind', 'who', 'kind', 'letter', 'kind', 'who'];
  const out = [], used = new Set(); let guard = 0;
  while (out.length < n && guard++ < 200) {
    const t = plan[out.length % plan.length], q = family.length && out.length % 4 === 2 ? own() : t === 'who' ? MOVIE_MAKERS.who(undefined, grade === 2 ? 3 : 2) : MOVIE_MAKERS[t]();
    const key = q.sig.slice(2);
    if (used.has(key)) { if (q.sig.startsWith('own')) { used.delete(key); out.push(MOVIE_MAKERS[t]()); } continue; }
    used.add(key); out.push(q);
  }
  return out;
}
export { cap };
