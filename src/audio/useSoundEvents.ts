import { useEffect } from 'react'
import { useWorld } from '../world/store'
import { soundscape } from './soundscape'

const CLICKABLE = 'a, button'

/** Plays blips for hovers over 3D objects, clicks on controls, and opening a project. */
export function useSoundEvents() {
  useEffect(() => {
    const visibility = () => soundscape.visibility()
    document.addEventListener('visibilitychange', visibility)
    let lastTurn = -Infinity
    const unsubscribe = useWorld.subscribe((state, previous) => {
      if (state.activeStop !== previous.activeStop && performance.now() - lastTurn > 750) {
        soundscape.blip('turn')
        lastTurn = performance.now()
      }
      if (state.cursor !== 'default' && previous.cursor === 'default') soundscape.blip('hover')
      if (state.focusedProject !== null && previous.focusedProject === null) soundscape.blip('open')
    })
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null
      if (target?.closest?.('[role=switch][aria-label^=Sound]')) return
      if (target?.closest?.('#hero .modes button')) soundscape.project('hero')
      else if (target?.closest?.('.calling button, .pin, .milestone button')) soundscape.blip('turn')
      else if (target?.closest?.('#about canvas, #skills button')) soundscape.blip('key')
      else if (target?.closest?.(CLICKABLE)) soundscape.blip('click')
    }
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      unsubscribe()
      document.removeEventListener('click', onClick)
    }
  }, [])
}
