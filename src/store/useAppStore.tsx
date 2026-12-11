import { create } from 'zustand'

export type OverlayTheme = 'white' | 'black'

const THEME_KEY = 'focus-app:overlay-theme'

function readTheme(): OverlayTheme {
  try {
    return localStorage.getItem(THEME_KEY) === 'black' ? 'black' : 'white'
  } catch {
    return 'white'
  }
}

type State = {
  currentId: string | null
  volume: number
  paused: boolean
  pickerOpen: boolean
  todoOpen: boolean
  timerOpen: boolean
  notesOpen: boolean
  muted: boolean
  overlayTheme: OverlayTheme
  setAmbient: (id: string) => void
  setVolume: (v: number) => void
  togglePaused: () => void
  setPickerOpen: (open: boolean) => void
  setTodoOpen: (open: boolean) => void
  toggleTodoOpen: () => void
  toggleTimerOpen: () => void
  toggleNotesOpen: () => void
  toggleMuted: () => void
  toggleOverlayTheme: () => void
}

export const useAppStore = create<State>((set) => ({
  currentId: null,
  volume: 50,
  paused: false,
  // switching ambient always resumes, since loadVideoById autoplays anyway
  setAmbient: (id) => set({ currentId: id, paused: false }),
  muted: true,
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setVolume: (volume) =>
    set((s) => ({ volume, muted: volume === 0 ? s.muted : false })),
  togglePaused: () => set((s) => ({ paused: !s.paused })),
  pickerOpen: true,
  setPickerOpen: (pickerOpen) => set({ pickerOpen }),
  todoOpen: true,
  setTodoOpen: (todoOpen) => set({ todoOpen }),
  toggleTodoOpen: () => set((s) => ({ todoOpen: !s.todoOpen })),
  timerOpen: true,
  toggleTimerOpen: () => set((s) => ({ timerOpen: !s.timerOpen })),
  notesOpen: true,
  toggleNotesOpen: () => set((s) => ({ notesOpen: !s.notesOpen })),
  overlayTheme: readTheme(),
  toggleOverlayTheme: () =>
    set((s) => {
      const overlayTheme: OverlayTheme = s.overlayTheme === 'white' ? 'black' : 'white'
      try {
        localStorage.setItem(THEME_KEY, overlayTheme)
      } catch {
        // Theme persistence is a nicety; the toggle still works without it.
      }
      return { overlayTheme }
    }),
}))
