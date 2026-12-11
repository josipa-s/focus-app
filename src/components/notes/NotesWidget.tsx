import { useState } from 'react'
import { StickyNote } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useDraggableWidget } from '../../hooks/useDraggableWidget'

const STORAGE_KEY = 'focus-app:notes'
const MARGIN = 24

function readNotes() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

export function NotesWidget({ visible }: { visible: boolean }) {
  const notesOpen = useAppStore((s) => s.notesOpen)
  const [notes, setNotes] = useState(readNotes)

  const { ref, position, dragging, zIndex, handleProps } = useDraggableWidget(
    'notes',
    () => ({ x: MARGIN, y: window.innerHeight - 200 - MARGIN }),
  )

  const update = (value: string) => {
    setNotes(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // Private mode/quota: the scratchpad still works in memory.
    }
  }

  const shown = visible && notesOpen

  return (
    <article
      ref={ref}
      aria-label="Notes scratchpad"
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
          <StickyNote size={18} className="ov-muted" aria-hidden="true" />
          <h2 className="ov-text font-headline text-title-md">Notes</h2>
        </div>
        <span className="ov-muted font-body text-label-sm">Scratchpad</span>
      </header>

      <textarea
        rows={5}
        value={notes}
        onChange={(e) => update(e.target.value)}
        aria-label="Notes scratchpad"
        placeholder="Jot down a thought..."
        className="ov-sub ov-text ov-placeholder ov-border w-full resize-none rounded-lg border p-3 font-body text-body-md outline-none transition-colors duration-150 focus:border-[var(--ov-accent)]"
      />
    </article>
  )
}
