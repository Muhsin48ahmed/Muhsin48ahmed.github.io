import { useLayoutEffect } from 'react'

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

/** Keep both layout anchors in place. Only the decorative copy crosses section boundaries. */
export function usePortraitTransition(enabled: boolean) {
  useLayoutEffect(() => {
    if (!enabled) return
    const source = document.querySelector<HTMLImageElement>('.hero-byline img')
    const dock = document.querySelector<SVGElement>('.hero-brand svg')
    const about = document.getElementById('about')
    const portrait = about?.querySelector<HTMLElement>('.portrait')
    if (!source || !dock || !portrait || !about) return

    const photo = document.createElement('div')
    photo.append(source.cloneNode())
    photo.className = 'travelling-portrait'
    photo.setAttribute('aria-hidden', 'true')
    document.body.appendChild(photo)
    const page = document.documentElement
    let frame = 0
    const resetLight = () => {
      if (!portrait.hasAttribute('data-lit')) return
      delete portrait.dataset.lit
      portrait.style.removeProperty('--px')
      portrait.style.removeProperty('--py')
    }
    const follow = (event: PointerEvent) => {
      if (page.dataset.portrait || event.pointerType === 'touch') return
      const rect = portrait.getBoundingClientRect()
      portrait.style.setProperty('--px', String((2 * (event.clientX - rect.left)) / rect.width - 1))
      portrait.style.setProperty('--py', String((2 * (event.clientY - rect.top)) / rect.height - 1))
      portrait.dataset.lit = ''
    }

    const update = () => {
      frame = 0
      const top = about.getBoundingClientRect().top
      const viewport = window.innerHeight
      const finish = Math.min(64, viewport * 0.1)

      // The real images take over at both endpoints, including direct links to About.
      if (scrollY <= 0 || top <= finish) {
        dock.style.removeProperty('opacity')
        delete page.dataset.portrait
        return
      }
      resetLight()
      const origin = source.getBoundingClientRect()
      const slot = dock.getBoundingClientRect()
      const end = portrait.getBoundingClientRect()
      const dockX = slot.left + slot.width / 2
      const dockY = slot.top + slot.height / 2
      const narrow = window.innerWidth <= 800
      const dockSize = narrow ? 29 : 34

      // Dock before About starts its entrance, even on a short hero.
      const originY = origin.top + origin.height / 2
      const remaining = originY - dockY
      const settle = ease(1 - remaining / origin.height)
      const leave = ease(1 - remaining / Math.max(1, remaining + scrollY))
      // Keep the portrait docked until the last project has had room to play.
      const start = viewport * (narrow ? 0.72 : 0.56)
      const depart = viewport * (narrow ? 0.94 : 0.82)
      const descend = ease((depart - top) / (depart - start))
      const open = ease((start - top) / (start - finish))
      const bend = Math.sin(Math.PI * descend)
      const size = mix(origin.width, dockSize, leave)
      const width = mix(size, end.width, open)
      const height = mix(size, end.height, open)
      const x = mix(origin.left + origin.width / 2, dockX, leave)
      const y = mix(originY, dockY, settle)

      // Clear the header before descending, then unfold into the About frame.
      const edge = Math.max(size / 2 + 2, slot.left / 2)
      const landingX = mix(x, edge, ease(descend * 4))
      const cx = mix(landingX, end.left + end.width / 2, narrow ? 1 - (1 - open) ** 2 : open)
      // Let the upper edge follow the rising sheet while the image grows downwards.
      const arrival = mix(Math.min(start, top) + viewport * 0.05, end.top + size / 2, open)
      const cy = mix(y, arrival, descend) + (height - size) / 2

      page.dataset.portrait = settle < 1 ? 'leaving' : descend === 0 ? 'docked' : 'arriving'
      dock.style.opacity = String(1 - settle + ease(descend * 6))
      // Peak halfway through the expansion, then land flush with the static portrait.
      const depth = Math.sin(Math.PI * open)
      const tilt = depth * (narrow ? 0.7 : 1)
      photo.style.transform = `translate3d(${cx - width / 2}px,${cy - height / 2}px,0)
        perspective(1100px) rotateX(${6 * tilt}deg) rotateY(${-10 * tilt}deg)`
      photo.style.width = width + 'px'
      photo.style.height = height + 'px'
      photo.style.borderRadius = mix(width / 2, 12, open) + 'px'
      photo.style.setProperty('--rim', String(leave * (1 - open)))
      photo.style.setProperty('--lift', String(bend + depth))
      photo.style.setProperty('--depth', String(tilt))
      photo.style.setProperty('--open', String(open))
      photo.style.setProperty('--beam', (open*170-35)+'%')
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const layout = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
    for (const node of [document.body, portrait, document.querySelector('.site-header nav')!, source])
      layout?.observe(node)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    portrait.addEventListener('pointermove', follow)
    portrait.addEventListener('pointerleave', resetLight)
    portrait.addEventListener('pointercancel', resetLight)
    window.addEventListener('blur', resetLight)
    update()
    return () => {
      layout?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      portrait.removeEventListener('pointermove', follow)
      portrait.removeEventListener('pointerleave', resetLight)
      portrait.removeEventListener('pointercancel', resetLight)
      window.removeEventListener('blur', resetLight)
      resetLight()
      cancelAnimationFrame(frame)
      delete page.dataset.portrait
      dock.style.removeProperty('opacity')
      photo.remove()
    }
  }, [enabled])
}
