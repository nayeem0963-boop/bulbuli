import { memo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry } from 'three'

/**
 * The player's bird: Mochi, soft and fluffy. The camera sits behind the bird, so the back is what
 * shows: a round fuzzy body with little tufts, flapping wings made of overlapping puffs, a fanned tail
 * and a scarf that trails behind. "Fluffy" is the velvety `sheen` of the material plus a bumpy silhouette.
 * Hits make it hop and flap happily (WordHitEffects sets `userData.cheer`), a missed word makes it
 * wobble (WordSpawner sets `userData.hurt`), both read here.
 */
const PUFF = new SphereGeometry(1, 28, 20)

const fuzzy = (color, sheen) => new MeshPhysicalMaterial({
  color,
  emissive: color, // a little self-glow keeps the pastel colours bright in any light
  emissiveIntensity: 0.34,
  roughness: 1,
  metalness: 0,
  sheen: 1,
  sheenRoughness: 0.3,
  toneMapped: false, // so pastels stay pastel instead of going dull and grey
  sheenColor: new Color(sheen),
})

const materials = {
  coral: fuzzy('#ff9f8e', '#ffe6df'),
  coralDark: fuzzy('#fb8a78', '#ffd9d1'),
  coralLight: fuzzy('#ffbcab', '#fff0ec'),
  mint: fuzzy('#c4efe0', '#f3fffb'),
  pink: fuzzy('#ffb3cf', '#ffe8f1'),
  gold: new MeshStandardMaterial({ color: '#f4bf52', roughness: 0.7, toneMapped: false }),
  eye: new MeshStandardMaterial({ color: '#263343', roughness: 0.3, toneMapped: false }),
  shine: new MeshBasicMaterial({ color: '#fffdf5' }),
  blush: new MeshBasicMaterial({ color: '#ff9fb0', transparent: true, opacity: 0.65 }),
}

function Puff({ material, position, scale = 1, rotation, castShadow = true }) {
  return <mesh geometry={PUFF} material={material} position={position} scale={scale} rotation={rotation} castShadow={castShadow} />
}

// small bumps of fluff around the body, so the outline is soft and uneven instead of a perfect ball
// round the edge of the body, as seen from behind
const TUFTS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + 0.2
  return [Math.cos(angle) * 0.455, Math.sin(angle) * 0.415, -0.06 - (i % 2) * 0.05, i % 2 ? 0.075 : 0.095]
})
// short, chubby wings: fluffy arms rather than long paddles
const WING_PUFFS = [[0.15, 0, -0.02, 0.2, 0.13, 0.2], [0.29, -0.03, -0.06, 0.17, 0.11, 0.17], [0.4, -0.06, -0.1, 0.12, 0.085, 0.12]]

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
      bird.current.rotation.y = Math.sin(t * 0.7) * 0.38 // looks around a little, so the face peeks into view
      bird.current.position.y = Math.sin(t * 1.8) * 0.12 + hop * 0.22
      const breath = 1 + Math.sin(t * 2.4) * 0.018
      // squash and stretch: taller at the top of a hop
      bird.current.scale.set(breath - hop * 0.05, breath + hop * 0.09, breath - hop * 0.05)
      bird.current.rotation.z = wobble
    }
    if (head.current) {
      head.current.rotation.z = Math.sin(t * 1.3) * 0.06 + wobble * 0.6
      head.current.rotation.x = hurt >= 0 && hurt < 0.7 ? 0.25 * (1 - hurt / 0.7) : 0 // a little droop when a word is missed
    }

    // wings flap softly; faster for a moment after a hit
    const flap = 0.25 + Math.sin(t * (cheering ? 17 : 8)) * (cheering ? 0.6 : 0.4)
    if (leftWing.current) { leftWing.current.rotation.z = flap; leftWing.current.rotation.y = flap * 0.2 }
    if (rightWing.current) { rightWing.current.rotation.z = -flap; rightWing.current.rotation.y = -flap * 0.2 }
    if (tail.current) tail.current.rotation.y = Math.sin(t * 2.6) * 0.22
    crest.current.forEach((feather, index) => {
      if (feather) feather.rotation.z = (index - 1) * -0.32 + Math.sin(t * 3 + index) * 0.1
    })
  })

  return (
    <group name="PlayerBird3D" ref={root} position={[0, -1, 0]} scale={0.95}>
      <group ref={bird}>
        {/* body and tummy */}
        <Puff material={materials.coral} scale={[0.46, 0.42, 0.5]} />
        <Puff material={materials.mint} position={[0, -0.1, 0.22]} scale={[0.32, 0.28, 0.26]} castShadow={false} />
        {TUFTS.map(([x, y, z, size], index) => (
          <Puff key={index} material={index % 3 === 0 ? materials.coralLight : materials.coral} position={[x, y, z]} scale={size} />
        ))}

        {/* head */}
        <group ref={head} position={[0, 0.4, 0.2]}>
          <Puff material={materials.coral} scale={[0.35, 0.32, 0.32]} />
          <Puff material={materials.mint} position={[0, -0.03, 0.2]} scale={[0.22, 0.16, 0.12]} castShadow={false} />
          {[-1, 1].map((side) => (
            <group key={side}>
              <Puff material={materials.eye} position={[side * 0.11, 0.04, 0.27]} scale={[0.05, 0.062, 0.04]} castShadow={false} />
              <Puff material={materials.shine} position={[side * 0.1, 0.065, 0.305]} scale={0.014} castShadow={false} />
              <Puff material={materials.blush} position={[side * 0.2, -0.04, 0.2]} scale={[0.07, 0.05, 0.03]} castShadow={false} />
            </group>
          ))}
          <mesh material={materials.gold} position={[0, -0.04, 0.33]} rotation-x={Math.PI / 2} castShadow>
            <coneGeometry args={[0.06, 0.12, 12]} />
          </mesh>
          {[-1, 0, 1].map((side, index) => (
            <group key={side} position={[side * 0.06, 0.28, 0.02]} ref={(node) => { crest.current[index] = node }}>
              <Puff material={index === 1 ? materials.coralLight : materials.coral} position={[0, 0.05, 0]} scale={[0.06, 0.1, 0.06]} />
            </group>
          ))}
        </group>

        {/* a soft scarf round the neck */}
        <mesh material={materials.pink} position={[0, 0.27, 0.16]} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.27, 0.065, 14, 32]} />
        </mesh>

        {/* wings of overlapping puffs, hinged at the shoulder */}
        {[-1, 1].map((side) => (
          <group key={side} ref={side === -1 ? leftWing : rightWing} position={[side * 0.3, 0.1, 0]}>
            {WING_PUFFS.map(([x, y, z, sx, sy, sz], index) => (
              <Puff key={index} material={index === 0 ? materials.coralDark : materials.coral} position={[side * x, y, z]} scale={[sx, sy, sz]} />
            ))}
          </group>
        ))}

        {/* a fanned tail */}
        <group ref={tail} position={[0, -0.02, -0.5]}>
          {/* a round pom of a tail with two small feathers either side */}
          <Puff material={materials.pink} position={[0, 0.01, -0.1]} scale={[0.15, 0.13, 0.13]} />
          <Puff material={materials.coralDark} position={[0.17, 0.02, -0.05]} rotation={[0, -0.5, 0]} scale={[0.1, 0.06, 0.15]} />
          <Puff material={materials.coralDark} position={[-0.17, 0.02, -0.05]} rotation={[0, 0.5, 0]} scale={[0.1, 0.06, 0.15]} />
        </group>
      </group>
    </group>
  )
}

export default memo(PlayerBird3D)
