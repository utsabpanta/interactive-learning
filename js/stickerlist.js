// Every sticker there is to win. Names are pictures in pictures.js.
export const POOL = {
  k: ['cat', 'dog', 'pig', 'cow', 'duck', 'fox', 'bear', 'lion', 'frog', 'snail', 'bee', 'butterfly', 'owl', 'rabbit', 'mouse', 'horse', 'sheep', 'panda', 'penguin', 'turtle', 'hedgehog', 'chick', 'ladybug', 'deer', 'rainbow', 'snowman', 'tulip', 'sunflower', 'mushroom', 'kite', 'balloon', 'tent', 'house', 'tractor', 'train', 'teddy', 'umbrella', 'cupcake', 'strawberry', 'dinosaur', 'unicorn', 'giraffe', 'elephant', 'zebra', 'kangaroo', 'otter'],
  g2: ['rocket', 'ufo', 'alien', 'robot', 'satellite', 'planet', 'comet', 'star', 'full-moon', 'globe', 'telescope', 'castle', 'dragon', 'octopus', 'shark', 'whale', 'dolphin', 'dinosaur', 'unicorn', 'ghost', 'wizard', 'ninja', 'detective', 'volcano', 'island', 'trophy', 'medal', 'crown', 'gem', 'guitar', 'skateboard', 'tiger', 'wolf', 'raccoon', 'panda', 'fox', 'pizza', 'doughnut', 'taco', 'game', 'magnet', 'wand', 'parachute', 'helicopter', 'squid', 'parrot'],
};
export const ALL_STICKERS = [...new Set([...POOL.k, ...POOL.g2])];
