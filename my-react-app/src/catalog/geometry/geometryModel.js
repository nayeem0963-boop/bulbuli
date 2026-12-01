export const AXES = ['vertical', 'horizontal', 'diagonal']

export const FIGURES = {
  square: [[-25, -25], [25, -25], [25, 25], [-25, 25]],
  rectangle: [[-34, -18], [34, -18], [34, 18], [-34, 18]],
  triangle: [[0, -32], [30, 24], [-30, 24]],
  slant: [[-20, -20], [37, -20], [20, 20], [-37, 20]],
}

export const reflect = {
  vertical: ([x, y]) => [-x, y],
  horizontal: ([x, y]) => [x, -y],
  diagonal: ([x, y]) => [y, x],
}

export function isSymmetric({ shape, axis }) {
  const points = FIGURES[shape]
  return points.every((point) => {
    const [x, y] = reflect[axis](point)
    return points.some(([px, py]) => x === px && y === py)
  })
}

export function sampleQuestions(groups, random) {
  return groups.map((group) => group[Math.floor(random() * group.length)])
}

export const rulerLength = ({ start, end }) => end - start
export const area = ({ width, height }) => width * height
export const perimeter = ({ width, height }) => 2 * (width + height)

export function distinctOptions(answer, ...alternatives) {
  return [...new Set([answer, ...alternatives, answer + 1, answer + 2])].slice(0, 3).sort((a, b) => a - b)
}
