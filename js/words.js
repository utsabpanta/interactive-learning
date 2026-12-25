// Word lists. Every picture name used here exists in pictures.js (a test checks it).

export const PLURAL = {
  fish: 'fish', sheep: 'sheep', deer: 'deer', mouse: 'mice', leaf: 'leaves', strawberry: 'strawberries', cherry: 'cherries',
  bus: 'buses', fox: 'foxes', box: 'boxes', butterfly: 'butterflies', octopus: 'octopuses', foot: 'feet', tooth: 'teeth', peach: 'peaches', wolf: 'wolves', grapes: 'grapes', teddy: 'teddies',
};
export const plural = (w, n = 2) => (n === 1 ? w : PLURAL[w] || w + 's');

export const COUNT_PICS = ['frog', 'duck', 'bee', 'ladybug', 'snail', 'apple', 'star', 'balloon', 'cookie', 'cat', 'dog', 'fish', 'cupcake', 'crab', 'penguin', 'pig', 'chick', 'car', 'egg', 'turtle', 'butterfly', 'strawberry', 'rocket', 'teddy'];

export const RHYMES = [
  ['cat', 'bat', 'hat', 'rat'], ['dog', 'log', 'frog'], ['fox', 'ox', 'box'], ['bee', 'tree', 'key'], ['car', 'star'],
  ['bug', 'mug'], ['van', 'pan', 'fan'], ['cake', 'snake'], ['goat', 'boat', 'coat'], ['house', 'mouse'], ['bell', 'shell'],
  ['sock', 'lock', 'clock'], ['bear', 'pear', 'chair'], ['whale', 'snail'], ['nose', 'rose'], ['deer', 'ear'], ['seal', 'wheel'],
  ['egg', 'leg'], ['bed', 'bread', 'sled'], ['train', 'plane'],
];
// Pictures with no rhyme in the list above, handy as wrong answers.
export const NO_RHYME = ['sun', 'fish', 'ball', 'apple', 'cup', 'web', 'corn', 'drum', 'ghost', 'shirt', 'moon', 'milk', 'pig', 'duck', 'horse'];

// First sound -> pictures whose name clearly starts with it. c and k share a sound.
export const FIRST = {
  b: ['ball', 'bear', 'bed', 'bee', 'bus', 'bat', 'bell', 'bird', 'boat', 'book', 'bug', 'bike'],
  c: ['cat', 'car', 'cake', 'cow', 'cap', 'camel', 'corn', 'coat', 'castle', 'carrot'],
  d: ['dog', 'duck', 'door', 'deer', 'dinosaur', 'dolphin'],
  f: ['fish', 'fox', 'foot', 'fire', 'fan', 'feather'],
  g: ['goat', 'guitar', 'ghost'],
  h: ['hat', 'house', 'horse', 'heart', 'hammer', 'honey', 'hippo'],
  k: ['key', 'kite', 'kangaroo', 'koala'],
  l: ['lion', 'leaf', 'lemon', 'lock', 'leg', 'log', 'ladder'],
  m: ['moon', 'milk', 'mouse', 'monkey', 'map', 'mug', 'magnet'],
  n: ['nose', 'nut'],
  p: ['pig', 'pizza', 'pie', 'pan', 'pear', 'panda', 'pumpkin', 'pencil', 'penguin'],
  r: ['ring', 'rocket', 'rabbit', 'robot', 'rose', 'rainbow', 'rooster'],
  s: ['sun', 'sock', 'seal', 'soap', 'soup', 'salt', 'saw'],
  t: ['tiger', 'turtle', 'tent', 'tooth', 'teddy', 'taco', 'tomato'],
  v: ['van', 'violin', 'volcano'],
  w: ['web', 'wolf', 'watch', 'window', 'water', 'wave'],
  z: ['zebra'],
};
// Letters that can stand for the same sound must never be offered together.
export const SOUND_CLASH = { c: ['k', 's', 'q'], k: ['c', 'q'], s: ['c', 'z'], z: ['s'], g: ['j'], j: ['g'], f: ['v'], v: ['f'] };

