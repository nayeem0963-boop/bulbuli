import { memo, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CylinderGeometry, ExtrudeGeometry, MathUtils, MeshBasicMaterial, MeshStandardMaterial, Shape, SphereGeometry } from 'three'
import { MAX_DT, flightSignal, flightTargets, newFlightState, stepFlight } from './flightModel.js'

/**
 * The player's craft: a little blue and orange propeller aeroplane, built from simple parts (cylinder
 * fuselage, hemisphere canopy, box wings, triangle tail fin, tail stabilisers, a spinning propeller and
 * landing gear). The nose points away from the camera, so the tail fin, wings and canopy are what show.
 * Everything hangs from ONE parent group (`PlayerAircraft3D`) so it banks, bobs and rolls as one.
 * It flies by flightModel.js: typing gently banks, turns and pitches it towards the word being typed (never more than
 * 18 degrees of bank), it eases back to level when typing pauses, and a finished word lifts it with a short speed impulse.
 * A missed word makes it shudder and dip its nose (WordSpawner sets `userData.hurt`). Cosmetic only.
 */
const BODY = new CylinderGeometry(0.3, 0.3, 1.0, 28) // its length runs along y, turned to run along z below
const TAIL_CONE = new CylinderGeometry(0.3, 0.1, 0.85, 28)
const BAND = new CylinderGeometry(0.315, 0.315, 0.22, 28)
const NOSE = new SphereGeometry(0.3, 28, 20)
const CANOPY = new SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2) // a hemisphere
const SPINNER = new CylinderGeometry(0.0, 0.1, 0.2, 18)
const WHEEL = new CylinderGeometry(0.1, 0.1, 0.07, 18)
const STRUT = new CylinderGeometry(0.018, 0.018, 0.3, 8)

// the tail fin: a swept triangle seen from the side, extruded thin. Shape x runs along the craft's z.
const FIN = (() => {
  const shape = new Shape()
  shape.moveTo(0, 0)
  shape.lineTo(0.55, 0)
  shape.lineTo(0.08, 0.72)
  shape.closePath()
  const geometry = new ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 })
  geometry.translate(0, 0, -0.035)
  return geometry
})()

const paint = (color, extra = {}) => new MeshStandardMaterial({
  color,
  emissive: color,
  emissiveIntensity: 0.14, // a faint glow keeps the bright colours cheerful in any light
  roughness: 0.5,
  metalness: 0.1,
  toneMapped: false,
  ...extra,
})

const materials = {
  blue: paint('#2f9fd6'),
  blueLight: paint('#58bde8'),
  orange: paint('#f28a2e'),
  glass: paint('#bfeaf7', { transparent: true, opacity: 0.82, roughness: 0.15, emissiveIntensity: 0.22 }),
  steel: paint('#c9d3da', { emissiveIntensity: 0.1 }),
  dark: paint('#37424d', { emissiveIntensity: 0.05 }),
  blur: new MeshBasicMaterial({ color: '#dfe7ee', transparent: true, opacity: 0.24, depthWrite: false }),
}

function Part({ geometry, material, position, rotation, scale }) {
  return <mesh geometry={geometry} material={material} position={position} rotation={rotation} scale={scale} castShadow receiveShadow />
}

const BASE_Y = -1 // the cruising height of the aircraft in the world

