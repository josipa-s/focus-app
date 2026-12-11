import { createContext, useContext } from 'react'
import { isPosition, LEGACY_LAYOUT_KEYS, WIDGET_IDS } from '../lib/widgetLayout'
import type { Position, WidgetId, WidgetLayout } from '../lib/widgetLayout'

export type WidgetLayoutValue = {
  positions: WidgetLayout
  ready: boolean
  savePosition: (id: WidgetId, position: Position) => void
}

export const WidgetLayoutContext = createContext<WidgetLayoutValue>({
  positions: {},
  ready: false,
  savePosition: () => {},
})

/** Positions saved in `user_settings.widget_layout` for the current session. */
export function useWidgetLayout() {
  return useContext(WidgetLayoutContext)
}

/** Reads -- but does not remove -- the pre-database localStorage positions. */
export function readLegacyLayout(): WidgetLayout {
  const layout: WidgetLayout = {}
  for (const id of WIDGET_IDS) {
    try {
      const raw = localStorage.getItem(LEGACY_LAYOUT_KEYS[id])
      if (!raw) continue
      const parsed: unknown = JSON.parse(raw)
      if (isPosition(parsed)) layout[id] = { x: parsed.x, y: parsed.y }
    } catch {
      // Unknown legacy payloads are simply dropped.
    }
  }
  return layout
}

export function clearLegacyLayout() {
  for (const id of WIDGET_IDS) {
    try {
      localStorage.removeItem(LEGACY_LAYOUT_KEYS[id])
    } catch {
      // Blocked storage just leaves the stale key behind.
    }
  }
}
