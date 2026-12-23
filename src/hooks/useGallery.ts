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
    let frame = 0
    function update() {
      frame = 0
      if (document.hidden || document.querySelector('dialog[open]')) return
      const height = innerHeight
      let current = ''
      let closest = Infinity
      const bounds = Array.from(near, (card) => {
        const rect = card.getBoundingClientRect()
        const video = card.querySelector('video')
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
        if (!video.seeking && video.readyState >= 2 && Number.isFinite(video.duration)) {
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
    gallery.addEventListener('seeked', wake, true)
    gallery.addEventListener('loadeddata', wake, true)
    document.addEventListener('visibilitychange', wake)
    document.addEventListener('close', wake, true)
    return () => {
      observer.disconnect()
      layout?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
      gallery.removeEventListener('seeked', wake, true)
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
  let active: { video: HTMLVideoElement; controller: AbortController } | undefined
  let closed = false

  async function next() {
    if (closed || active || document.hidden) return
    if (scrollY !== lastPosition) direction = Math.sign(scrollY - lastPosition)
    lastPosition = scrollY
    let candidate: HTMLVideoElement | undefined
    let closest = Infinity
    for (const video of near) {
      if (video.src) continue
      const bounds = video.getBoundingClientRect()
      const offset = bounds.top + bounds.height / 2 - innerHeight / 2
      const visible = bounds.bottom > 0 && bounds.top < innerHeight
      const distance = Math.abs(offset) + (visible ? 0 : innerHeight * (offset * direction > 0 ? 1 : 2))
      if (distance < closest) {
        candidate = video
        closest = distance
      }
    }
    const video = candidate
    const src = video?.dataset.src
    if (!video || !src) return

    const controller = new AbortController()
    active = { video, controller }
    const timeout = window.setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(src, { signal: controller.signal })
      if (!response.ok) throw new Error('Preview unavailable')
      const blob = await response.blob()
      if (closed || controller.signal.aborted) return
      const url = URL.createObjectURL(blob)
      urls.set(video, url)
      video.src = url
    } catch {
      // Give the native player one try, retaining the poster if it also fails.
      if (!closed && near.has(video)) video.src = src
    } finally {
      clearTimeout(timeout)
      active = undefined
      void next()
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
      if (active && !near.has(active.video)) active.controller.abort()
      void next()
    },
    { rootMargin: ahead + 'px 0px' },
  )
  gallery.querySelectorAll<HTMLVideoElement>('video[data-src]').forEach((video) => observer.observe(video))
  document.addEventListener('visibilitychange', next)
  return () => {
    closed = true
    active?.controller.abort()
    observer.disconnect()
    document.removeEventListener('visibilitychange', next)
    for (const [video, url] of urls) {
      video.removeAttribute('src')
      URL.revokeObjectURL(url)
    }
  }
}
