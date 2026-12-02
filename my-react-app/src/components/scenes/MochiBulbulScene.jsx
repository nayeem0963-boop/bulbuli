import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, RoundedBox } from '@react-three/drei'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'
import './mochi-bulbul-scene.css'

function MotionFloat({ children, reducedMotion, ...props }) {
  if (reducedMotion) return <group {...props}>{children}</group>
  return <Float {...props}>{children}</Float>
}

function MochiModel({ reducedMotion, speaking, onTap }) {
  const body = useRef(null)
  const eyes = useRef([])
  const jaw = useRef(null)
  const wing = useRef(null)
  const blink = useRef({ next: 1.6, start: -1 })
  const talkEnergy = useRef(0)
  const hover = useRef(false)
  const impact = useRef(0)
  const impactVelocity = useRef(0)

  useFrame(({ clock, pointer }, delta) => {
    if (reducedMotion || !body.current) return
    const t = clock.elapsedTime
    const dt = Math.min(delta, 1 / 30)
    // look at the pointer: eyes slide, head turns a little
    const lookX = Math.max(-1, Math.min(1, pointer.x))
    const lookY = Math.max(-1, Math.min(1, pointer.y))
    body.current.rotation.y += (lookX * 0.2 - body.current.rotation.y) * Math.min(1, dt * 5)
    body.current.rotation.x += (-lookY * 0.07 - body.current.rotation.x) * Math.min(1, dt * 5)
    // blink every few seconds, sometimes twice in a row
    const b = blink.current
    if (b.start < 0 && t > b.next) b.start = t
    let lid = 1
    if (b.start >= 0) {
      const k = (t - b.start) / 0.16
      lid = k >= 1 ? 1 : 1 - Math.sin(k * Math.PI) * 0.92
      if (k >= 1) { b.start = -1; b.next = t + (Math.random() < 0.25 ? 0.25 : 2.4 + Math.random() * 2.6) }
    }
    eyes.current.forEach((eye, index) => {
      if (!eye) return
      eye.scale.y = lid
      eye.position.x = (index === 0 ? -0.27 : 0.27) + lookX * 0.032
      eye.position.y = 0.58 + lookY * 0.026
    })
    // talking: beak opens and closes, head bobs, one wing waves
    talkEnergy.current += ((speaking ? 1 : 0) - talkEnergy.current) * Math.min(1, dt * 9)
    const talk = talkEnergy.current
    const open = talk * (0.5 + 0.5 * Math.sin(t * 17)) * (0.65 + 0.35 * Math.sin(t * 5.1))
    if (jaw.current) jaw.current.position.z = 0.015 + open * 0.07
    if (wing.current) wing.current.rotation.z = -0.18 + talk * (0.5 + Math.sin(t * 7) * 0.35)
    impactVelocity.current += (-36 * impact.current - 11 * impactVelocity.current) * dt
    impact.current += impactVelocity.current * dt
    const breath = Math.sin(t * 2.2) * 0.018
    const hoverSquash = hover.current ? 0.025 : 0
    body.current.position.y = 0.08 + Math.sin(t * 1.6) * 0.045 + (hover.current ? 0.025 : 0) + talkEnergy.current * Math.sin(t * 8) * 0.014
    body.current.scale.set(1 + breath + hoverSquash + impact.current * 0.16, 1 - breath * 0.65 - hoverSquash * 0.8 - impact.current * 0.2, 1 + breath + hoverSquash + impact.current * 0.16)
    body.current.rotation.z = Math.sin(t * 0.8) * 0.025
  })

  const react = () => { if (!reducedMotion) impactVelocity.current = 2.8; onTap?.() }

  return (
    <group
      ref={body}
      position={[0, 0.08, 0]}
      onPointerOver={() => { hover.current = true }}
      onPointerOut={() => { hover.current = false }}
      onClick={react}
    >
      {/* Soft oval body and oversized rounded head. */}
      <mesh position={[0, -0.17, 0]} scale={[0.79, 0.91, 0.62]} castShadow receiveShadow>
        <sphereGeometry args={[0.78, 40, 32]} />
        <meshStandardMaterial color="#f58f7f" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.56, 0.015]} scale={[0.82, 0.75, 0.65]} castShadow receiveShadow>
        <sphereGeometry args={[0.78, 48, 36]} />
        <meshStandardMaterial color="#f58f7f" roughness={0.9} />
      </mesh>

      {/* Mint face and tummy patches. */}
      <mesh position={[0, 0.43, 0.46]} scale={[0.68, 0.47, 0.2]}>
        <sphereGeometry args={[0.68, 36, 28]} />
        <meshStandardMaterial color="#b8e8d7" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.27, 0.49]} scale={[0.55, 0.57, 0.18]}>
        <sphereGeometry args={[0.65, 36, 28]} />
        <meshStandardMaterial color="#c9eee0" roughness={0.95} />
      </mesh>

      {/* Rosy cheeks. */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.47, 0.42, 0.56]} rotation={[0, side * 0.5, 0]} scale={[0.13, 0.075, 0.04]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshStandardMaterial color="#ff9fb0" roughness={0.9} transparent opacity={0.62} />
        </mesh>
      ))}

      {/* Friendly eyes and catchlights. */}
      {[-1, 1].map((side, index) => (
        <group key={side} ref={(node) => { eyes.current[index] = node }} position={[side * 0.27, 0.58, 0.61]}>
          <mesh scale={[0.112, 0.145, 0.075]}>
            <sphereGeometry args={[1, 24, 20]} />
            <meshStandardMaterial color="#263343" roughness={0.34} />
          </mesh>
          <mesh position={[-0.033, 0.055, 0.064]} scale={0.033}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshBasicMaterial color="#fffdf5" />
          </mesh>
          <mesh position={[0.035, -0.045, 0.064]} scale={0.014}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#d9f4ee" />
          </mesh>
        </group>
      ))}

      {/* Small golden beak. */}
      <group position={[0, 0.34, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.13, 0.22, 5]} />
          <meshStandardMaterial color="#f4bf52" roughness={0.7} />
        </mesh>
        <mesh ref={jaw} position={[0, -0.08, 0.015]} rotation={[Math.PI, 0, 0]} scale={[0.72, 0.5, 0.72]}>
          <coneGeometry args={[0.12, 0.16, 5]} />
          <meshStandardMaterial color="#eb9f45" roughness={0.75} />
        </mesh>
      </group>

      {/* Three perky coral crest feathers. */}
      {[-0.14, 0, 0.14].map((x, index) => (
        <mesh key={x} position={[x, 1.31 + (index === 1 ? 0.04 : 0), 0.02]} rotation={[0, 0, (index - 1) * -0.28]} castShadow>
          <capsuleGeometry args={[0.105, 0.19, 5, 12]} />
          <meshStandardMaterial color={index === 1 ? '#ffac91' : '#f79b87'} roughness={0.9} />
        </mesh>
      ))}

      {/* Stubby wings. */}
      {[-1, 1].map((side) => (
        <mesh key={side} ref={side === 1 ? wing : undefined} position={[side * 0.73, -0.18, 0.04]} rotation={[0, 0, side * -0.18]} scale={[0.25, 0.43, 0.34]} castShadow>
          <sphereGeometry args={[1, 28, 22]} />
          <meshStandardMaterial color="#ef8878" roughness={0.94} />
        </mesh>
      ))}

      {/* Pastel scarf collar with a short trailing end. */}
      <mesh position={[0, 0.025, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.54, 0.105, 16, 48]} />
        <meshStandardMaterial color="#f5d8e9" roughness={0.86} />
      </mesh>
      <RoundedBox args={[0.19, 0.46, 0.11]} radius={0.07} smoothness={4} position={[0.36, -0.15, 0.49]} rotation={[0, 0, -0.44]} castShadow>
        <meshStandardMaterial color="#c9e8ec" roughness={0.9} />
      </RoundedBox>

      {/* Tiny feet and a soft two-tone display plinth. */}
      {[-0.27, 0.27].map((x) => (
        <mesh key={x} position={[x, -0.91, 0.13]} scale={[0.19, 0.105, 0.24]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#f3c15e" roughness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, -1.13, 0]} scale={[1.12, 0.18, 0.76]} receiveShadow>
        <sphereGeometry args={[1, 40, 24]} />
        <meshStandardMaterial color="#f4df9c" roughness={0.94} />
      </mesh>

      {/* Four lightweight orbiting learning toys. */}
      <MotionFloat reducedMotion={reducedMotion} position={[-1.3, 0.83, -0.25]} speed={1.1} floatIntensity={0.19} rotationIntensity={0.2}>
        <RoundedBox args={[0.36, 0.36, 0.3]} radius={0.08} smoothness={3}>
          <meshStandardMaterial color="#f7d88e" roughness={0.78} />
        </RoundedBox>
      </MotionFloat>
      <MotionFloat reducedMotion={reducedMotion} position={[1.31, 0.72, -0.3]} speed={1.25} floatIntensity={0.16} rotationIntensity={0.26}>
        <RoundedBox args={[0.34, 0.34, 0.31]} radius={0.08} smoothness={3}>
          <meshStandardMaterial color="#c8b8eb" roughness={0.8} />
        </RoundedBox>
      </MotionFloat>
      <MotionFloat reducedMotion={reducedMotion} position={[-1.22, -0.35, -0.33]} speed={1.4} floatIntensity={0.13} rotationIntensity={0.18}>
        <mesh rotation={[0, 0, 0.25]}>
          <dodecahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#b8d7f2" roughness={0.84} />
        </mesh>
      </MotionFloat>
      <MotionFloat reducedMotion={reducedMotion} position={[1.2, -0.48, -0.28]} speed={1.05} floatIntensity={0.15} rotationIntensity={0.22}>
        <mesh>
          <icosahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#f1b9ce" roughness={0.86} />
        </mesh>
      </MotionFloat>
    </group>
  )
}

function SceneContents({ reducedMotion, speaking, onTap }) {
  return (
    <>
      <ambientLight intensity={1.55} />
      <hemisphereLight args={['#effbff', '#d8eee4', 1.25]} />
      <directionalLight position={[3, 5, 5]} intensity={2.4} color="#fff2d6" />
      <directionalLight position={[-4, 2, 2]} intensity={1.1} color="#bde6ef" />
      <MochiModel reducedMotion={reducedMotion} speaking={speaking} onTap={onTap} />
    </>
  )
}

export default function MochiBulbulScene({ speaking = false, onTap }) {
  const reducedMotion = useReducedMotion()
  return (
    <div className="landing-mochi-scene">
      <Canvas
        aria-hidden="true"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.1, 5.8], fov: 36 }}
        frameloop={reducedMotion ? 'demand' : 'always'}
        eventSource={typeof document === 'undefined' ? undefined : document.body}
        eventPrefix="client"
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        fallback={<span className="landing-mochi-fallback">Mochi the Bulbul</span>}
      >
        <Suspense fallback={null}>
          <SceneContents reducedMotion={reducedMotion} speaking={speaking} onTap={onTap} />
        </Suspense>
      </Canvas>
    </div>
  )
}
