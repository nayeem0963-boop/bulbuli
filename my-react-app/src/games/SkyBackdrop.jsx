import { memo, useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

function gradientTexture(stops) {
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
  stops.forEach(([at, color]) => gradient.addColorStop(at, color))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  gradient.addColorStop(0, 'rgba(255, 253, 240, 1)')
  gradient.addColorStop(0.16, 'rgba(255, 250, 225, 0.8)')
  gradient.addColorStop(0.5, 'rgba(255, 248, 215, 0.2)')
  gradient.addColorStop(1, 'rgba(255, 248, 215, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * The sky behind everything: a gradient from a deeper blue overhead to a warm, hazy horizon,
 * and a soft glow where the sun is. Both are textures (no lighting cost), made once and freed on leaving.
 */
function SkyBackdrop() {
  const sky = useMemo(() => gradientTexture([[0, '#4a9fe6'], [0.35, '#86c6f5'], [0.62, '#c8e6fb'], [0.82, '#f4ecdc'], [1, '#ffe2c2']]), [])
  const glow = useMemo(() => glowTexture(), [])

  useEffect(() => () => { sky.dispose(); glow.dispose() }, [sky, glow])

  return (
    <>
      <primitive object={sky} attach="background" />
      <mesh position={[22, 13, 60]} rotation-y={Math.PI} renderOrder={-1}>
        <planeGeometry args={[34, 34]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} fog={false} toneMapped={false} opacity={0.75} />
      </mesh>
    </>
  )
}

export default memo(SkyBackdrop)
