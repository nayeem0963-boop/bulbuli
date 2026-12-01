export const decimalValue = ({ tenths, hundredths }) => 10 * tenths + hundredths

export function formatHundredths(value) {
  return `0.${String(value).padStart(2, '0')}`
}

export function decimalChoices(problem) {
  const value = decimalValue(problem)
  const swapped = 10 * problem.hundredths + problem.tenths
  const nearby = value % 10 === 0 ? value + 1 : value - 1
  const alternatives = [swapped, nearby, value + 1, value - 2, value + 2]
    .filter((option) => option >= 0 && option < 100)
  return [...new Set([value, ...alternatives])].slice(0, 3).sort((a, b) => a - b)
}

export const GUIDED_DECIMALS = [{ tenths: 4, hundredths: 0 }, { tenths: 0, hundredths: 7 }]

export function generateDecimals(random = Math.random) {
  const digit = () => 1 + Math.floor(random() * 9)
  const mixed = { tenths: digit(), hundredths: digit() }
  const next = { tenths: digit(), hundredths: digit() }
  if (decimalValue(mixed) === decimalValue(next)) next.hundredths = next.hundredths % 9 + 1
  return [
    { tenths: digit(), hundredths: 0 },
    { tenths: 0, hundredths: digit() },
    mixed,
    next,
  ]
}