function PlayerAircraft3D() {
  const root = useRef()
  const craft = useRef()
  const propeller = useRef()
  const leftWing = useRef()
  const rightWing = useRef()
  const flight = useRef(newFlightState()) // { x, y, roll, pitch, yaw } + spring velocities, see flightModel.js

  // when this component goes away (new game, leaving the page) the scenery must stop surging
  useEffect(() => () => { flightSignal.surge = 0 }, [])

  useFrame(({ clock }, rawDelta) => {
    const group = root.current
    if (!group) return
    const delta = Math.min(rawDelta, MAX_DT) // a long frame (tab switch) must not cause a jump
    const t = clock.elapsedTime
    // typing leaves these on the group (WordHitEffects and WordSpawner write them): the word being typed,
    // and the time of the last key, the last finished word and the last missed word
    const user = group.userData
    const cheer = t - (user.cheer ?? -10)
    const hurt = t - (user.hurt ?? -10)
    const cheering = cheer >= 0 && cheer < 0.7
    const hurting = hurt >= 0 && hurt < 0.7

    // 1. Where is the aircraft heading? Typing aims it at the word; silence (or no word) aims it at level, centred flight.
    const state = flight.current
    const targets = flightTargets({
      flight: state,
      aim: user.aim ?? null,
      baseY: BASE_Y,
      sinceKey: t - (user.typedAt ?? -10),
      sinceWord: t - (user.completedAt ?? -10),
      sinceHurt: hurt,
    })
    // 2. Ease the real state towards that target (critically damped spring, no snapping) and clamp the angles.
    stepFlight(state, targets, delta)

    // 3. Apply it to the whole aircraft. YXZ order = yaw first, then pitch, then roll about the nose, like an aeroplane.
    group.rotation.order = 'YXZ'
    group.position.set(state.x, BASE_Y + state.y, 0)
    group.rotation.set(state.pitch, state.yaw, state.roll)

    // 4. Share the speed impulse (eased again so it never pops) with the scenery, wind lines and camera.
    flightSignal.surge = MathUtils.damp(flightSignal.surge, targets.surge, 7, delta)

    // Only gentle "alive" motion is left on the inner group: a slow bob, a tiny sway and a happy pop on a finished word.
    // (There is no barrel roll any more.)
    if (craft.current) {
      const hop = cheering ? Math.sin((cheer / 0.7) * Math.PI) : 0
      craft.current.position.y = Math.sin(t * 1.7) * 0.06
      craft.current.rotation.z = Math.sin(t * 0.9) * 0.025 + (hurting ? Math.sin(hurt * 40) * 0.12 * (1 - hurt / 0.7) : 0) // a shudder on a miss
      craft.current.scale.setScalar(1 + hop * 0.05)
    }
    if (propeller.current) propeller.current.rotation.z += delta * (cheering ? 70 : 42 + flightSignal.surge * 30)
    // the wings flex a little in the air
    const flex = Math.sin(t * 3.1) * 0.025
    if (leftWing.current) leftWing.current.rotation.z = 0.05 + flex
    if (rightWing.current) rightWing.current.rotation.z = -0.05 - flex
  })

  return (
    <group name="PlayerAircraft3D" ref={root} position={[0, -1, 0]} scale={0.85}>
      <group ref={craft}>
        {/* fuselage: blue body, orange bands, light-blue nose, blue tail cone (the cylinders are turned to run along z) */}
        <Part geometry={BODY} material={materials.blue} rotation={[Math.PI / 2, 0, 0]} />
        <Part geometry={NOSE} material={materials.blueLight} position={[0, 0, 0.5]} scale={[1, 1, 0.8]} />
        <Part geometry={BAND} material={materials.orange} position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} />
        <Part geometry={TAIL_CONE} material={materials.blue} position={[0, 0, -0.92]} rotation={[Math.PI / 2, 0, 0]} />
        <Part geometry={BAND} material={materials.orange} position={[0, 0, -0.62]} rotation={[Math.PI / 2, 0, 0]} scale={[0.82, 0.6, 0.82]} />
        <Part geometry={NOSE} material={materials.orange} position={[0, 0, -1.34]} scale={0.3} />

        {/* glass canopy (hemisphere) */}
        <Part geometry={CANOPY} material={materials.glass} position={[0, 0.22, -0.02]} scale={[0.2, 0.22, 0.34]} />

        {/* wings: boxes with orange tips, slightly raised at the ends */}
        {[-1, 1].map((side) => (
          <group key={side} ref={side === -1 ? leftWing : rightWing} position={[side * 0.1, -0.06, 0.1]}>
            <RoundedBox args={[1.0, 0.06, 0.52]} radius={0.025} smoothness={3} position={[side * 0.5, 0, 0]} material={materials.blue} castShadow receiveShadow />
            <RoundedBox args={[0.2, 0.062, 0.5]} radius={0.025} smoothness={3} position={[side * 1.0, 0, 0]} material={materials.orange} castShadow receiveShadow />
          </group>
        ))}

        {/* tail: a swept orange fin on top and two stabilisers (turned so the shape's x runs along z) */}
        <group position={[0, 0.2, -1.3]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh geometry={FIN} material={materials.orange} castShadow receiveShadow />
        </group>
        {[-1, 1].map((side) => (
          <RoundedBox key={side} args={[0.5, 0.045, 0.3]} radius={0.02} smoothness={3} position={[side * 0.3, -0.0, -1.12]} rotation={[0, side * -0.12, 0]} material={materials.blue} castShadow receiveShadow />
        ))}

        {/* propeller: a hub, two blades and a faint spinning blur disc */}
        <group position={[0, 0, 0.82]}>
          <Part geometry={SPINNER} material={materials.orange} position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} />
          <group ref={propeller}>
            <RoundedBox args={[0.1, 0.9, 0.025]} radius={0.012} smoothness={2} material={materials.steel} castShadow />
            <RoundedBox args={[0.9, 0.1, 0.025]} radius={0.012} smoothness={2} material={materials.steel} castShadow position={[0, 0, -0.004]} />
          </group>
          <mesh material={materials.blur} position={[0, 0, 0.01]}>
            <circleGeometry args={[0.46, 32]} />
          </mesh>
        </group>

        {/* landing gear: two struts with wheels, and a small tail wheel */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.22, -0.36, 0.28]}>
            <Part geometry={STRUT} material={materials.dark} position={[side * -0.02, 0.06, 0]} rotation={[0, 0, side * 0.2]} />
            <Part geometry={WHEEL} material={materials.dark} position={[0, -0.12, 0]} rotation={[0, 0, Math.PI / 2]} />
          </group>
        ))}
        <Part geometry={WHEEL} material={materials.dark} position={[0, -0.12, -1.1]} rotation={[0, 0, Math.PI / 2]} scale={0.5} />
      </group>
    </group>
  )
}

export default memo(PlayerAircraft3D)
