import { memo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, CapsuleGeometry, MeshBasicMaterial, MeshStandardMaterial, RepeatWrapping, SphereGeometry } from 'three'

/**
 * The player's bird, a bulbul: an egg-shaped dusty-rose body, a dark elongated head with a forward-swept
 * crest and two fuzzy coral cheek patches, three rows of layered feather capsules for each wing (long outer
 * row, medium middle row, short shoulder row), a fanned tail of six feathers and a glowing coral vent.
 * Everything hangs from ONE parent group (`PlayerBird3D`) so it hops, wobbles and scales together.
 * Hits make it hop and flap happily (WordHitEffects sets `userData.cheer`); a missed word makes it wobble
 * and droop (WordSpawner sets `userData.hurt`). Cosmetic only: it never changes gameplay.
 *
 * Soft look: matte materials (roughness 0.85, metalness 0.1), a faint feather-barb bump map, and shadow
 * maps on, so the wing and tail layers throw small shadows on the body and the shapes read as 3D.
 */
const PUFF = new SphereGeometry(1, 28, 20)
// a rounded feather: a capsule one unit long and one wide, scaled per feather (its long side runs along y)
const FEATHER = new CapsuleGeometry(0.5, 1, 6, 14)

let barbTexture
// a faint, procedural texture of fine lines along the feather, used as a bump map so the feathers are not plastic-smooth
function getBarbTexture() {
  if (barbTexture !== undefined) return barbTexture
  barbTexture = null
  if (typeof document === 'undefined') return barbTexture
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return barbTexture
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 64, 128)
  let seed = 7
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let i = 0; i < 90; i += 1) {
    const x = random() * 64
    const shade = 90 + Math.floor(random() * 90)
    ctx.strokeStyle = `rgb(${shade},${shade},${shade})`
    ctx.lineWidth = 0.8 + random()
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + (random() - 0.5) * 6, 128)
    ctx.stroke()
  }
  barbTexture = new CanvasTexture(canvas)
  barbTexture.wrapS = RepeatWrapping
  barbTexture.wrapT = RepeatWrapping
  return barbTexture
}

const soft = (color, glow = 0.2, bump = true) => new MeshStandardMaterial({
  color,
  emissive: color, // a faint self-glow keeps the pastel colours warm without flattening the shadows
  emissiveIntensity: glow,
  roughness: 0.85,
  metalness: 0.1,
  bumpMap: bump ? getBarbTexture() : null,
  bumpScale: 0.9,
  toneMapped: false, // pastels stay pastel instead of going grey
})

const materials = {
  body: soft('#dcb0b2', 0.24),
  belly: soft('#eccaca', 0.24),
  head: soft('#6d565f', 0.16),
  headLow: soft('#86707a', 0.16),
  cheek: soft('#ff7468', 0.28, false),
  cheekSoft: soft('#ff9b94', 0.28, false),
  vent: soft('#ff5a4a', 0.55, false), // vivid and glowing
  wingOuter: soft('#86666c'),
  wingMiddle: soft('#a88488'),
  wingShoulder: soft('#cba9ac'),
  tailDark: soft('#7d5f66'),
  tailMauve: soft('#c29aa0'),
  beak: new MeshStandardMaterial({ color: '#3d3338', roughness: 0.5, toneMapped: false }),
  eye: new MeshStandardMaterial({ color: '#1f1a20', roughness: 0.25, toneMapped: false }),
  shine: new MeshBasicMaterial({ color: '#fffdf5' }),
}

function Puff({ material, position, scale = 1, rotation }) {
  return <mesh geometry={PUFF} material={material} position={position} scale={scale} rotation={rotation} castShadow receiveShadow />
}

