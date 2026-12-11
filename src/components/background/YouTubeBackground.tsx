import { useEffect, useRef } from 'react'
import { loadYouTubeApi } from '../../lib/youtube'

type Props = {
  videoId: string
  volume: number // 0-100
  muted: boolean
  paused: boolean
}

export function YouTubeBackground({ videoId, volume, muted, paused }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const readyRef = useRef(false)
  const unlockedRef = useRef(false)
  const initialVideoId = useRef(videoId)
  const volumeRef = useRef(volume)
  const pausedRef = useRef(paused)
  const mutedRef = useRef(muted)

  const applyAudio = () => {
  const player = playerRef.current
  if (!player || !readyRef.current) return
  if (mutedRef.current) {
    player.mute()
    return
  }
  player.unMute()
  player.setVolume(volumeRef.current)
}
  

  // Create the player once
  useEffect(() => {
    let cancelled = false
    // The API replaces the target element with an iframe, so give it a
    // node React doesn't manage.
    const target = document.createElement('div')
    hostRef.current?.appendChild(target)

    loadYouTubeApi().then(() => {
      if (cancelled) return
      playerRef.current = new YT.Player(target, {
        videoId: initialVideoId.current,
        playerVars: {
          autoplay: 1,
          mute: 1, // required for autoplay; unmuted after first interaction
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
        },
        events: {
          onReady: () => {
            readyRef.current = true
            applyAudio()
            if (pausedRef.current) playerRef.current?.pauseVideo()
            },
          // Manual loop is more reliable than the loop/playlist trick
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.ENDED) {
              e.target.seekTo(0, true)
              e.target.playVideo()
            }
          },
        },
      })
    })

    return () => {
      cancelled = true
      readyRef.current = false
      playerRef.current?.destroy()
      playerRef.current = null
      hostRef.current?.replaceChildren()
    }
  }, [])

  // Switch video
  useEffect(() => {
    if (readyRef.current) playerRef.current?.loadVideoById(videoId)
  }, [videoId])

  // Volume
  useEffect(() => {
  volumeRef.current = volume
  mutedRef.current = muted
  applyAudio()
}, [volume, muted])

  // Browsers block audio until the user interacts with the page
  useEffect(() => {
    const unlock = () => {
      unlockedRef.current = true
      applyAudio()
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // Pause / resume
    useEffect(() => {
    pausedRef.current = paused
    const player = playerRef.current
    if (!player || !readyRef.current) return
    if (paused) player.pauseVideo()
    else player.playVideo()
    }, [paused])

  return <div ref={hostRef} className="yt-bg fixed inset-0 overflow-hidden bg-black pointer-events-none" />
}