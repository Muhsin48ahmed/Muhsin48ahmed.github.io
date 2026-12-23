import { soundscape } from '../audio/soundscape'
import { useEffect, useRef, useState } from 'react'

import civicParcels from '../media/civic-parcels.mp4'
import customerChurn from '../media/customer-churn.mp4'
import coastalClinic from '../media/mombasa-health.mp4'
import streamCinema from '../media/stream254-cinema.mp4'
import nairobiRain from '../media/nairobi-rain.mp4'
import portraitMovie from '../media/portrait.mp4'
import workspaceMovie from '../media/workspace.mp4'
import workspaceMobile from '../media/workspace-mobile.mp4'
import strataDemo from '../media/strata-demo.mp4'
import aeroDemo from '../media/aero-demo.mp4'
import civicPhone from '../media/phone/civic-parcels-scroll.mp4'
import onyxPhone from '../media/phone/g63-scroll.mp4'
import aureliaPhone from '../media/phone/aurelia-scroll.mp4'
import aeroPhone from '../media/phone/aero-demo-scroll.mp4'
import strataPhone from '../media/phone/strata-demo-scroll.mp4'
import healthPhone from '../media/phone/mombasa-health-scroll.mp4'
import streamPhone from '../media/phone/stream254-cinema-scroll.mp4'
import ridesPhone from '../media/phone/nairobi-rain-scroll.mp4'
import churnPhone from '../media/phone/customer-churn-scroll.mp4'
import civicScroll from '../media/previews/civic-parcels-scroll.mp4'
import ridesScroll from '../media/previews/nairobi-rain-scroll.mp4'
import healthScroll from '../media/previews/mombasa-health-scroll.mp4'
import streamScroll from '../media/previews/stream254-cinema-scroll.mp4'
import churnScroll from '../media/previews/customer-churn-scroll.mp4'
import strataScroll from '../media/previews/strata-demo-scroll.mp4'
import aeroScroll from '../media/previews/aero-demo-scroll.mp4'
import aureliaScroll from '../media/previews/aurelia-scroll.mp4'
import onyxPreview from '../media/g63-scroll.mp4'
import aureliaPreview from '../media/aurelia-scroll.mp4'
import g63Movie from '../media/g63-film.mp4'
import aureliaMovie from '../media/aurelia-film.mp4'
import type { Exhibit } from '../content/types'

export { portraitMovie, workspaceMovie }

interface ProjectFilm {
  demo?: boolean
  phone: string
  preview: string
  horizontal?: string
  src: string
  poster: string
  label: string
  duration: number
  chapters: number[]
  credit?: string
}

// Story chapters share a cut with the gallery. Their interactive case studies still open in 3D.
export const storyFilms: Partial<Record<Exhibit, ProjectFilm>> = {
  civic: {
    phone: civicPhone,
    preview: civicScroll,
    src: civicParcels,
    poster: '/civic.jpg',
    label: 'Digital public services',
    duration: 5,
    chapters: [0, 1.6, 3.6],
    credit: 'Architectural visualization · Land administration and building permits.',
  },
  churn: {
    phone: churnPhone,
    preview: churnScroll,
    src: customerChurn,
    poster: '/charts/customer-churn.jpg',
    label: 'Customer churn · Leaving the crowd',
    duration: 5,
    chapters: [0, 1.7, 3.5],
    credit: 'Concept film · Customer churn prediction.',
  },
  health: {
    phone: healthPhone,
    preview: healthScroll,
    src: coastalClinic,
    poster: '/charts/mombasa-health.jpg',
    label: 'Public health · A coastal clinic at sunrise',
    duration: 5,
    chapters: [0, 1.8, 3.6],
    credit: 'Illustrative clinic scene · Mombasa County health data project.',
  },
  stream: {
    phone: streamPhone,
    preview: streamScroll,
    src: streamCinema,
    poster: '/charts/stream254-cinema.jpg',
    label: 'Stream254 · A seat at the cinema',
    duration: 5,
    chapters: [0, 1.8, 3.6],
    credit: 'Concept film · Personalized movie recommendations.',
  },
  rides: {
    phone: ridesPhone,
    preview: ridesScroll,
    src: nairobiRain,
    poster: '/charts/nairobi-rain.jpg',
    label: 'Nairobi after rain',
    duration: 5,
    chapters: [0, 1.8, 3.6],
    credit: 'Illustrative traffic sequence · Nairobi surge pricing study.',
  },
}

