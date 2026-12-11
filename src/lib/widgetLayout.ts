import { supabase } from './supabase'

export type Position = { x: number; y: number }

export type WidgetId = 'timer' | 'todos' | 'notes'

export type WidgetLayout = Partial<Record<WidgetId, Position>>

export const WIDGET_IDS: readonly WidgetId[] = ['timer', 'todos', 'notes']

/** localStorage keys the layout used before it moved to `user_settings`. */
export const LEGACY_LAYOUT_KEYS: Record<WidgetId, string> = {
  timer: 'focus-app:widget-timer',
  todos: 'focus-app:todo-position',
  notes: 'focus-app:widget-notes',
}

export function isPosition(value: unknown): value is Position {
  if (!value || typeof value !== 'object') return false
  const point = value as Record<string, unknown>
  return (
    typeof point.x === 'number' &&
    Number.isFinite(point.x) &&
    typeof point.y === 'number' &&
    Number.isFinite(point.y)
  )
}

/** Tolerates the column default (`[]`) and anything else unexpected. */
export function toWidgetLayout(value: unknown): WidgetLayout {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const record = value as Record<string, unknown>
  const layout: WidgetLayout = {}
  for (const id of WIDGET_IDS) {
    const point = record[id]
    if (isPosition(point)) layout[id] = { x: Math.round(point.x), y: Math.round(point.y) }
  }
  return layout
}

export async function fetchWidgetLayout(userId: string): Promise<WidgetLayout> {
  const { data, error } = await supabase
    .from('user_settings')
    .select('widget_layout')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return toWidgetLayout(data?.widget_layout)
}

export async function saveWidgetLayout(
  userId: string,
  layout: WidgetLayout,
): Promise<void> {
  const { error } = await supabase.from('user_settings').upsert(
    {
      user_id: userId,
      widget_layout: layout,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  )

  if (error) throw new Error(error.message)
}
