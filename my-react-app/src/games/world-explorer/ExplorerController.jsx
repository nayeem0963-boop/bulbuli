/**
 * Moves Bulbuli around an expedition map with the Skyward Explorer movement rules
 * (skyward-explorer/physics.js and input.js), follows it with the camera,
 * and reports which station Bulbuli is standing next to.
 *
 *   input       shared input object (keyboard + on-screen buttons)
 *   activeRef   false while a station panel or dialog is open: Bulbuli stands still
 *   teleportRef parent sets { x, y, z } to move Bulbuli (station list "Travel here")
 *   onNear(n)   called when the nearest station within reach changes (n or null)
 */
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { cameraRelative, createPlayer, stepPlayer } from '../skyward-explorer/physics.js'
import { cameraTurn, isFlightHeld, isJumpHeld, readStick } from '../skyward-explorer/input.js'
import { sfx } from '../skyward-explorer/sfx.js'
import BulbuliAvatar from '../skyward-explorer/BulbuliAvatar.jsx'
import { collidersFor } from './biomes/index.js'
import { nearestStation } from './proximity.js'

const CAM_DIST = 3.2
const CAM_HEIGHT = 1.8
const BIRD_SCALE = 0.3
const TURN_SPEED = 1.8

export default function ExplorerController({ biome, input, activeRef, teleportRef, onNear, reducedMotion }) {
  const colliders = useMemo(() => collidersFor(biome), [biome])
  const discTops = useMemo(() => Object.fromEntries(biome.discs.map((d) => [d.id, d.top])), [biome])
  // one player per mounted map (remounted per expedition); BulbuliAvatar reads player.current
  const player = useRef(createPlayer(biome.spawn))
  const avatar = useRef()
  const yaw = useRef(biome.spawn.facing + Math.PI)
  const near = useRef(null)
  const lastJumps = useRef(input.jumpPresses)
  const camTarget = useMemo(() => new Vector3(), [])
  const { camera } = useThree()

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    const p = player.current
    if (teleportRef.current) {
      const t = teleportRef.current
      teleportRef.current = null
      p.pos = [t.x, t.y, t.z]
      p.vel = [0, 0, 0]
      p.grounded = false
      p.groundId = null
      p.checkpoint = [t.x, t.y, t.z]
    }
    const active = activeRef.current
    const stick = active ? readStick(input) : { right: 0, forward: 0 }
    yaw.current += (active ? cameraTurn(input) : 0) * TURN_SPEED * dt
    const move = cameraRelative(stick.right, stick.forward, yaw.current)
    const jumpPressed = active && input.jumpPresses !== lastJumps.current
    const flightHeld = active && isFlightHeld(input)
    lastJumps.current = input.jumpPresses
    const events = stepPlayer(p, {
      ...move,
      jumpHeld: active && isJumpHeld(input),
      flightHeld,
      avatarHeightOffset: 0.06,
      jumpPressed,
    }, dt, colliders)
    // falling into the water (Sundarbans) carries Bulbuli back to the last safe spot quickly
    if (biome.water && p.pos[1] < biome.water.y - 0.7) {
      p.pos = [...p.checkpoint]
      p.vel = [0, 0, 0]
      p.groundId = null
      events.fell = true
    }
    if (events.jumped) sfx.jump()
    if (events.landed) sfx.land(events.impact)
    if (events.fell) sfx.fall()

    if (avatar.current) {
      avatar.current.position.set(p.pos[0], p.pos[1], p.pos[2])
      avatar.current.rotation.y = p.facing
    }
    // camera: behind and above Bulbuli, eased (snapped when reduced motion is on)
    camTarget.set(p.pos[0] + Math.sin(yaw.current) * CAM_DIST, p.pos[1] + CAM_HEIGHT, p.pos[2] + Math.cos(yaw.current) * CAM_DIST)
    if (reducedMotion) camera.position.copy(camTarget)
    else camera.position.lerp(camTarget, 1 - Math.exp(-dt * 6))
    camera.lookAt(p.pos[0], p.pos[1] + 0.3, p.pos[2])

    const n = nearestStation(biome.stations, p.pos[0], p.pos[2], p.pos[1], discTops)
    if (n !== near.current) {
      near.current = n
      onNear(n)
    }
  })

  return (
    <group ref={avatar}>
      <BulbuliAvatar motion={player} scale={BIRD_SCALE} />
    </group>
  )
}
