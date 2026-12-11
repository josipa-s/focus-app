// The YouTube IFrame API is injected at runtime (see `src/lib/youtube.ts`), so
// `window.YT` and `window.onYouTubeIframeAPIReady` only exist after the script
// resolves. `@types/youtube` declares the `YT` namespace but, as of 0.3.0, no
// `Window` augmentation, so provide it here.
declare global {
  interface Window {
    YT?: typeof YT
    onYouTubeIframeAPIReady?: () => void
  }
}

export {}
