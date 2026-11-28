/**
 * Sahara map: a wide gravel plain, dune steps up to a lookout ridge, an oasis with a well and
<<<<<<< HEAD
 * palms, a resting camel, and a dry valley one step down.
 */
import { disc, linksFrom, scatter } from './common.js'

const discs = [
  disc('plain', 0, 0, 16, 0, 'gravel', 1),
  disc('d1', 6, 6, 2.2, 1, 'sand'),
  disc('d2', 8.5, 8.5, 2.1, 2, 'sand'),
  disc('s1', 11.5, 11, 2.8, 3, 'ridge'),
  disc('s5', 18, -8, 5, -1, 'valley', 1),
=======
 * palms, a resting camel, and a dry river bed.
 */
import { disc, linksFrom, scatter } from './common.js'
import { TERRAIN_FOOTPRINT_SCALE } from '../rendering/terrain.js'
import { rockContactRadius } from './sandShapes.js'
import { PACK_CAMEL, STALL, TRADER } from '../rendering/saharaCaravan.js'

/**
 * The three steps and the dry bed are drawn at exactly the size that is solid (terrain.js draws
 * 'sand', 'ridge' and 'valley' unexpanded). Their radii are the size they have always been DRAWN
 * at: before, only the inner 40% of each was solid, each step's sand buried the step below it, and
 * the plain's sand covered the whole valley (station 5 and Bulbuli were under it).
 *   - a step is solid across its whole visible top, with a cliff down to the sand (`depth`)
 *   - the dry bed lies on the plain as a slightly raised, darker patch
 */
const drawn = (r) => r * TERRAIN_FOOTPRINT_SCALE
const BED_TOP = 0.03
const discs = [
  disc('plain', 0, 0, 16, 0, 'gravel', 1),
  disc('d1', 6, 6, drawn(2.2), 1, 'sand', 1.6, { cliff: true }),
  disc('d2', 8.5, 8.5, drawn(2.1), 2, 'sand', 2.6, { cliff: true }),
  disc('s1', 11.5, 11, drawn(2.8), 3, 'ridge', 3.6, { cliff: true }),
  disc('s5', 18, -8, drawn(5), BED_TOP, 'valley', 0.4),
>>>>>>> 7c7e819c257266f23a778ced4d47e64fd9af0fa0
]

const links = linksFrom(discs, [['plain', 'd1'], ['d1', 'd2'], ['d2', 's1'], ['plain', 's5']])

const stations = [
  { n: 1, disc: 's1', x: 12, z: 11.5 },
  { n: 2, disc: 'plain', x: -6, z: -6 },
  { n: 3, disc: 'plain', x: -10, z: 5.8 },
  { n: 4, disc: 'plain', x: -2, z: 11 },
  { n: 5, disc: 's5', x: 19.5, z: -9 },
]

const spawn = { position: [2, 0, -8], facing: 0 }
const keepClear = [...stations, { x: spawn.position[0], z: spawn.position[2], r: 2.5 }]
const plain = discs.filter((d) => d.id === 'plain')

const props = [
  ...scatter({
    seed: 9400, discs: plain, count: 12, type: 'rock', links, keepClear, minSpacing: 3,
<<<<<<< HEAD
    make: (r) => ({ scale: 0.5 + r() * 0.7, rot: r() * Math.PI * 2, block: 0.6 }),
=======
    // `block` spaces the scenery round a rock (unchanged); the rock's own collider follows its size
    make: (r) => {
      const rock = { scale: 0.5 + r() * 0.7, rot: r() * Math.PI * 2, block: 0.6 }
      return { ...rock, contactRadius: rockContactRadius(rock) }
    },
>>>>>>> 7c7e819c257266f23a778ced4d47e64fd9af0fa0
  }),
  { type: 'dune', x: -16, y: 0, z: -14, scale: 1.6 },
  { type: 'dune', x: -22, y: 0, z: -4, scale: 2.2 },
  { type: 'dune', x: -8, y: 0, z: -18, scale: 1.3 },
  { type: 'dune', x: 14, y: 0, z: 20, scale: 2.4 },
  { type: 'surveyMap', x: -6, y: 0, z: -7.6 },
  { type: 'well', x: -10, y: 0, z: 8.6, block: 0.9, blockTop: 0.8 },
  { type: 'palm', x: -12.5, y: 0, z: 9.5, scale: 1.1, block: 0.3 },
  { type: 'palm', x: -11.6, y: 0, z: 5, scale: 0.9, block: 0.3 },
  { type: 'palm', x: -7.6, y: 0, z: 9.8, scale: 1.0, block: 0.3 },
  { type: 'pool', x: -12, y: 0.02, z: 7, scale: 1 },
  { type: 'camel', x: -2, y: 0, z: 12.8, rot: 0.4, block: 0.8 },
<<<<<<< HEAD
  { type: 'timeline', x: 20.5, y: -1, z: -10.8 },
  { type: 'dryRiver', x: 18, y: -0.98, z: -8, rot: 0.6 },
=======
  { type: 'timeline', x: 20.5, y: BED_TOP, z: -10.8 },
  { type: 'dryRiver', x: 18, y: BED_TOP + 0.02, z: -8, rot: 0.6 },
]

/**
 * Life round the oasis (rendering/saharaCaravan.js): a caravan of loaded camels coming in to the
 * water, market stalls, more date palms, and a mud-brick fort far out in the desert.
 *
 * Kept apart from `props` on purpose: the scenery scatter and the prop colliders are built from
 * `props`, and neither may shift. Each piece stands on bare sand, clear of the stations, the
 * rocks and the acacias (saharaCaravan.test.js). `solid` is its collider: a cylinder `r` wide
 * and `top` tall; `roof` lets Bulbuli land on it. The fort has none: it is beyond the map.
 */
const WEST = -Math.PI / 2 // a model that faces +z, turned to walk towards the oasis
const decor = [
  { type: 'trader', x: -5.6, z: -1.3, rot: WEST, seed: 3, staff: true, solid: { r: TRADER.radius, top: TRADER.top } },
  { type: 'packCamel', x: -2.6, z: -1.5, rot: WEST, seed: 11, solid: { r: PACK_CAMEL.radius, top: PACK_CAMEL.top } },
  { type: 'packCamel', x: 0.7, z: -1.2, rot: WEST + 0.06, seed: 12, solid: { r: PACK_CAMEL.radius, top: PACK_CAMEL.top } },
  { type: 'packCamel', x: 4.0, z: -1.6, rot: WEST - 0.05, seed: 13, solid: { r: PACK_CAMEL.radius, top: PACK_CAMEL.top } },
  { type: 'stall', x: -18.2, z: 10, rot: 1.9, seed: 5, solid: { r: STALL.radius, top: STALL.top, roof: true } },
  { type: 'trader', x: -20.0, z: 10.6, rot: 1.9, seed: 8, solid: { r: TRADER.radius, top: TRADER.top } },
  { type: 'stall', x: -6.4, z: 6.4, rot: -2.2, seed: 6, solid: { r: STALL.radius, top: STALL.top, roof: true } },
  { type: 'datePalm', x: -13.6, z: 11.7, scale: 1.0, seed: 41, solid: { r: 0.3, top: 4 } },
  { type: 'datePalm', x: -9.2, z: 11.6, scale: 1.15, seed: 42, solid: { r: 0.3, top: 4.6 } },
  { type: 'datePalm', x: -5.0, z: 8.6, scale: 0.85, seed: 43, solid: { r: 0.3, top: 3.4 } },
  { type: 'fort', x: -55, z: 52.5, rot: 2.33 },
>>>>>>> 7c7e819c257266f23a778ced4d47e64fd9af0fa0
]

export const SAHARA_MAP = Object.freeze({
  id: 'sahara',
  sky: { top: '#7fb8e6', bottom: '#fbe9c8', fog: '#f1dcb6', dark: { top: '#101a3a', bottom: '#3b2e4a', fog: '#2a2338' } },
  water: null,
  looks: { gravel: '#c9a46f', sand: '#e6c07e', ridge: '#e8c27f', valley: '#a8875c' },
<<<<<<< HEAD
  discs, links, stations, spawn, props,
=======
  discs, links, stations, spawn, props, decor,
>>>>>>> 7c7e819c257266f23a778ced4d47e64fd9af0fa0
})
