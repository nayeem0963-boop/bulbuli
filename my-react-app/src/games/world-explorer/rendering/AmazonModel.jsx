/** Lightweight, reusable low-poly wildlife silhouettes. No model or texture files are loaded. */
import { memo } from 'react'

const PALETTES = {
  jaguar: ['#c99145', '#3a2b20'], ocelot: ['#d9b887', '#594331'], armadillo: ['#8c8171', '#524b43'],
  anaconda: ['#668c4d', '#354c35'], capuchin: ['#75523a', '#33291f'], harpyEagle: ['#d6d1c4', '#48443d'],
  hoatzin: ['#794d32', '#382b26'], macaw: ['#e43e35', '#f3ce3c'], blueMacaw: ['#2789c4', '#f3d13f'],
  scarletMacaw: ['#df4039', '#287d56'], toucan: ['#222c31', '#efb53c'], morpho: ['#4591db', '#75c9ff'], fish: ['#d15a4a', '#f3c979'],
}
const BIRDS = new Set(['harpyEagle', 'hoatzin', 'macaw', 'blueMacaw', 'scarletMacaw', 'toucan'])

function AmazonModel({ kind }) {
  const [coat, accent] = PALETTES[kind] ?? ['#55834c', '#303b29']
  const bird = BIRDS.has(kind)
  const snake = kind === 'anaconda'
  const butterfly = kind === 'morpho'
  const fish = kind === 'fish'
  return (
    <group>
      {snake ? (
        <group>
          {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.sin(i * 0.9) * 0.12, 0.14, -0.65 + i * 0.32]} rotation-x={Math.PI / 2}><sphereGeometry args={[0.17 - i * 0.012, 7, 5]} /><meshStandardMaterial color={i % 2 ? coat : accent} flatShading roughness={1} /></mesh>)}
          <mesh position={[0, 0.2, 0.9]}><sphereGeometry args={[0.17, 8, 6]} /><meshStandardMaterial color={coat} flatShading /></mesh>
        </group>
      ) : butterfly ? (
        <group>
          <mesh scale={[0.09, 0.09, 0.42]}><capsuleGeometry args={[0.5, 0.6, 3, 5]} /><meshStandardMaterial color={accent} flatShading /></mesh>
          {[-1, 1].map((side) => <mesh key={side} position={[side * 0.24, 0, 0]} rotation-z={side * -0.18} scale={[0.34, 0.43, 0.04]}><sphereGeometry args={[1, 6, 4]} /><meshStandardMaterial color={coat} flatShading side={2} /></mesh>)}
        </group>
      ) : (
        <group rotation-y={fish ? Math.PI / 2 : 0}>
          <mesh position={[0, bird ? 0.55 : 0.35, 0]} scale={[fish ? 0.35 : bird ? 0.27 : 0.5, bird ? 0.26 : fish ? 0.28 : 0.34, bird ? 0.43 : 0.72]}>
            <sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={coat} flatShading roughness={0.92} />
          </mesh>
          <mesh position={[0, bird ? 0.59 : 0.42, 0.45]} scale={bird ? 0.17 : 0.23}><sphereGeometry args={[1, 7, 5]} /><meshStandardMaterial color={coat} flatShading /></mesh>
          <mesh position={[0, bird ? 0.58 : 0.37, bird ? 0.64 : 0.64]} rotation-x={Math.PI / 2}>
            <coneGeometry args={[bird ? 0.11 : 0.08, bird ? 0.36 : 0.28, 5]} /><meshStandardMaterial color={accent} flatShading />
          </mesh>
          {bird ? [-1, 1].map((side) => <mesh key={side} position={[side * 0.25, 0.58, 0]} rotation-z={side * 0.18} scale={[0.38, 0.1, 0.42]}><sphereGeometry args={[1, 7, 5]} /><meshStandardMaterial color={accent} flatShading /></mesh>) : null}
          {!bird && !fish && [0, 1, 2, 3].map((i) => <mesh key={i} position={[i < 2 ? -0.27 : 0.27, 0.13, i % 2 ? -0.38 : 0.38]}><cylinderGeometry args={[0.055, 0.07, 0.27, 5]} /><meshStandardMaterial color={accent} flatShading /></mesh>)}
          {kind === 'armadillo' && [0, 1, 2].map((i) => <mesh key={i} position={[0, 0.59, (i - 1) * 0.23]} rotation-x={Math.PI / 2} scale={[0.47, 0.035, 0.35]}><torusGeometry args={[0.7, 0.16, 3, 8]} /><meshStandardMaterial color={accent} flatShading /></mesh>)}
          {kind === 'jaguar' && <mesh position={[0, 0.63, 0]} scale={[0.38, 0.035, 0.55]}><sphereGeometry args={[1, 7, 4]} /><meshStandardMaterial color="#2b211c" wireframe /></mesh>}
        </group>
      )}
    </group>
  )
}

export default memo(AmazonModel)
