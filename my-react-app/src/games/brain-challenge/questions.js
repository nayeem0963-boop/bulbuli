// The puzzles of the Brain Challenge: five kinds, each built at four levels of difficulty.
//   numbers  what number comes next in the pattern
//   matrix   which picture fills the empty square of a 3 x 3 grid
//   odd      which one does not belong
//   verbal   word comparisons and short reasoning (English and Bangla)
//   spatial  which shape is the same one, just turned around (not flipped)
// Every builder takes a seeded random generator and returns a question:
//   { id, kind, level, prompt: {en, bn}, explain: {en, bn}, options: [...], answer: <index of the right option>, ...extras }
import { pick, randomInt, shuffle } from './random.js'

export const KINDS = ['numbers', 'matrix', 'odd', 'verbal', 'spatial']
export const LEVELS = [1, 2, 3, 4]

const unique = (values) => [...new Set(values)]

/** Puts the right option among the wrong ones, in a random place. */
function withAnswer(random, correct, wrong) {
  const options = shuffle(random, [correct, ...wrong])
  return { options, answer: options.findIndex((option) => option === correct || JSON.stringify(option) === JSON.stringify(correct)) }
}

/* ------------------------------------------------------------------ */
/* numbers                                                             */
/* ------------------------------------------------------------------ */

const NUMBER_RULES = {
  plus: (random) => { const d = randomInt(random, 2, 6); const a = randomInt(random, 1, 12); return { shown: [0, 1, 2, 3].map((i) => a + d * i), next: a + 4 * d, text: { en: `Each number is ${d} more than the one before.`, bn: `প্রতিটি সংখ্যা আগেরটির চেয়ে ${d} বেশি।` }, near: [a + 4 * d + d, a + 3 * d + 1] } },
  times: (random) => { const r = pick(random, [2, 3]); const a = randomInt(random, 1, 3); const shown = [0, 1, 2, 3].map((i) => a * r ** i); return { shown, next: a * r ** 4, text: { en: `Each number is ${r} times the one before.`, bn: `প্রতিটি সংখ্যা আগেরটির ${r} গুণ।` }, near: [shown[3] + r, shown[3] * (r + 1)] } },
  alternate: (random) => { const x = randomInt(random, 2, 4); const y = randomInt(random, 5, 8); const a = randomInt(random, 1, 8); const shown = [a, a + x, a + x + y, a + 2 * x + y]; return { shown, next: a + 2 * x + 2 * y, text: { en: `The steps go +${x}, +${y}, +${x}, +${y}...`, bn: `ধাপগুলো +${x}, +${y}, +${x}, +${y}...` }, near: [shown[3] + x, shown[3] + x + y + 1] } },
  squares: (random) => { const s = randomInt(random, 1, 4); const shown = [0, 1, 2, 3].map((i) => (s + i) ** 2); return { shown, next: (s + 4) ** 2, text: { en: 'These are square numbers: 1×1, 2×2, 3×3...', bn: 'এগুলো বর্গ সংখ্যা: ১×১, ২×২, ৩×৩...' }, near: [shown[3] + 2 * (s + 3), (s + 4) ** 2 - 1] } },
  growing: (random) => { const a = randomInt(random, 1, 6); const shown = [a, a + 1, a + 3, a + 6]; return { shown, next: a + 10, text: { en: 'The steps grow: +1, +2, +3, +4...', bn: 'ধাপ বাড়ছে: +১, +২, +৩, +৪...' }, near: [a + 9, a + 11] } },
  fibonacci: (random) => { const a = randomInt(random, 1, 4); const b = randomInt(random, 2, 5); const s = [a, b, a + b, a + 2 * b]; s.push(s[2] + s[3]); return { shown: s.slice(0, 4), next: s[4], text: { en: 'Add the last two numbers to get the next one.', bn: 'শেষ দুটি সংখ্যা যোগ করলে পরেরটি।' }, near: [s[3] + s[3] - s[2] + 1, s[3] + 1] } },
}
const NUMBER_RULE_BY_LEVEL = { 1: ['plus'], 2: ['times', 'plus'], 3: ['alternate', 'squares'], 4: ['growing', 'fibonacci'] }

