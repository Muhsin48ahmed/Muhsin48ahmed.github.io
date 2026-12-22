import { expect, it } from 'vitest'
import { lightingAt } from './Lighting'

it.each([
  [0, 'night'],
  [5, 'night'],
  [6, 'morning'],
  [11, 'morning'],
  [12, 'afternoon'],
  [16, 'afternoon'],
  [17, 'evening'],
  [18, 'evening'],
  [19, 'night'],
  [23, 'night'],
] as const)('Nairobi hour %i selects %s lighting', (hour, phase) => {
  expect(lightingAt(hour)).toBe(phase)
})
