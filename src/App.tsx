import { useEffect } from 'react'
import { YouTubeBackground } from './components/background/YouTubeBackground'
import { useAppStore } from './store/useAppStore'
import { Dock } from './components/ui/Dock'
import { AmbientDrawer } from './components/ui/AmbientDrawer'
import { TimerWidget } from './components/ui/TimerWidget'
import { NotesWidget } from './components/notes/NotesWidget'
import { TodoWidget } from './components/todos/TodoWidget'
import { useIdle } from './hooks/useIdle'
import { toggleFullscreen } from './lib/fullscreen'
import { useSession } from './hooks/useSession'
import { useAmbients } from './hooks/useAmbients'
import { WidgetLayoutProvider } from './components/WidgetLayoutProvider'

export default function App() {
  const {
    currentId,
    volume,
    muted,
    paused,
    togglePaused,
    pickerOpen,
    setPickerOpen,
    overlayTheme,
  } = useAppStore()
  const { data: ambients = [] } = useAmbients()
  const ambient = ambients.find((a) => a.id === currentId) ?? ambients[0]
  const idle = useIdle(3000)
  const session = useSession()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (e.code === 'Space') {
        if (t.tagName === 'BUTTON') t.blur() // stop Space from also clicking the button
        e.preventDefault()
        useAppStore.getState().togglePaused()
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen()
      } else if (e.key.toLowerCase() === 'm') {
        useAppStore.getState().toggleMuted()
      } else if (e.key.toLowerCase() === 't') {
        useAppStore.getState().toggleTodoOpen()
      } else if (e.key.toLowerCase() === 'n') {
        useAppStore.getState().toggleNotesOpen()
      } else if (e.key === 'Escape') {
        useAppStore.getState().setPickerOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!ambient) return null
  if (ambient.source.type !== 'youtube') return null

  const chromeVisible = !idle

  return (
    <WidgetLayoutProvider session={session}>
      <div data-overlay-theme={overlayTheme}>
        <YouTubeBackground
          videoId={ambient.source.videoId}
          volume={volume}
          muted={muted}
          paused={paused}
        />

        {/* Edge vignette so the overlays stay legible over any scene. */}
        <div className="pointer-events-none fixed inset-0 z-[5] bg-gradient-to-t from-black/30 via-transparent to-black/15" />

        <div
          className="fixed inset-0 z-10"
          style={{ cursor: idle ? 'none' : 'default' }}
          onClick={() => (pickerOpen ? setPickerOpen(false) : togglePaused())}
        />

        <AmbientDrawer visible={chromeVisible} />
        <TimerWidget visible={chromeVisible} />
        <TodoWidget session={session} visible={chromeVisible} />
        <NotesWidget visible={chromeVisible} />
        <Dock visible={chromeVisible} />
      </div>
    </WidgetLayoutProvider>
  )
}
