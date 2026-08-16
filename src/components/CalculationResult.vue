<script setup lang="ts">
import type { CalculationViewModel } from '@/composables/useWaterTemperatureCalculator'
defineProps<{ result: CalculationViewModel }>()
</script>
<template>
  <section class="result">
    <p class="result__label">加水量計算の結果</p>
    <p class="result__primary">
      <strong>{{ result.addedWaterMl }}</strong> mL
    </p>
    <p>
      混合後の総量：<strong>{{ result.totalVolumeMl }} mL</strong>
    </p>
    <p class="result__summary">{{ result.summary }}</p>
    <p>
      推定水温：<strong>{{ result.tapTemperature.toFixed(1) }} ℃</strong
      >（{{ result.regionName }}・地域別の季節参考モデル・実測値ではありません）
    </p>
    <p class="result__note">表示値は熱損失を含まない理論上の目安です。</p>
  </section>
</template>