export const LAST = { cat: 't', bat: 't', hat: 't', nut: 't', goat: 't', boat: 't', dog: 'g', pig: 'g', bug: 'g', mug: 'g', log: 'g', leg: 'g', bus: 's', sun: 'n', van: 'n', fan: 'n', pan: 'n', bed: 'd', sled: 'd', web: 'b', cup: 'p', map: 'p', cap: 'p', ship: 'p', drum: 'm', book: 'k' };
export const MIDDLE = { cat: 'a', hat: 'a', bat: 'a', van: 'a', pan: 'a', fan: 'a', map: 'a', cap: 'a', bed: 'e', web: 'e', leg: 'e', pig: 'i', dog: 'o', log: 'o', bug: 'u', bus: 'u', sun: 'u', cup: 'u', nut: 'u', mug: 'u' };
export const CVC = ['cat', 'hat', 'bat', 'rat', 'van', 'pan', 'fan', 'map', 'cap', 'bed', 'web', 'leg', 'pig', 'dog', 'log', 'fox', 'box', 'bug', 'bus', 'sun', 'cup', 'nut', 'mug'];
export const CCVC = ['frog', 'drum', 'crab', 'sled', 'ship', 'fish', 'duck', 'bell', 'sock', 'lock', 'tent', 'milk'];

export const SIGHT = [
  { the: 'I see the dog.', a: 'I have a hat.', I: 'I can run.', to: 'Go to bed.', you: 'I like you.', see: 'I see a bird.', go: 'Go, go, go!', we: 'We can play.', my: 'It is my hat.', is: 'It is hot.', it: 'I like it.', in: 'The cat is in the box.' },
  { and: 'You and me.', can: 'I can jump.', like: 'I like cake.', she: 'She can sing.', he: 'He is happy.', me: 'Look at me.', at: 'We are at home.', am: 'I am big.', do: 'Do you like it?', are: 'You are nice.', look: 'Look up!', here: 'Come here.', this: 'This is my dog.' },
  { was: 'It was fun.', saw: 'I saw a cat.', of: 'A cup of milk.', for: 'This is for you.', from: 'I am from here.', they: 'They can play.', then: 'Eat, then play.', them: 'I like them.', what: 'What is it?', that: 'I want that.', with: 'Come with me.', said: 'Yes, she said.', have: 'I have a pet.', does: 'What does it do?', come: 'Come and play.', some: 'I want some milk.' },
];
export const SIGHT_MIX = [['was', 'saw', 'said'], ['of', 'for', 'from'], ['they', 'then', 'them', 'that'], ['what', 'that', 'with'], ['have', 'does', 'said'], ['come', 'some', 'for']];

export const OPPOSITES = [['big', 'small'], ['hot', 'cold'], ['up', 'down'], ['in', 'out'], ['day', 'night'], ['happy', 'sad'], ['fast', 'slow'], ['open', 'closed'], ['wet', 'dry'], ['full', 'empty'], ['loud', 'quiet'], ['hard', 'soft'], ['tall', 'short'], ['on', 'off'], ['stop', 'go'], ['push', 'pull'], ['clean', 'dirty'], ['light', 'dark']];

export const GROUPS = {
  animals: { say: 'animals', pics: ['cat', 'dog', 'cow', 'frog', 'lion', 'horse', 'pig', 'zebra', 'bear', 'monkey', 'elephant', 'giraffe'] },
  food: { say: 'food', pics: ['apple', 'pizza', 'bread', 'cheese', 'carrot', 'banana', 'cookie', 'taco', 'sandwich', 'pancakes'] },
  go: { say: 'things that go', pics: ['car', 'bus', 'train', 'plane', 'bike', 'truck', 'boat', 'helicopter'] },
  wear: { say: 'things you wear', pics: ['hat', 'sock', 'shoe', 'coat', 'shirt', 'jeans', 'scarf', 'gloves'] },
  music: { say: 'things that make music', pics: ['drum', 'guitar', 'trumpet', 'violin'] },
};

