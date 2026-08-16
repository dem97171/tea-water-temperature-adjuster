import { describe, expect, it } from 'vitest'
import {
  calculateWaterAddition,
  roundMilliliters,
  validateCalculationInput,
} from '../waterTemperature'
const raw = (
  hotTemperature = '100',
  hotVolume = '300',
  targetTemperature = '85',
  calculationDate = '2026-10-15',
) => ({ hotTemperature, hotVolume, targetTemperature, calculationDate })
describe('water temperature domain', () => {
  it.each([
    [100, 300, 85, 20, 69.230769, 69, 369],
    [100, 300, 75, 20, 136.363636, 136, 436],
    [95, 500, 95, 15, 0, 0, 500],
  ])('calculates valid mixtures', (hot, volume, target, tap, exact, added, total) => {
    const result = calculateWaterAddition({
      hotTemperature: hot,
      hotVolume: volume,
      targetTemperature: target,
      tapTemperature: tap,
    })
    expect(result.addedWaterExact).toBeCloseTo(exact)
    expect(roundMilliliters(result.addedWaterExact)).toBe(added)
    expect(roundMilliliters(result.totalVolumeExact)).toBe(total)
  })
  it.each([
    [raw('90', '300', '95'), 'targetTemperature'],
    [raw('100', '300', '20'), 'targetTemperature'],
    [raw('100', '0', '85'), 'hotVolume'],
    [raw('', '300', '85'), 'hotTemperature'],
    [raw('Infinity', '300', '85'), 'hotTemperature'],
    [raw('101', '300', '85'), 'hotTemperature'],
    [raw('100', '300', '85', '2025-02-29'), 'calculationDate'],
  ])('rejects invalid input', (input, field) => {
    const result = validateCalculationInput(input)
    expect(result.ok).toBe(false)
    expect(result).toHaveProperty(`errors.${field}`)
  })
  it.each([raw('100', '1', '21'), raw('100', '10000', '100')])(
    'accepts temperature and volume boundaries',
    (input) => expect(validateCalculationInput(input).ok).toBe(true),
  )
  it('accepts decimals and boundaries', () =>
    expect(validateCalculationInput(raw('100', '10000', '85.5')).ok).toBe(true))
  it('uses the selected region while keeping the mixture calculation contract', () => {
    const result = validateCalculationInput({ ...raw('100', '300', '85', '2026-08-15'), region: 'okinawa' })
    expect(result).toMatchObject({ ok: true })
    expect(result.ok ? result.value.tapTemperature : null).toBe(30)
  })
  it('rejects an unknown region instead of silently selecting a profile', () => {
    const result = validateCalculationInput({ ...raw(), region: 'unknown' })
    expect(result).toMatchObject({ ok: false, errors: { region: expect.any(Array) } })
  })
  it('rounds half upward and rejects invalid values', () => {
    expect(roundMilliliters(69.5)).toBe(70)
    expect(roundMilliliters(0.5)).toBe(1)
    expect(roundMilliliters(1.7)).toBe(2)
    expect(() => roundMilliliters(-1)).toThrow(RangeError)
    expect(() => roundMilliliters(Infinity)).toThrow(RangeError)
  })
  it('rejects overflow from an extremely small positive denominator', () => {
    expect(() =>
      calculateWaterAddition({
        hotTemperature: 100,
        hotVolume: 10000,
        targetTemperature: Number.MIN_VALUE,
        tapTemperature: 0,
      }),
    ).toThrow('数値の範囲を超えています')
  })
  it('defensively rejects invalid calculation input', () =>
    expect(() =>
      calculateWaterAddition({
        hotTemperature: 90,
        hotVolume: 300,
        targetTemperature: 95,
        tapTemperature: 20,
      }),
    ).toThrow(RangeError))
})