/** Every number a rule would give next for these four terms. A fair puzzle has exactly one. */
export function predictNext(t) {
  const [a, b, c, d] = t
  const diffs = [b - a, c - b, d - c]
  const nexts = []
  if (diffs.every((x) => x === diffs[0])) nexts.push(d + diffs[0])
  const r = b / a
  if (Number.isInteger(r) && r > 1 && c === b * r && d === c * r) nexts.push(d * r)
  if (diffs[0] === diffs[2] && diffs[0] !== diffs[1]) nexts.push(d + diffs[1])
  const roots = t.map(Math.sqrt)
  if (roots.every(Number.isInteger) && roots.every((x, i) => i === 0 || x - roots[i - 1] === 1)) nexts.push((roots[3] + 1) ** 2)
  if (diffs[1] === diffs[0] + 1 && diffs[2] === diffs[1] + 1) nexts.push(d + diffs[2] + 1)
  if (c === a + b && d === b + c) nexts.push(c + d)
  return unique(nexts)
}

function buildNumbers(random, level, id) {
  let rule
  for (let attempt = 0; attempt < 60; attempt += 1) {
    rule = NUMBER_RULES[pick(random, NUMBER_RULE_BY_LEVEL[level])](random)
    const nexts = predictNext(rule.shown)
    if (nexts.length === 1 && nexts[0] === rule.next) break // one rule only, so one right answer
  }
  const wrong = unique([...rule.near, rule.next + 1, rule.next - 1, rule.next + 2, rule.next - 2, rule.next + 5]).filter((n) => n !== rule.next && n > 0)
  const { options, answer } = withAnswer(random, rule.next, shuffle(random, wrong).slice(0, 3))
  return {
    id, kind: 'numbers', level,
    prompt: { en: 'Which number comes next?', bn: 'পরের সংখ্যাটি কোনটি?' },
    explain: rule.text,
    sequence: rule.shown,
    options, answer,
  }
}

/* ------------------------------------------------------------------ */
/* matrix                                                              */
/* ------------------------------------------------------------------ */

export const MATRIX_SHAPES = ['circle', 'square', 'triangle']
export const MATRIX_COLORS = ['#e4572e', '#2a9d8f', '#3a7bd5']
const COUNTS = [1, 2, 3]

/** The picture in a square: its shape, colour and count follow Latin-square rules (each row and column uses each value once). */
export function matrixCell(row, column, level) {
  return {
    shape: MATRIX_SHAPES[(row + column) % 3],
    color: level >= 2 ? MATRIX_COLORS[(row + 2 * column) % 3] : MATRIX_COLORS[0],
    count: level >= 3 ? COUNTS[(2 * row + column) % 3] : 1,
  }
}

function buildMatrix(random, level, id) {
  // a random rearrangement of the shapes, colours and counts keeps every grid different but just as fair
  const shapes = shuffle(random, MATRIX_SHAPES)
  const colors = shuffle(random, MATRIX_COLORS)
  const counts = level >= 4 ? shuffle(random, COUNTS) : COUNTS
  const base = (r, c) => {
    const cell = matrixCell(r, c, level)
    return { shape: shapes[MATRIX_SHAPES.indexOf(cell.shape)], color: colors[MATRIX_COLORS.indexOf(cell.color)], count: counts[COUNTS.indexOf(cell.count)] }
  }
  const grid = Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, c) => base(r, c)))
  const correct = grid[2][2]
  const changes = []
  changes.push({ ...correct, shape: pick(random, shapes.filter((s) => s !== correct.shape)) })
  if (level >= 2) changes.push({ ...correct, color: pick(random, colors.filter((c) => c !== correct.color)) })
  if (level >= 3) changes.push({ ...correct, count: pick(random, counts.filter((n) => n !== correct.count)) })
  // fill up to three wrong answers with a second, different change
  const extra = { ...correct, shape: shapes.find((s) => s !== correct.shape && s !== changes[0].shape) }
  if (level >= 2) extra.color = colors.find((c) => c !== correct.color)
  if (level === 1) changes.push({ ...correct, count: 2 }) // only three shapes exist, so a different number of pictures makes the fourth choice
  const wrong = [...changes, extra].filter((cell, index, all) => JSON.stringify(cell) !== JSON.stringify(correct) && all.findIndex((other) => JSON.stringify(other) === JSON.stringify(cell)) === index)
  const { options, answer } = withAnswer(random, correct, wrong.slice(0, 3))
  return {
    id, kind: 'matrix', level,
    prompt: { en: 'Which picture goes in the empty square?', bn: 'ফাঁকা ঘরে কোন ছবিটি বসবে?' },
    explain: {
      en: level === 1 ? 'Every row and every column has each shape once.' : 'Each row and each column uses every shape, colour and number of pictures once.',
      bn: level === 1 ? 'প্রতিটি সারি ও কলামে প্রতিটি আকার একবার করে আছে।' : 'প্রতিটি সারি ও কলামে প্রতিটি আকার, রং ও সংখ্যা একবার করে আছে।',
    },
    grid, options, answer,
  }
}

