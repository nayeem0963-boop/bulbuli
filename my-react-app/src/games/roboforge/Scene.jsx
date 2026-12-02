import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { keyOf } from './engine.js'

const COLORS = { cube: '#63c9ad', ramp: '#f5bc57', bridge: '#7faee6', bounce: '#d9a8eb', core: '#54d5de' }
const BRIDGE_Y = 0.8
const CUBE_TOP = 0.175
const BRIDGE_TOP = BRIDGE_Y + 0.09
const RAMP_MID = (CUBE_TOP + BRIDGE_TOP) / 2
const STEPS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const FACE_NORTH = [0, -Math.PI / 2, Math.PI, Math.PI / 2] // outer rotation that turns a north-rising ramp toward each direction

/** Height of the surface the robot stands on. */
const surface = (type) => (type === 'bridge' ? BRIDGE_TOP : type === 'ramp' ? RAMP_MID : type === 'bounce' ? 0.24 : CUBE_TOP)

function ContextWatcher({ onLost }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    const lost = (event) => {
      event.preventDefault()
      console.error('RoboForge WebGL context was lost.')
      onLost()
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl, onLost])
  return null
}

// A real ramp: its low edge meets a cube's top, its high edge meets a bridge.
function rampGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(-0.45, -0.175)
  shape.lineTo(0.45, -0.175)
  shape.lineTo(0.45, BRIDGE_TOP)
  shape.lineTo(-0.45, CUBE_TOP)
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false })
  geometry.translate(0, 0, -0.45)
  return geometry
}

// The ramp rises toward a neighbouring bridge (or ramp), so a route that turns east still looks right.
function rampDirection(grid, x, z) {
  const tryTypes = ['bridge', 'ramp']
  for (const type of tryTypes) {
    const found = STEPS.findIndex(([dx, dz]) => grid[keyOf(x + dx, z + dz)] === type)
    if (found >= 0) return found
  }
  return 0
}

function Tile({ type, x, z, grid, ramp }) {
  const direction = type === 'ramp' ? rampDirection(grid, x, z) : 0
  return (
    <group position={[x - 3, 0, z - 3]}>
      {type === 'ramp' ? (
        <group rotation={[0, FACE_NORTH[direction], 0]}>
          <mesh geometry={ramp} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={COLORS.ramp} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, type === 'bridge' ? BRIDGE_Y : 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, type === 'bridge' ? 0.18 : 0.35, 0.9]} />
          <meshStandardMaterial color={COLORS[type]} />
        </mesh>
      )}
      {type === 'bounce' && (
        <mesh position={[0, 0.2, 0]} castShadow><boxGeometry args={[0.55, 0.08, 0.55]} /><meshStandardMaterial color="#f8e3ff" /></mesh>
      )}
    </group>
  )
}

// A spinning energy core. When it is collected it shrinks away in a ring of sparks.
function Core({ x, z, collected }) {
  const gem = useRef(null)
  const sparks = useRef([])
  const since = useRef(null)
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (gem.current) {
      gem.current.rotation.y = t * 2
      gem.current.position.y = 0.55 + Math.sin(t * 2.5) * 0.05
      const scale = gem.current.scale.x + ((collected ? 0 : 1) - gem.current.scale.x) * Math.min(1, delta * 10)
      gem.current.scale.setScalar(Math.max(0.0001, scale))
    }
    if (collected && since.current === null) since.current = t
    if (!collected) since.current = null
    const age = since.current === null ? -1 : t - since.current
    sparks.current.forEach((spark, index) => {
      if (!spark) return
      if (age < 0 || age > 0.9) { spark.visible = false; return }
      const angle = (index / 8) * Math.PI * 2
      spark.visible = true
      spark.position.set(Math.cos(angle) * age * 1.4, 0.55 + age * 0.9 - age * age * 1.2, Math.sin(angle) * age * 1.4)
      spark.scale.setScalar(Math.max(0.01, 0.12 * (1 - age / 0.9)))
    })
  })
  return (
    <group position={[x - 3, 0, z - 3]}>
      <mesh ref={gem} position={[0, 0.55, 0]} castShadow>
        <octahedronGeometry args={[0.3]} />
        <meshStandardMaterial color="#f5b82e" emissive="#9e6400" />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => (
        <mesh key={index} ref={(node) => { sparks.current[index] = node }} visible={false}>
          <octahedronGeometry args={[1]} />
          <meshStandardMaterial color="#ffe08a" emissive="#ffb000" emissiveIntensity={1.2} />
        </mesh>
      ))}
    </group>
  )
}

// A soft ring on the start platform.
function StartRing({ x, z, type }) {
  const y = type === 'bridge' ? BRIDGE_TOP : CUBE_TOP
  return (
    <mesh position={[x - 3, y + 0.01, z - 3]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.28, 0.36, 28]} />
      <meshBasicMaterial color="#13888d" transparent opacity={0.7} />
    </mesh>
  )
}