/* ---- Grade 2 ---- */
export const LONG_SHORT = { // short word -> long partner with silent e
  cap: 'cape', kit: 'kite', hop: 'hope', cub: 'cube', tap: 'tape', pin: 'pine', rob: 'robe', cut: 'cute', plan: 'plane', rid: 'ride', not: 'note', tub: 'tube', can: 'cane', fin: 'fine', hug: 'huge', mad: 'made', bit: 'bite', slid: 'slide', pan: 'pane', glob: 'globe',
};
// [word, before, team, after, clue, spellings that would sound the same]
export const TEAMS1 = [
  ['train', 'tr', 'ai', 'n', 'It runs on tracks.'], ['snail', 'sn', 'ai', 'l', 'It carries its shell.'], ['rain', 'r', 'ai', 'n', 'Water from the clouds.'], ['paint', 'p', 'ai', 'nt', 'You use it with a brush.'],
  ['boat', 'b', 'oa', 't', 'It floats on water.'], ['goat', 'g', 'oa', 't', 'A farm animal with horns.'], ['toast', 't', 'oa', 'st', 'Bread that got hot and crunchy.'], ['coat', 'c', 'oa', 't', 'You wear it when it is cold.'],
  ['sheep', 'sh', 'ee', 'p', 'Its wool makes sweaters.'], ['wheel', 'wh', 'ee', 'l', 'A bike has two of these.'], ['sleep', 'sl', 'ee', 'p', 'What you do at night.'], ['green', 'gr', 'ee', 'n', 'The color of grass.'],
  ['play', 'pl', 'ay', '', 'What you do with toys.'], ['tray', 'tr', 'ay', '', 'It holds your lunch.'],
];
export const TEAMS2 = [
  ['coin', 'c', 'oi', 'n', 'A quarter is one.'], ['soil', 's', 'oi', 'l', 'Plants grow in it.'], ['point', 'p', 'oi', 'nt', 'The sharp end of a pencil.'], ['noise', 'n', 'oi', 'se', 'A loud sound.'],
  ['toy', 't', 'oy', '', 'Something you play with.'], ['boy', 'b', 'oy', '', 'A child who may grow up to be a man.'],
  ['cloud', 'cl', 'ou', 'd', 'It floats in the sky.'], ['mouse', 'm', 'ou', 'se', 'A tiny animal that squeaks.'], ['house', 'h', 'ou', 'se', 'A place to live.'], ['round', 'r', 'ou', 'nd', 'The shape of a ball.'],
  ['light', 'l', 'igh', 't', 'A lamp gives you this.'], ['night', 'n', 'igh', 't', 'When the stars come out.'], ['bright', 'br', 'igh', 't', 'Shining a lot.'],
  ['moon', 'm', 'oo', 'n', 'It shines at night.'], ['spoon', 'sp', 'oo', 'n', 'You eat soup with it.'], ['tooth', 't', 'oo', 'th', 'A dentist takes care of it.'], ['broom', 'br', 'oo', 'm', 'You sweep with it.'],
];
export const TEAM_SOUND_TWINS = { ai: ['ay'], ay: ['ai'], oi: ['oy'], oy: ['oi'], ou: ['ow'], ee: ['ea'], oa: ['ow'], oo: ['ue', 'ew'], igh: [] };
// Heard word -> spellings a child might try that are not words.
export const TRICKY = {
  friend: ['frend', 'freind', 'frind'], because: ['becuz', 'becaus', 'becose'], people: ['peeple', 'pepole', 'peple'], again: ['agen', 'agian', 'agane'], school: ['skool', 'scool', 'shcool'], said: ['sed', 'siad', 'sayd'],
  laugh: ['laff', 'lauph', 'lagh'], enough: ['enuff', 'enouf', 'enugh'], every: ['evry', 'evrey', 'everey'], beautiful: ['beutiful', 'butiful', 'beautifull'], money: ['muney', 'monney', 'munny'], water: ['watter', 'wotter', 'watur'], could: ['coud', 'culd', 'kould'], listen: ['lissen', 'lisen', 'listin'], answer: ['anser', 'anwser', 'ansir'], thought: ['thot', 'thaught', 'thougt'],
};