/* ------------------------------------------------------------------ */
/* odd one out                                                         */
/* ------------------------------------------------------------------ */

export const ODD = {
  1: [
    { items: ['🍎', '🍌', '🍇', '🚗'], odd: '🚗', explain: { en: 'The others are fruit.', bn: 'বাকিগুলো ফল।' } },
    { items: ['🐶', '🐱', '🐰', '🌳'], odd: '🌳', explain: { en: 'The others are animals.', bn: 'বাকিগুলো প্রাণী।' } },
    { items: ['🚲', '🚌', '🚂', '🍕'], odd: '🍕', explain: { en: 'The others are ways to travel.', bn: 'বাকিগুলো যাতায়াতের বাহন।' } },
    { items: ['🌞', '🌙', '⭐', '🍞'], odd: '🍞', explain: { en: 'The others are in the sky.', bn: 'বাকিগুলো আকাশে থাকে।' } },
    { items: ['🍕', '🍔', '🌭', '🚌'], odd: '🚌', explain: { en: 'The others are food.', bn: 'বাকিগুলো খাবার।' } },
    { items: ['⚽', '🏀', '🎾', '🍎'], odd: '🍎', explain: { en: 'The others are balls for sport.', bn: 'বাকিগুলো খেলার বল।' } },
  ],
  2: [
    { items: ['2', '4', '6', '9', '8'], odd: '9', explain: { en: 'The others are even numbers.', bn: 'বাকিগুলো জোড় সংখ্যা।' } },
    { items: ['🐟', '🐬', '🐳', '🐘', '🦈'], odd: '🐘', explain: { en: 'The others live in the sea.', bn: 'বাকিগুলো সাগরে থাকে।' } },
    { items: ['10', '20', '35', '40', '50'], odd: '35', explain: { en: 'The others are multiples of 10.', bn: 'বাকিগুলো ১০-এর গুণিতক।' } },
    { items: ['🐦', '🦅', '🦆', '🐟', '🦉'], odd: '🐟', explain: { en: 'The others are birds.', bn: 'বাকিগুলো পাখি।' } },
    { items: ['5', '10', '15', '20', '22'], odd: '22', explain: { en: 'The others are in the 5 times table.', bn: 'বাকিগুলো ৫-এর ঘরের নামতায় আছে।' } },
    { items: ['🍎', '🍌', '🍇', '🥕', '🍊'], odd: '🥕', explain: { en: 'The others are fruit. A carrot is a vegetable.', bn: 'বাকিগুলো ফল। গাজর একটি সবজি।' } },
  ],
  3: [
    { items: ['4', '9', '16', '20', '25'], odd: '20', explain: { en: 'The others are square numbers (2×2, 3×3, 4×4, 5×5).', bn: 'বাকিগুলো বর্গ সংখ্যা (২×২, ৩×৩, ৪×৪, ৫×৫)।' } },
    { items: ['3', '5', '7', '9', '11'], odd: '9', explain: { en: 'The others are prime numbers.', bn: 'বাকিগুলো মৌলিক সংখ্যা।' } },
    { items: ['3', '6', '9', '12', '14'], odd: '14', explain: { en: 'The others are in the 3 times table.', bn: 'বাকিগুলো ৩-এর ঘরের নামতায় আছে।' } },
    { items: ['7', '14', '21', '28', '30'], odd: '30', explain: { en: 'The others are in the 7 times table.', bn: 'বাকিগুলো ৭-এর ঘরের নামতায় আছে।' } },
    { items: ['1', '3', '6', '10', '12'], odd: '12', explain: { en: 'The others are 1, 1+2, 1+2+3 and 1+2+3+4 (triangle numbers). Next would be 15.', bn: 'বাকিগুলো ১, ১+২, ১+২+৩ ও ১+২+৩+৪ (ত্রিভুজ সংখ্যা)। পরেরটি ১৫।' } },
    { items: ['9', '15', '21', '27', '28'], odd: '28', explain: { en: 'The others are odd numbers in the 3 times table.', bn: 'বাকিগুলো ৩-এর ঘরের নামতার বিজোড় সংখ্যা।' } },
  ],
  4: [
    { items: ['12', '18', '24', '30', '35'], odd: '35', explain: { en: 'The others are multiples of 6.', bn: 'বাকিগুলো ৬-এর গুণিতক।' } },
    { items: ['8', '27', '64', '100', '125'], odd: '100', explain: { en: 'The others are cube numbers (2×2×2, 3×3×3, 4×4×4, 5×5×5).', bn: 'বাকিগুলো ঘন সংখ্যা (২×২×২, ৩×৩×৩, ৪×৪×৪, ৫×৫×৫)।' } },
    { items: ['121', '144', '169', '196', '200'], odd: '200', explain: { en: 'The others are square numbers (11×11, 12×12, 13×13, 14×14).', bn: 'বাকিগুলো বর্গ সংখ্যা (১১×১১, ১২×১২, ১৩×১৩, ১৪×১৪)।' } },
    { items: ['11', '13', '17', '19', '21'], odd: '21', explain: { en: 'The others are prime numbers. 21 = 3 × 7.', bn: 'বাকিগুলো মৌলিক সংখ্যা। ২১ = ৩ × ৭।' } },
    { items: ['15', '30', '45', '60', '65'], odd: '65', explain: { en: 'The others are multiples of 15.', bn: 'বাকিগুলো ১৫-এর গুণিতক।' } },
    { items: ['100', '81', '64', '49', '50'], odd: '50', explain: { en: 'The others are square numbers (10×10, 9×9, 8×8, 7×7).', bn: 'বাকিগুলো বর্গ সংখ্যা (১০×১০, ৯×৯, ৮×৮, ৭×৭)।' } },
  ],
}

