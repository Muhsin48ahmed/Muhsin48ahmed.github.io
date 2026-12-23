import { create } from 'zustand'

export type QualityTier = 'low' | 'medium' | 'high'

export interface DeviceHints {
  hardwareConcurrency: number | undefined
  deviceMemory: number | undefined
  isMobile: boolean
  slowNetwork?: boolean
  saveData: boolean
  prefersReducedMotion: boolean
}

export interface QualitySettings {
  maxDpr: number
  effects: boolean
  physics: boolean
  dustCount: number
}

export const QUALITY: Record<QualityTier, QualitySettings> = {
  high: { maxDpr: 2, effects: true, physics: true, dustCount: 2600 },
  medium: { maxDpr: 1.5, effects: true, physics: true, dustCount: 1600 },
  low: { maxDpr: 1, effects: false, physics: false, dustCount: 800 },
}

const TIERS: QualityTier[] = ['low', 'medium', 'high']
const WEAK_CORES = 4
const WEAK_MEMORY_GB = 4

/** Starting tier from what the browser tells us; the performance monitor adjusts from there. */
export function initialTier(device: DeviceHints): QualityTier {
  if (device.saveData || (device.isMobile && device.slowNetwork)) return 'low'
  const cores = device.hardwareConcurrency
  const memory = device.deviceMemory
  if ((cores !== undefined && cores < WEAK_CORES) || (memory !== undefined && memory < WEAK_MEMORY_GB))
    return 'low'
  if (device.isMobile || device.prefersReducedMotion) return 'medium'
  if (cores === undefined || memory === undefined) return 'medium'
  return 'high'
}

export function stepTier(tier: QualityTier, delta: 1 | -1): QualityTier {
  const index = Math.min(Math.max(TIERS.indexOf(tier) + delta, 0), TIERS.length - 1)
  return TIERS[index]!
}

interface QualityState {
  tier: QualityTier
  /** The tier the device started on; the monitor never raises quality above it. */
  ceiling: QualityTier
  settings: QualitySettings
  start: (tier: QualityTier) => void
  decline: () => void
  incline: () => void
}

export const useQuality = create<QualityState>()((set) => ({
  tier: 'medium',
  ceiling: 'medium',
  settings: QUALITY.medium,
  start: (tier) => set({ tier, ceiling: tier, settings: QUALITY[tier] }),
  decline: () =>
    set((s) => {
      const tier = stepTier(s.tier, -1)
      return { tier, settings: QUALITY[tier] }
    }),
  incline: () =>
    set((s) => {
      const tier = stepTier(s.tier, 1)
      if (TIERS.indexOf(tier) > TIERS.indexOf(s.ceiling)) return s
      return { tier, settings: QUALITY[tier] }
    }),
}))

export function readDeviceHints(): DeviceHints {
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean; effectiveType?: string; downlink?: number }
  }
  return {
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    slowNetwork:
      ['slow-2g', '2g', '3g'].includes(nav.connection?.effectiveType ?? '') ||
      (nav.connection?.downlink ?? Infinity) < 2,
    isMobile: window.matchMedia?.('(max-width: 800px), (pointer: coarse)').matches ?? false,
    saveData: nav.connection?.saveData ?? false,
    prefersReducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  }
}

// Measure the frame immediately after drawing. Idle time and the film's deliberate
// 25 fps cadence shouldn't force a lower quality tier.
let sampledAt = -1,
  count = 0,
  total = 0,
  fast = 0
export function frameQuality(now: number) {
  const state = useQuality.getState()
  if (sampledAt < 0) state.start(initialTier(readDeviceHints()))
  if (sampledAt !== now) {
    sampledAt = now
    requestAnimationFrame((next) => {
      const delta = next - now
      if (delta > 250 || document.hidden) {
        count = total = fast = 0
        return
      }
      total += delta
      if (++count < 60) return
      if (total / count > 29) state.decline()
      fast = total / count < 18 ? fast + 1 : 0
      if (fast >= 5) {
        state.incline()
        fast = 0
      }
      total = count = 0
    })
  }
  return useQuality.getState().settings
}
