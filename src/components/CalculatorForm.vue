<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { RawCalculationInput, ValidationErrors } from '@/domain/waterTemperature'
import { REGION_OPTIONS, type RegionProfile } from '@/domain/tapWaterTemperature'

const props = defineProps<{
  input: RawCalculationInput
  errors: ValidationErrors
  estimatedTapTemperature: number | null
  regionProfile: RegionProfile
}>()
const emit = defineEmits<{
  calculate: []
  update: [field: keyof RawCalculationInput, value: string]
}>()
const form = ref<HTMLFormElement>()
const errorCount = computed(() =>
  Object.values(props.errors).reduce((sum, messages) => sum + (messages?.length ?? 0), 0),
)

async function submit() {
  emit('calculate')
  await nextTick()
  form.value?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus()
}

const fields = [
  {
    key: 'hotTemperature',
    label: '加水前のお湯の温度',
    unit: '℃',
    min: 0,
    max: 100,
    hint: '水を加える直前のお湯の温度',
  },
  {
    key: 'hotVolume',
    label: '加水前のお湯の量',
    unit: 'mL',
    min: 0,
    max: 10000,
    hint: '水を加える前のお湯の量',
  },
  {
    key: 'targetTemperature',
    label: '目標温度',
    unit: '℃',
    min: 0,
    max: 100,
    hint: 'お茶をいれるときに目指す温度',
  },
] as const
</script>

<template>
  <form ref="form" class="form" novalidate @submit.prevent="submit">
    <div v-if="errorCount" class="error-summary" role="alert">
      入力内容に {{ errorCount }} 件の問題があります。各項目のメッセージを確認してください。
    </div>
    <div class="field region-field">
      <label for="region">地域</label>
      <select
        id="region"
        :value="input.region"
        required
        :aria-invalid="errors.region ? 'true' : undefined"
        :aria-describedby="`region-hint${errors.region ? ' region-error' : ''}`"
        @change="$emit('update', 'region', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="option in REGION_OPTIONS" :key="option.id" :value="option.id">
          {{ option.name }}
        </option>
      </select>
      <p id="region-hint" class="hint">
        水温を推定する地域を、7地域から選びます。都道府県や地点ではなく、地域別の季節参考モデルです。
      </p>
      <ul v-if="errors.region" id="region-error" class="error">
        <li v-for="error in errors.region" :key="error">{{ error }}</li>
      </ul>
    </div>
    <div class="field date-field">
      <label for="calculationDate">計算日</label>
      <input
        id="calculationDate"
        :value="input.calculationDate"
        type="date"
        required
        :aria-invalid="errors.calculationDate ? 'true' : undefined"
        :aria-describedby="`calculationDate-hint${errors.calculationDate ? ' calculationDate-error' : ''}`"
        @input="$emit('update', 'calculationDate', ($event.target as HTMLInputElement).value)"
      />
      <p id="calculationDate-hint" class="hint" aria-live="polite" aria-atomic="true">
        推定水温の目安：<strong>{{ estimatedTapTemperature?.toFixed(1) ?? '—' }} ℃</strong>（{{
          regionProfile.name
        }}・{{ regionProfile.modelName }}）
      </p>
      <ul v-if="errors.calculationDate" id="calculationDate-error" class="error">
        <li v-for="error in errors.calculationDate" :key="error">{{ error }}</li>
      </ul>
      <p class="hint">
        これは公式統計値や実測値ではなく、地域別の季節参考モデルによる水温の目安です。地域・配管などで実際の水温と異なるため、可能なら温度計で確認してください。
      </p>
      <p class="hint">
        参考資料：<a
          :href="regionProfile.referenceUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ regionProfile.referenceTitle }}</a
        >（新しいタブで開きます。月別値の直接の出典ではありません）
      </p>
    </div>
    <div class="fields">
      <div v-for="field in fields" :key="field.key" class="field">
        <label :for="field.key">{{ field.label }}</label>
        <div class="input-wrap" :class="{ invalid: errors[field.key] }">
          <input
            :id="field.key"
            :value="input[field.key]"
            @input="$emit('update', field.key, ($event.target as HTMLInputElement).value)"
            type="number"
            inputmode="decimal"
            step="any"
            :min="field.min"
            :max="field.max"
            required
            :aria-invalid="errors[field.key] ? 'true' : undefined"
            :aria-describedby="`${field.key}-hint${errors[field.key] ? ` ${field.key}-error` : ''}`"
          />
          <span>{{ field.unit }}</span>
        </div>
        <p :id="`${field.key}-hint`" class="hint">{{ field.hint }}</p>
        <ul v-if="errors[field.key]" :id="`${field.key}-error`" class="error">
          <li v-for="error in errors[field.key]" :key="error">{{ error }}</li>
        </ul>
      </div>
    </div>
    <button type="submit">加える水の量を計算</button>
  </form>
</template>
