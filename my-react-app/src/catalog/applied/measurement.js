export const LAYER_EXAMPLE = { width:3, depth:2, layers:2 }
export const volume = ({ width, depth, layers }) => width * depth * layers

export function volumePractice(random = Math.random) {
  const depth = 2 + Math.floor(random() * 2)
  return [
    { width:2, depth, layers:2 }, { width:3, depth, layers:3 },
    { width:4, depth, layers:3 }, { width:4, depth, layers:4 },
  ]
}
