import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { flightSignal } from './flightModel.js'
import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
} from 'three'

// Everything here is smooth and rounded (no flat-shaded facets) so the sky feels soft.
const PUFF_GEOMETRY = new SphereGeometry(1, 24, 16)
const ISLAND_TOP_GEOMETRY = new CylinderGeometry(1, 0.9, 0.26, 20)
const ISLAND_ROCK_GEOMETRY = new ConeGeometry(0.86, 1.15, 14)
const TRUNK_GEOMETRY = new CylinderGeometry(0.05, 0.07, 0.34, 8)
const WIND_GEOMETRY = new BoxGeometry(1, 1, 1)
const SPARKLE_GEOMETRY = new SphereGeometry(1, 8, 6)
// a cloud glows a little from within, so even the side away from the sun stays white and fluffy
const CLOUD_MATERIAL = new MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#f4f9ff', emissiveIntensity: 0.7, toneMapped: false })
const FAR_CLOUD_MATERIAL = new MeshStandardMaterial({ color: '#f3f9ff', roughness: 1, emissive: '#eaf4ff', emissiveIntensity: 0.65, transparent: true, opacity: 0.92, toneMapped: false })
const GRASS_MATERIAL = new MeshStandardMaterial({ color: '#8fd16a', roughness: 1 })
const ROCK_MATERIAL = new MeshStandardMaterial({ color: '#a38c76', roughness: 1 })
const TRUNK_MATERIAL = new MeshStandardMaterial({ color: '#8a6a4a', roughness: 1 })
const LEAF_MATERIAL = new MeshStandardMaterial({ color: '#63bf62', roughness: 1 })
const WIND_MATERIAL = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, fog: false })
const SPARKLE_MATERIAL = new MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.9, fog: false })

const FIELD_LENGTH = 52
const RESET_Z = -9

// the puffs a cloud is made of: x, y, z, size
const PUFFS = [
  [-0.95, 0, 0, 0.5], [-0.4, 0.2, 0.05, 0.64], [0.25, 0.26, 0, 0.72],
  [0.9, 0.04, 0.05, 0.54], [0.05, -0.06, 0.28, 0.56], [-0.25, -0.08, -0.26, 0.5],
]

function createRandom(seed) {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 0x100000000
  }
}

function createPositions(count, seed, ranges) {
  const random = createRandom(seed)
  return Array.from({ length: count }, () => ranges.map(([min, max]) => min + random() * (max - min)))
}

function createParticles(count, seed, minSize, maxSize) {
  const random = createRandom(seed)
  return Array.from({ length: count }, () => ({
    position: [-8 + random() * 16, -5 + random() * 11, 3 + random() * (FIELD_LENGTH - 7)],
    size: minSize + random() * (maxSize - minSize),
    rotation: random() * Math.PI,
  }))
}

// how much a speed impulse (a finished word) speeds the scenery up: 1 + surge * 0.6 at the peak
const SURGE_SCENERY = 0.6

