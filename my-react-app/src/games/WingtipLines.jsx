import { memo, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BoxGeometry, Object3D, Vector3 } from 'three'
import { flightSignal } from './flightModel.js'

/**
 * Wingtip speed lines: thin white streaks shed from both wingtips that stream back past the camera, which is what makes
 * the forward speed feel fast. They are spawned in the world at the tips (so they stay put and trail behind when the
 * aircraft banks), travel towards the camera, and shrink away. A speed impulse (flightSignal.surge) makes them longer,
 * faster and more frequent. `speed` is the world speed; at 0 (paused, start screen) nothing new is shed.
 */
const COUNT = 48
const LIFE = 0.42
const TIPS = [new Vector3(-1.22, -0.06, 0.1), new Vector3(1.22, -0.06, 0.1)] // wingtips in the aircraft's own space
const KILL_Z = -4.2 // the camera is at z = -5: streaks end before they reach it

function WingtipLines({ speed = 0, playerName = 'PlayerAircraft3D' }) {
  const mesh = useRef()
  const { scene } = useThree()
  const dummy = useMemo(() => new Object3D(), [])
  const geometry = useMemo(() => new BoxGeometry(1, 1, 1), [])
  const tip = useMemo(() => new Vector3(), [])
  const lines = useRef(Array.from({ length: COUNT }, () => ({ age: -1, x: 0, y: 0, z: 0, drift: 0, length: 1 })))
  const emit = useRef({ carry: 0, side: 0, next: 0 })

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const player = scene.getObjectByName(playerName)
    const surge = flightSignal.surge
    // streaks travel back at a bit more than the scenery speed, and faster again in a surge
    const travel = (speed * 1.4 + 7) * (1 + surge * 0.8)

    // shed new streaks from alternating wingtips: about 22 a second, up to ~50 in a surge
    if (player && speed > 0) {
      emit.current.carry += delta * (22 + surge * 28)
      player.updateWorldMatrix(true, false)
      while (emit.current.carry >= 1) {
        emit.current.carry -= 1
        const line = lines.current[emit.current.next % COUNT]
        emit.current.next += 1
        emit.current.side = 1 - emit.current.side
        tip.copy(TIPS[emit.current.side])
        player.localToWorld(tip) // the tip's world position right now
        line.age = 0
        line.x = tip.x
        line.y = tip.y
        line.z = tip.z
        line.drift = (emit.current.side ? 1 : -1) * (0.25 + Math.random() * 0.3) // spread slowly outwards
        line.length = 0.9 + Math.random() * 0.6
      }
    }

    if (!mesh.current) return
    lines.current.forEach((line, index) => {
      if (line.age >= 0) {
        line.age += delta
        line.z -= travel * delta
        line.x += line.drift * delta
      }
      const progress = line.age / LIFE
      if (line.age < 0 || progress >= 1 || line.z < KILL_Z) {
        line.age = -1
        dummy.scale.setScalar(0)
      } else {
        const fade = 1 - progress // the streak shortens and thins as it ages
        const length = line.length * (1 + surge * 0.8) * fade
        dummy.position.set(line.x, line.y, line.z + length / 2) // the streak trails behind its head
        dummy.scale.set(0.022 * fade + 0.004, 0.022 * fade + 0.004, length)
      }
      dummy.updateMatrix()
      mesh.current.setMatrixAt(index, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, COUNT]} frustumCulled={false}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.6} depthWrite={false} toneMapped={false} fog={false} />
    </instancedMesh>
  )
}

export default memo(WingtipLines)