function buildOdd(random, level, id) {
  const item = pick(random, ODD[level])
  const options = shuffle(random, item.items)
  return {
    id, kind: 'odd', level,
    prompt: { en: 'Which one does not belong with the others?', bn: 'কোনটি বাকিদের সাথে মেলে না?' },
    explain: item.explain,
    options, answer: options.indexOf(item.odd),
  }
}

/* ------------------------------------------------------------------ */
/* verbal reasoning                                                    */
/* ------------------------------------------------------------------ */

const T = (en, bn) => ({ en, bn })
const VERBAL = {
  1: [
    { prompt: T('A bird flies in the sky. A fish swims in the ...', 'পাখি ওড়ে আকাশে। মাছ সাঁতার কাটে ...'), right: T('water', 'পানিতে'), wrong: [T('tree', 'গাছে'), T('road', 'রাস্তায়'), T('cloud', 'মেঘে')], explain: T('A fish lives in water.', 'মাছ পানিতে থাকে।') },
    { prompt: T('A cat says meow. A dog says ...', 'বিড়াল বলে মিউ। কুকুর বলে ...'), right: T('woof', 'ঘেউ ঘেউ'), wrong: [T('moo', 'হাম্বা'), T('quack', 'প্যাক প্যাক'), T('caw', 'কা কা')], explain: T('A dog says woof.', 'কুকুর বলে ঘেউ ঘেউ।') },
    { prompt: T('Which animal is the biggest?', 'কোন প্রাণীটি সবচেয়ে বড়?'), right: T('elephant', 'হাতি'), wrong: [T('mouse', 'ইঁদুর'), T('cat', 'বিড়াল'), T('dog', 'কুকুর')], explain: T('An elephant is much bigger than the others.', 'হাতি বাকিগুলোর চেয়ে অনেক বড়।') },
    { prompt: T('Hot is to cold as day is to ...', 'গরম যেমন ঠান্ডার উল্টো, দিন তেমন ...-এর উল্টো'), right: T('night', 'রাত'), wrong: [T('sun', 'সূর্য'), T('light', 'আলো'), T('morning', 'সকাল')], explain: T('Day and night are opposites, like hot and cold.', 'গরম-ঠান্ডার মতো দিন-রাতও উল্টো।') },
  ],
  2: [
    { prompt: T('A hand wears a glove. A foot wears a ...', 'হাতে পরে গ্লাভস। পায়ে পরে ...'), right: T('sock', 'মোজা'), wrong: [T('hat', 'টুপি'), T('ring', 'আংটি'), T('scarf', 'মাফলার')], explain: T('A sock goes on a foot, like a glove on a hand.', 'গ্লাভস যেমন হাতে, মোজা তেমন পায়ে।') },
    { prompt: T('A pen is for writing. A knife is for ...', 'কলম দিয়ে লেখা হয়। ছুরি দিয়ে ...'), right: T('cutting', 'কাটা হয়'), wrong: [T('reading', 'পড়া হয়'), T('drawing', 'আঁকা হয়'), T('singing', 'গান গাওয়া হয়')], explain: T('A knife is used for cutting.', 'ছুরি দিয়ে কাটা হয়।') },
    { prompt: T('Which word means the opposite of "brave"?', '"সাহসী"-র উল্টো শব্দ কোনটি?'), right: T('scared', 'ভীতু'), wrong: [T('strong', 'শক্তিশালী'), T('kind', 'দয়ালু'), T('loud', 'জোরালো')], explain: T('Brave means not afraid, so the opposite is scared.', 'সাহসী মানে ভয় না পাওয়া, তাই উল্টো হলো ভীতু।') },
    { prompt: T('We see with our eyes. We hear with our ...', 'আমরা চোখ দিয়ে দেখি। আমরা ... দিয়ে শুনি।'), right: T('ears', 'কান'), wrong: [T('hands', 'হাত'), T('nose', 'নাক'), T('feet', 'পা')], explain: T('We hear with our ears.', 'আমরা কান দিয়ে শুনি।') },
  ],
  3: [
    { prompt: T('All roses are flowers. All flowers need water. So roses ...', 'সব গোলাপ ফুল। সব ফুলের পানি লাগে। তাহলে গোলাপের ...'), right: T('need water', 'পানি লাগে'), wrong: [T('are trees', 'গাছ'), T('do not need water', 'পানি লাগে না'), T('are not flowers', 'ফুল নয়')], explain: T('Roses are flowers, and flowers need water.', 'গোলাপ ফুল, আর ফুলের পানি লাগে।') },
    { prompt: T('Sam is taller than Mia. Mia is taller than Raj. Who is the shortest?', 'সাম মিয়ার চেয়ে লম্বা। মিয়া রাজের চেয়ে লম্বা। সবচেয়ে ছোট কে?'), right: T('Raj', 'রাজ'), wrong: [T('Sam', 'সাম'), T('Mia', 'মিয়া'), T('We cannot tell', 'বলা যায় না')], explain: T('Sam > Mia > Raj, so Raj is the shortest.', 'সাম > মিয়া > রাজ, তাই রাজ সবচেয়ে ছোট।') },
    { prompt: T('If today is Monday, what day will it be in 3 days?', 'আজ সোমবার হলে ৩ দিন পরে কী বার হবে?'), right: T('Thursday', 'বৃহস্পতিবার'), wrong: [T('Wednesday', 'বুধবার'), T('Friday', 'শুক্রবার'), T('Tuesday', 'মঙ্গলবার')], explain: T('Monday + 3 days: Tuesday, Wednesday, Thursday.', 'সোমবারের ৩ দিন পরে: মঙ্গল, বুধ, বৃহস্পতি।') },
    { prompt: T('No fish can fly. A shark is a fish. So a shark ...', 'কোনো মাছ উড়তে পারে না। হাঙর একটি মাছ। তাহলে হাঙর ...'), right: T('cannot fly', 'উড়তে পারে না'), wrong: [T('can fly', 'উড়তে পারে'), T('is a bird', 'পাখি'), T('lives on land', 'ডাঙায় থাকে')], explain: T('A shark is a fish, and no fish can fly.', 'হাঙর মাছ, আর কোনো মাছ উড়তে পারে না।') },
  ],
  4: [
    { prompt: T('Cara is 6. Ben is twice as old as Cara. Anna is 3 years older than Ben. How old is Anna?', 'কারার বয়স ৬। বেন কারার দ্বিগুণ বয়সী। আনা বেনের চেয়ে ৩ বছরের বড়। আনার বয়স কত?'), right: T('15', '১৫'), wrong: [T('12', '১২'), T('9', '৯'), T('18', '১৮')], explain: T('Ben is 12, and Anna is 12 + 3 = 15.', 'বেন ১২, আর আনা ১২ + ৩ = ১৫।') },
    { prompt: T('5 pencils cost 20 taka. How much do 8 pencils cost?', '৫টি পেন্সিলের দাম ২০ টাকা। ৮টি পেন্সিলের দাম কত?'), right: T('32 taka', '৩২ টাকা'), wrong: [T('28 taka', '২৮ টাকা'), T('40 taka', '৪০ টাকা'), T('36 taka', '৩৬ টাকা')], explain: T('One pencil costs 4 taka, so 8 cost 32.', 'একটি পেন্সিল ৪ টাকা, তাই ৮টি ৩২ টাকা।') },
    { prompt: T('A train leaves at 2:45 and the trip takes 1 hour 30 minutes. When does it arrive?', 'ট্রেন ২:৪৫-এ ছাড়ে, যেতে ১ ঘণ্টা ৩০ মিনিট লাগে। কখন পৌঁছাবে?'), right: T('4:15', '৪:১৫'), wrong: [T('4:45', '৪:৪৫'), T('4:30', '৪:৩০'), T('3:45', '৩:৪৫')], explain: T('2:45 + 1 hour = 3:45, and 30 more minutes = 4:15.', '২:৪৫ + ১ ঘণ্টা = ৩:৪৫, আরও ৩০ মিনিট = ৪:১৫।') },
    { prompt: T('There are 3 boxes. Each box has 4 bags. Each bag has 2 apples. How many apples are there?', '৩টি বাক্স। প্রতিটিতে ৪টি ব্যাগ। প্রতিটি ব্যাগে ২টি আপেল। মোট কতটি আপেল?'), right: T('24', '২৪'), wrong: [T('12', '১২'), T('9', '৯'), T('18', '১৮')], explain: T('3 × 4 = 12 bags, and 12 × 2 = 24 apples.', '৩ × ৪ = ১২টি ব্যাগ, আর ১২ × ২ = ২৪টি আপেল।') },
  ],
}

