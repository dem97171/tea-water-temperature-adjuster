<script setup lang="ts">
import CalculationResult from '@/components/CalculationResult.vue'
import CalculatorForm from '@/components/CalculatorForm.vue'
import SafetyNotice from '@/components/SafetyNotice.vue'
import { useWaterTemperatureCalculator } from '@/composables/useWaterTemperatureCalculator'
const {
  rawInput,
  errors,
  result,
  calculate,
  updateInput,
  estimatedTapTemperature,
  regionProfile,
} = useWaterTemperatureCalculator()
</script>

<template>
  <main>
    <header class="hero">
      <p class="welcome__eyebrow">加水量計算</p>
      <h1>加水で湯温調整</h1>
      <p>
        沸かしたお湯に水を加えて、お茶をいれる目標温度に近づけるための加水量を計算します。
      </p>
    </header>
    <div class="layout">
      <section class="card" aria-labelledby="form-title">
        <h2 id="form-title">計算条件を入力</h2>
        <CalculatorForm
          :input="rawInput"
          :errors="errors"
          :estimated-tap-temperature="estimatedTapTemperature"
          :region-profile="regionProfile"
          @calculate="calculate"
          @update="updateInput"
        />
      </section>
      <div class="side">
        <div class="result-status" role="status" aria-live="polite" aria-atomic="true">
          <CalculationResult v-if="result" :result="result" />
          <section v-else class="placeholder">
            計算条件を入力して「加える水の量を計算」を押してください。
          </section>
        </div>
        <SafetyNotice />
      </div>
    </div>
  </main>
</template>
