// Stories are put together from parts, so they come out different each time.
import { R, cap } from './util.js';

const KIDS = [['Maya', 'she', 'her'], ['Leo', 'he', 'his'], ['Ava', 'she', 'her'], ['Sam', 'he', 'his'], ['Zoe', 'she', 'her'], ['Omar', 'he', 'his'], ['Ruby', 'she', 'her'], ['Kai', 'he', 'his']];
const others = (list, not, n = 2) => R.sample(list.filter((x) => !not.includes(x)), n);

const MAKERS = [
  () => {
    const [n, he, his] = R.pick(KIDS), lost = R.pick(['blue kite', 'red mitten', 'silver key', 'library book']), places = ['under the couch', 'behind the shed', 'in the laundry basket', 'on top of the fridge'], [first, found] = R.sample(places, 2), helper = R.pick(['the neighbor', 'Grandpa', 'a friend', 'the mail carrier']), day = R.pick(['Saturday', 'Tuesday', 'Friday']);
    return { title: `The missing ${lost.split(' ')[1]}`, pic: { 'blue kite': 'kite', 'red mitten': 'gloves', 'silver key': 'key', 'library book': 'book' }[lost], sig: `lost${n}${lost}${found}`, lines: [`On ${day}, ${n} could not find ${his} ${lost}.`, `First ${he} looked ${first}, but it was not there.`, `Then ${helper} came to help.`, `They looked ${found}, and there it was!`, `${n} was so glad that ${he} made ${helper} a thank-you card.`],
      questions: [[{ q: `What did ${n} lose?`, a: `a ${lost}`, wrong: others(['blue kite', 'red mitten', 'silver key', 'library book'], [lost]).map((x) => `a ${x}`) }, { q: `Who helped ${n} look?`, a: helper, wrong: others(['the neighbor', 'Grandpa', 'a friend', 'the mail carrier'], [helper]) }], [{ q: `Where did they find it?`, a: found, wrong: [first, ...others(places, [first, found], 1)], hint: 'Read the line that starts with "They looked".' }, { q: `Where did ${n} look first?`, a: first, wrong: [found, ...others(places, [first, found], 1)], hint: 'Find the word "First".' }], [{ q: `Why did ${n} make a card?`, a: `to say thank you for the help`, wrong: ['to say sorry for a mess', 'to invite someone to a party'] }]] };
  },
  () => {
    const [n, he, his] = R.pick(KIDS), seed = R.pick(['sunflower', 'pumpkin', 'bean', 'carrot']), prob = R.pick([['the soil was too dry', `gave the seeds more water`], ['the pot was in the dark', `moved the pot to a sunny window`], ['a bird kept digging them up', `put a net over the pot`]]), wks = R.pick(['two weeks', 'ten days', 'three weeks']);
    return { title: `${n}'s garden`, pic: 'seedling', sig: `gard${n}${seed}${prob[0]}`, lines: [`${n} planted three ${seed} seeds in a big pot.`, `Every morning ${he} checked, but nothing grew.`, `${n} looked closely and saw that ${prob[0]}.`, `So ${he} ${prob[1]}.`, `After ${wks}, a tiny green leaf popped up.`],
      questions: [[{ q: `What did ${n} plant?`, a: `${seed} seeds`, wrong: others(['sunflower', 'pumpkin', 'bean', 'carrot'], [seed]).map((x) => `${x} seeds`) }, { q: `How many seeds did ${n} plant?`, a: 'three', wrong: ['two', 'ten'] }], [{ q: `When did ${n} check the pot?`, a: 'every morning', wrong: ['every night', 'once a week'] }, { q: `When did the first leaf show?`, a: `after ${wks}`, wrong: others(['two weeks', 'ten days', 'three weeks'], [wks]).map((x) => `after ${x}`) }], [{ q: `Why did nothing grow at first?`, a: `because ${prob[0]}`, wrong: others(['the soil was too dry', 'the pot was in the dark', 'a bird kept digging them up'], [prob[0]]).map((x) => `because ${x}`) }]] };
  },
  () => {
    const [a, b] = R.sample([['otter', 'Pip'], ['fox', 'Juniper'], ['turtle', 'Moss'], ['owl', 'Hazel'], ['raccoon', 'Bandit'], ['rabbit', 'Clover']], 2), place = R.pick(['the river', 'the old bridge', 'the tall hill', 'the quiet lake']), thing = R.pick([['raft', 'sticks and rope'], ['fort', 'branches and leaves'], ['swing', 'a rope and a log']]);
    return { title: `A ${thing[0]} for two`, pic: a[0], sig: `raft${a[1]}${b[1]}${place}${thing[0]}`, lines: [`${a[1]} the ${a[0]} wanted to build a ${thing[0]} near ${place}.`, `${a[1]} worked alone all morning, but the ${thing[0]} kept falling apart.`, `${b[1]} the ${b[0]} walked by and offered to hold the pieces.`, `Together they used ${thing[1]}, and this time it stayed up.`, `"Two is better than one," said ${a[1]}.`],
      questions: [[{ q: `What did ${a[1]} want to build?`, a: `a ${thing[0]}`, wrong: others(['raft', 'fort', 'swing', 'boat'], [thing[0]]).map((x) => `a ${x}`) }, { q: `What kind of animal is ${b[1]}?`, a: b[0], wrong: [a[0], R.pick(['bear', 'deer', 'frog'])] }], [{ q: 'Where does the story happen?', a: `near ${place}`, wrong: others(['the river', 'the old bridge', 'the tall hill', 'the quiet lake'], [place]).map((x) => `near ${x}`) }, { q: `When did ${a[1]} work alone?`, a: 'in the morning', wrong: ['at night', 'after dinner'] }], [{ q: `Why did it work the second time?`, a: `${b[1]} helped hold the pieces`, wrong: ['They bought a new one', 'The wind stopped blowing'] }, { q: 'What does the story teach?', a: 'Working together helps', wrong: ['Always work alone', 'Never build things'], hint: `Read what ${a[1]} says at the end.` }]] };
  },
  () => {
    const [n, he, his] = R.pick(KIDS), w = R.pick([['rain', 'umbrella', 'It was pouring'], ['snow', 'scarf', 'Snow was falling'], ['wind', 'jacket', 'The wind was howling']]), miss = R.pick(['the bus', 'the start of the show', 'the first song']), who = R.pick(['Dad', 'Aunt Rosa', 'Grandma']);
    return { title: 'A rushed morning', pic: w[0] === 'snow' ? 'snowflake' : w[0] === 'rain' ? 'umbrella' : 'leaf', sig: `rush${n}${w[0]}${miss}${who}`, lines: [`${n} ran out the door on Monday without ${his} ${w[1]}.`, `${w[2]}, so ${he} had to go back for it.`, `That made ${n} miss ${miss}.`, `${who} drove ${n} the rest of the way.`, `That night, ${n} hung the ${w[1]} by the door.`],
      questions: [[{ q: `What did ${n} forget?`, a: `${his === 'her' ? 'her' : 'his'} ${w[1]}`, wrong: others(['umbrella', 'scarf', 'jacket', 'lunch'], [w[1]]).map((x) => `${his} ${x}`) }, { q: `Who drove ${n}?`, a: who, wrong: others(['Dad', 'Aunt Rosa', 'Grandma', 'the teacher'], [who]) }], [{ q: `What day was it?`, a: 'Monday', wrong: ['Sunday', 'Friday'] }, { q: `Where did ${n} put the ${w[1]} that night?`, a: 'by the door', wrong: ['under the bed', 'in the car'] }], [{ q: `Why did ${n} miss ${miss}?`, a: `${cap(he)} went back for the ${w[1]}`, wrong: [`${cap(he)} slept too late`, `${cap(he)} stopped to play`] }, { q: `Why did ${n} hang the ${w[1]} by the door?`, a: 'so it would not be forgotten again', wrong: ['so it would dry faster', 'so someone else could use it'] }]] };
  },
  () => {
    const an = R.pick([['penguins', 'penguin', 'slide on their bellies', 'to move fast on ice', 'fish', 'on icy shores'], ['bats', 'bat', 'hang upside down', 'to rest and stay safe', 'insects', 'in dark caves'], ['sea otters', 'otter', 'hold hands while they sleep', 'so they do not float apart', 'shellfish', 'in cold water'], ['camels', 'camel', 'store fat in their humps', 'to live a long time without food', 'desert plants', 'in hot, dry deserts']]);
    return { title: `All about ${an[0]}`, pic: an[1], sig: `fact${an[0]}`, lines: [`Many ${an[0]} live ${an[5]}.`, `They eat ${an[4]}.`, `Did you know that ${an[0]} ${an[2]}?`, `They do it ${an[3]}.`, `What an amazing animal!`],
      questions: [[{ q: `What do the ${an[0]} eat?`, a: an[4], wrong: others(['fish', 'insects', 'shellfish', 'desert plants', 'honey'], [an[4], an[4] === 'shellfish' ? 'fish' : 'shellfish']) }], [{ q: `Where do many ${an[0]} live?`, a: an[5], wrong: others(['on icy shores', 'in dark caves', 'in cold water', 'in hot, dry deserts'], [an[5], an[5] === 'on icy shores' ? 'in cold water' : 'on icy shores']) }], [{ q: `Why do ${an[0]} ${an[2]}?`, a: an[3], wrong: others(['to move fast on ice', 'to rest and stay safe', 'so they do not float apart', 'to live a long time without food', 'to make a loud sound'], [an[3]]) }]] };
  },
  () => {
    const [n, he, his] = R.pick(KIDS), food = R.pick([['pancakes', 'salt', 'sugar'], ['muffins', 'pepper', 'cinnamon'], ['cookies', 'salt', 'sugar']]), who = R.pick(['Mom', 'Grandpa', 'Uncle Ben']), feel = R.pick(['laughed', 'giggled']);
    return { title: 'The mix-up', pic: food[0] === 'cookies' ? 'cookie' : food[0] === 'pancakes' ? 'pancakes' : 'cupcake', sig: `cook${n}${food[0]}${who}`, lines: [`${n} and ${who} made ${food[0]} after lunch.`, `${n} was talking and grabbed the ${food[1]} instead of the ${food[2]}.`, `The first bite tasted awful!`, `They both ${feel} and started over.`, `This time, ${n} read every label.`],
      questions: [[{ q: `What did they make?`, a: food[0], wrong: others(['pancakes', 'muffins', 'cookies', 'soup'], [food[0]]) }, { q: `Who cooked with ${n}?`, a: who, wrong: others(['Mom', 'Grandpa', 'Uncle Ben', 'a teacher'], [who]) }], [{ q: `When did they cook?`, a: 'after lunch', wrong: ['before school', 'at bedtime'] }, { q: `What did they do after the first bite?`, a: 'laughed and started over', wrong: ['gave up and went out', 'ate it all anyway'] }], [{ q: `Why did it taste awful?`, a: `${n} used ${food[1]} by mistake`, wrong: ['It was in the oven too long', 'They forgot the eggs'] }, { q: `Why did ${n} read every label?`, a: 'to not make the same mistake', wrong: ['to learn a new word', 'to find the price'] }]] };
  },
  () => {
    const [n, he] = R.pick(KIDS), pet = R.pick(['hamster', 'kitten', 'puppy', 'parrot']), names = R.sample(['Biscuit', 'Pepper', 'Mango', 'Button'], 3), trick = R.pick(['open the gate', 'ring a bell', 'steal socks']);
    return { title: `${names[0]} the ${pet}`, pic: { hamster: 'mouse', kitten: 'cat', puppy: 'dog', parrot: 'parrot' }[pet], sig: `pet${n}${pet}${names[0]}${trick}`, lines: [`${n} has a ${pet} named ${names[0]}.`, `One day ${names[0]} learned to ${trick}.`, `${n} was surprised, but ${he} was also proud.`, `${he === 'she' ? 'She' : 'He'} made a video and showed it to the class.`, `Now everyone wants to meet ${names[0]}.`],
      questions: [[{ q: `What kind of pet is ${names[0]}?`, a: `a ${pet}`, wrong: others(['hamster', 'kitten', 'puppy', 'parrot'], [pet]).map((x) => `a ${x}`) }, { q: `What is the pet's name?`, a: names[0], wrong: names.slice(1) }], [{ q: `What did ${names[0]} learn to do?`, a: trick, wrong: others(['open the gate', 'ring a bell', 'steal socks', 'play dead'], [trick]) }, { q: `How did ${n} feel?`, a: 'surprised and proud', wrong: ['angry and tired', 'bored'] }], [{ q: `Why does everyone want to meet ${names[0]}?`, a: 'They saw the video', wrong: ['They read a book', `They lost their pets`] }]] };
  },
];
export const passage = () => R.pick(MAKERS)();
export const allPassages = () => MAKERS.map((m) => m());