export const PREFIX = [
  { p: 'un', base: 'happy', whole: 'unhappy', means: 'not happy' }, { p: 'un', base: 'safe', whole: 'unsafe', means: 'not safe' }, { p: 'un', base: 'fair', whole: 'unfair', means: 'not fair' }, { p: 'un', base: 'kind', whole: 'unkind', means: 'not kind' }, { p: 'un', base: 'lucky', whole: 'unlucky', means: 'not lucky' }, { p: 'un', base: 'even', whole: 'uneven', means: 'not even' }, { p: 'un', base: 'able', whole: 'unable', means: 'not able' },
  { p: 're', base: 'tell', whole: 'retell', means: 'tell again' }, { p: 're', base: 'read', whole: 'reread', means: 'read again' }, { p: 're', base: 'fill', whole: 'refill', means: 'fill again' }, { p: 're', base: 'build', whole: 'rebuild', means: 'build again' }, { p: 're', base: 'play', whole: 'replay', means: 'play again' }, { p: 're', base: 'paint', whole: 'repaint', means: 'paint again' }, { p: 're', base: 'heat', whole: 'reheat', means: 'heat again' },
];
export const SUFFIX = [
  { s: 'ful', base: 'color', whole: 'colorful', means: 'full of color' }, { s: 'ful', base: 'help', whole: 'helpful', means: 'full of help' }, { s: 'ful', base: 'joy', whole: 'joyful', means: 'full of joy' }, { s: 'ful', base: 'care', whole: 'careful', means: 'full of care' }, { s: 'ful', base: 'hope', whole: 'hopeful', means: 'full of hope' },
  { s: 'less', base: 'fear', whole: 'fearless', means: 'without fear' }, { s: 'less', base: 'sleep', whole: 'sleepless', means: 'without sleep' }, { s: 'less', base: 'cloud', whole: 'cloudless', means: 'without a cloud' }, { s: 'less', base: 'end', whole: 'endless', means: 'without an end' }, { s: 'less', base: 'spot', whole: 'spotless', means: 'without a spot' },
];
export const IRREG_PLURAL = { foot: 'feet', tooth: 'teeth', mouse: 'mice', child: 'children', man: 'men', woman: 'women', goose: 'geese', person: 'people', leaf: 'leaves', wolf: 'wolves' };
export const IRREG_WRONG = { foot: ['foots', 'feets'], tooth: ['tooths', 'teeths'], mouse: ['mouses', 'mices'], child: ['childs', 'childrens'], man: ['mans', 'mens'], woman: ['womans', 'womens'], goose: ['gooses', 'geeses'], person: ['persones', 'peoples'], leaf: ['leafs', 'leavs'], wolf: ['wolfs', 'wolfes'] };
// verb -> [past, wrong, wrong, sentence]
export const IRREG_PAST = {
  sit: ['sat', 'sitted', 'satted', 'We ___ by the fire last night.'], hide: ['hid', 'hided', 'hidded', 'The cat ___ under the bed yesterday.'], tell: ['told', 'telled', 'tolded', 'Grandpa ___ us a story last night.'], run: ['ran', 'runned', 'ranned', 'I ___ all the way home yesterday.'], go: ['went', 'goed', 'wented', 'They ___ to the zoo last week.'], see: ['saw', 'seed', 'sawed', 'She ___ a rainbow yesterday.'], eat: ['ate', 'eated', 'ated', 'We ___ pancakes this morning.'], make: ['made', 'maked', 'maded', 'He ___ a card for Mom yesterday.'], fly: ['flew', 'flied', 'flewed', 'The kite ___ over the trees yesterday.'], swim: ['swam', 'swimmed', 'swammed', 'The duck ___ across the pond this morning.'], give: ['gave', 'gived', 'gaved', 'My friend ___ me a sticker yesterday.'], write: ['wrote', 'writed', 'wroted', 'I ___ a letter last week.'], sing: ['sang', 'singed', 'sanged', 'The class ___ a song this morning.'], take: ['took', 'taked', 'tooked', 'Dad ___ a picture of us yesterday.'],
};
// sentence, answer, wrong ones
export const REFLEXIVE = [['I made this sandwich by ___.', 'myself'], ['You can be proud of ___, Max.', 'yourself'], ['Emma dressed ___ for school.', 'herself'], ['Ben hurt ___ when he fell.', 'himself'], ['The kitten washed ___ with its tongue.', 'itself'], ['We built the fort by ___.', 'ourselves'], ['The twins cleaned the room by ___.', 'themselves']];
export const COLLECTIVE = [['a ___ of birds', 'flock', ['deck', 'school']], ['a ___ of cows', 'herd', ['deck', 'swarm']], ['a ___ of fish', 'school', ['deck', 'herd']], ['a ___ of wolves', 'pack', ['deck', 'school']], ['a ___ of bees', 'swarm', ['deck', 'herd']], ['a ___ of cards', 'deck', ['flock', 'herd']], ['a ___ of grapes', 'bunch', ['herd', 'deck']]];
export const ADJ_ADV = [['The turtle walks ___.', 'slowly', 'slow'], ['The baby is ___.', 'quiet', 'quietly'], ['Please close the door ___.', 'softly', 'soft'], ['That was a ___ dog.', 'loud', 'loudly'], ['She sang ___.', 'sweetly', 'sweet'], ['We had a ___ snack.', 'quick', 'quickly'], ['The lion roared ___.', 'proudly', 'proud'], ['He is a ___ runner.', 'careful', 'carefully']];

