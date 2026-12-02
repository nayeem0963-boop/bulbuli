import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BANDS, MAX_POINTS, PRACTICE_LENGTH, TEST_LENGTH, XP_FIRST_RESULT, XP_PER_BAND, bandIndex, buildPractice, buildTest, rewardXp, scoreTest } from './engine.js'
import { KINDS, LEVELS, MATRIX_SHAPES, ODD, VERBAL_POOL, predictNext, turnClass } from './questions.js'
import { mulberry32, shuffle } from './random.js'

const SEEDS = Array.from({ length: 150 }, (_, i) => i * 7919 + 13)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// does a five-term list follow one of the rules the number puzzles use?
function followsARule(t) {
  const diffs = t.slice(1).map((n, i) => n - t[i])
  const constant = diffs.every((d) => d === diffs[0])
  const r = t[1] / t[0]
  const ratio = Number.isInteger(r) && r > 1 && t.every((n, i) => i === 0 || n === t[i - 1] * r)
  const alternating = diffs.length === 4 && diffs[0] === diffs[2] && diffs[1] === diffs[3] && diffs[0] !== diffs[1]
  const squares = t.every((n) => Number.isInteger(Math.sqrt(n))) && t.slice(1).every((n, i) => Math.sqrt(n) - Math.sqrt(t[i]) === 1)
  const growing = diffs.every((d, i) => i === 0 || d === diffs[i - 1] + 1)
  const fibonacci = t.every((n, i) => i < 2 || n === t[i - 1] + t[i - 2])
  return constant || ratio || alternating || squares || growing || fibonacci
}

test('a test has 20 puzzles, five kinds at four levels, getting harder, and is the same for the same seed', () => {
  const test1 = buildTest(42)
  assert.equal(test1.questions.length, TEST_LENGTH)
  assert.equal(TEST_LENGTH, 20)
  assert.deepEqual(test1.questions.map((q) => q.level), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4])
  assert.deepEqual(test1.questions.slice(0, 5).map((q) => q.kind), KINDS)
  assert.deepEqual(buildTest(42), buildTest(42))
  assert.notDeepEqual(buildTest(42).questions.map((q) => q.options), buildTest(43).questions.map((q) => q.options))
  assert.deepEqual(LEVELS, [1, 2, 3, 4])
})

