export const INPUTS = [0, 1, 2, 3, 4]
export const MAX_OUTPUT = 15
export const output = ({ rate, start }, input) => rate * input + start
export const graphPoints = (rule) => INPUTS.map((input) => [input, output(rule, input)])

export const LINEAR_EXAMPLE = { rate: 2, start: 1, input: 3 }
export const LINEAR_GUIDED = [{ rate: 2, start: 3, input: 2 }, { rate: 3, start: 0, input: 3 }]

export function linearPractice(random = Math.random) {
  const intercept = 1 + Math.floor(random() * 3)
  return [
    { rate: 1, start: intercept, input: 2 },
    { rate: 3, start: 1, input: 4 },
    { rate: 2, start: intercept, input: 0 },
    { rate: 0, start: 2, input: 3 },
  ]
}
