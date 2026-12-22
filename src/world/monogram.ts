// Each stroke gets its own run of plates, including the separate crossbar.
const points = [
  [8, 78],
  [17, 22],
  [34, 62],
  [54, 22],
  [58, 78],
  [83, 22],
  [108, 78],
  [68, 56],
  [98, 56],
] as const
export function monogram(t: number) {
  const u = Math.min(6.99999, t * 7),
    i = Math.floor(u),
    j = i === 6 ? 7 : i
  const [x, y] = points[j]!,
    [a, b] = points[j + 1]!
  return { x: x + (a - x) * (u - i) - 58, y: 50 - y - (b - y) * (u - i), angle: Math.atan2(y - b, a - x) }
}
