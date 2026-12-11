import { useState } from 'react'
import { CheckCircle2, Cloud, CloudOff, Loader2, Plus, Trash2 } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { useTodos } from '../../hooks/useTodos'
import { useAppStore } from '../../store/useAppStore'
import { useDraggableWidget } from '../../hooks/useDraggableWidget'

const WIDTH = 320
const MARGIN = 24

export function TodoWidget({ session, visible }: { session: Session | null; visible: boolean }) {
  const todoOpen = useAppStore((s) => s.todoOpen)
  const { todos, status, addTodo, toggleTodo, removeTodo, clearCompleted } =
    useTodos(session)

  const [draft, setDraft] = useState('')
  const { ref, position, dragging, zIndex, handleProps } = useDraggableWidget(
    'todos',
    () => ({ x: window.innerWidth - WIDTH - MARGIN, y: 276 }),
  )

  const submitDraft = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    addTodo(draft)
    setDraft('')
  }

  const completed = todos.filter((todo) => todo.done).length
  const shown = visible && todoOpen
  const syncLabel =
    status === 'synced'
      ? 'Synced to your session'
      : status === 'loading'
        ? 'Connecting…'
        : 'Saved on this device'
  const SyncIcon = status === 'synced' ? Cloud : status === 'loading' ? Loader2 : CloudOff

  return (
    <article
      ref={ref}
      aria-label="To-do list"
      aria-hidden={!shown}
      style={{ left: position.x, top: position.y, zIndex }}
      className={`ov-panel fixed flex w-80 flex-col gap-3 rounded-widget border p-6 shadow-float transition-opacity duration-200 ease-surface-enter ${
        shown ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <header
        {...handleProps}
        className={`flex touch-none items-center justify-between gap-2 select-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        title="Drag to move"
      >
        <div className="flex items-center gap-1">
          <CheckCircle2 size={18} className="ov-muted" aria-hidden="true" />
          <h2 className="ov-text font-headline text-title-md">Todos</h2>
        </div>
        <div className="flex items-center gap-1">
          <span className="ov-muted font-body text-label-sm tabular-nums">
            {completed} of {todos.length}
          </span>
        </div>
      </header>

      {todos.length === 0 ? (
        <div className="flex flex-col items-center gap-1 py-4 text-center">
          <CheckCircle2 size={22} className="ov-muted opacity-50" aria-hidden="true" />
          <p className="ov-muted font-body text-body-md">Nothing on your list yet</p>
          <p className="ov-muted font-body text-label-sm opacity-80">
            Add a task below.
          </p>
        </div>
      ) : (
        <ul className="ov-scroll -mx-1 max-h-[min(42vh,320px)] overflow-y-auto overscroll-contain px-1">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="group flex items-center gap-3 rounded-lg px-1 py-1"
            >
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => toggleTodo(todo.id)}
                aria-label={todo.done ? 'Mark as not done' : 'Mark as done'}
                className="size-5 shrink-0 cursor-pointer rounded-sm border ov-border accent-[var(--ov-accent)]"
              />
              <span
                className={`min-w-0 flex-1 font-body text-body-md break-words ${
                  todo.done ? 'ov-muted line-through' : 'ov-text'
                }`}
              >
                {todo.text}
              </span>
              <button
                type="button"
                onClick={() => removeTodo(todo.id)}
                aria-label="Delete task"
                className="ov-muted ov-hover grid size-6 shrink-0 cursor-pointer place-items-center rounded-full opacity-0 transition focus-visible:opacity-100 group-hover:opacity-100"
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={submitDraft}
        className="ov-border flex items-center gap-2 border-t pt-2"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              setDraft('')
            }
          }}
          maxLength={500}
          placeholder="Add a task..."
          aria-label="New task"
          className="ov-text ov-placeholder min-w-0 flex-1 bg-transparent px-1 py-1 font-body text-body-md outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Add task"
          className="ov-muted ov-hover grid size-7 shrink-0 cursor-pointer place-items-center rounded-full transition-colors duration-150 disabled:cursor-default disabled:opacity-40"
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </form>

      <footer className="ov-border flex items-center justify-between gap-2 border-t pt-2">
        <span className="ov-muted flex min-w-0 items-center gap-1.5 font-body text-label-sm">
          <SyncIcon
            size={12}
            className={status === 'loading' ? 'animate-spin' : undefined}
            aria-hidden="true"
          />
          <span className="truncate">{syncLabel}</span>
        </span>
        {completed > 0 && (
          <button
            type="button"
            onClick={clearCompleted}
            className="ov-muted ov-hover shrink-0 cursor-pointer rounded-full px-2 py-0.5 font-body text-label-sm transition-colors duration-150"
          >
            Clear done
          </button>
        )}
      </footer>
    </article>
  )
}