/** One feather: [length, width] laid along +x from its hinge, thin in y. */
function Feather({ material, length, width, thickness = 0.03, position = [0, 0, 0], rotation = [0, 0, 0], side = 1 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh
        geometry={FEATHER}
        material={material}
        position={[side * length / 2, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        scale={[thickness, length / 2, width]}
        castShadow
        receiveShadow
      />
    </group>
  )
}

// Each wing has three rows: [length, width, fan angle (radians, outward from the shoulder), lift]. The angles
// curve a little, so the row sweeps like a hand, and every row sits slightly in front of the one behind it.
const WING_ROWS = [
  { material: 'wingOuter', depth: -0.02, feathers: [[0.98, 0.17, 0.0], [0.94, 0.17, 0.14], [0.88, 0.17, 0.28], [0.8, 0.165, 0.42], [0.7, 0.16, 0.56], [0.6, 0.15, 0.7]] },
  { material: 'wingMiddle', depth: 0.03, feathers: [[0.5, 0.17, 0.0], [0.48, 0.17, 0.16], [0.44, 0.17, 0.32], [0.4, 0.17, 0.48], [0.34, 0.165, 0.62]] },
  { material: 'wingShoulder', depth: 0.08, feathers: [[0.27, 0.17, 0.05], [0.26, 0.17, 0.25], [0.24, 0.17, 0.45], [0.2, 0.165, 0.65]] },
]
// the tail: [fan angle, length, dark?]
const TAIL = [[-0.5, 0.42, true], [-0.3, 0.5, false], [-0.1, 0.56, true], [0.1, 0.56, false], [0.3, 0.5, true], [0.5, 0.42, false]]

function PlayerBird3D() {
  const root = useRef()
  const bird = useRef()
  const head = useRef()
  const leftWing = useRef()
  const rightWing = useRef()
  const tail = useRef()
  const crest = useRef([])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const user = root.current?.userData ?? {}
    const cheer = t - (user.cheer ?? -10) // seconds since the last hit
    const hurt = t - (user.hurt ?? -10) // seconds since a missed word
    const cheering = cheer >= 0 && cheer < 0.55
    const hop = cheering ? Math.sin((cheer / 0.55) * Math.PI) : 0
    const wobble = hurt >= 0 && hurt < 0.7 ? Math.sin(hurt * 28) * 0.28 * (1 - hurt / 0.7) : 0

    if (bird.current) {
      bird.current.rotation.y = 0.4 + Math.sin(t * 0.7) * 0.15 // three-quarter view, so the face shows
      bird.current.position.y = Math.sin(t * 1.8) * 0.12 + hop * 0.22
      const breath = 1 + Math.sin(t * 2.4) * 0.016
      bird.current.scale.set(breath - hop * 0.05, breath + hop * 0.09, breath - hop * 0.05) // stretch at the top of a hop
      bird.current.rotation.z = wobble
    }
    if (head.current) {
      head.current.rotation.y = 0.5 + Math.sin(t * 0.9 + 1) * 0.22 // looks back over the shoulder
      head.current.rotation.z = Math.sin(t * 1.3) * 0.05 + wobble * 0.6
      head.current.rotation.x = hurt >= 0 && hurt < 0.7 ? 0.25 * (1 - hurt / 0.7) : 0 // droops when a word is missed
    }

    // wings beat in a soft arc, held a little forward and down; faster for a moment after a hit
    const flap = 0.22 + Math.sin(t * (cheering ? 17 : 8)) * (cheering ? 0.5 : 0.32)
    if (leftWing.current) { leftWing.current.rotation.z = flap; leftWing.current.rotation.y = -0.08 - flap * 0.1 }
    if (rightWing.current) { rightWing.current.rotation.z = -flap; rightWing.current.rotation.y = 0.08 + flap * 0.1 }
    if (tail.current) { tail.current.rotation.y = Math.sin(t * 2.2) * 0.14; tail.current.rotation.x = -0.75 + Math.sin(t * 8) * 0.04 - hop * 0.3 }
    crest.current.forEach((node, index) => {
      if (node) node.rotation.z = Math.sin(t * 3 + index) * 0.06
    })
  })

  return (
    <group name="PlayerBird3D" ref={root} position={[0, -1, 0]} scale={0.95}>
      <group ref={bird}>
        {/* egg-shaped body, tilted a little forward, with a paler belly */}
        <group rotation={[0.16, 0, 0]}>
          <Puff material={materials.body} scale={[0.5, 0.47, 0.56]} />
          <Puff material={materials.belly} position={[0, -0.17, 0.2]} scale={[0.36, 0.32, 0.34]} />
        </group>
        {/* glowing coral vent under the tail */}
        <Puff material={materials.vent} position={[0, -0.27, -0.38]} scale={[0.24, 0.15, 0.17]} />

        {/* head: a soft, slightly elongated dark sphere, lower and forward on the shoulders */}
        <group ref={head} position={[0, 0.5, 0.22]}>
          <Puff material={materials.head} scale={[0.3, 0.28, 0.35]} />
          <Puff material={materials.headLow} position={[0, -0.1, 0.07]} scale={[0.25, 0.15, 0.27]} />
          {[-1, 1].map((side) => (
            <group key={side}>
              {/* two fuzzy overlapping cheek patches */}
              <Puff material={materials.cheek} position={[side * 0.275, -0.03, 0.1]} scale={[0.05, 0.1, 0.1]} />
              <Puff material={materials.cheekSoft} position={[side * 0.262, -0.07, 0.16]} scale={[0.045, 0.075, 0.075]} />
              <Puff material={materials.eye} position={[side * 0.135, 0.05, 0.3]} scale={[0.056, 0.068, 0.045]} />
              <Puff material={materials.shine} position={[side * 0.125, 0.078, 0.338]} scale={0.016} />
            </group>
          ))}
          <mesh material={materials.beak} position={[0, -0.03, 0.37]} rotation-x={Math.PI / 2} castShadow>
            <coneGeometry args={[0.05, 0.13, 14]} />
          </mesh>
          {/* forward-swept crest: four cones, each smaller than the one behind */}
          {[[0.24, 0.1, -0.1], [0.2, 0.075, -0.03], [0.15, 0.055, 0.04], [0.1, 0.04, 0.11]].map(([size, radius, z], index) => (
            <group key={index} position={[0, 0.24, z]} ref={(node) => { crest.current[index] = node }}>
              <mesh material={materials.head} position={[0, size / 2 - 0.03, size * 0.25]} rotation-x={0.75} castShadow receiveShadow>
                <coneGeometry args={[radius, size, 14]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* tiny dark feet */}
        {[-1, 1].map((side) => (
          <mesh key={side} material={materials.beak} position={[side * 0.1, -0.46, 0.06]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.1, 8]} />
          </mesh>
        ))}

        {/* wings from the upper sides of the body (the shoulders), three layered rows each */}
        {[-1, 1].map((side) => (
          <group key={side} ref={side === -1 ? leftWing : rightWing} position={[side * 0.4, 0.1, 0.04]}>
            {/* feathers stand on edge so their broad faces turn towards the camera behind the bird */}
            <group rotation={[0.95, 0, 0]}>
              {WING_ROWS.map((row) => row.feathers.map(([length, width, angle], index) => (
                <Feather
                  key={`${row.material}${index}`}
                  side={side}
                  material={materials[row.material]}
                  length={length * 1.25}
                  width={width * 1.1}
                  rotation={[0, side * angle, 0]}
                  position={[side * 0.02, row.depth * -1 + index * 0.004, 0]}
                />
              )))}
            </group>
          </group>
        ))}

        {/* a fan of six overlapping tail feathers, dark brown and mauve, angled back and down */}
        <group ref={tail} position={[0, -0.1, -0.46]}>
          {TAIL.map(([angle, length, dark], index) => (
            <group key={index} rotation={[0, angle, 0]} position={[0, index * 0.003, 0]}>
              <mesh
                geometry={FEATHER}
                material={dark ? materials.tailDark : materials.tailMauve}
                position={[0, 0, -length / 2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[0.15, length / 2, 0.04]}
                castShadow
                receiveShadow
              />
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

export default memo(PlayerBird3D)
