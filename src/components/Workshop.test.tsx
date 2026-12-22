import { classify } from './Workshop'

describe('churn playground', () => {
  test('scores exactly at the cutoff trigger outreach', () => {
    const { flagged, hits, falseAlarms } = classify(0.5)
    expect(flagged[4]).toBe(true)
    expect([hits, falseAlarms]).toEqual([4, 2])
  })

  test('the cutoff can select everyone or no one', () => {
    expect(classify(0.05)).toMatchObject({ hits: 6, falseAlarms: 6 })
    expect(classify(0.95)).toMatchObject({ hits: 0, falseAlarms: 0 })
  })

  test('raising the cutoff never adds a call', () => {
    let previous = classify(0.05).flagged
    for (let i = 6; i <= 95; i++) {
      const { flagged } = classify(i / 100)
      expect(flagged.every((flag, n) => !flag || previous[n])).toBe(true)
      previous = flagged
    }
  })
})
