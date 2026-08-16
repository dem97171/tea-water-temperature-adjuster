import { computed, reactive, ref, watch } from 'vue'
import {
  DEFAULT_REGION_ID,
  type RegionProfile,
  getRegionProfile,
  type RegionId,
  estimateTapWaterTemperature,
  formatLocalDate,
} from '@/domain/tapWaterTemperature'
import {
  calculateWaterAddition,
  roundMilliliters,
  validateCalculationInput,
  type RawCalculationInput,
  type ValidationErrors,
} from '@/domain/waterTemperature'

export interface CalculationViewModel {
  addedWaterMl: number
  totalVolumeMl: number
  summary: string
  tapTemperature: number
  region: RegionId
  regionName: string
  modelName: string
}

export function useWaterTemperatureCalculator() {
  const rawInput = reactive<RawCalculationInput>({
    region: DEFAULT_REGION_ID,
    hotTemperature: '99',
    hotVolume: '800',
    targetTemperature: '78',
    calculationDate: formatLocalDate(),
  })
  const errors = ref<ValidationErrors>({})
  const result = ref<CalculationViewModel | null>(null)

  watch(rawInput, () => {
    result.value = null
  })

  function calculate() {
    const validation = validateCalculationInput(rawInput)
    if (!validation.ok) {
      errors.value = validation.errors
      result.value = null
      return
    }
    errors.value = {}
    let exact
    try {
      exact = calculateWaterAddition(validation.value)
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      errors.value = {
        targetTemperature: [
          'この条件では加水量が大きすぎて計算できません。目標温度と水温の差を広げてください。',
        ],
      }
      result.value = null
      return
    }
    const value = validation.value
    result.value = {
      addedWaterMl: roundMilliliters(exact.addedWaterExact),
      totalVolumeMl: roundMilliliters(exact.totalVolumeExact),
      tapTemperature: value.tapTemperature,
      region: value.region ?? DEFAULT_REGION_ID,
      regionName: getRegionProfile(value.region).name,
      modelName: getRegionProfile(value.region).modelName,
      summary: `${value.hotTemperature} ℃・${value.hotVolume} mL → ${value.targetTemperature} ℃（${rawInput.calculationDate}、推定水温 ${value.tapTemperature.toFixed(1)} ℃）`,
    }
  }
  function updateInput(field: keyof RawCalculationInput, value: string) {
    rawInput[field] = value
  }
  const regionProfile = computed<RegionProfile>(() => getRegionProfile(rawInput.region))
  const estimatedTapTemperature = computed(() => {
    try {
      return estimateTapWaterTemperature(rawInput.calculationDate, regionProfile.value.id)
    } catch {
      return null
    }
  })
  return {
    rawInput,
    errors,
    result,
    calculate,
    updateInput,
    estimatedTapTemperature,
    regionProfile,
  }
}
