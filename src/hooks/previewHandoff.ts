// Both encodes use the same cut. Map a single scroll position to the frame
// that contains it, including the last frame when progress reaches one.
export function previewTime(video: HTMLVideoElement, progress: number) {
  const fps = video.hasAttribute('data-starter') ? 8 : 24
  const frames = Math.max(1, Math.round(video.duration * fps))
  return (Math.min(frames - 1, Math.floor(progress * frames)) + 0.25) / fps
}

export function primePreview(video: HTMLVideoElement) {
  if (!Number.isFinite(video.duration)) return
  const progress = Number(video.closest('li')?.style.getPropertyValue('--played'))
  video.currentTime = previewTime(video, progress)
}

/** Fade only the upper layer. The lower one keeps following scroll until
 * the upper layer is fully opaque, even if Safari takes a while to seek. */
export function watchHandoff(video: HTMLVideoElement, retire: () => void) {
  const card = video.closest('li')!
  let callback: number | undefined
  let fallback = 0
  let release = 0
  let presented = -1

  function cancel() {
    if (callback !== undefined) video.cancelVideoFrameCallback(callback)
    callback = undefined
    clearTimeout(fallback)
  }

  function reveal() {
    if (video.dataset.ready || video.error || video.seeking || video.readyState < 2) return
    const progress = Number(card.style.getPropertyValue('--played'))
    if (Math.abs(video.currentTime - previewTime(video, progress)) > 1 / 48) return
    cancel()
    video.dataset.ready = 'true'
    // Offscreen transitions may not fire transitionend.
    release = window.setTimeout(finish, 400)
  }

  function check() {
    if (video.dataset.ready || video.seeking || video.readyState < 2) return
    if (Math.abs(presented - video.currentTime) < 1 / 48) return reveal()
    // Some WebKit versions omit frame callbacks for paused, transparent
    // players. Require a completed seek and decoded data in that case too.
    clearTimeout(fallback)
    fallback = window.setTimeout(reveal, 120)
  }

  function observe() {
    if (callback !== undefined || video.dataset.ready || !video.requestVideoFrameCallback) return
    callback = video.requestVideoFrameCallback((_, frame) => {
      callback = undefined
      presented = frame.mediaTime
      check()
    })
  }

  function finish() {
    if (!video.dataset.ready || video.error || getComputedStyle(video).opacity !== '1') return
    clearTimeout(release)
    retire()
  }

  function reset() {
    cancel()
    clearTimeout(release)
    presented = -1
  }

  video.addEventListener('loadedmetadata', observe)
  video.addEventListener('seeking', observe)
  video.addEventListener('loadeddata', check)
  video.addEventListener('seeked', check)
  video.addEventListener('canplay', check)
  video.addEventListener('transitionend', finish)
  video.addEventListener('error', reset)
  return () => {
    reset()
    video.removeEventListener('loadedmetadata', observe)
    video.removeEventListener('seeking', observe)
    video.removeEventListener('loadeddata', check)
    video.removeEventListener('seeked', check)
    video.removeEventListener('canplay', check)
    video.removeEventListener('transitionend', finish)
    video.removeEventListener('error', reset)
  }
}
