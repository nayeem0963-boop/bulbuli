import { memo, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CylinderGeometry, Object3D, Vector3 } from 'three'

/**
 * Typing feedback in the 3D scene. useWordTyping pushes one event per correct key ({ position, completed }) into
 * `effectsRef`; every frame this component drains them and starts effects from small fixed pools (so quick typing never
 * queues up or lags behind the keys):
 *   - a TRACER: a short, bright dash that flies from the aircraft's nose to the target pill and fades,
 *   - a few SPARKS where it lands,
 *   - and, when the word is finished, a burst of soft cloud PUFFS.
 * It also writes what the flight model needs onto the aircraft: which word is being aimed at, when the last key and the
 * last finished word were (userData.aim / typedAt / completedAt, read by flightTargets in PlayerAircraft3D).
 */
const TRACERS = 10
const SPARKS = 40
const PUFFS = 40
const TRACER_LIFE = 0.2
const SPARK_LIFE = 0.32
const PUFF_LIFE = 0.6
const UP = new Vector3(0, 1, 0)
const NOSE = new Vector3(0, 0.02, 1.15) // the tip of the propeller, in the aircraft's own space

const easeOut = (x) => 1 - (1 - x) ** 3

function WordHitEffects({ effectsRef, playerName = 'PlayerAircraft3D' }) {
  const tracerMesh = useRef()
  const sparkMesh = useRef()
  const puffMesh = useRef()
  const { scene } = useThree()
  const dummy = useMemo(() => new Object3D(), [])
  const tracerGeometry = useMemo(() => new CylinderGeometry(0.028, 0.028, 1, 6), [])
  const head = useMemo(() => new Vector3(), [])
  const tail = useMemo(() => new Vector3(), [])
  const direction = useMemo(() => new Vector3(), [])
  const nose = useMemo(() => new Vector3(), [])
  // fixed pools: an entry is reused (oldest first) when all are busy. age < 0 means "not in use"
  const pools = useRef({
    tracers: Array.from({ length: TRACERS }, () => ({ age: -1, from: new Vector3(), to: new Vector3() })),
    sparks: Array.from({ length: SPARKS }, () => ({ age: -1, position: new Vector3(), velocity: new Vector3(), size: 0 })),
    puffs: Array.from({ length: PUFFS }, () => ({ age: -1, position: new Vector3(), velocity: new Vector3(), size: 0 })),
    next: { tracers: 0, sparks: 0, puffs: 0 },
  })

  const take = (name) => {
    const { next } = pools.current
    const list = pools.current[name]
    const entry = list[next[name] % list.length]
    next[name] += 1
    entry.age = 0
    return entry
  }

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const now = clock.elapsedTime
    const player = scene.getObjectByName(playerName)

    // ----- start effects for the keys pressed since the last frame -----
    const events = effectsRef?.current
    if (events?.length && player) {
      player.updateWorldMatrix(true, false)
      nose.copy(NOSE)
      player.localToWorld(nose) // the nose's position in the world, wherever the aircraft is and however it leans
      for (const event of events.splice(0)) {
        const target = new Vector3(event.position.x, event.position.y, event.position.z)
        if (event.kind === 'puff') {
          // a word melted away safely (warm-up): a soft cloud puff there, with no tracer and no aiming
          for (let i = 0; i < 8; i += 1) {
            const puff = take('puffs')
            const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.5
            puff.position.copy(target)
            puff.velocity.set(Math.cos(angle) * 1.2, Math.random() * 0.8, Math.sin(angle) * 0.8)
            puff.size = 0.25 + Math.random() * 0.2
          }
          continue
        }
        // tell the flight model where to look and when: it banks, turns and pitches the aircraft towards this word
        player.userData.aim = { x: target.x, y: target.y }
        player.userData.typedAt = now
        if (event.completed) {
          player.userData.completedAt = now // lift + speed impulse
          player.userData.cheer = now // happy propeller whirr and a small pop
        }

        const tracer = take('tracers')
        tracer.from.copy(nose)
        tracer.to.copy(target)

        const sparkCount = event.completed ? 8 : 4
        for (let i = 0; i < sparkCount; i += 1) {
          const spark = take('sparks')
          spark.position.copy(target)
          spark.velocity.set((Math.random() - 0.5) * 3.2, Math.random() * 2.4 + 0.4, (Math.random() - 0.5) * 3.2)
          spark.size = 0.05 + Math.random() * 0.04
        }
        if (event.completed) {
          // a small cloud burst where the word was: soft white puffs that swell, drift outwards and shrink away
          for (let i = 0; i < 14; i += 1) {
            const puff = take('puffs')
            const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.5
            const speed = 1.6 + Math.random() * 1.6
            puff.position.copy(target)
            puff.velocity.set(Math.cos(angle) * speed, (Math.random() - 0.3) * 1.4, Math.sin(angle) * speed * 0.6)
            puff.size = 0.22 + Math.random() * 0.2
          }
        }
      }
    }

    // ----- tracers: a short dash from the nose to the pill; the head leads and the tail follows a moment later -----
    const { tracers, sparks, puffs } = pools.current
    if (tracerMesh.current) {
      tracers.forEach((tracer, index) => {
        if (tracer.age >= 0) tracer.age += delta
        const progress = tracer.age / TRACER_LIFE
        if (tracer.age < 0 || progress >= 1) {
          tracer.age = -1
          dummy.scale.setScalar(0)
        } else {
          head.lerpVectors(tracer.from, tracer.to, easeOut(progress)) // the leading end speeds out then eases in
          tail.lerpVectors(tracer.from, tracer.to, Math.max(0, easeOut(progress) - 0.4)) // the tail lags 40% of the way behind
          direction.copy(head).sub(tail)
          const length = Math.max(direction.length(), 0.001)
          dummy.position.copy(tail).add(head).multiplyScalar(0.5)
          dummy.quaternion.setFromUnitVectors(UP, direction.divideScalar(length))
          const thin = 1 - progress * 0.8 // it thins out as it fades
          dummy.scale.set(thin, length, thin)
        }
        dummy.updateMatrix()
        tracerMesh.current.setMatrixAt(index, dummy.matrix)
      })
      tracerMesh.current.instanceMatrix.needsUpdate = true
    }

    // ----- sparks: tiny gold bits that arc out and fall -----
    if (sparkMesh.current) {
      sparks.forEach((spark, index) => {
        if (spark.age >= 0) spark.age += delta
        const progress = spark.age / SPARK_LIFE
        if (spark.age < 0 || progress >= 1) {
          spark.age = -1
          dummy.scale.setScalar(0)
        } else {
          const t = spark.age
          dummy.position.set(spark.position.x + spark.velocity.x * t, spark.position.y + spark.velocity.y * t - 5 * t * t, spark.position.z + spark.velocity.z * t)
          dummy.scale.setScalar(spark.size * (1 - progress))
          dummy.rotation.set(t * 5, t * 4, 0)
        }
        dummy.updateMatrix()
        sparkMesh.current.setMatrixAt(index, dummy.matrix)
      })
      sparkMesh.current.instanceMatrix.needsUpdate = true
    }

    // ----- puffs: the cloud burst. Size swells fast (sine) then shrinks; they slow down as they drift (drag) -----
    if (puffMesh.current) {
      puffs.forEach((puff, index) => {
        if (puff.age >= 0) puff.age += delta
        const progress = puff.age / PUFF_LIFE
        if (puff.age < 0 || progress >= 1) {
          puff.age = -1
          dummy.scale.setScalar(0)
        } else {
          const drift = 1 - Math.exp(-3 * puff.age) // distance travelled so far, easing to a stop
          dummy.position.set(puff.position.x + puff.velocity.x * drift * 0.5, puff.position.y + puff.velocity.y * drift * 0.5 + puff.age * 0.5, puff.position.z + puff.velocity.z * drift * 0.5)
          dummy.scale.setScalar(puff.size * Math.sin(Math.min(1, progress ** 0.6) * Math.PI))
          dummy.rotation.set(0, 0, 0)
        }
        dummy.updateMatrix()
        puffMesh.current.setMatrixAt(index, dummy.matrix)
      })
      puffMesh.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <>
      <instancedMesh ref={tracerMesh} args={[tracerGeometry, undefined, TRACERS]} frustumCulled={false}>
        <meshBasicMaterial color="#fff3a6" transparent opacity={0.9} depthWrite={false} toneMapped={false} fog={false} />
      </instancedMesh>
      <instancedMesh ref={sparkMesh} args={[undefined, undefined, SPARKS]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffd45c" toneMapped={false} fog={false} />
      </instancedMesh>
      <instancedMesh ref={puffMesh} args={[undefined, undefined, PUFFS]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.92} depthWrite={false} toneMapped={false} fog={false} />
      </instancedMesh>
    </>
  )
}

export default memo(WordHitEffects)
