import { useEffect, useRef, useState } from 'react'
import { useWorld } from '../world/store'

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label'

const hasFinePointer = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches

/** Dot and ring that reacts to links and to 3D objects, with a verb inside the ring. Mouse devices only. */
export function Cursor() {
  const [isEnabled] = useState(hasFinePointer)
  const [isOverLink, setIsOverLink] = useState(false)
  const [verb, setVerb] = useState('')
  const worldMode = useWorld((s) => s.cursor)
  const label = useWorld((s) => s.cursorLabel)
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isEnabled) return
    const root = document.documentElement
    root.classList.add('has-custom-cursor')
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !ring.current || !dot.current) return
      const position = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      ring.current.style.transform = position
      dot.current.style.transform = position
      if (ring.current.hidden) {
        ring.current.hidden = false
        dot.current.hidden = false
      }
    }
    const hide = () => {
      if (ring.current) ring.current.hidden = true
      if (dot.current) dot.current.hidden = true
    }
    const onOver = (event: PointerEvent) => {
      const node = event.target as Element
      setIsOverLink(Boolean(node.closest?.(INTERACTIVE)))
      setVerb(
        node.closest?.('.card')
          ? 'Open'
          : node.closest?.('.model-stage canvas,#hero canvas')
            ? 'Drag'
            : node.closest?.('.plaque,#about canvas')
              ? 'Explore'
              : node.closest?.('.front')
                ? 'Flip'
                : '',
      )
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver)
    hide()
    document.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [isEnabled])

  if (!isEnabled) return null
  const mode = isOverLink ? 'hover' : worldMode
  return (
    <>
      <div ref={ring} data-cursor="ring" data-mode={verb ? 'action' : mode} aria-hidden="true">
        <span data-cursor="label">{verb || (isOverLink ? '' : (label ?? ''))}</span>
      </div>
      <div ref={dot} data-cursor="dot" aria-hidden="true" />
    </>
  )
}
