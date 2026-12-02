// The Bulbuli logo: Mochi, the mascot, in a round badge. One list of shapes drawn by the page (BrandMark.jsx)
// and by the downloadable ad card (promo/renderAdCard.js), on a 128 x 128 canvas.
// `clip` shapes (the body) are cut off by the badge circle.
const e = (cx, cy, rx, ry, fill, extra = {}) => ({ kind: 'ellipse', cx, cy, rx, ry, fill, ...extra })

export const BRAND_SIZE = 128

export const BRAND_SHAPES = [
  e(64, 64, 64, 64, '#fde8e2'),
  e(64, 138, 56, 50, '#f58f7f', { clip: true }),
  e(64, 146, 36, 34, '#c9eee0', { clip: true }),
  e(64, 108, 46, 12, '#f5d8e9', { clip: true }),
  e(46, 27, 9, 15, '#f79b87', { rotate: -16 }),
  e(82, 27, 9, 15, '#f79b87', { rotate: 16 }),
  e(64, 21, 9, 16, '#ffac91'),
  e(64, 72, 58, 52, '#f58f7f'),
  e(64, 80, 44, 30, '#b8e8d7'),
  e(26, 92, 10, 6, '#ff9fb0', { opacity: 0.6 }),
  e(102, 92, 10, 6, '#ff9fb0', { opacity: 0.6 }),
  e(42, 76, 9, 12, '#263343'),
  e(86, 76, 9, 12, '#263343'),
  e(39, 71, 3.2, 3.2, '#fffdf5'),
  e(83, 71, 3.2, 3.2, '#fffdf5'),
  { kind: 'path', d: 'M55 96q9 4 18 0l-9 10Z', fill: '#eb9f45' },
  { kind: 'path', d: 'M51 89q13-5 26 0l-13 11Z', fill: '#f4bf52' },
]
