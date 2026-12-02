import { SUNDARBANS_MAP } from './sundarbans.js'
import { AMAZON_MAP } from './amazon.js'
import { SAHARA_MAP } from './sahara.js'

export const BIOMES = Object.freeze({ sundarbans: SUNDARBANS_MAP, amazon: AMAZON_MAP, sahara: SAHARA_MAP })
export const EXPLORE_BIOME_IDS = Object.freeze(['sundarbans', 'amazon', 'sahara'])
export { collidersFor } from './common.js'
