// Chrome can skip the animation while still applying the DOM update. Avoid
// paying for more full-page snapshots on a device that has already timed out.
let timedOut = false

export function canAnimateProject() {
  return !timedOut && typeof document.startViewTransition === 'function'
}

export function watchProjectTransition(transition: ViewTransition) {
  void transition.ready.catch((error) => {
    if (error.name === 'TimeoutError') timedOut = true
    else if (error.name !== 'AbortError') throw error
  })
}
