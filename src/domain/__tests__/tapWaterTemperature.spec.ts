import { describe, expect, it } from 'vitest'
import {
  DEFAULT_REGION_ID,
  MONTHLY_TEMPERATURE_ANCHORS,
  REGION_OPTIONS,
  REGION_PROFILES,
  estimateTapWaterTemperature,
  formatLocalDate,
  getRegionProfile,
  parseDateOnly,
} from '../tapWaterTemperature'

describe('tap water temperature estimate', () => {
  it('exposes exactly the seven selectable regions with profile evidence', () => {
    expect(REGION_OPTIONS.map(({ name }) => name)).toEqual([
      '北海道',
      '東北',
      '関東',
      '中部・関西',
      '西日本',
      '九州',
      '沖縄',
    ])
    expect(Object.keys(REGION_PROFILES)).toHaveLength(7)
    for (const option of REGION_OPTIONS) {
      const selected = REGION_PROFILES[option.id]
      expect(selected.monthlyAnchors).toHaveLength(12)
      expect(selected.prefectures.length).toBeGreaterThan(0)
      expect(selected.evidence[0]).toMatchObject({
        measurementType: '給水栓水温',
        year: expect.any(Number),
        url: expect.stringMatching(/^https:\/\//),
      })
    }
  })

  it('keeps the existing Tokyo model as the default Kanto profile', () => {
    expect(DEFAULT_REGION_ID).toBe('kanto')
    expect(getRegionProfile().id).toBe('kanto')
    expect(estimateTapWaterTemperature('2026-08-15')).toBe(
      estimateTapWaterTemperature('2026-08-15', 'kanto'),
    )
    expect(estimateTapWaterTemperature('2026-08-15', 'kanto')).toBe(27)
  })

  it('uses the selected region profile when estimating temperature', () => {
    expect(estimateTapWaterTemperature('2026-08-15', 'hokkaido')).toBe(22)
    expect(estimateTapWaterTemperature('2026-08-15', 'okinawa')).toBe(30)
    expect(estimateTapWaterTemperature('2026-08-15', 'okinawa')).not.toBe(
      estimateTapWaterTemperature('2026-08-15', 'kanto'),
    )
  })

  it.each(
    MONTHLY_TEMPERATURE_ANCHORS.map(
      (value, index) => [`2026-${String(index + 1).padStart(2, '0')}-15`, value] as const,
    ),
  )('uses every monthly anchor on %s', (date, value) =>
    expect(estimateTapWaterTemperature(date)).toBe(value),
  )
  it('interpolates continuously across month and year boundaries', () => {
    expect(estimateTapWaterTemperature('2026-04-01')).toBeCloseTo(13.1935, 3)
    expect(estimateTapWaterTemperature('2027-01-01')).toBeCloseTo(9.9032, 3)
  })
  it('accounts for leap-day elapsed days', () => {
    const feb28 = estimateTapWaterTemperature('2024-02-28')
    const feb29 = estimateTapWaterTemperature('2024-02-29')
    const mar1 = estimateTapWaterTemperature('2024-03-01')
    expect(feb29 - feb28).toBeCloseTo(mar1 - feb29)
  })
  it('is continuous at month-end/month-start and year-end/year-start', () => {
    for (const [before, after] of [
      ['2026-01-31', '2026-02-01'],
      ['2026-04-30', '2026-05-01'],
      ['2026-12-31', '2027-01-01'],
    ] as const) {
      expect(
        Math.abs(estimateTapWaterTemperature(after) - estimateTapWaterTemperature(before)),
      ).toBeLessThan(0.2)
    }
  })
  it('supports the contracted year bounds without the Date 0..99 adjustment', () => {
    expect(parseDateOnly('0001-01-01')).toEqual({ year: 1, month: 1, day: 1 })
    expect(estimateTapWaterTemperature('0001-01-01')).toBeCloseTo(9.9032, 3)
    expect(parseDateOnly('9999-12-31')).toEqual({ year: 9999, month: 12, day: 31 })
    expect(estimateTapWaterTemperature('9999-12-31')).toBeCloseTo(9.9677, 3)
  })
  it('distinguishes common and leap-year February', () => {
    expect(parseDateOnly('2023-02-29')).toBeNull()
    expect(parseDateOnly('2024-02-29')).not.toBeNull()
  })
  it.each(['', '2026-2-03', '2025-02-29', '2026-04-31', '2026-01-01T00:00:00Z'])(
    'strictly rejects invalid date-only values',
    (date) => {
      expect(parseDateOnly(date)).toBeNull()
      expect(() => estimateTapWaterTemperature(date)).toThrow(RangeError)
    },
  )
  it('formats the local calendar date rather than UTC', () => {
    const fake = { getFullYear: () => 2026, getMonth: () => 0, getDate: () => 2 } as Date
    expect(formatLocalDate(fake)).toBe('2026-01-02')
  })
})
