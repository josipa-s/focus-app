import { CheckCircle2, Moon, StickyNote, Sun, Timer } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'

export function Dock({ visible }: { visible: boolean }) {
  const {
    timerOpen,
    toggleTimerOpen,
    todoOpen,
    toggleTodoOpen,
    notesOpen,
    toggleNotesOpen,
    overlayTheme,
    toggleOverlayTheme,
  } = useAppStore()

  const items = [
    { key: 'timer', label: 'Timer', icon: Timer, open: timerOpen, toggle: toggleTimerOpen },
    { key: 'todos', label: 'Todos', icon: CheckCircle2, open: todoOpen, toggle: toggleTodoOpen },
    { key: 'notes', label: 'Notes', icon: StickyNote, open: notesOpen, toggle: toggleNotesOpen },
  ]

  return (
    <nav
      aria-label="Workspace widgets and overlay theme"
      className={`ov-panel fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border px-3 py-1 shadow-float transition-opacity duration-200 ease-surface-enter ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {items.map(({ key, label, icon: Icon, open, toggle }) => (
        <button
          key={key}
          type="button"
          onClick={toggle}
          aria-pressed={open}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-body text-label-lg transition-colors duration-150 ${
            open ? 'ov-pill' : 'ov-muted ov-hover'
          }`}
        >
          <Icon
            size={18}
            className={open ? 'text-[var(--ov-text)]' : undefined}
            aria-hidden="true"
          />
          <span>{label}</span>
        </button>
      ))}

      <div className="ov-border mx-1 h-5 w-px border-l" aria-hidden="true" />

      <button
        type="button"
        onClick={toggleOverlayTheme}
        aria-pressed={overlayTheme === 'black'}
        aria-label={
          overlayTheme === 'white' ? 'Switch to dark overlay' : 'Switch to light overlay'
        }
        className="ov-muted ov-hover grid size-9 cursor-pointer place-items-center rounded-full transition-colors duration-150"
      >
        {overlayTheme === 'white' ? (
          <Moon size={18} aria-hidden="true" />
        ) : (
          <Sun size={18} aria-hidden="true" />
        )}
      </button>
    </nav>
  )
}