function ParticleField({ count, seed, speed, minSize, maxSize, geometry, material, streaks = false }) {
  const mesh = useRef()
  const particles = useMemo(() => createParticles(count, seed, minSize, maxSize), [count, seed, minSize, maxSize])
  const dummy = useMemo(() => new Object3D(), [])
  const positions = useMemo(() => particles.map(({ position }) => [...position]), [particles])

  useFrame((_, delta) => {
    if (!mesh.current) return

    particles.forEach((particle, index) => {
      const position = positions[index]
      position[2] -= speed * (1 + flightSignal.surge * SURGE_SCENERY) * delta // faster for a moment after a finished word
      if (position[2] < RESET_Z) position[2] += FIELD_LENGTH

      dummy.position.set(...position)
      dummy.rotation.set(0, 0, streaks ? particle.rotation : 0)
      dummy.scale.set(
        streaks ? particle.size * 2.8 : particle.size,
        streaks ? particle.size * 0.18 : particle.size,
        streaks ? particle.size * 0.18 : particle.size,
      )
      dummy.updateMatrix()
      mesh.current.setMatrixAt(index, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  )
}

// drifts towards the bird, wraps round at the back, and (if asked) bobs gently up and down
function MovingCluster({ position, speed, wrapDistance, bob = 0, phase = 0, children }) {
  const cluster = useRef()

  useFrame(({ clock }, delta) => {
    if (!cluster.current) return
    cluster.current.position.z -= speed * (1 + flightSignal.surge * SURGE_SCENERY) * delta
    if (cluster.current.position.z < RESET_Z) cluster.current.position.z += wrapDistance
    if (bob) cluster.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.6 + phase) * bob
  })

  return <group ref={cluster} position={position}>{children}</group>
}

function CloudCluster({ position, speed, wrapDistance, index }) {
  const scale = 0.85 + (index % 3) * 0.25
  return (
    <MovingCluster position={position} speed={speed} wrapDistance={wrapDistance} bob={0.14} phase={index * 1.7}>
      {PUFFS.map(([x, y, z, size], puff) => (
        <mesh
          key={puff}
          geometry={PUFF_GEOMETRY}
          material={CLOUD_MATERIAL}
          position={[x * scale, y * scale, z * scale]}
          scale={[size * scale, size * scale * 0.74, size * scale * 0.9]}
        />
      ))}
    </MovingCluster>
  )
}

// a bank of big cloud far below the bird: it flies above them
function CloudBank({ position, speed, wrapDistance, index }) {
  const size = 2.6 + (index % 4) * 0.7
  return (
    <MovingCluster position={position} speed={speed} wrapDistance={wrapDistance}>
      {[[-1.5, 0, 0, 1], [0, 0.35, 0.2, 1.25], [1.6, 0.05, -0.1, 0.95], [0.4, -0.2, 0.9, 0.9]].map(([x, y, z, k], puff) => (
        <mesh
          key={puff}
          geometry={PUFF_GEOMETRY}
          material={FAR_CLOUD_MATERIAL}
          position={[x * size * 0.6, y * size * 0.4, z * size * 0.6]}
          scale={[size * k * 0.9, size * k * 0.42, size * k * 0.85]}
        />
      ))}
    </MovingCluster>
  )
}

function IslandPlatform({ position, speed, wrapDistance, index }) {
  const size = 0.85 + (index % 3) * 0.2
  return (
    <MovingCluster position={position} speed={speed} wrapDistance={wrapDistance} bob={0.06} phase={index * 2.3}>
      <mesh
        geometry={ISLAND_TOP_GEOMETRY}
        material={GRASS_MATERIAL}
        scale={[size, 1, size * 0.82]}
        castShadow
        receiveShadow
      />
      {/* the rock hangs below like a rounded carrot */}
      <mesh
        geometry={ISLAND_ROCK_GEOMETRY}
        material={ROCK_MATERIAL}
        position={[0, -0.7 * size, 0]}
        rotation={[Math.PI, 0, 0]}
        scale={[0.84 * size, 0.9 * size, 0.74 * size]}
        castShadow
      />
      {/* a little round tree on every island, and a bush on the bigger ones */}
      <mesh geometry={TRUNK_GEOMETRY} material={TRUNK_MATERIAL} position={[0.2 * size, 0.2, 0.05 * size]} castShadow />
      <mesh geometry={PUFF_GEOMETRY} material={LEAF_MATERIAL} position={[0.2 * size, 0.52, 0.05 * size]} scale={[0.3, 0.27, 0.3]} castShadow />
      {index % 3 !== 0 && (
        <mesh geometry={PUFF_GEOMETRY} material={LEAF_MATERIAL} position={[-0.3 * size, 0.2, -0.1 * size]} scale={[0.16, 0.12, 0.16]} castShadow />
      )}
    </MovingCluster>
  )
}

function InfiniteSkyEnvironment({
  speed = 8,
  cloudCount = 8,
  islandCount = 7,
  bankCount = 10,
  windCount = 36,
  dustCount = 48,
}) {
  const clouds = useMemo(
    () => createPositions(cloudCount, 713, [[-8, 8], [0, 5], [5, FIELD_LENGTH - 4]]),
    [cloudCount],
  )
  const islands = useMemo(
    () => createPositions(islandCount, 2903, [[-7, 7], [-2.2, 0.8], [6, FIELD_LENGTH - 2]]),
    [islandCount],
  )
  const banks = useMemo(
    () => createPositions(bankCount, 5527, [[-16, 16], [-7.5, -5], [2, FIELD_LENGTH - 2]]),
    [bankCount],
  )

  return (
    <group>
      {banks.map((position, index) => (
        <CloudBank key={`bank-${index}`} position={position} speed={speed * 0.4} wrapDistance={FIELD_LENGTH} index={index} />
      ))}
      {clouds.map((position, index) => (
        <CloudCluster key={`cloud-${index}`} position={position} speed={speed * 0.55} wrapDistance={FIELD_LENGTH} index={index} />
      ))}
      {islands.map((position, index) => (
        <IslandPlatform key={`island-${index}`} position={position} speed={speed} wrapDistance={FIELD_LENGTH} index={index} />
      ))}
      <ParticleField
        count={windCount}
        seed={4821}
        speed={speed * 1.8}
        minSize={0.14}
        maxSize={0.42}
        geometry={WIND_GEOMETRY}
        material={WIND_MATERIAL}
        streaks
      />
      <ParticleField
        count={dustCount}
        seed={971}
        speed={speed * 1.35}
        minSize={0.035}
        maxSize={0.11}
        geometry={SPARKLE_GEOMETRY}
        material={SPARKLE_MATERIAL}
      />
    </group>
  )
}

export default memo(InfiniteSkyEnvironment)
