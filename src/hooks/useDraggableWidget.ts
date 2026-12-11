import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { Position, WidgetId } from '../lib/widgetLayout'
import { useWidgetLayout } from './useWidgetLayout'

const EDGE = 12
const Z_BASE = 20
let topZ = Z_BASE

type DragState = {
  pointerId: number
  startX: number
  startY: number
  origin: Position
}

function clampToViewport(candidate: Position): Position {
  return {
    x: Math.min(Math.max(EDGE, candidate.x), Math.max(EDGE, window.innerWidth - 80)),
    y: Math.min(Math.max(EDGE, candidate.y), Math.max(EDGE, window.innerHeight - 80)),
  }
}

/**
 * Floating widget behaviour from the "Still Workspace" Stitch screen:
 * drag by the header, keep the card inside the viewport, persist the spot to
 * `user_settings.widget_layout`, and raise the grabbed card above its siblings.
 */
export function useDraggableWidget(id: WidgetId, defaultPosition: () => Position) {
  const { positions, savePosition } = useWidgetLayout()
  const stored = positions[id]

  const ref = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<Position>(() =>
    clampToViewport(defaultPosition()),
  )
  const [dragging, setDragging] = useState(false)
  const [zIndex, setZIndex] = useState(Z_BASE)
  const positionRef = useRef(position)
  const dragRef = useRef<DragState | null>(null)

  useEffect(() => {
    positionRef.current = position
  }, [position])

  const clamp = useCallback((next: Position): Position => {
    const el = ref.current
    const width = el?.offsetWidth ?? 320
    const height = el?.offsetHeight ?? 200
    return {
      x: Math.min(Math.max(EDGE, next.x), Math.max(EDGE, window.innerWidth - width - EDGE)),
      y: Math.min(Math.max(EDGE, next.y), Math.max(EDGE, window.innerHeight - height - EDGE)),
    }
  }, [])

  // Adopt the saved spot once it arrives from the database, and follow later
  // changes (another open tab saving, layout reloaded for a new session).
  useEffect(() => {
    if (!stored || dragRef.current) return
    const next = clamp(stored)
    if (next.x === positionRef.current.x && next.y === positionRef.current.y) return
    positionRef.current = next
    setPosition(next)
  }, [stored, clamp])

  useEffect(() => {
    const onResize = () => setPosition((current) => clamp(current))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [clamp])

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    topZ += 1
    setZIndex(topZ)
    if (e.button !== 0) return
    if ((e.target as HTMLElement).closest('button, a, input, textarea, select')) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Synthetic pointers and some browsers don't support capture.
    }
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origin: positionRef.current,
    }
    setDragging(true)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const next = clamp({
      x: drag.origin.x + e.clientX - drag.startX,
      y: drag.origin.y + e.clientY - drag.startY,
    })
    positionRef.current = next
    setPosition(next)
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    dragRef.current = null
    setDragging(false)
    savePosition(id, positionRef.current)
  }

  return {
    ref,
    position,
    dragging,
    zIndex,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  }
}