export const CONTRACTIONS = { "can't": 'can not', "don't": 'do not', "isn't": 'is not', "didn't": 'did not', "aren't": 'are not', "won't": 'will not', "I'm": 'I am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "it's": 'it is', "she's": 'she is', "he's": 'he is', "I'll": 'I will', "we'll": 'we will', "they'll": 'they will', "let's": 'let us', "doesn't": 'does not', "wasn't": 'was not' };
export const POSSESSIVE = [['the ball that belongs to the dog', "the dog's ball", 'the dogs ball', "the dog ball's"], ['the hat that belongs to Mia', "Mia's hat", 'Mias hat', "Mia hat's"], ['the nest that belongs to the bird', "the bird's nest", 'the birds nest', "the bird nest's"], ['the bike that belongs to Leo', "Leo's bike", 'Leos bike', "Leo bike's"], ['the crown that belongs to the queen', "the queen's crown", 'the queens crown', "the queen crown's"], ['the drum that belongs to Sam', "Sam's drum", 'Sams drum', "Sam drum's"]];
// Which sentence has its capitals right? [right, wrong, wrong]
export const CAPITALS = [
  ['We ate pie on Thanksgiving.', 'We ate pie on thanksgiving.', 'We ate Pie on thanksgiving.'], ['My aunt lives in Chicago.', 'My aunt lives in chicago.', 'My Aunt lives in chicago.'], ['The Ohio River is long.', 'The ohio river is long.', 'the Ohio river is long.'], ['We wear green on Earth Day.', 'We wear green on earth day.', 'We wear Green on earth Day.'], ['My cousin moved to Texas.', 'My cousin moved to texas.', 'my Cousin moved to texas.'], ['Is the zoo open on Monday?', 'Is the zoo open on monday?', 'is the Zoo open on monday?'], ['We flew to New York.', 'We flew to new york.', 'We Flew to new York.'],
];
// [first, second, clue]
export const COMPOUNDS = [
  ['snow', 'man', 'You build it from white, cold stuff.'], ['sun', 'flower', 'A tall yellow plant that faces the light.'], ['rain', 'bow', 'Colors in the sky after a storm.'], ['butter', 'fly', 'An insect with big, pretty wings.'], ['basket', 'ball', 'You bounce it and shoot it through a hoop.'], ['tooth', 'brush', 'You use it to clean your teeth.'], ['pan', 'cake', 'A flat breakfast food with syrup.'], ['lady', 'bug', 'A red insect with black spots.'], ['cup', 'cake', 'A tiny treat with frosting.'], ['straw', 'berry', 'A small red fruit.'], ['back', 'pack', 'You carry your books in it.'], ['sail', 'boat', 'The wind pushes it over the water.'], ['skate', 'board', 'You stand on it and roll.'], ['book', 'shelf', 'A place to keep stories.'], ['bird', 'house', 'A tiny home in a tree.'], ['light', 'house', 'It shines to help ships.'], ['note', 'book', 'You write in it at school.'], ['moon', 'light', 'It helps you see at night.'], ['foot', 'print', 'You leave it behind in the sand.'], ['door', 'bell', 'A visitor pushes it.'],
];
export const COMPOUND_PICS = { snowman: 'snowman', sunflower: 'sunflower', rainbow: 'rainbow', butterfly: 'butterfly', basketball: 'basketball', toothbrush: 'toothbrush', pancake: 'pancakes', ladybug: 'ladybug', cupcake: 'cupcake', strawberry: 'strawberry', backpack: 'backpack', sailboat: 'sailboat', skateboard: 'skateboard' };

export const SYNONYMS = [['big', 'large'], ['happy', 'glad'], ['small', 'tiny'], ['fast', 'quick'], ['start', 'begin'], ['smart', 'clever'], ['yell', 'shout'], ['sleepy', 'tired'], ['jump', 'leap'], ['scared', 'afraid'], ['finish', 'end'], ['gift', 'present'], ['silent', 'quiet'], ['pretty', 'beautiful'], ['mad', 'angry'], ['rock', 'stone']];
export const ANTONYMS = [['brave', 'afraid'], ['early', 'late'], ['heavy', 'light'], ['full', 'empty'], ['arrive', 'leave'], ['strong', 'weak'], ['rough', 'smooth'], ['ancient', 'new'], ['remember', 'forget'], ['wide', 'narrow'], ['noisy', 'quiet'], ['shallow', 'deep']];
// weakest to strongest
export const SHADES = [['cool', 'cold', 'freezing'], ['warm', 'hot', 'boiling'], ['whisper', 'talk', 'shout'], ['walk', 'jog', 'sprint'], ['small', 'tiny', 'microscopic'], ['big', 'huge', 'gigantic'], ['toss', 'throw', 'hurl'], ['nibble', 'eat', 'gobble'], ['good', 'great', 'amazing'], ['damp', 'wet', 'soaked'], ['tap', 'knock', 'pound'], ['glad', 'happy', 'overjoyed']];
export const CONTEXT = [
  ['The enormous whale was longer than two buses. What does enormous mean?', 'very big', ['very small', 'very fast', 'very old']], ['Dad was exhausted, so he went right to bed. What does exhausted mean?', 'very tired', ['very hungry', 'very excited', 'very late']], ['The puppy was so timid that it hid behind the couch. What does timid mean?', 'shy', ['brave', 'hungry', 'fluffy']], ['The floor was slick, and I almost slipped. What does slick mean?', 'smooth and slippery', ['dry and dusty', 'soft and warm', 'loud and squeaky']], ['We must repair the bike because the chain broke. What does repair mean?', 'fix', ['paint', 'sell', 'ride']], ['The soup was so tasty that everyone wanted a second bowl. What does tasty mean?', 'good to eat', ['too hot', 'very salty', 'hard to make']], ['The narrow path only had room for one person. What does narrow mean?', 'not wide', ['not long', 'not flat', 'not safe']], ['She was furious when someone stepped on her sand castle. What does furious mean?', 'very angry', ['very happy', 'very sleepy', 'very proud']], ['The fragile cup broke when I set it down. What does fragile mean?', 'easy to break', ['easy to clean', 'hard to see', 'full of water']], ['At dawn, the sun peeked up and the birds woke. What does dawn mean?', 'early morning', ['middle of the night', 'lunch time', 'a rainy day']],
];
// One right order each. The capital letter and the end mark show the first and last word.
export const SENTENCES = [
  ['The dog ran home.', 'My cat likes milk.', 'We can ride bikes.', 'I lost my tooth.', 'She drew a star.', 'Birds sing every morning.', 'He kicked the ball.', 'The soup is hot.', 'Snow fell last night.', 'Frogs eat many bugs.'],
  ['Grandma let me stir the batter.', 'We made a fort with pillows.', 'My sister can play the drums.', 'The bus stops near our school.', 'A tiny ant carried the crumb.', 'Dad read us a funny story.', 'The moon was big and bright.', 'I put my shoes under my bed.', 'Our class planted seeds in spring.'],
  ['I wanted to play, but it was raining.', 'We ate lunch, and then we went swimming.', 'He was cold, so he put on a coat.', 'The baby cried because she was hungry.', 'I will read a book before I sleep.', 'We can walk, or we can take the bus.', 'She smiled when the puppy licked her hand.'],
];
export const SPELL = [
  ['jump', 'fast', 'help', 'stop', 'went', 'best', 'milk', 'drum', 'frog', 'nest', 'sand', 'wish', 'chip', 'rock', 'this', 'glad'],
  ['cake', 'bike', 'home', 'make', 'line', 'rope', 'cute', 'paint', 'play', 'tree', 'boat', 'light', 'moon', 'green', 'snow', 'train'],
  ['jumping', 'running', 'stopped', 'boxes', 'babies', 'happy', 'winter', 'rabbit', 'pencil', 'sister', 'farmer', 'summer', 'little', 'funny', 'butter', 'paper'],
  ['friend', 'because', 'people', 'school', 'again', 'water', 'answer', 'family', 'kitchen', 'question', 'morning', 'different', 'together', 'birthday', 'outside', 'everyone'],
];
