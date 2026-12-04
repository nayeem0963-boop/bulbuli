import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { MAX_DT, flightSignal } from './flightModel.js'
import SkyBackdrop from './SkyBackdrop.jsx'
import SkyTypewriterHUD from './SkyTypewriterHUD.jsx'
import WordHitEffects from './WordHitEffects.jsx'

// Where the camera sits and looks when the aircraft is at its cruising spot (the aircraft flies at [0, -1, 0]).
const CRUISE = new Vector3(0, -1, 0)
const CAMERA_OFFSET = new Vector3(0, 1.2, -5)
const LOOK_AHEAD = new Vector3(0, 0.2, 2.5)
const BASE_FOV = 45
// Spring-arm tuning: how much of the aircraft's sideways / vertical drift the camera copies, and how fast it catches up.
const FOLLOW = { x: 0.55, y: 0.6 } // < 1: the camera lags behind the drift, so word pills stay steady near the upper centre
const LOOK_FOLLOW = { x: 0.3, y: 0.35 } // the aim point follows even less, so the horizon does not swing
const CATCH_UP = { position: 2.4, look: 3.2, roll: 2.6, fov: 6 } // per second (MathUtils.damp lambdas): lower = more lag

/**
 * A smooth follow camera ("spring arm"). Instead of being bolted to the aircraft it chases a spot that copies only part
 * of the aircraft's drift, and it chases it with `MathUtils.damp` (a frame-rate independent lerp), so it trails slightly
 * behind. Position and the look-at point are damped separately: the rotation therefore lags the position a little as well.
 * The view leans a fraction of the aircraft's bank, and the field of view widens a touch during a speed impulse.
 */
function CameraRig() {
  const player = useRef(null)
  const scene = useThree((state) => state.scene)
  const rig = useRef({ roll: 0, fov: BASE_FOV, ready: false, look: new Vector3().copy(CRUISE).add(LOOK_AHEAD) }) // `look` is the smoothed aim point

  useFrame(({ camera }, rawDelta) => {
    if (!player.current) player.current = scene.getObjectByName('PlayerAircraft3D')
    const craft = player.current
    if (!craft) return
    const dt = Math.min(rawDelta, MAX_DT)
    const state = rig.current

    // how far the aircraft has drifted from its cruising spot
    const driftX = craft.position.x - CRUISE.x
    const driftY = craft.position.y - CRUISE.y

    // where the camera and its aim point want to be: the cruise view plus a share of the drift, pulled back a little in a surge
    const wantX = CRUISE.x + CAMERA_OFFSET.x + driftX * FOLLOW.x
    const wantY = CRUISE.y + CAMERA_OFFSET.y + driftY * FOLLOW.y
    const wantZ = CRUISE.z + CAMERA_OFFSET.z - flightSignal.surge * 0.45
    const lookX = CRUISE.x + LOOK_AHEAD.x + driftX * LOOK_FOLLOW.x
    const lookY = CRUISE.y + LOOK_AHEAD.y + driftY * LOOK_FOLLOW.y

    if (!state.ready) { // first frame: start in place, no swoop from wherever the camera was
      camera.position.set(wantX, wantY, wantZ)
      state.look.set(lookX, lookY, CRUISE.z + LOOK_AHEAD.z)
      state.ready = true
    }
    // lerp each axis towards where it wants to be; the smaller the lambda, the more the camera lags
    camera.position.x = MathUtils.damp(camera.position.x, wantX, CATCH_UP.position, dt)
    camera.position.y = MathUtils.damp(camera.position.y, wantY, CATCH_UP.position, dt)
    camera.position.z = MathUtils.damp(camera.position.z, wantZ, CATCH_UP.position, dt)
    state.look.x = MathUtils.damp(state.look.x, lookX, CATCH_UP.look, dt)
    state.look.y = MathUtils.damp(state.look.y, lookY, CATCH_UP.look, dt)
    camera.lookAt(state.look)

    // lean with the aircraft's bank (a quarter of it, lagging), after lookAt has set the base orientation.
    // The camera looks down its own -z while the aircraft flies along +z, so the same bank is a rotation of -roll about the camera's z.
    state.roll = MathUtils.damp(state.roll, craft.rotation.z * 0.25, CATCH_UP.roll, dt)
    camera.rotateZ(-state.roll)

    // widen the view slightly while the speed impulse lasts
    state.fov = MathUtils.damp(state.fov, BASE_FOV + flightSignal.surge * 5, CATCH_UP.fov, dt)
    if (Math.abs(camera.fov - state.fov) > 0.01) {
      camera.fov = state.fov
      camera.updateProjectionMatrix()
    }
  })

  return null
}

export default function SkyTypewriter3D({
  children,
  className,
  style,
  effectsRef,
  score = 0,
  lives = 3,
  combo = 0,
  paused = false,
  onTogglePause,
  status = 'PLAYING',
}) {
  return (
    <Canvas
      className={className}
      style={{ width: '100%', height: '100%', ...style }}
      camera={{ position: [0, 0.2, -5], fov: 45, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      shadows="soft"
      gl={{ antialias: true }}
    >
      <SkyBackdrop />
      {/* far things melt into a light haze, which gives the sky depth (the words ignore it) */}
      <fog attach="fog" args={['#d9edff', 36, 92]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#eef7ff', '#c4e0a4', 0.85]} />
      <directionalLight
        castShadow
        position={[5, 8, 5]}
        color="#fff3dc"
        intensity={1.25}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.1}
        shadow-camera-far={50}
        shadow-radius={4}
      />
      <CameraRig />
      <WordHitEffects effectsRef={effectsRef} />
      <SkyTypewriterHUD
        score={score}
        lives={lives}
        combo={combo}
        paused={paused}
        onTogglePause={onTogglePause}
        status={status}
      />
      {children}
    </Canvas>
  )
}