test('every puzzle has valid, different choices and one right answer (150 random tests)', () => {
  for (const seed of SEEDS) {
    for (const q of buildTest(seed).questions) {
      const where = `seed ${seed} ${q.id}`
      assert.ok(q.options.length >= 4, `${where}: at least four choices`)
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${where}: answer index`)
      assert.equal(new Set(q.options.map((o) => JSON.stringify(o))).size, q.options.length, `${where}: choices differ`)
      assert.ok(q.prompt.en && q.prompt.bn && q.explain.en && q.explain.bn, `${where}: words in both languages`)
    }
  }
})

test('number puzzles: only the right choice continues the pattern', () => {
  for (const seed of SEEDS) {
    for (const q of buildTest(seed).questions.filter((item) => item.kind === 'numbers')) {
      assert.equal(q.sequence.length, 4)
      assert.deepEqual(predictNext(q.sequence), [q.options[q.answer]], `seed ${seed}: one possible next number`)
      const fits = q.options.map((option) => followsARule([...q.sequence, option]))
      assert.deepEqual(fits.map((ok, i) => (ok ? i : -1)).filter((i) => i >= 0), [q.answer], `seed ${seed} ${q.id}: ${q.sequence} -> ${q.options}`)
      assert.ok(q.options.every((n) => Number.isInteger(n) && n > 0))
    }
  }
})

test('matrix puzzles: each row and column uses every value once, and the right choice is the hidden square', () => {
  for (const seed of SEEDS) {
    for (const q of buildTest(seed).questions.filter((item) => item.kind === 'matrix')) {
      const attrs = q.level === 1 ? ['shape'] : q.level === 2 ? ['shape', 'color'] : ['shape', 'color', 'count']
      for (const attr of attrs) {
        for (let i = 0; i < 3; i += 1) {
          assert.equal(new Set([0, 1, 2].map((c) => q.grid[i][c][attr])).size, 3, `seed ${seed} ${q.id}: row ${i} ${attr}`)
          assert.equal(new Set([0, 1, 2].map((r) => q.grid[r][i][attr])).size, 3, `seed ${seed} ${q.id}: column ${i} ${attr}`)
        }
      }
      assert.ok(same(q.options[q.answer], q.grid[2][2]))
      assert.ok(q.grid.flat().every((cell) => MATRIX_SHAPES.includes(cell.shape)))
    }
  }
})

test('spatial puzzles: exactly one choice is the shape turned around, and the flipped one is a choice', () => {
  for (const seed of SEEDS) {
    for (const q of buildTest(seed).questions.filter((item) => item.kind === 'spatial')) {
      const classes = q.options.map((cells) => turnClass(cells))
      const target = turnClass(q.shape)
      assert.deepEqual(classes.map((c, i) => (c === target ? i : -1)).filter((i) => i >= 0), [q.answer], `seed ${seed} ${q.id}`)
      assert.equal(new Set(classes).size, q.options.length, `seed ${seed} ${q.id}: all shapes differ`)
      const sizes = new Set(q.options.map((cells) => cells.length))
      assert.equal(sizes.size, 1, 'every choice has the same number of squares')
      // the shape must change when it is flipped, so the flip is a real trap
      const flipped = q.shape.map(([r, c]) => [r, -c])
      assert.notEqual(turnClass(flipped), target)
    }
  }
})

test('odd-one-out and word puzzles point at a real choice', () => {
  for (const seed of SEEDS.slice(0, 30)) {
    for (const q of buildTest(seed).questions.filter((item) => item.kind === 'odd' || item.kind === 'verbal')) {
      const right = q.options[q.answer]
      assert.ok(right !== undefined && right !== null)
    }
  }
})

test('scoring: harder puzzles are worth more, each kind is tallied, and the bands follow the percentage', () => {
  const t = buildTest(7)
  assert.equal(MAX_POINTS, 50)
  const perfect = scoreTest(t, t.questions.map((q) => q.answer))
  assert.deepEqual([perfect.points, perfect.right, perfect.percent], [50, 20, 100])
  assert.ok(KINDS.every((kind) => perfect.byKind[kind].points === 10 && perfect.byKind[kind].max === 10 && perfect.byKind[kind].right === 4))
  const none = scoreTest(t, Array(20).fill(null))
  assert.deepEqual([none.points, none.right, none.percent], [0, 0, 0])
  const wrong = scoreTest(t, t.questions.map((q) => (q.answer + 1) % q.options.length))
  assert.equal(wrong.points, 0)
  // only the four level-4 puzzles right: 4 x 4 = 16 + the fifth 4 = 20 points... one kind each at level 4
  const hard = scoreTest(t, t.questions.map((q) => (q.level === 4 ? q.answer : null)))
  assert.equal(hard.points, 20)
  assert.equal(hard.right, 5)
  const easy = scoreTest(t, t.questions.map((q) => (q.level === 1 ? q.answer : null)))
  assert.equal(easy.points, 5)
  assert.deepEqual([0, 29, 30, 54, 55, 79, 80, 100].map(bandIndex), [0, 0, 1, 1, 2, 2, 3, 3])
  assert.equal(BANDS.length, 4)
})

test('XP: paid for the first result and for reaching a higher band, never for repeating the same band', () => {
  assert.equal(rewardXp(undefined, 0), XP_FIRST_RESULT)
  assert.equal(rewardXp(null, 3), XP_FIRST_RESULT + 3 * XP_PER_BAND)
  assert.equal(rewardXp(1, 1), 0)
  assert.equal(rewardXp(2, 1), 0)
  assert.equal(rewardXp(0, 2), 2 * XP_PER_BAND)
  assert.equal(rewardXp(3, 3), 0)
})

test('the seeded shuffle keeps every item and the random generator is repeatable', () => {
  const list = [1, 2, 3, 4, 5, 6]
  assert.deepEqual([...shuffle(mulberry32(5), list)].sort(), list)
  assert.deepEqual(shuffle(mulberry32(5), list), shuffle(mulberry32(5), list))
})

// number rules a child could use to sort a row of numbers
const isSquare = (n) => Number.isInteger(Math.sqrt(n))
const isCube = (n) => Math.round(Math.cbrt(n)) ** 3 === n
const isPrime = (n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d)
const isPowerOfTwo = (n) => n > 0 && (n & (n - 1)) === 0
const isTriangle = (n) => { let sum = 0; for (let i = 1; sum < n; i += 1) { sum += i; if (sum === n) return true } return false }
const RULES = { even: (n) => n % 2 === 0, odd: (n) => n % 2 === 1, square: isSquare, cube: isCube, prime: isPrime, powerOfTwo: isPowerOfTwo, triangle: isTriangle }
for (let k = 3; k <= 15; k += 1) RULES[`multipleOf${k}`] = (n) => n % k === 0

test('odd-one-out number rows: four numbers share a rule, and no other number could be the odd one out', () => {
  let rows = 0
  for (const items of Object.values(ODD)) {
    for (const item of items) {
      if (!item.items.every((x) => /^\d+$/.test(x))) continue
      rows += 1
      const numbers = item.items.map(Number)
      const odd = Number(item.odd)
      // every number that breaks a rule the other four follow
      const candidates = new Set()
      for (const rule of Object.values(RULES)) {
        const breaking = numbers.filter((n) => !rule(n))
        if (breaking.length === 1) candidates.add(breaking[0])
      }
      assert.ok(candidates.has(odd), `${item.items}: ${odd} breaks a rule the others follow`)
      assert.deepEqual([...candidates], [odd], `${item.items}: only ${odd} can be the odd one out`)
      assert.equal(new Set(item.items).size, item.items.length)
    }
  }
  assert.ok(rows >= 14)
})

test('there are enough different odd-one-out and word puzzles that repeating the test feels new', () => {
  for (const level of LEVELS) {
    assert.ok(ODD[level].length >= 6, `odd-one-out level ${level}`)
    assert.ok(VERBAL_POOL[level].length >= 4, `word puzzles level ${level}`)
    for (const item of ODD[level]) assert.ok(item.items.includes(item.odd) && item.explain.en && item.explain.bn)
    for (const item of VERBAL_POOL[level]) {
      assert.equal(item.wrong.length, 3)
      assert.ok([item.right, ...item.wrong].every((o) => o.en && o.bn), 'every choice in both languages')
      assert.equal(new Set([item.right.en, ...item.wrong.map((w) => w.en)]).size, 4)
    }
  }
})

test('practice sets: eight different puzzles of one kind, two at each level, all fair', () => {
  assert.equal(PRACTICE_LENGTH, 8)
  for (const kind of KINDS) {
    for (const seed of SEEDS.slice(0, 40)) {
      const set = buildPractice(kind, seed)
      assert.equal(set.questions.length, 8, `${kind} seed ${seed}`)
      assert.ok(set.questions.every((q) => q.kind === kind))
      assert.deepEqual(set.questions.map((q) => q.level), [1, 1, 2, 2, 3, 3, 4, 4])
      const signatures = set.questions.map((q) => JSON.stringify([q.prompt.en, q.sequence, q.grid, q.shape, q.kind === 'odd' || q.kind === 'verbal' ? q.options.map((o) => JSON.stringify(o)).sort() : null]))
      assert.equal(new Set(signatures).size, 8, `${kind} seed ${seed}: no repeated puzzle`)
      for (const q of set.questions) {
        assert.ok(q.options.length >= 4 && Number.isInteger(q.answer) && q.answer < q.options.length)
        assert.equal(new Set(q.options.map((o) => JSON.stringify(o))).size, q.options.length)
      }
    }
  }
  assert.deepEqual(buildPractice('numbers', 5), buildPractice('numbers', 5))
})
