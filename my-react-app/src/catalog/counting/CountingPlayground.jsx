import LessonWorkspace from '../lessons/LessonWorkspace.jsx'
import { useRef, useState } from 'react'
import { Apple } from './Basket.jsx'

export default function CountingPlayground({ copy, quantity, changeQuantity }) {
  const [spread, setSpread] = useState(false)
  const [arranged, setArranged] = useState(false)
  const [ghost, setGhost] = useState(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const basket = useRef(null)
  const className = spread ? 'counting-drop is-spread' : 'counting-drop'

  function beginDrag(event) {
    if (quantity >= 5 || event.button !== 0 || drag.current) return
    suppressClick.current = false
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event) {
    const from = drag.current
    if (from?.id !== event.pointerId) return
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > 7) from.moved = true
    if (from.moved) setGhost({ x: event.clientX, y: event.clientY })
  }

  function finishDrag(event, cancelled = false) {
    const from = drag.current
    if (from?.id !== event.pointerId) return
    drag.current = null
    setGhost(null)
    if (!from.moved) return
    suppressClick.current = true
    const box = basket.current.getBoundingClientRect()
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
    if (inside && !cancelled) { setArranged(false); changeQuantity(1) }
  }

  return (
    <>
      <LessonWorkspace
        model={(
          <div ref={basket} className={className} role="group" aria-label={copy.collection}>
            {quantity === 0 ? <p>{copy.empty}</p> : Array.from({ length: quantity }, (_, index) => (
              <span key={index} className="counting-piece" data-counting-object style={{ '--piece-index': index }}>
                <Apple label={copy.apple} />
              </span>
            ))}
          </div>
        )}
        controls={<>
          <button className="counting-source" type="button" aria-disabled={quantity >= 5}
            onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={finishDrag}
            onPointerCancel={(event) => finishDrag(event, true)}
            onClick={(event) => {
              if (event.detail === 0 || !suppressClick.current) { setArranged(false); changeQuantity(1) }
              suppressClick.current = false
            }}>
            <Apple /> <span>{copy.dragApple}</span>
          </button>
          <div className="counting-controls">
            <button type="button" aria-disabled={quantity === 0} onClick={() => { setArranged(false); changeQuantity(-1) }}>− {copy.remove}</button>
            <button type="button" aria-disabled={quantity === 5} onClick={() => { setArranged(false); changeQuantity(1) }}>+ {copy.add}</button>
            <button type="button" aria-pressed={spread} onClick={() => { setSpread(!spread); setArranged(true) }}>{copy.rearrange}</button>
          </div>
        </>}
        result={<span className="counting-total">{arranged ? copy.sameTotal(quantity) : copy.total(quantity)}</span>}
      />
      {ghost && <div className="counting-drag-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true"><Apple /></div>}
    </>
  )
}
