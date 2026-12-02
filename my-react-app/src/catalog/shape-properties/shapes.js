export const SHAPES = {
  triangle: [[-31, 23], [32, 23], [-7, -27]],
  tallTriangle: [[-15, 31], [25, 31], [8, -36]],
  rectangle: [[-34, -18], [34, -18], [34, 18], [-34, 18]],
  square: [[-25, -25], [25, -25], [25, 25], [-25, 25]],
  slant: [[-20, -20], [37, -20], [20, 20], [-37, 20]],
  trapezoid: [[-19, -21], [17, -21], [34, 21], [-34, 21]],
}

function rightCorner([x, y], [ax, ay], [bx, by]) {
  return (ax - x) * (bx - x) + (ay - y) * (by - y) === 0
}

export function countRightCorners(points) {
  const count = points.length
  return points.filter((point, index) =>
    rightCorner(point, points[(index + count - 1) % count], points[(index + 1) % count])).length
}

export function classify(points) {
  if (points.length === 3) return 'triangle'
  return countRightCorners(points) === 4 ? 'rectangle' : 'other'
}

export const GUIDED = [
  { shape: 'tallTriangle', angle: 110 },
  { shape: 'slant', angle: 25 },
  { shape: 'square', angle: 45 },
]

export function generateShapeQuestions(random = Math.random) {
  return ['triangle', 'rectangle', 'trapezoid', 'square'].map((shape) => ({
    shape, angle: 15 + Math.floor(random() * 12) * 15,
  }))
}
