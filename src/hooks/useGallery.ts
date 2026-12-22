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
            const video = card.querySelector('video')
            if (video && !video.src) video.src = video.dataset.src!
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
