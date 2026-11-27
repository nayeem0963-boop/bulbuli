import { useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { keyOf } from './engine.js'

const COLORS = { cube: '#63c9ad', ramp: '#f5bc57', bridge: '#7faee6', bounce: '#d9a8eb', core: '#54d5de' }
const height = (type) => type === 'bridge' || type === 'ramp' ? 0.8 : 0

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

function Robot({ x, z, y, direction }) {
  return (
    <group position={[x - 3, y + 0.25, z - 3]} rotation={[0, -direction * Math.PI / 2, 0]}>
      <mesh position={[0, 0.28, 0]}><boxGeometry args={[0.42, 0.4, 0.3]} /><meshStandardMaterial color="#f4ffff" /></mesh>
      <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.5, 0.32, 0.35]} /><meshStandardMaterial color="#25a1a6" /></mesh>
      {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.65, -0.18]}><sphereGeometry args={[0.045, 12, 8]} /><meshStandardMaterial color="#a6ffff" emissive="#46d9e3" emissiveIntensity={1.5} /></mesh>)}
      {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0.29, 0]}><boxGeometry args={[0.12, 0.32, 0.16]} /><meshStandardMaterial color="#25a1a6" /></mesh>)}
      {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 0.04, 0]}><boxGeometry args={[0.12, 0.15, 0.2]} /><meshStandardMaterial color="#25a1a6" /></mesh>)}
      <mesh position={[0, 0.3, -0.16]}><sphereGeometry args={[0.07, 12, 8]} /><meshStandardMaterial color="#f5b82e" emissive="#9e6400" /></mesh>
      <mesh position={[0, 0.86, 0]}><boxGeometry args={[0.65, 0.06, 0.5]} /><meshStandardMaterial color="#25334b" /></mesh>
      <mesh position={[0.29, 0.78, -0.12]}><boxGeometry args={[0.025, 0.2, 0.025]} /><meshStandardMaterial color="#f5b82e" /></mesh>
    </group>
  )
}

export default function Scene({ build, round, onLost, fallback }) {
  const position = round ?? { ...build.start, direction: 0 }
  const robotY = height(build.grid[keyOf(position.x, position.z)])
  return (
    <Canvas camera={{ position: [8, 9, 10], fov: 40 }} dpr={[1, 1.5]} fallback={fallback} aria-hidden="true">
      <color attach="background" args={['#e7f6fb']} />
      <ambientLight intensity={1.6} />
      <directionalLight position={[5, 10, 5]} intensity={2} />
      <ContextWatcher onLost={onLost} />
      <OrbitControls enablePan={false} minDistance={6} maxDistance={18} />
      {Object.entries(build.grid).map(([key, type]) => {
        const [x, z] = key.split(',').map(Number)
        const y = height(type)
        const collected = round?.collected.includes(key)
        return (
          <group key={key} position={[x - 3, y, z - 3]}>
            <mesh rotation={type === 'ramp' ? [-0.22, 0, 0] : [0, 0, 0]}>
              <boxGeometry args={[0.9, type === 'bridge' ? 0.18 : 0.35, 0.9]} />
              <meshStandardMaterial color={COLORS[type]} />
            </mesh>
            {type === 'bounce' && <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.55, 0.08, 0.55]} /><meshStandardMaterial color="#f8e3ff" /></mesh>}
            {type === 'core' && !collected && <mesh position={[0, 0.55, 0]}><octahedronGeometry args={[0.3]} /><meshStandardMaterial color="#f5b82e" emissive="#9e6400" /></mesh>}
          </group>
        )
      })}
      <Robot x={position.x} z={position.z} y={robotY} direction={position.direction} />
    </Canvas>
  )
}
