import { useCallback, useEffect, useRef, useState } from 'react'
import { BLOCK_TYPES } from '../../level/blockTypes.js'
import { CURSOR_START, cursorIntent, describeCell, moveCursor, whereText } from '../../level/keyboardCursor.js'
import { useEditorActions, useEditorTool } from '../../level/levelEditorContext.js'
import { blockAt, canPlace } from '../../level/levelOps.js'

/**
 * Keyboard building for the focused 3D viewport. The handlers belong on the viewport element
 * itself (no window listeners), so keys are never taken from inputs, buttons or Play mode.
 */
export default function useKeyboardCursor({ enabled, getAzimuth }) {
  const actions = useEditorActions()
  const { mode, blockType } = useEditorTool()
  const [cell, setCell] = useState(CURSOR_START)
  const [active, setActive] = useState(false) // cursor shown
  const [message, setMessage] = useState('')
  const focused = useRef(false)

  // a repeated message is only read again if the text differs
  const announce = useCallback((text) => setMessage((prev) => (prev === text ? `${text}\u00a0` : text)), [])

  if (!enabled && active) setActive(false)

  // Tool hotkeys work while the viewport is focused: say what is now selected.
  useEffect(() => {
    if (focused.current) announce(mode === 'erase' ? 'Erase tool.' : `${BLOCK_TYPES[blockType].label} selected.`)
  }, [mode, blockType, announce])

  const show = () => {
    setActive(true)
    announce(`Cursor at ${describeCell(actions.getLevel(), cell, actions.getTool().blockType)}`)
  }

  const erase = () => {
    const block = blockAt(actions.getLevel(), cell)
    if (block && actions.removeAt(cell)) announce(`Deleted ${BLOCK_TYPES[block.type].label} at ${whereText(cell)}.`)
    else announce(`Nothing to delete at ${whereText(cell)}.`)
  }

  const place = () => {
    const tool = actions.getTool()
    if (tool.mode === 'erase') return erase() // same as a click with the Erase tool
    const check = canPlace(actions.getLevel(), cell, tool.blockType)
    actions.placeAt(cell) // applies the rules itself, and plays the error sound if refused
    const { label } = BLOCK_TYPES[tool.blockType]
    announce(check.ok ? `Placed ${label} at ${whereText(cell)}.` : `Not placed. ${check.reason} at ${whereText(cell)}.`)
  }

  const handlers = {
    // the mouse has taken over: hide the keyboard cursor so only one target is shown
    onPointerMove() {
      if (active) setActive(false)
    },
    onFocus(e) {
      if (e.target !== e.currentTarget) return
      focused.current = true
      // a mouse click focuses the viewport too: only keyboard focus shows the cursor
      if (enabled && e.currentTarget.matches(':focus-visible')) show()
    },
    onBlur(e) {
      if (e.target !== e.currentTarget) return
      focused.current = false
      setActive(false)
    },
    onKeyDown(e) {
      if (!enabled || e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey) return
      const intent = cursorIntent(e.key)
      if (!intent) return // Tab, tool hotkeys, undo… behave as usual
      e.preventDefault()
      e.stopPropagation()
      if (intent !== 'move' && e.repeat) return
      if (intent === 'move') {
        const next = moveCursor(cell, e.key, getAzimuth())
        const stuck = next.x === cell.x && next.y === cell.y && next.z === cell.z
        setCell(next)
        setActive(true)
        announce(`${stuck ? 'Edge of the build area. ' : ''}${describeCell(actions.getLevel(), next, actions.getTool().blockType)}`)
      } else if (!active) show() // never edit at a cursor that isn't visible yet
      else if (intent === 'place') place()
      else erase()
    },
  }

  return { cell: enabled && active ? cell : null, message, handlers }
}
