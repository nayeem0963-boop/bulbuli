export function mixedParts({ numerator, denominator }) {
  return { whole:Math.floor(numerator / denominator), left:numerator % denominator }
}
export function mixedLabel(whole, left, denominator) {
  const fraction = `${left}/${denominator}`
  if (!left) return String(whole)
  return whole ? `${whole} ${fraction}` : fraction
}
export function mixedAnswer(problem) {
  const { whole,left } = mixedParts(problem)
  return mixedLabel(whole,left,problem.denominator)
}
export function mixedChoices(problem) {
  const {whole,left} = mixedParts(problem)
  const {denominator} = problem
  return [mixedLabel(whole+1,left,denominator),mixedAnswer(problem),mixedLabel(whole,(left+1)%denominator,denominator)]
}
export function mixedPractice(random = Math.random) {
  const offset = Math.floor(random()*2)
  return [
    { numerator:3+offset*2, denominator:2 },
    { numerator:6+offset*3, denominator:3 },
    { numerator:9+offset, denominator:4 },
    { numerator:7+offset*3, denominator:3 },
  ]
}

export const decimalResult = ({ start, change, operation }) => operation === '+' ? start + change : start - change
export const decimalLabel = (n) => `${Math.floor(n/100)}.${String(n%100).padStart(2,'0')}`
export const decimalExamples = [
  { start:86, change:27, operation:'+' },
  { start:50, change:27, operation:'−' },
  { start:104, change:36, operation:'−' },
]
export function decimalPractice(random = Math.random) {
  const offset = Math.floor(random()*5)*10
  return [
    {start:38+offset,change:27,operation:'+'},
    {start:60+offset,change:24,operation:'−'},
    {start:86+offset,change:37,operation:'+'},
    {start:103+offset,change:28,operation:'−'},
  ]
}

export const decimalDigits = (n) => [Math.floor(n / 100), Math.floor(n % 100 / 10), n % 10]

export function decimalRegroup({ start, change, operation }) {
  const first = decimalDigits(start)
  const second = decimalDigits(change)
  if (operation === '+') {
    const columns = first.map((value, index) => value + second[index])
    const ones = Math.floor((columns[1] + Math.floor(columns[2] / 10)) / 10)
    return [columns, [columns[0] + ones, (columns[1] + Math.floor(columns[2] / 10)) % 10, columns[2] % 10]]
  }
  for (let place = 2; place > 0; place--) {
    if (first[place] >= second[place]) continue
    if (!first[place - 1] && place === 2) {
      first[0]--
      first[1] += 10
    }
    first[place - 1]--
    first[place] += 10
  }
  return [first, first.map((value, index) => value - second[index])]
}
