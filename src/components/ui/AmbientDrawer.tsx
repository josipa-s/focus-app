import { useState } from 'react'
import { ChevronLeft, Mountain, Volume1, Volume2, VolumeX } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useAmbients, useCategories } from '../../hooks/useAmbients'

export function AmbientDrawer({ visible }: { visible: boolean }) {
  const {
    currentId,
    setAmbient,
    volume,
    setVolume,
    muted,
    toggleMuted,
    pickerOpen,
    setPickerOpen,
  } = useAppStore()
  const [category, setCategory] = useState('all')
  const { data: ambients = [] } = useAmbients()
  const { data: categories = [] } = useCategories()

  const chips = [{ id: 'all', name: 'All' }, ...categories]
  const filtered =
    category === 'all' ? ambients : ambients.filter((a) => a.categoryId === category)
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 40 ? Volume1 : Volume2
  const fade = 'transition-opacity duration-200 ease-surface-enter'
  const drawerShown = visible && pickerOpen
  const pillShown = visible && !pickerOpen

  return (
    <>
      {!pickerOpen && (
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          aria-label="Open Ambients drawer"
          className={`ov-panel fixed top-6 left-6 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 shadow-float ${fade} ${
            pillShown ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <Mountain size={18} className="ov-text" aria-hidden="true" />
          <span className="ov-text font-body text-label-lg">Ambients</span>
        </button>
      )}

      <aside
        aria-label="Ambients selector"
        aria-hidden={!pickerOpen}
        className={`ov-panel fixed top-6 left-6 z-30 flex max-h-[calc(100vh-3rem)] w-72 flex-col gap-4 rounded-widget border p-6 shadow-float ${fade} ${
          drawerShown ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="ov-text font-headline text-title-md">Still</span>
            <span className="ov-muted font-body text-label-sm">Ambients</span>
          </div>
          <button
            type="button"
            onClick={() => setPickerOpen(false)}
            aria-label="Collapse Ambients drawer"
            className="ov-muted ov-hover grid size-8 cursor-pointer place-items-center rounded-full transition-colors duration-150"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        </header>

        <div
          className="flex flex-wrap items-center gap-1"
          role="tablist"
          aria-label="Ambient categories"
        >
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={chip.id === category}
              onClick={() => setCategory(chip.id)}
              className="ov-chip cursor-pointer rounded-full px-3 py-1 font-body text-label-sm transition-colors duration-150"
            >
              {chip.name}
            </button>
          ))}
        </div>

        <div
          className="ov-scroll-hidden flex min-h-0 max-h-[min(30vh,240px)] flex-col gap-2 overflow-y-auto"
          role="radiogroup"
          aria-label="Choose an ambient scene"
        >
          {filtered.map((ambient) => {
            const active = ambient.id === currentId
            return (
              <div
                key={ambient.id}
                role="radio"
                aria-checked={active}
                aria-label={ambient.title}
                tabIndex={0}
                onClick={() => setAmbient(ambient.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setAmbient(ambient.id)
                  }
                }}
                className="ov-option flex cursor-pointer items-center gap-3 rounded-lg border p-2 transition-colors duration-150 focus-visible:outline-none"
              >
                <img
                  src={ambient.thumbnail}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  className="h-10 w-14 shrink-0 rounded-sm object-cover"
                />
                <div className="flex min-w-0 flex-col">
                  <span className="ov-text truncate font-body text-label-lg">
                    {ambient.title}
                  </span>
                  {ambient.channel.url ? (
                    <a
                      href={ambient.channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="ov-muted w-fit truncate font-body text-label-sm hover:underline"
                    >
                      {ambient.channel.name}
                    </a>
                  ) : (
                    <span className="ov-muted truncate font-body text-label-sm">
                      {ambient.channel.name}
                    </span>
                  )}
                </div>
              </div>
            )
          })}

          {filtered.length === 0 && (
            <p className="ov-muted px-1 py-4 font-body text-label-sm">
              No ambients in this category yet.
            </p>
          )}
        </div>

        <div className="ov-border border-t pt-3">
          <label className="flex w-full items-center gap-3">
            <button
              type="button"
              onClick={toggleMuted}
              aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
              className="ov-muted cursor-pointer transition-colors duration-150 hover:text-[var(--ov-text)]"
            >
              <VolumeIcon size={18} aria-hidden="true" />
            </button>
            <span className="sr-only font-body text-label-sm">Ambient volume</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Ambient volume"
              className="ov-range w-full cursor-pointer"
            />
            <span className="ov-muted w-10 text-right font-body text-label-sm whitespace-nowrap tabular-nums">
              {volume}%
            </span>
          </label>
        </div>
      </aside>
    </>
  )
}
