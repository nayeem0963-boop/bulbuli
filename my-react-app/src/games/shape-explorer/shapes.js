// The five shapes of Shape Explorer. `points` are the corners in the drawing's 120 x 100 box
// (none for the circle), so the corner markers sit exactly on the corners.
export const SHAPES = [
  { id: 'circle', sides: 0, edges: 1, vertices: 0, points: [], angles: { en: 'No corners', bn: 'কোনো কোণ নেই' }, en: 'Circle', bn: 'বৃত্ত', color: '#ffc93c' },
  { id: 'triangle', sides: 3, edges: 3, vertices: 3, points: [[60, 13], [104, 86], [16, 86]], angles: { en: '3 angles', bn: '৩টি কোণ' }, en: 'Triangle', bn: 'ত্রিভুজ', color: '#ff8290' },
  { id: 'square', sides: 4, edges: 4, vertices: 4, points: [[25, 15], [95, 15], [95, 85], [25, 85]], angles: { en: '4 right angles', bn: '৪টি সমকোণ' }, en: 'Square', bn: 'বর্গক্ষেত্র', color: '#83d69b' },
  { id: 'rectangle', sides: 4, edges: 4, vertices: 4, points: [[13, 25], [107, 25], [107, 75], [13, 75]], angles: { en: '4 right angles', bn: '৪টি সমকোণ' }, en: 'Rectangle', bn: 'আয়তক্ষেত্র', color: '#8bd1ff' },
  { id: 'pentagon', sides: 5, edges: 5, vertices: 5, points: [[60, 12], [103, 44], [87, 92], [33, 92], [17, 44]], angles: { en: '5 angles', bn: '৫টি কোণ' }, en: 'Pentagon', bn: 'পঞ্চভুজ', color: '#c5a4ff' },
]

const bnDigits = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
export const digits = (n, language) => (language === 'bn' ? bnDigits(n) : String(n))

/** "No vertices" / "3 vertices", in words a voice can read. */
export function verticesPhrase(shape, language) {
  if (language === 'bn') return shape.vertices === 0 ? 'কোনো শীর্ষবিন্দু নেই' : `${digits(shape.vertices, 'bn')}টি শীর্ষবিন্দু`
  return shape.vertices === 0 ? 'no vertices' : `${shape.vertices} vertices`
}

/** What Mochi says about a shape: its name, sides and corners. */
export function factsLine(shape, language) {
  const name = shape[language] ?? shape.en
  if (language === 'bn') {
    if (shape.sides === 0) return `${name}। এর কোনো কোণা নেই, শুধু একটি বাঁকা কিনারা।`
    return `${name}। ${digits(shape.sides, 'bn')}টি বাহু আর ${digits(shape.vertices, 'bn')}টি কোণা। ${shape.angles.bn}।`
  }
  if (shape.sides === 0) return `${name}. It has no corners, just one curved edge.`
  return `${name}. ${shape.sides} sides and ${shape.vertices} corners. ${shape.angles.en}.`
}
