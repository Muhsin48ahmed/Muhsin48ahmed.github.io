import { fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { portfolio } from './content/portfolio'
import { SECTIONS, cameraStopIds } from './content/sections'

vi.mock('./world/World', () => ({ default: () => <div data-testid="world" /> }))
vi.mock('lenis', () => ({
  default: class {
    stop() {}
    start() {}
    destroy() {}
  },
}))

describe('App', () => {
  test('renders every section in order', () => {
    const { container } = render(<App />)
    const ids = Array.from(container.querySelectorAll('main > section')).map((s) => s.id)
    expect(container.querySelector('[data-cursor]')).toBeNull()
    expect(ids).toEqual(SECTIONS.map((s) => s.id))
  })

  test('has a DOM element for every camera stop', () => {
    render(<App />)
    cameraStopIds(portfolio.journey.length).forEach((id) => expect(document.getElementById(id)).not.toBeNull())
  })

  test('keeps the hero accessible on scroll without the legacy fullscreen world', async () => {
    render(<App />)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByTestId('world')).not.toBeInTheDocument()
    fireEvent.scroll(window)
    expect(screen.getByRole('button', { name: /Orbit/ })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('App in classic view', () => {
  beforeEach(() => window.history.replaceState(null, '', '/?view=classic'))
  afterEach(() => window.history.replaceState(null, '', '/'))

  test('does not mount the 3D world or the loader', async () => {
    render(<App />)
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(screen.queryByTestId('world')).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(document.documentElement.dataset.view).toBe('classic')
  })
})