export const VERBAL_POOL = VERBAL

function buildVerbal(random, level, id) {
  const item = pick(random, VERBAL[level])
  const options = shuffle(random, [item.right, ...item.wrong])
  return {
    id, kind: 'verbal', level,
    prompt: item.prompt,
    explain: item.explain,
    options, answer: options.indexOf(item.right),
  }
}

/* ------------------------------------------------------------------ */
/* spatial: the same shape, turned around                              */
/* ------------------------------------------------------------------ */

const key = ([r, c]) => `${r},${c}`
const normalize = (cells) => {
  const minR = Math.min(...cells.map(([r]) => r))
  const minC = Math.min(...cells.map(([, c]) => c))
  return cells.map(([r, c]) => [r - minR, c - minC]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
}
const rotate = (cells) => normalize(cells.map(([r, c]) => [c, -r]))
const mirror = (cells) => normalize(cells.map(([r, c]) => [r, -c]))
const canonical = (cells) => normalize(cells).map(key).join(';')
/** The same string for a shape and every way of turning it (but not flipping it). */
export const turnClass = (cells) => {
  const forms = []
  let current = normalize(cells)
  for (let i = 0; i < 4; i += 1) { forms.push(canonical(current)); current = rotate(current) }
  return forms.sort()[0]
}
const connected = (cells) => {
  const set = new Set(cells.map(key))
  const seen = new Set([key(cells[0])])
  const queue = [cells[0]]
  while (queue.length) {
    const [r, c] = queue.shift()
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = [r + dr, c + dc]
      if (set.has(key(next)) && !seen.has(key(next))) { seen.add(key(next)); queue.push(next) }
    }
  }
  return seen.size === cells.length
}
const SPATIAL_CELLS = { 1: 4, 2: 5, 3: 5, 4: 6 }