function Robot({ position, build, round }) {
  const group = useRef(null)
  const state = useRef({ yaw: 0, fall: 0, win: 0, status: 'playing' })
  const tile = build.grid[keyOf(position.x, position.z)]
  const status = round?.status ?? 'playing'
  useFrame((_, delta) => {
    const node = group.current
    if (!node) return
    const dt = Math.min(delta, 0.05)
    const s = state.current
    // where she is heading: a step past the edge when she falls
    let tx = position.x - 3
    let tz = position.z - 3
    const ty = surface(tile) + 0.035
    if (status === 'fallen') { tx += STEPS[position.direction][0]; tz += STEPS[position.direction][1] }
    if (s.status !== status) {
      if (s.status === 'fallen') node.position.set(position.x - 3, ty, position.z - 3) // a new try starts back on the platform
      s.status = status
      s.fall = 0
      s.win = 0
    }
    const k = 1 - Math.exp(-dt * 9)
    node.position.x += (tx - node.position.x) * k
    node.position.z += (tz - node.position.z) * k
    const away = Math.hypot(tx - node.position.x, tz - node.position.z)
    if (status === 'fallen' && away < 0.35) {
      s.fall += dt
      node.position.y -= s.fall * s.fall * 14 * dt * 6
      node.rotation.z += dt * 5
      node.scale.setScalar(Math.max(0.05, 1 - s.fall * 0.8))
    } else {
      node.rotation.z = 0
      node.scale.setScalar(1)
      // a hop that is bigger the further she still has to go
      const hop = Math.min(away, 1.4) * 0.4
      let y = ty + hop
      if (status === 'complete') {
        s.win += dt
        y += Math.abs(Math.sin(s.win * 8)) * Math.max(0, 0.45 - s.win * 0.2)
      }
      node.position.y += (y - node.position.y) * (1 - Math.exp(-dt * 14))
    }
    // turn the short way round
    const target = -position.direction * (Math.PI / 2) + (status === 'complete' ? s.win * 7 : 0)
    let diff = target - s.yaw
    diff -= Math.PI * 2 * Math.round(diff / (Math.PI * 2))
    s.yaw += diff * (1 - Math.exp(-dt * 12))
    node.rotation.y = s.yaw
  })
  return (
    <group ref={group} position={[position.x - 3, surface(tile) + 0.035, position.z - 3]}>
      <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[0.42, 0.4, 0.3]} /><meshStandardMaterial color="#f4ffff" /></mesh>
      <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[0.5, 0.32, 0.35]} /><meshStandardMaterial color="#25a1a6" /></mesh>
      {[-0.1, 0.1].map((ex) => <mesh key={ex} position={[ex, 0.65, -0.18]}><sphereGeometry args={[0.045, 12, 8]} /><meshStandardMaterial color="#a6ffff" emissive="#46d9e3" emissiveIntensity={1.5} /></mesh>)}
      {[-0.3, 0.3].map((ax) => <mesh key={ax} position={[ax, 0.29, 0]} castShadow><boxGeometry args={[0.12, 0.32, 0.16]} /><meshStandardMaterial color="#25a1a6" /></mesh>)}
      {[-0.12, 0.12].map((lx) => <mesh key={lx} position={[lx, 0.04, 0]} castShadow><boxGeometry args={[0.12, 0.15, 0.2]} /><meshStandardMaterial color="#25a1a6" /></mesh>)}
      <mesh position={[0, 0.3, -0.16]}><sphereGeometry args={[0.07, 12, 8]} /><meshStandardMaterial color="#f5b82e" emissive="#9e6400" /></mesh>
      <mesh position={[0, 0.86, 0]} castShadow><boxGeometry args={[0.65, 0.06, 0.5]} /><meshStandardMaterial color="#25334b" /></mesh>
      <mesh position={[0.29, 0.78, -0.12]}><boxGeometry args={[0.025, 0.2, 0.025]} /><meshStandardMaterial color="#f5b82e" /></mesh>
    </group>
  )
}

// The orbit centre glides after the robot while a round is on, and back to the middle when it is not.
function FollowRig({ controls, position, active }) {
  const target = useRef(new THREE.Vector3())
  useFrame((_, delta) => {
    const orbit = controls.current
    if (!orbit) return
    target.current.set(active ? (position.x - 3) * 0.7 : 0, 0.3, active ? (position.z - 3) * 0.7 : 0)
    orbit.target.lerp(target.current, 1 - Math.exp(-Math.min(delta, 0.05) * 3))
    orbit.update()
  })
  return null
}

export default function Scene({ build, round, dark = false, onLost, fallback }) {
  const position = round ?? { ...build.start, direction: 0 }
  const controls = useRef(null)
  const ramp = useMemo(() => rampGeometry(), [])
  useEffect(() => () => ramp.dispose(), [ramp])
  return (
    <Canvas shadows camera={{ position: [8, 9, 10], fov: 40 }} dpr={[1, 1.5]} fallback={fallback} aria-hidden="true">
      <color attach="background" args={[dark ? '#14202e' : '#e7f6fb']} />
      <ambientLight intensity={dark ? 1.05 : 1.5} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={dark ? 1.6 : 2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <ContextWatcher onLost={onLost} />
      <OrbitControls ref={controls} enablePan={false} minDistance={6} maxDistance={18} />
      <FollowRig controls={controls} position={position} active={Boolean(round)} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.7, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={dark ? 0.4 : 0.16} />
      </mesh>
      {Object.entries(build.grid).map(([key, type]) => {
        const [x, z] = key.split(',').map(Number)
        return type === 'core'
          ? <Core key={key} x={x} z={z} collected={Boolean(round?.collected.includes(key))} />
          : <Tile key={key} type={type} x={x} z={z} grid={build.grid} ramp={ramp} />
      })}
      {Object.entries(build.grid).filter(([, type]) => type === 'core').map(([key]) => {
        const [x, z] = key.split(',').map(Number)
        return <mesh key={`base-${key}`} position={[x - 3, 0, z - 3]} castShadow receiveShadow><boxGeometry args={[0.9, 0.35, 0.9]} /><meshStandardMaterial color={COLORS.core} /></mesh>
      })}
      {!round && <StartRing x={build.start.x} z={build.start.z} type={build.grid[keyOf(build.start.x, build.start.z)]} />}
      <Robot position={position} build={build} round={round} />
    </Canvas>
  )
}
