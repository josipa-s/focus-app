import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { fetchWidgetLayout, saveWidgetLayout, WIDGET_IDS } from '../lib/widgetLayout'
import type { Position, WidgetId, WidgetLayout } from '../lib/widgetLayout'
import {
  clearLegacyLayout,
  readLegacyLayout,
  WidgetLayoutContext,
  type WidgetLayoutValue,
} from '../hooks/useWidgetLayout'

const SAVE_DELAY = 400

/**
 * Widget positions live in `user_settings.widget_layout` for the signed-in
 * (anonymous) user. Positions from the old localStorage keys are adopted once
 * and then removed, so nothing is lost for existing users.
 */
export function WidgetLayoutProvider({
  session,
  children,
}: {
  session: Session | null
  children: ReactNode
}) {
  const userId = session?.user.id ?? null
  const [positions, setPositions] = useState<WidgetLayout>({})
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const positionsRef = useRef<WidgetLayout>({})
  const userIdRef = useRef<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    positionsRef.current = positions
  }, [positions])

  useEffect(() => {
    userIdRef.current = userId
    if (!userId) return

    let cancelled = false

    fetchWidgetLayout(userId)
      .then((remote) => {
        if (cancelled) return
        const legacy = readLegacyLayout()
        // A drag that happened while the row was loading beats the stored row.
        const next: WidgetLayout = { ...legacy, ...remote, ...positionsRef.current }
        setPositions(next)
        setLoadedFor(userId)

        const legacyOnly = WIDGET_IDS.filter((id) => legacy[id] && !remote[id])
        if (legacyOnly.length) {
          saveWidgetLayout(userId, next)
            .then(clearLegacyLayout)
            .catch(() => {
              // The layout keeps working in memory; the keys stay for a retry.
            })
        }
      })
      .catch(() => {
        // No user_settings row (or no table/network): fall back to memory.
        if (!cancelled) setLoadedFor(userId)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const savePosition = useCallback((id: WidgetId, position: Position) => {
    // Whole pixels keep the stored JSON tidy; sub-pixel drags are invisible.
    const point = { x: Math.round(position.x), y: Math.round(position.y) }
    const next: WidgetLayout = { ...positionsRef.current, [id]: point }
    positionsRef.current = next
    setPositions(next)

    const user = userIdRef.current
    if (!user) return

    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      saveWidgetLayout(user, positionsRef.current).catch(() => {
        // Offline or a missing row: the position still applies this session.
      })
    }, SAVE_DELAY)
  }, [])

  const value = useMemo<WidgetLayoutValue>(
    () => ({
      positions,
      ready: Boolean(userId) && loadedFor === userId,
      savePosition,
    }),
    [positions, userId, loadedFor, savePosition],
  )

  return (
    <WidgetLayoutContext.Provider value={value}>
      {children}
    </WidgetLayoutContext.Provider>
  )
}