export const projectFilms: Partial<Record<Exhibit, ProjectFilm>> = {
  strata: {
    phone: strataPhone,
    preview: strataScroll,
    src: strataDemo,
    demo: true,
    poster: '/charts/strata-studio.jpg',
    label: 'STRATA · Inside the can',
    duration: 4.5,
    chapters: [0, 1.3, 2.3, 3.5],
  },
  aero: {
    phone: aeroPhone,
    preview: aeroScroll,
    src: aeroDemo,
    demo: true,
    poster: '/charts/aero-studio.jpg',
    label: 'Aero Runner · 360° colorway rotation',
    duration: 4,
    chapters: [0, 1.33, 2.67],
  },
  onyx: {
    phone: onyxPhone,
    src: g63Movie,
    preview: onyxPreview,
    poster: '/charts/g63.jpg',
    label: 'Mercedes-AMG G 63 showroom film',
    duration: 7,
    chapters: [0, 2, 4, 6],
  },
  aurelia: {
    phone: aureliaPhone,
    preview: aureliaScroll,
    src: aureliaMovie,
    horizontal: aureliaPreview,
    poster: '/charts/aurelia.jpg',
    label: 'Aurelia Estates opening film',
    duration: 33.5,
    chapters: [0, 7.3, 13.9, 20.5, 27.1],
    credit: 'Illustrative footage by Alef Morais and Abdullah | 4K via Pexels.',
  },
}

export function StudioFootage({
  src,
  time,
  paused = false,
  onEnded,
  onReady,
  onFailure,
  onBlocked,
}: {
  src: string
  time?: number
  paused?: boolean
  onEnded?: () => void
  onReady?: (video: HTMLVideoElement) => void
  onFailure?: () => void
  onBlocked?: (hold: boolean) => void
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [ready, show] = useState(false)
  const [visible, set] = useState(false)
  const inlineOffice = src === workspaceMovie && time === undefined
  useEffect(() => {
    const video = ref.current
    if (!video || !window.IntersectionObserver) return
    let inside = false
    const update = () =>
      set(inside && !document.hidden && (!inlineOffice || !document.querySelector('dialog[open],.cinema')))
    const observer = new IntersectionObserver(
      ([entry]) => {
        inside = !!entry?.isIntersecting
        update()
      },
      { threshold: 0.15 },
    )
    observer.observe(video)
    document.addEventListener('visibilitychange', update)
    const overlay = inlineOffice && typeof MutationObserver !== 'undefined' ? new MutationObserver(update) : null
    overlay?.observe(document.body, { attributes: true, attributeFilter: ['open', 'inert'], subtree: true })
    return () => {
      observer.disconnect()
      overlay?.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [inlineOffice])
  // Warm the desk before the sticky scene enters view. Preloading must
  // never start playback or depend on the first decoded frame.
  const [phone] = useState(() => window.matchMedia?.('(max-width: 800px), (pointer: coarse)').matches)
  const [warm, setWarm] = useState(false)
  useEffect(() => {
    const video = ref.current
    if (!inlineOffice || !video || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setWarm(true)
          observer.disconnect()
        }
      },
      { rootMargin: '1000px 0px' },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [inlineOffice])
  const playing = visible && !paused
  useEffect(() => {
    if (!inlineOffice || !playing || !ready) return
    const timer = window.setInterval(() => {
      const video = ref.current
      if (!video || video.paused || document.querySelector('dialog[open],.cinema')) return
      if (Math.floor(video.currentTime * 3) % 8 < 5) soundscape.blip('key')
    }, 330)
    return () => clearInterval(timer)
  }, [inlineOffice, playing, ready])
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (!window.IntersectionObserver) return
    if (playing) {
      void video.play().catch((error) => {
        if (error.name !== 'AbortError' && video.paused) onBlocked?.(true)
      })
    } else video.pause()
  }, [playing, onBlocked])
  useEffect(() => {
    const video = ref.current
    if (time === undefined || !video || !Number.isFinite(video.duration)) return
    const requested = Math.min(time, Math.max(0, video.duration - 0.05))
    if (Math.abs(video.currentTime - requested) > (paused ? 0.045 : 0.25)) video.currentTime = requested
  }, [time, paused, ready])
  return (
    <video
      ref={ref}
      aria-hidden="true"
      className="studio-film"
      data-ready={ready}
      src={inlineOffice && phone ? workspaceMobile : src}
      muted
      playsInline
      preload={warm || (visible && (time !== undefined || inlineOffice)) ? 'auto' : 'none'}
      loop={time === undefined && src === portraitMovie}
      onEnded={onEnded}
      onLoadedData={(e) => {
        show(true)
        onReady?.(e.currentTarget)
      }}
      onError={() => {
        show(false)
        onFailure?.()
      }}
    />
  )
}