function randomShape(random, size) {
  for (let attempt = 0; attempt < 400; attempt += 1) {
    let cells = [[0, 0]]
    while (cells.length < size) {
      const [r, c] = pick(random, cells)
      const [dr, dc] = pick(random, [[1, 0], [-1, 0], [0, 1], [0, -1]])
      if (!cells.some((cell) => key(cell) === key([r + dr, c + dc]))) cells.push([r + dr, c + dc])
    }
    cells = normalize(cells)
    const extent = Math.max(...cells.map(([r]) => r), ...cells.map(([, c]) => c))
    if (extent > 3) continue
    if (turnClass(mirror(cells)) !== turnClass(cells)) return cells // it must look different when flipped
  }
  return normalize([[0, 0], [1, 0], [2, 0], [2, 1]]) // the L piece, which can be flipped into a different shape
}

/** Moves one square of a shape somewhere else it still touches, keeping it in one piece. */
function nudge(random, cells) {
  const options = []
  cells.forEach((cell, index) => {
    const rest = cells.filter((_, i) => i !== index)
    if (!connected(rest)) return
    rest.forEach(([r, c]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
      const next = [r + dr, c + dc]
      if (!cells.some((other) => key(other) === key(next))) options.push(normalize([...rest, next]))
    }))
  })
  return shuffle(random, options)
}

