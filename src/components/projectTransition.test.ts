import { canAnimateProject, watchProjectTransition } from './projectTransition'

test('a superseded transition allows another animation, but a timeout disables snapshots', async () => {
  const original = document.startViewTransition
  document.startViewTransition = vi.fn()
  try {
    watchProjectTransition({ ready: Promise.reject(new DOMException('Skipped', 'AbortError')) } as ViewTransition)
    await Promise.resolve()
    expect(canAnimateProject()).toBe(true)
    watchProjectTransition({ ready: Promise.reject(new DOMException('Slow', 'TimeoutError')) } as ViewTransition)
    await Promise.resolve()
    expect(canAnimateProject()).toBe(false)
  } finally {
    document.startViewTransition = original
  }
})
