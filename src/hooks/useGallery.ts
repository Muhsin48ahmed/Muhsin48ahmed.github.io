import { previewTime, watchHandoff } from './previewHandoff'
import { starters } from '../media/starters'
import { readDeviceHints } from '../world/quality'
import { useEffect, type RefObject } from 'react'

const clamp = (n: number) => Math.max(0, Math.min(1, n))

function smooth(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

/** Scrub only visible previews. A seek in flight finishes before we request the latest position. */
export function useGallery(
  ref: RefObject<HTMLUListElement | null>,
  list: boolean,
  reduced: boolean,
  open: boolean,
) {
  useEffect(() => {
    const gallery = ref.current
    if (!gallery || list || reduced || !window.IntersectionObserver) return
    return loadPreviews(gallery)
  }, [ref, list, reduced])

  useEffect(() => {
    const gallery = ref.current
    const header = document.querySelector<HTMLElement>('.site-header')
    if (!gallery || list || open || !window.IntersectionObserver) return
    const near = new Set<HTMLElement>()
    const cards = gallery.querySelectorAll<HTMLElement>('[data-exhibit]')
    const { isMobile, slowNetwork } = readDeviceHints()
    const phonePreview = isMobile || slowNetwork
    const pending = new Map<HTMLVideoElement, number>()
    // A single pending position per player. Flush it on decode instead of
    // waiting for another layout pass, even when the user reverses direction.
    function seek(video: HTMLVideoElement, target: number) {
      if (video.seeking) {
        pending.set(video, target)
        return
      }
      pending.delete(video)
      const fps = video.dataset.starter ? 8 : 24
      if (Math.abs(video.currentTime - target) > 0.5 / fps) video.currentTime = target
    }
    function settled(event: Event) {
      if (!phonePreview) return wake()
      const video = event.target as HTMLVideoElement
      const target = pending.get(video)
      if (target !== undefined && !document.hidden && !document.querySelector('dialog[open]')) seek(video, target)
    }
    let frame = 0
    function update() {
      frame = 0
      if (document.hidden || document.querySelector('dialog[open]')) return
      pending.clear()
      const height = innerHeight
      let current = ''
      let closest = Infinity
      const bounds = Array.from(near, (card) => {
        const rect = card.getBoundingClientRect()
        const video = card.querySelector<HTMLVideoElement>('video[data-src]')
        const art = video?.parentElement
        const center = art ? rect.top + art.offsetTop + art.offsetHeight / 2 : 0
        return { card, rect, video, center }
      })
      for (const { card, rect, video, center } of bounds) {
        const distance = Math.max(rect.top - height * 0.44, height * 0.44 - rect.bottom, 0)
        if (distance < closest && distance < 20) {
          closest = distance
          current = card.dataset.exhibit!
        }
        if (reduced) continue
        // Measure the stationary slot, never the moving card or its scaled video.
        const travel = (height - rect.top) / (height + rect.height)
        const recede = smooth((travel - 0.54) / 0.46)
        card.style.setProperty('--recede', String(recede))
        const scene = smooth((travel - 0.08) / 0.38) * (1 - recede)
        card.style.setProperty('--scene', String(scene))
        if (!video || rect.bottom < -80 || rect.top > height + 80) continue
        // Track the image above the copy on narrow screens.
        const sneaker = card.dataset.exhibit === 'aero'
        let t = clamp((travel - 0.18) / 0.64)
        if (!card.nextElementSibling) {
          // Finish the closing shot just before the media passes under the header.
          t = clamp((0.92 - center / height) / 0.85)
        } else if (sneaker || card.dataset.chapter) {
          t = card.dataset.chapter
            ? clamp((0.92 - center / height) / 0.66)
            : clamp((0.94 - center / height) / 0.82)
        }
        card.style.setProperty('--played', String(t))
        if (phonePreview) {
          for (const layer of video.parentElement!.querySelectorAll('video')) {
            if (layer.src && Number.isFinite(layer.duration) && (layer.readyState >= 2 || layer.seeking))
              seek(layer, previewTime(layer, t))
          }
        } else if (!video.seeking && video.readyState >= 2 && Number.isFinite(video.duration)) {
          const target = t * (video.duration - 0.05)
          if (Math.abs(video.currentTime - target) > (sneaker ? 1 / 72 : 0.04)) video.currentTime = target
        }
      }
      if (header && header.dataset.project !== current) header.dataset.project = current
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const layout = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(wake)
    layout?.observe(gallery)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const card = entry.target as HTMLElement
          if (entry.isIntersecting) {
            near.add(card)
          } else near.delete(card)
        }
        wake()
      },
      { rootMargin: '360px 0px' },
    )
    cards.forEach((card) => observer.observe(card))
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    gallery.addEventListener('seeked', settled, true)
    gallery.addEventListener('loadeddata', wake, true)
    document.addEventListener('visibilitychange', wake)
    document.addEventListener('close', wake, true)
    return () => {
      observer.disconnect()
      layout?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
      gallery.removeEventListener('seeked', settled, true)
      gallery.removeEventListener('loadeddata', wake, true)
      document.removeEventListener('visibilitychange', wake)
      document.removeEventListener('close', wake, true)
      if (header) delete header.dataset.project
      cards.forEach((card) => {
        card.style.removeProperty('--recede')
        card.style.removeProperty('--played')
        card.style.removeProperty('--scene')
      })
    }
  }, [ref, list, reduced, open])
}

