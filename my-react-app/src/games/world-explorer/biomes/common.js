/**
 * Shared helpers for the three expedition maps. A map is pure data (no three.js), so the
 * reachability tests can prove every station can be reached with the real movement rules of
 * skyward-explorer/physics.js (imported unchanged, design 1.4).
 *
 * The world is a set of upright cylinders, exactly as physics.js expects:
 *   discs   walkable ground pieces { id, x, z, r, top, depth, look }
 *   props   scenery; a prop with `block` also gets a non-walkable collider (trunks, rocks)
 */
import { mulberry32 } from '../../../core/rng.js'
import { hasExpandedTerrainFootprint, terrainFootprintRadius, terrainHeightAt, terrainSeed } from '../rendering/terrain.js'

/** How far (metres) inside a disc's drawn edge the walkable edge sits, so feet never hang over air. */
export const WALK_INSET = 0.3

export function disc(id, x, z, r, top, look, depth = 0.6) {
  return { id, x, z, r, top, depth, look }
}

/** Colliders in the physics.js format. */
export function collidersFor(biome) {
  const out = biome.discs.flatMap((d) => {
    const seed = terrainSeed(d, biome.id)
    const heightAt = (x, z) => terrainHeightAt(d, x, z, seed, biome.id)
    const core = {
      id: d.id,
      kind: 'land',
      x: d.x,
      z: d.z,
      r: d.r - WALK_INSET,
      top: d.top,
      bottom: d.top - d.depth,
      walkable: true,
      heightAt,
    }
    const apron = {
      id: `${d.id}-apron`,
      groundId: d.id,
      kind: 'land',
      x: d.x,
      z: d.z,
      r: terrainFootprintRadius(d) - WALK_INSET,
      innerRadius: core.r,
      top: d.top,
      bottom: d.top - d.depth,
      walkable: true,
      surfaceOnly: true,
      heightAt,
    }
    return hasExpandedTerrainFootprint(d) ? [core, apron] : [core]
  })
  biome.props.forEach((p, i) => {
    if (!p.block) return
    out.push({ id: `prop-${i}`, kind: 'prop', x: p.x, z: p.z, r: p.block, top: p.blockTop ?? 50, bottom: -5, walkable: false })
  })
  const discsById = Object.fromEntries(biome.discs.map((d) => [d.id, d]))
  biome.stations.forEach((station) => {
    const surface = discsById[station.disc]
    if (!surface) throw new Error(`Unknown disc for station ${station.n}: ${station.disc}`)
    const postRadius = 0.08
    out.push({
      id: `station-post-${station.n}`,
      kind: 'prop',
      x: station.x,
      z: station.z,
      r: postRadius,
      supportRadius: postRadius + 0.35,
      top: surface.top + 2.2,
      bottom: surface.top,
      walkable: true,
    })
  })
  return out
}

const segDist = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax
  const dz = bz - az
  const len2 = dx * dx + dz * dz || 1
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2))
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz))
}

/**
 * Scatters `count` props of `type` over the given discs, never inside a path corridor (the
 * straight line between linked discs), near a station or near the spawn point.
 */
export function scatter({ seed, discs, count, type, links, keepClear, minSpacing = 1.6, make }) {
  const rand = mulberry32(seed)
  const out = []
  let tries = 0
  while (out.length < count && tries < count * 60) {
    tries += 1
    const d = discs[Math.floor(rand() * discs.length)]
    const ang = rand() * Math.PI * 2
    const rad = Math.sqrt(rand()) * d.r * 0.85
    const x = d.x + Math.cos(ang) * rad
    const z = d.z + Math.sin(ang) * rad
    if (links.some(([a, b]) => segDist(x, z, a.x, a.z, b.x, b.z) < 1.8)) continue
    if (keepClear.some((c) => Math.hypot(x - c.x, z - c.z) < (c.r ?? 2.6))) continue
    if (out.some((o) => Math.hypot(x - o.x, z - o.z) < minSpacing)) continue
    out.push({ type, x, z, y: d.top, ...make(rand) })
  }
  return out
}

/** Pairs of discs that the map intends to be connected (used for scatter corridors and tests). */
export function linksFrom(discs, pairs) {
  const byId = Object.fromEntries(discs.map((d) => [d.id, d]))
  return pairs.map(([a, b]) => {
    if (!byId[a] || !byId[b]) throw new Error(`unknown disc in link ${a}–${b}`)
    return [byId[a], byId[b]]
  })
}

/**
 * A boardwalk: overlapping plank discs from disc a to disc b (same height as both), so the
 * learner can WALK across without jumping. Returns { discs, pairs } to add to the map.
 */
export function boardwalk(prefix, a, b, r = 1.3) {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const len = Math.hypot(dx, dz)
  const from = a.r - 1.0
  const to = len - b.r + 1.0
  const span = Math.max(0, to - from)
  const count = Math.max(1, Math.ceil(span / (r * 1.2)))
  const discs = Array.from({ length: count }, (_, i) => {
    const t = (from + (span * (i + 0.5)) / count) / len
    return disc(`${prefix}${i + 1}`, a.x + dx * t, a.z + dz * t, r, a.top, 'plank', 0.3)
  })
  const ids = [a.id, ...discs.map((d) => d.id), b.id]
  const pairs = ids.slice(1).map((id, i) => [ids[i], id])
  return { discs, pairs }
}
