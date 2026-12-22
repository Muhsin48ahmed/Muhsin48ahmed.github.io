/** Reuse one stereo noise buffer for air, rain, short key strikes and camera sweeps. */
export function createFoley(ctx: AudioContext, output: AudioNode) {
  const noise = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const samples = noise.getChannelData(c)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }
  function voice(frequency: number, type: BiquadFilterType) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    filter.Q.value = 0.65
    const level = ctx.createGain()
    level.gain.value = 0
    source.connect(filter).connect(level).connect(output)
    return { source, filter, level }
  }
  const room = voice(420, 'lowpass')
  const rain = voice(1900, 'bandpass')
  room.source.start()
  rain.source.start()
  function scene(name: string) {
    const now = ctx.currentTime
    room.level.gain.setTargetAtTime(name === 'about' ? 0.098 : name === 'silent' ? 0 : 0.055, now, 0.35)
    rain.level.gain.setTargetAtTime(name === 'rides' ? 0.032 : name === 'kenya' ? 0.012 : 0, now, 0.55)
    room.filter.frequency.setTargetAtTime(name === 'kenya' ? 820 : name === 'contact' ? 235 : 440, now, 0.65)
  }
  function strike(hz: number, amount: number, attack: number, duration: number, delay = 0) {
    const { source, filter, level } = voice(hz, 'bandpass')
    const now = ctx.currentTime + delay
    filter.frequency.setValueAtTime(hz, now)
    filter.frequency.exponentialRampToValueAtTime(hz * 0.24, now + duration)
    level.gain.setValueAtTime(0, now)
    level.gain.linearRampToValueAtTime(amount, now + attack)
    level.gain.exponentialRampToValueAtTime(0.00001, now + duration)
    source.start(now, Math.random() * 2)
    source.stop(now + duration + 0.01)
  }
  function project(id: string) {
    const now = ctx.currentTime
    function note(from: number, to: number, seconds: number, level: number, pan: number, delay = 0) {
      const at = now + delay,
        wave = ctx.createOscillator(),
        gain = ctx.createGain(),
        stereo = ctx.createStereoPanner()
      wave.type = id === 'onyx' ? 'triangle' : 'sine'
      wave.frequency.setValueAtTime(from, at)
      wave.frequency.exponentialRampToValueAtTime(to, at + seconds)
      stereo.pan.setValueAtTime(pan, at)
      stereo.pan.linearRampToValueAtTime(-pan, at + seconds)
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + (id === 'strata' ? 0.003 : 0.11))
      gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds)
      wave.connect(gain).connect(stereo).connect(output)
      wave.start(at)
      wave.stop(at + seconds + 0.01)
    }
    switch (id) {
      case 'onyx':
        strike(285, 0.11, 0.04, 0.65)
        note(48, 115, 1.25, 0.045, -0.5)
        note(100, 54, 1.9, 0.032, 0.2, 0.24)
        break
      case 'aurelia':
        strike(680, 0.047, 0.45, 2.6)
        note(294, 294, 2.7, 0.008, 0.6)
        note(440, 441, 2.4, 0.006, -0.5, 0.19)
        break
      case 'strata':
        strike(4600, 0.1, 0.004, 0.38)
        note(1450, 1390, 0.27, 0.012, 0.45)
        note(2290, 2130, 0.2, 0.006, -0.4, 0.065)
        break
      case 'rides':
        strike(390, 0.09, 0.45, 2.7)
        note(185, 146, 2.3, 0.008, -0.8)
        break
      case 'hero':
        for (let i = 0; i < 5; i++) note(730 + 60 * i, 180, 0.105, 0.009, i * 0.25 - 0.5, 0.06 * i)
        break
      default:
        strike(750, 0.045, 0.15, 0.8)
    }
  }
  function cue(kind: string) {
    if (kind === 'turn' || kind === 'open') strike(kind === 'turn' ? 920 : 1640, 0.062, 0.18, 0.91)
    else if (kind === 'key' || kind === 'click') {
      strike(2400 + Math.random() * 450, kind === 'key' ? 0.14 : 0.075, 0.002, 0.057)
      if (kind === 'key') strike(1150, 0.08, 0.003, 0.074, 0.065)
    }
  }
  return { scene, cue, project }
}
