import { memo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry } from 'three'

/**
 * The player's bird: a plump little songbird with a dark crested head, a red cheek, a dusty-pink
 * body covered in soft feather scallops, a red patch at the rump, layered spread wings and a fanned
 * tail. The camera sits behind the bird, so the back, wings and tail are what show, and the head
 * turns a little from side to side so the cheek and eye peek into view.
 * A hit makes it hop and flap happily (WordHitEffects sets `userData.cheer`); a missed word makes
 * it wobble and droop (WordSpawner sets `userData.hurt`). Both are read here.
 */
const PUFF = new SphereGeometry(1, 24, 18)

// soft, velvety feathers: a little sheen and self-glow so the muted colours stay warm in any light
const feather = (color, sheen) => new MeshPhysicalMaterial({
  color,
  emissive: color,
  emissiveIntensity: 0.22,
  roughness: 0.95,
  metalness: 0,
  sheen: 1,
  sheenRoughness: 0.35,
  sheenColor: new Color(sheen),
  toneMapped: false,
})

const materials = {
  body: feather('#d2a4a8', '#ffe9ea'),
  bodyLight: feather('#dcb2b6', '#fff2f2'),
  wing: feather('#a07c80', '#efd4d6'),
  wingLight: feather('#bf9ca0', '#f6e2e3'),
  wingTip: feather('#8a6a6f', '#e2c6c8'),
  head: feather('#6e575c', '#c9b0b4'),
  red: feather('#ff6256', '#ffc9c2'),
  tail: feather('#b58b90', '#f3dcdd'),
  tailTip: feather('#d9a9ad', '#fff0f0'),
  beak: new MeshStandardMaterial({ color: '#3d3338', roughness: 0.5, toneMapped: false }),
  eye: new MeshStandardMaterial({ color: '#1f1a20', roughness: 0.25, toneMapped: false }),
  shine: new MeshBasicMaterial({ color: '#fffdf5' }),
}

function Puff({ material, position, scale = 1, rotation, castShadow = true }) {
  return <mesh geometry={PUFF} material={material} position={position} scale={scale} rotation={rotation} castShadow={castShadow} />
}

// rows of overlapping feather scallops over the back, so the body looks feathered and not smooth
const SCALLOPS = []
;[[0.27, 5], [0.12, 6], [-0.03, 6], [-0.17, 5]].forEach(([y, count], row) => {
  for (let i = 0; i < count; i += 1) {
    const x = (i - (count - 1) / 2) * 0.135 + (row % 2 ? 0.04 : 0)
    const inside = 1 - (x / 0.46) ** 2 - (y / 0.42) ** 2
    if (inside > 0.08) SCALLOPS.push([x, y, -Math.sqrt(inside) * 0.5 * 0.96, row])
  }
})

