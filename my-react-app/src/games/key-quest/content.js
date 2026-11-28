// Lesson data only. Every home-row lesson stays on keys the learner has already met.
export const LEVELS = {
  home: [
    { id: 'asdf', kind: 'letters', pool: 'asdf' },
    { id: 'jkl', kind: 'letters', pool: 'jkl;' },
    { id: 'home', kind: 'letters', pool: 'asdfjkl;' },
    { id: 'combos', kind: 'pairs', pool: 'asdfjkl;' },
    { id: 'words', kind: 'words', pool: ['ask', 'dad', 'sad', 'fall', 'flask', 'salad', 'glad', 'lads', 'half', 'shall', 'flash', 'hall', 'dash', 'lass'] },
  ],
  words: [
    { id: 'first', kind: 'words', pool: ['cat', 'sun', 'dog', 'red', 'big', 'hat', 'cup', 'run'] },
    { id: 'second', kind: 'words', pool: ['star', 'book', 'play', 'tree', 'fish', 'moon', 'jump', 'rain'] },
    { id: 'third', kind: 'words', pool: ['learn', 'bird', 'happy', 'green', 'water', 'smile', 'cloud', 'house'] },
    { id: 'fourth', kind: 'words', pool: ['friend', 'school', 'garden', 'planet', 'rabbit', 'yellow', 'little', 'bright'] },
  ],
  speed: [{ id: 'sprint', kind: 'sentences' }],
}

export const SENTENCES = [
  'the little bird can fly and play in the bright blue sky',
  'we read a good book under the big green tree',
  'my friend and i like to jump in the warm rain',
  'the sun is up so we can run and play outside',
  'a happy fish swims in the cool clear water',
  'the moon and the stars shine over our house',
  'she can see a small rabbit in the garden',
  'we learn new words at school every day',
]
