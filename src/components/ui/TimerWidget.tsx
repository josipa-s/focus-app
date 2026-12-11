import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Timer } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useDraggableWidget } from '../../hooks/useDraggableWidget'

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

type Mode = 'focus' | 'break'

const WIDTH = 288
const MARGIN = 24

export function TimerWidget({ visible }: { visible: boolean }) {
  const timerOpen = useAppStore((s) => s.timerOpen)
  const [mode, setMode] = useState<Mode>('focus')
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS)
  const [running, setRunning] = useState(false)
  const secondsRef = useRef(secondsLeft)

  const { ref, position, dragging, zIndex, handleProps } = useDraggableWidget(
    'timer',
    () => ({ x: window.innerWidth - WIDTH - MARGIN, y: MARGIN }),
  )

  const setSeconds = (next: number) => {
    secondsRef.current = next
    setSecondsLeft(next)
  }

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const next = secondsRef.current - 1
      if (next <= 0) {
        window.clearInterval(id)
        secondsRef.current = 0
        setSecondsLeft(0)
        setRunning(false)
      } else {
        secondsRef.current = next
        setSecondsLeft(next)
      }
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  const selectMode = (next: Mode) => {
    setMode(next)
    setRunning(false)
    setSeconds(next === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS)
  }

  const reset = () => {
    setRunning(false)
    setSeconds(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS)
  }

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')
  const shown = visible && timerOpen
  const startLabel = running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'

  return (
    <article
      ref={ref}
      aria-label="Focus timer"
      aria-hidden={!shown}
      style={{ left: position.x, top: position.y, zIndex }}
      className={`ov-panel fixed flex w-72 flex-col gap-4 rounded-widget border p-6 shadow-float transition-opacity duration-200 ease-surface-enter ${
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
          <Timer size={18} className="ov-muted" aria-hidden="true" />
          <h2 className="ov-text font-headline text-title-md">Timer</h2>
        </div>

        <div className="ov-sub flex items-center gap-1 rounded-full p-1">
          {(['focus', 'break'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => selectMode(value)}
              aria-pressed={mode === value}
              className={`cursor-pointer rounded-full px-3 py-1 font-body text-label-sm transition-colors duration-150 ${
                mode === value ? 'ov-card shadow-sm' : 'ov-muted'
              }`}
            >
              {value === 'focus' ? 'Focus' : 'Break'}
            </button>
          ))}
        </div>
      </header>

      <div className="flex items-center justify-center py-1">
        <span className="ov-text font-display text-display-lg tabular-nums select-none">
          {minutes}:{seconds}
        </span>
      </div>

      <footer className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (secondsLeft === 0) reset()
            setRunning((value) => !value)
          }}
          className="ov-accent inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-2 font-body text-label-lg transition-opacity duration-150 hover:opacity-90"
        >
          {startLabel}
        </button>

        <button
          type="button"
          onClick={reset}
          aria-label="Reset timer"
          className="ov-muted ov-hover grid size-8 cursor-pointer place-items-center rounded-full transition-colors duration-150"
        >
          <RotateCcw size={18} aria-hidden="true" />
        </button>
      </footer>
    </article>
  )
}