// the long flight feathers, fanned out from the shoulder: [length, fan angle]
const PRIMARIES = [[1.1, 0.0], [1.05, 0.14], [0.98, 0.28], [0.88, 0.42], [0.76, 0.56], [0.62, 0.7]]
// the short, wide covert feathers that overlap them near the shoulder: [x, z, length]
const COVERTS = [[0.2, -0.06, 0.34], [0.34, -0.1, 0.32], [0.46, -0.14, 0.28], [0.22, 0.03, 0.3]]
// the tail: [fan angle, length]
const TAIL = [[-0.5, 0.44], [-0.25, 0.54], [0, 0.6], [0.25, 0.54], [0.5, 0.44]]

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
      bird.current.rotation.y = 0.42 + Math.sin(t * 0.7) * 0.16 // seen from a three-quarter angle, like the reference, so the face shows
      bird.current.position.y = Math.sin(t * 1.8) * 0.12 + hop * 0.22
      const breath = 1 + Math.sin(t * 2.4) * 0.016
      bird.current.scale.set(breath - hop * 0.05, breath + hop * 0.09, breath - hop * 0.05) // stretch at the top of a hop
      bird.current.rotation.z = wobble
    }
    if (head.current) {
      head.current.rotation.y = 0.55 + Math.sin(t * 0.9 + 1) * 0.25 // looks back over the shoulder
      head.current.rotation.z = Math.sin(t * 1.3) * 0.05 + wobble * 0.6
      head.current.rotation.x = hurt >= 0 && hurt < 0.7 ? 0.25 * (1 - hurt / 0.7) : 0 // droops when a word is missed
    }

    // wings beat in a soft arc; faster for a moment after a hit
    const flap = -0.12 + Math.sin(t * (cheering ? 17 : 8)) * (cheering ? 0.5 : 0.34)
    if (leftWing.current) { leftWing.current.rotation.z = flap; leftWing.current.rotation.y = flap * 0.12 }
    if (rightWing.current) { rightWing.current.rotation.z = -flap; rightWing.current.rotation.y = -flap * 0.12 }
    if (tail.current) { tail.current.rotation.y = Math.sin(t * 2.2) * 0.16; tail.current.rotation.x = -0.7 + Math.sin(t * 8) * 0.05 - hop * 0.3 }
    crest.current.forEach((node, index) => {
      if (node) node.rotation.z = (index - 1) * -0.18 + Math.sin(t * 3 + index) * 0.08
    })
  })

  return (
    <group name="PlayerBird3D" ref={root} position={[0, -1, 0]} scale={0.95}>
      <group ref={bird}>
        {/* round body, a lighter tummy, feather scallops over the back and a red patch at the rump */}
        <Puff material={materials.body} scale={[0.46, 0.42, 0.5]} />
        <Puff material={materials.bodyLight} position={[0, -0.1, 0.2]} scale={[0.34, 0.3, 0.3]} castShadow={false} />
        {SCALLOPS.map(([x, y, z, row], index) => (
          <Puff
            key={index}
            material={materials.bodyLight}
            position={[x, y, z]}
            scale={[0.075, 0.042, 0.016]}
            rotation={[0.25 - row * 0.05, 0, x * -0.6]}
            castShadow={false}
          />
        ))}
        <Puff material={materials.red} position={[0, -0.21, -0.35]} scale={[0.25, 0.12, 0.14]} castShadow={false} />

        {/* head: a dark cap, a red cheek patch, a bright eye, a little beak and a pointed crest */}
        <group ref={head} position={[0, 0.4, 0.18]}>
          <Puff material={materials.head} scale={[0.33, 0.3, 0.31]} />
          {[-1, 1].map((side) => (
            <group key={side}>
              <Puff material={materials.red} position={[side * 0.285, -0.03, 0.09]} scale={[0.05, 0.1, 0.1]} castShadow={false} />
              <Puff material={materials.eye} position={[side * 0.15, 0.05, 0.275]} scale={[0.058, 0.07, 0.045]} castShadow={false} />
              <Puff material={materials.shine} position={[side * 0.14, 0.08, 0.318]} scale={0.017} castShadow={false} />
            </group>
          ))}
          <Puff material={materials.bodyLight} position={[0, -0.12, 0.17]} scale={[0.2, 0.12, 0.16]} castShadow={false} />
          <mesh material={materials.beak} position={[0, -0.02, 0.33]} rotation-x={Math.PI / 2} castShadow>
            <coneGeometry args={[0.05, 0.12, 12]} />
          </mesh>
          {[[-0.05, 0.15], [0, 0.22], [0.05, 0.12]].map(([x, size], index) => (
            <group key={index} position={[x, 0.27, -0.04]} ref={(node) => { crest.current[index] = node }}>
              <mesh material={materials.head} position={[0, size / 2 - 0.02, -size * 0.25]} rotation-x={-0.5} castShadow>
                <coneGeometry args={[0.055, size, 12]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* tiny dark feet tucked under the belly */}
        {[-1, 1].map((side) => (
          <mesh key={side} material={materials.beak} position={[side * 0.1, -0.44, 0.04]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.1, 8]} />
          </mesh>
        ))}

        {/* wings: long flight feathers fanned out, short covert feathers layered over them */}
        {[-1, 1].map((side) => (
          <group key={side} ref={side === -1 ? leftWing : rightWing} position={[side * 0.3, 0.1, -0.04]}>
            {/* the feathers stand up on edge, so their broad faces turn towards the camera behind the bird */}
            <group rotation={[0.95, 0, 0]}>
            {PRIMARIES.map(([length, angle], index) => (
              <group key={index} rotation={[0, side * angle, 0]}>
                <Puff
                  material={index < 2 ? materials.wingTip : materials.wing}
                  position={[side * (length / 2 + 0.04), -0.012 * index, -0.01 * index]}
                  scale={[length / 2, 0.022, 0.1]}
                />
              </group>
            ))}
            {COVERTS.map(([x, z, length], index) => (
              <Puff
                key={index}
                material={materials.wingLight}
                position={[side * x, 0.026 + index * 0.004, z]}
                rotation={[0, side * (0.12 + index * 0.1), 0]}
                scale={[length, 0.03, 0.09]}
              />
            ))}
            </group>
          </group>
        ))}

        {/* a fanned tail of five feathers */}
        <group ref={tail} position={[0, -0.06, -0.4]}>
          {TAIL.map(([angle, length], index) => (
            <group key={index} rotation={[0, angle, 0]}>
              <Puff material={materials.tail} position={[0, 0, -length / 2]} scale={[0.075, 0.02, length / 2]} />
              <Puff material={materials.tailTip} position={[0, 0.002, -length + 0.02]} scale={[0.07, 0.018, 0.1]} castShadow={false} />
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

export default memo(PlayerBird3D)
