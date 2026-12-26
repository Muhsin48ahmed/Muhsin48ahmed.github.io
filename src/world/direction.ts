import type { Exhibit } from '../content/types'
import { estimateSurge } from './surgeModel'

export function direct(id: Exhibit, t: number) {
  switch (id) {
    case 'rides': {
      const hour = 17 + Math.floor(t * 4)
      const isRaining = t > 0.48
      const zone = 'cbd'
      const { probability } = estimateSurge({ hour, isRaining, zone })
      return { film: t * t, hour, rain: isRaining, zone, risk: probability } as const
    }
    case 'civic':
      return { film: 1 - (1 - t) ** 3 }
    case 'onyx':
      return { film: t * t * (3 - 2 * t) }
    case 'aurelia':
      return { film: 1 - Math.cos((t * Math.PI) / 2) }
    case 'aero':
      return { film: 0.5 - 0.5 * Math.cos(t * Math.PI) }
    case 'bakery':
      return { film: 1 - t * t }
    case 'strata':
      return { film: t * t * (3 - 2 * t) }
    case 'health':
      return { film: Math.sqrt(t) }
    case 'churn':
      return { film: 0.5 + 0.5 * Math.sin((t - 0.5) * Math.PI) }
    case 'stream':
      return { film: 1 - t }
    default:
      return { film: t }
  }
}
