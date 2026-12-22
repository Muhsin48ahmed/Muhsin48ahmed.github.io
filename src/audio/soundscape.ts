import { createFoley } from './foley'

export type BlipKind = 'hover' | 'click' | 'open' | 'turn' | 'key'

const HUM_GAIN = 0.034
const FADE_IN_S = 1.6
const FADE_OUT_S = 0.8
const BLIP_GAIN = 0.014

const BLIPS: Record<BlipKind, { from: number; to: number; seconds: number; type: OscillatorType }> = {
  turn: { from: 220, to: 330, seconds: 0.62, type: 'sine' },
  key: { from: 220, to: 104, seconds: 0.085, type: 'sine' },
  hover: { from: 880, to: 1320, seconds: 0.07, type: 'sine' },
  click: { from: 245, to: 105, seconds: 0.08, type: 'triangle' },
  open: { from: 146.83, to: 220, seconds: 0.68, type: 'sine' },
}

class Soundscape {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private humGain: GainNode | null = null
  private foley?: ReturnType<typeof createFoley>
  private setting = 'home'
  scene(name: string) {
    this.setting = name
    this.foley?.scene(name)
    this.visibility()
  }
  project(id: string) {
    if (this.isRunning && !document.hidden && this.setting !== 'silent') this.foley?.project(id)
  }
  visibility() {
    if (!this.ctx || !this.master) return
    this.master.gain.setTargetAtTime(
      this.isRunning && !document.hidden && this.setting !== 'silent' ? 1 : 0,
      this.ctx.currentTime,
      0.04,
    )
  }
  private isRunning = false

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx
    if (typeof AudioContext === 'undefined') return null
    this.ctx = new AudioContext()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0
    this.master.connect(this.ctx.destination)
    return this.ctx
  }

  /** Must be called from a user gesture (the toggle click) so the browser allows audio. */
  start(): void {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    void ctx.resume()
    if (!this.humGain) this.humGain = this.buildHum(ctx, this.master)
    this.humGain.gain.cancelScheduledValues(ctx.currentTime)
    this.humGain.gain.linearRampToValueAtTime(HUM_GAIN, ctx.currentTime + FADE_IN_S)
    if (!this.foley) this.foley = createFoley(ctx, this.master)
    this.foley?.scene(this.setting)
    this.isRunning = true
    if (this.setting !== 'home') this.project(this.setting)
    this.visibility()
  }

  stop(): void {
    if (!this.ctx || !this.humGain) return
    this.humGain.gain.cancelScheduledValues(this.ctx.currentTime)
    this.humGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + FADE_OUT_S)
    this.isRunning = false
    this.visibility()
  }

  blip(kind: BlipKind): void {
    if (!this.isRunning || !this.ctx || !this.master) return
    if (document.hidden || this.setting === 'silent') return
    this.foley?.cue(kind)
    const { from, to, seconds, type } = BLIPS[kind]
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, now)
    osc.frequency.exponentialRampToValueAtTime(to, now + seconds)
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(kind === 'turn' ? 0.012 : BLIP_GAIN, now + (kind === 'turn' ? 0.085 : 0.006))
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds)
    osc.connect(gain).connect(this.master)
    osc.start(now)
    osc.stop(now + seconds + 0.02)
  }

  /** Two detuned sines beat slowly against each other under a low-pass filter that breathes. */
  private buildHum(ctx: AudioContext, out: AudioNode): GainNode {
    const gain = ctx.createGain()
    gain.gain.value = 0
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 320
    filter.Q.value = 0.7
    const lfo = ctx.createOscillator()
    const lfoDepth = ctx.createGain()
    lfo.frequency.value = 0.08
    lfoDepth.gain.value = 120
    lfo.connect(lfoDepth).connect(filter.frequency)
    lfo.start()
    for (const [freq, type, level] of [
      [55, 'sine', 0.6],
      [55.6, 'sine', 0.5],
      [110, 'triangle', 0.12],
    ] as const) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.value = freq
      g.gain.value = level
      osc.connect(g).connect(filter)
      osc.start()
    }
    filter.connect(gain).connect(out)
    return gain
  }
}

export const soundscape = new Soundscape()
