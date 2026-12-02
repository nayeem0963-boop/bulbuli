import { useId } from 'react'
import { BRAND_SHAPES, BRAND_SIZE } from './brandMarkShapes.js'

// The Bulbuli logo: Mochi, the mascot, in a round badge (shapes in brandMarkShapes.js, shared with the ad card).
export default function BrandMark({ size = 40 }) {
  const clipId = `brand-clip-${useId().replace(/:/g, '')}`
  const half = BRAND_SIZE / 2
  return (
    <svg className="brand-mark" width={size} height={size} viewBox={`0 0 ${BRAND_SIZE} ${BRAND_SIZE}`} aria-hidden="true" focusable="false">
      <defs><clipPath id={clipId}><circle cx={half} cy={half} r={half} /></clipPath></defs>
      {BRAND_SHAPES.map((shape, index) => {
        const props = { fill: shape.fill, opacity: shape.opacity, clipPath: shape.clip ? `url(#${clipId})` : undefined }
        if (shape.kind === 'path') return <path key={index} {...props} d={shape.d} />
        return <ellipse key={index} {...props} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} transform={shape.rotate ? `rotate(${shape.rotate} ${shape.cx} ${shape.cy})` : undefined} />
      })}
    </svg>
  )
}