const turnBy = (cells, times) => { let current = cells; for (let i = 0; i < times; i += 1) current = rotate(current); return current }

function buildSpatial(random, level, id) {
  const shape = randomShape(random, SPATIAL_CELLS[level])
  const correct = turnBy(shape, randomInt(random, 1, 3))
  const flipped = turnBy(mirror(shape), randomInt(random, 0, 3))
  const used = new Set([turnClass(shape), turnClass(flipped)])
  const others = []
  for (const candidate of nudge(random, shape)) {
    const group = turnClass(candidate)
    if (used.has(group)) continue
    used.add(group)
    others.push(turnBy(candidate, randomInt(random, 0, 3)))
    if (others.length === 2) break
  }
  const { options, answer } = withAnswer(random, correct, [flipped, ...others])
  return {
    id, kind: 'spatial', level,
    prompt: { en: 'Which shape is the same as this one, just turned around? (Flipping over is not allowed.)', bn: 'কোন আকারটি এটারই ঘোরানো রূপ? (উল্টে দেওয়া চলবে না।)' },
    explain: { en: 'Turn the shape in your mind, like a page on a table. The mirror image can never be turned into the original.', bn: 'আকারটি টেবিলের ওপর কাগজের মতো মনে মনে ঘোরাও। আয়নায় দেখা উল্টো রূপ কখনো আসল আকার হয় না।' },
    shape, options, answer,
  }
}

/* ------------------------------------------------------------------ */

const BUILDERS = { numbers: buildNumbers, matrix: buildMatrix, odd: buildOdd, verbal: buildVerbal, spatial: buildSpatial }

export function buildQuestion(random, kind, level, id = `${kind}-${level}`) {
  const builder = BUILDERS[kind]
  if (!builder || !LEVELS.includes(level)) throw new Error(`Unknown question: ${kind} level ${level}`)
  return builder(random, level, id)
}