// Cache complete, small clips before scrubbing. Seeking a partially buffered MP4
// otherwise interrupts its download with a new byte-range request on each scroll.
function loadPreviews(gallery: HTMLUListElement) {
  const { isMobile, slowNetwork } = readDeviceHints()
  const ahead = slowNetwork ? 160 : isMobile ? Math.max(720, innerHeight) : 640
  const near = new Set<HTMLVideoElement>()
  let lastPosition = window.scrollY
  let direction = 1
  const urls = new Map<HTMLVideoElement, string>()
  // One extra mobile slot lets the next card load while a slow request finishes.
  const limit = isMobile && !slowNetwork ? 2 : 1
  const active = new Map<HTMLVideoElement, AbortController>()
  let closed = false

  const clips = gallery.querySelectorAll<HTMLVideoElement>('video[data-src]')
  const smallRequests = new Map<HTMLVideoElement, AbortController>()
  const startersByClip = new Map<HTMLVideoElement, HTMLVideoElement>()
  const cleanups: (() => void)[] = []
  function release(video: HTMLVideoElement) {
    const url = urls.get(video)
    urls.delete(video)
    delete video.dataset.ready
    if (video.hasAttribute('data-starter')) video.dataset.starter = 'idle'
    video.removeAttribute('src')
    video.load()
    if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
  }

  for (const video of clips) {
    const small = video.parentElement?.querySelector<HTMLVideoElement>('video[data-starter]')
    if (!small) continue
    startersByClip.set(video, small)
    cleanups.push(
      watchHandoff(video, () => {
        smallRequests.get(small)?.abort()
        if (small.src) release(small)
      }),
    )
  }

  function attach(video: HTMLVideoElement, url: string) {
    urls.set(video, url)
    video.src = url
  }

  async function startSmall(clip: HTMLVideoElement) {
    const video = startersByClip.get(clip)
    if (!video || clip.dataset.ready) return
    const src = starters[video.closest<HTMLElement>('[data-exhibit]')?.dataset.exhibit ?? '']
    if (!src || closed || video.src || smallRequests.has(video)) return
    if (src.startsWith('data:')) return attach(video, src)
    const controller = new AbortController()
    smallRequests.set(video, controller)
    try {
      const response = await fetch(src, { signal: controller.signal })
      if (!response.ok) return
      const blob = await response.blob()
      if (!closed && !controller.signal.aborted && !video.src && !clip.dataset.ready)
        attach(video, URL.createObjectURL(blob))
    } catch {
      // The cover and the independent 24 fps download still work.
    } finally {
      smallRequests.delete(video)
    }
  }

  // Keep the tiny downloads independent of the larger preview queue. A pair
  // of stalled full previews must never leave the next card waiting.
  const early = isMobile
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) void startSmall(entry.target as HTMLVideoElement)
          }
        },
        { rootMargin: (slowNetwork ? innerHeight : innerHeight * 2) + 'px 0px' },
      )
    : null
  clips.forEach((video) => early?.observe(video))

  function next() {
    if (closed || active.size >= limit || document.hidden) return
    if (scrollY !== lastPosition) direction = Math.sign(scrollY - lastPosition)
    lastPosition = scrollY
    const queue: { video: HTMLVideoElement; distance: number }[] = []
    for (const video of near) {
      if (video.src || active.has(video)) continue
      const bounds = video.getBoundingClientRect()
      const offset = bounds.top + bounds.height / 2 - innerHeight / 2
      const visible = bounds.bottom > 0 && bounds.top < innerHeight
      const distance = Math.abs(offset) + (visible ? 0 : innerHeight * (offset * direction > 0 ? 1 : 2))
      queue.push({ video, distance })
    }
    queue.sort((a, b) => a.distance - b.distance)
    for (const { video } of queue) {
      if (active.size >= limit) break
      if (video.dataset.src) void download(video, video.dataset.src)
    }
  }

  async function download(video: HTMLVideoElement, src: string) {
    const controller = new AbortController()
    active.set(video, controller)
    const timeout = window.setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(src, { signal: controller.signal })
      // Time out a missing response, not a slow transfer. Restarting a
      // partially downloaded movie as a range request stalls Safari seeks.
      // Leaving the preload window still cancels an in-progress body.
      clearTimeout(timeout)
      if (!response.ok) throw new Error('Preview unavailable')
      const blob = await response.blob()
      if (closed || controller.signal.aborted) return
      attach(video, URL.createObjectURL(blob))
    } catch {
      // Keep a playable starter on a failed upgrade. Retry only if the
      // card leaves and re-enters the preload window.
      const small = startersByClip.get(video)
      if (!closed && near.delete(video) && !video.src && !small?.src) attach(video, src)
    } finally {
      clearTimeout(timeout)
      active.delete(video)
      next()
    }
  }

  const warm =
    isMobile && !slowNetwork && scrollY === 0 && (!location.hash || location.hash === '#hero')
      ? gallery.querySelector<HTMLVideoElement>('video[data-src]')
      : null
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement
        if (entry.isIntersecting || (video === warm && scrollY === 0)) near.add(video)
        else near.delete(video)
      }
      for (const [video, controller] of active) {
        if (!near.has(video)) controller.abort()
      }
      next()
    },
    { rootMargin: ahead + 'px 0px' },
  )
  if (warm) void startSmall(warm)
  clips.forEach((video) => observer.observe(video))
  document.addEventListener('visibilitychange', next)
  return () => {
    closed = true
    active.forEach((controller) => controller.abort())
    early?.disconnect()
    smallRequests.forEach((controller) => controller.abort())
    observer.disconnect()
    document.removeEventListener('visibilitychange', next)
    cleanups.forEach((dispose) => dispose())
    urls.forEach((_, video) => release(video))
  }
}