// Tiny listening stories for kindergarten: picture answers only.
export function listenStory(lvl) {
  const who = R.pick(['cat', 'dog', 'bear', 'frog', 'duck', 'pig', 'fox', 'owl', 'rabbit', 'mouse']), found = R.pick(['hat', 'balloon', 'cookie', 'drum', 'kite', 'crown', 'umbrella', 'book']), where = R.pick([['tree', 'by the tree'], ['house', 'at the house'], ['boat', 'on the boat'], ['castle', 'at the castle'], ['bus', 'on the bus']]), friend = R.pick(['bee', 'lion', 'penguin', 'turtle', 'monkey']);
  const lines = [`A little ${who} went for a walk.`, `The ${who} found a ${found} ${where[1]}.`, `A ${friend} came to play too.`, 'They had fun all day.'];
  const pics = { who: ['cat', 'dog', 'bear', 'frog', 'duck', 'pig', 'fox'], found: ['hat', 'balloon', 'cookie', 'drum', 'kite', 'crown'], where: ['tree', 'house', 'boat', 'castle', 'bus'], friend: ['bee', 'lion', 'penguin', 'turtle', 'monkey'] };
  const [slot, q, a] = lvl === 1 ? ['who', 'Who went for a walk?', who] : lvl === 2 ? R.pick([['found', `What did the ${who} find?`, found], ['where', `Where was the ${found}?`, where[0]]]) : R.pick([['friend', 'Who came to play too?', friend], ['found', `What did the ${who} find?`, found], ['where', `Where was the ${found}?`, where[0]]]);
  const wrong = R.sample(pics[slot].filter((x) => x !== a), 2); if (lvl === 3 && slot === 'friend') wrong[0] = who;
  return { lines, who, q, a, options: R.shuffle([a, ...wrong]), line: { who: 0, found: 1, where: 1, friend: 2 }[slot] };
}

