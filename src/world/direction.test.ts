import { portfolio } from '../content/portfolio'
import { direct } from './direction'
import { estimateSurge } from './surgeModel'
import { frameQuality, useQuality } from './quality'

test('every project camera stays on its path for the full trailer', () => {
  for (const { exhibit } of portfolio.projects) {
    for (let frame = 0; frame <= 300; frame++) {
      const { film } = direct(exhibit, frame / 300)
      expect(film).toBeGreaterThanOrEqual(0)
      expect(film).toBeLessThanOrEqual(1)
    }
  }
})

test('Nairobi film shows the same estimate as the interactive trip lab', () => {
  for (const time of [0, 0.25, 0.5, 0.75, 1]) {
    const shot = direct('rides', time)
    const expected = estimateSurge({ hour: 17 + Math.floor(time * 4), isRaining: time >= 0.5, zone: 'cbd' })
    expect(shot.risk).toBe(expected.probability)
  }
})

test('shared frames count once and sustained recovery restores quality', () => {
  const original = useQuality.getState()
  let time = 0,
    delta = 38
  const frame = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((fn) => {
    fn(time + delta)
    return 1
  })
  try {
    frameQuality(time)
    useQuality.getState().start('medium')
    function draw(n: number) {
      for (let i = 0; i < n; i++) {
        time += delta
        frameQuality(time)
        frameQuality(time)
      }
    }
    draw(58)
    expect(useQuality.getState().tier).toBe('medium')
    draw(1)
    expect(useQuality.getState().tier).toBe('low')
    delta = 16
    draw(300)
    expect(useQuality.getState().tier).toBe('medium')
  } finally {
    frame.mockRestore()
    useQuality.setState(original, true)
  }
})
