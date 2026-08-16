import {
  DEFAULT_REGION_ID,
  estimateTapWaterTemperature,
  isRegionId,
  parseDateOnly,
  type RegionId,
} from './tapWaterTemperature'

export type InputField =
  | 'region'
  | 'hotTemperature'
  | 'hotVolume'
  | 'targetTemperature'
  | 'calculationDate'
type NumericInputField = 'hotTemperature' | 'hotVolume' | 'targetTemperature'

export interface RawCalculationInput {
  region?: string
  hotTemperature: string
  hotVolume: string
  targetTemperature: string
  calculationDate: string
}

export interface CalculationInput {
  /** Optional for callers using the pre-region calculation API. */
  region?: RegionId
  hotTemperature: number
  hotVolume: number
  targetTemperature: number
  tapTemperature: number
}

export type ValidationErrors = Partial<Record<InputField, string[]>>
export type ValidationResult =
  | { ok: true; value: CalculationInput }
  | { ok: false; errors: ValidationErrors }

export interface CalculationResult {
  addedWaterExact: number
  totalVolumeExact: number
}

export function validateCalculationInput(raw: RawCalculationInput): ValidationResult {
  const errors: ValidationErrors = {}
  const parsed: Partial<CalculationInput> = {}

  // region is optional at the type boundary for compatibility with callers that
  // predate regional selection; an explicitly invalid value is still rejected.
  const region = raw.region === undefined ? DEFAULT_REGION_ID : raw.region.trim()
  if (!isRegionId(region)) {
    errors.region = ['地域を選択してください。']
  } else {
    parsed.region = region
  }

  for (const field of ['hotTemperature', 'targetTemperature', 'hotVolume'] as NumericInputField[]) {
    const value = raw[field].trim()
    if (!value) {
      errors[field] = ['必須項目です。数値を入力してください。']
      continue
    }
    const number = Number(value)
    if (!Number.isFinite(number)) {
      errors[field] = ['有限の数値を入力してください。']
      continue
    }
    parsed[field] = number
  }

  for (const field of ['hotTemperature', 'targetTemperature'] as const) {
    const value = parsed[field]
    if (value !== undefined && (value < 0 || value > 100)) {
      errors[field] = ['0〜100 ℃の範囲で入力してください。']
    }
  }
  if (parsed.hotVolume !== undefined && (parsed.hotVolume <= 0 || parsed.hotVolume > 10_000)) {
    errors.hotVolume = ['0より大きく10,000 mL以下で入力してください。']
  }

  if (!parseDateOnly(raw.calculationDate)) {
    errors.calculationDate = ['実在する日付を選択してください。']
  } else {
    parsed.tapTemperature = estimateTapWaterTemperature(
      raw.calculationDate,
      parsed.region ?? DEFAULT_REGION_ID,
    )
  }
  const temperaturesValid = (['hotTemperature', 'targetTemperature'] as const).every(
    (field) => parsed[field] !== undefined && !errors[field],
  )
  if (temperaturesValid) {
    if (parsed.targetTemperature! > parsed.hotTemperature!) {
      errors.targetTemperature = ['お湯より高い温度には、水の加水では到達できません。']
    }
    if (parsed.targetTemperature! <= parsed.tapTemperature!) {
      errors.targetTemperature = [
        ...(errors.targetTemperature ?? []),
        '目標温度は水の温度より高くしてください。',
      ]
    }
  }

  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: parsed as CalculationInput }
}

export function calculateWaterAddition(input: CalculationInput): CalculationResult {
  const { hotTemperature: hot, hotVolume, targetTemperature: target, tapTemperature: tap } = input
  if (
    ![hot, hotVolume, target, tap].every(Number.isFinite) ||
    hotVolume <= 0 ||
    hotVolume > 10_000 ||
    [hot, target, tap].some((value) => value < 0 || value > 100) ||
    target <= tap ||
    target > hot
  ) {
    throw new RangeError('計算の成立条件を満たしていません。')
  }
  const addedWaterExact = target === hot ? 0 : (hotVolume * (hot - target)) / (target - tap)
  const totalVolumeExact = hotVolume + addedWaterExact
  if (!Number.isFinite(addedWaterExact) || !Number.isFinite(totalVolumeExact)) {
    throw new RangeError('計算結果が扱える数値の範囲を超えています。')
  }
  return { addedWaterExact, totalVolumeExact }
}

export function roundMilliliters(value: number): number {
  if (!Number.isFinite(value) || value < 0) throw new RangeError('非負の有限値が必要です。')
  return Math.floor(value + 0.5)
}