/* ---------- Story maker ---------- */
export const HEROES = [['dragon', 'Ember'], ['robot', 'Sprocket'], ['unicorn', 'Clementine'], ['dinosaur', 'Stomp'], ['penguin', 'Waddles'], ['fox', 'Marigold'], ['octopus', 'Inky'], ['hedgehog', 'Thimble']];
export const PLACES = [['castle', 'a castle on a cloud'], ['island', 'an island with one tree'], ['moon', 'the quiet side of the moon'], ['volcano', 'a sleepy volcano'], ['school', 'a school for animals'], ['ship', 'a ship in a storm']];
export const FINDS = [['map', 'a map that kept changing'], ['key', 'a key that hummed'], ['wand', 'a wand that only made bubbles'], ['guitar', 'a guitar that glowed'], ['light-bulb', 'a light that never went out'], ['balloon', 'a balloon as big as a bus'], ['magnet', 'a magnet that pulled in smiles'], ['umbrella', 'an umbrella that could fly']];
export const FRIENDS = [['owl', 'a wise owl'], ['snail', 'a very fast snail'], ['ghost', 'a shy ghost'], ['frog', 'a singing frog'], ['alien', 'a lost alien'], ['bear', 'a baker bear']];

export function makeStory({ hero, place, find, friend, grade }) {
  const [hp, hn] = hero, [pp, pt] = place, [fp, ft] = find, [rp, rt] = friend, rn = rt.replace(/^an? /, 'the '), g2 = grade === 2;
  const start = R.pick(['Early one morning', 'One windy day', 'On the longest day of the year', 'Just after lunch']);
  const trouble = R.pick([
    [`Oh no! ${cap(rn)} was stuck up high.`, `${cap(rn)} had climbed much too high and could not get down.`, `${hn} made a soft pile of leaves. Jump!`, `${hn} raked up a giant pile of leaves and called, "Jump! I made it soft."`, 'stuck up high', 'a pile of leaves', 'leaf'],
    [`Oh no! ${cap(rn)} was very sad.`, `${cap(rn)} was sitting alone, because nobody had come to the party.`, `${hn} sang a silly song.`, `${hn} put on a paper hat, sang the silliest song, and the party began.`, 'sad', 'a silly song', 'trumpet'],
    [`Oh no! It got very dark.`, `Suddenly all the lights went out, and ${rn} could not find the way home.`, `${hn} asked the stars for help.`, `${hn} looked up and followed the brightest star, one step at a time.`, 'dark', 'the stars', 'star'],
    [`Oh no! ${cap(rn)} was hungry.`, `${cap(rn)} had not eaten since yesterday, and the cupboard was bare.`, `${hn} made a big pot of soup.`, `${hn} stirred up a big pot of soup with everything left in the garden.`, 'hungry', 'a pot of soup', 'soup'],
  ]);
  const pages = g2 ? [
    { pics: [hp, pp], text: `${start}, ${hn} the ${hp} set off to visit ${pt}. ${hn} had packed a sandwich, a scarf and a lot of courage.` },
    { pics: [hp, fp], text: `Halfway there, something shiny lay on the path. It was ${ft}! ${hn} decided to bring it along.` },
    { pics: [rp, pp], text: `At last ${hn} arrived and met ${rt}. ${trouble[1]}` },
    { pics: [hp, trouble[6], rp], text: `${hn} thought for a moment. ${trouble[3]}` },
    { pics: [rp, fp, hp], text: `"You are a true friend," said ${rn}. ${hn} smiled and shared the ${fp.replace('light-bulb', 'light')}, and they talked until the moon came up.` },
  ] : [
    { pics: [hp, pp], text: `This is ${hn}. ${hn} is ${/^[aeiou]/.test(hp) && hp !== 'unicorn' ? 'an' : 'a'} ${hp}. ${hn} went to ${pt}.` },
    { pics: [hp, fp], text: `Look! ${hn} found ${ft}.` },
    { pics: [rp, pp], text: `Then ${hn} met ${rt}. ${trouble[0]}` },
    { pics: [hp, trouble[6], rp], text: `${trouble[2]} It worked!` },
    { pics: [rp, fp, hp], text: `Now they are friends. The end.` },
  ];
  const picQ = (q, right, pool) => ({ kind: 'choice', ask: q, options: R.shuffle([right, ...R.sample(pool.map((x) => x[0]).filter((x) => x !== right), 2)]).map((p) => ({ id: p, pic: p, say: p.replace('-', ' ') })), answer: right, hint: 'Think back to the story.', why: 'That is right, just like in the story.', sig: 'story' + q });
  const questions = [
    picQ('Who was the story about?', hp, HEROES),
    picQ(`What did ${hn} find?`, fp, FINDS),
    R.chance(0.5) ? picQ(`Where did ${hn} go?`, pp, PLACES) : picQ(`Who did ${hn} meet?`, rp, FRIENDS),
  ];
  if (g2) questions.push({ kind: 'choice', ask: `How did ${hn} help?`, options: R.shuffle([trouble[5], ...R.sample(['a pile of leaves', 'a silly song', 'the stars', 'a pot of soup'].filter((x) => x !== trouble[5]), 2)]).map((x) => ({ id: x, text: `with ${x}`, say: `with ${x}` })), answer: trouble[5], hint: 'Think about the part after the trouble.', why: `${hn} helped with ${trouble[5]}.`, sig: 'storyhow' });
  return { title: `${hn} and the ${fp.replace('light-bulb', 'light')}`, pages, questions };
}
