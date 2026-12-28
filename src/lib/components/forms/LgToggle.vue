<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ modelValue: boolean; label: string; description?: string; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
const descriptionId = `lg-toggle-${useId()}`
</script>

<template>
  <div class="lg-toggle-row">
    <button type="button" class="lg-toggle" role="switch" :aria-checked="modelValue"
      :aria-describedby="description ? descriptionId : undefined" :disabled="disabled" @click="emit('update:modelValue', !modelValue)">
      <span>{{ label }}</span>
      <i class="track" aria-hidden="true"><i class="thumb" /></i>
    </button>
    <p v-if="description" :id="descriptionId" class="lg-hint">{{ description }}</p>
  </div>
</template>

<style scoped>
.lg-toggle-row { min-width: 0; }
.lg-toggle { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 36px; width: 100%; padding: 0; border: 0; background: none; color: var(--lg-text); font: 620 14px/1.4 var(--lg-font); text-align: start; cursor: pointer; }
.lg-toggle:disabled { opacity: .55; cursor: not-allowed; }
.track { position: relative; width: 46px; height: 26px; flex: none; border: 1px solid var(--lg-line-strong); border-radius: 999px; background: var(--lg-subtle); transition: background-color .2s; }
.thumb { position: absolute; inset-block-start: 2px; inset-inline-start: 2px; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 2px 6px #10182335, inset 0 1px white; transition: transform .36s var(--lg-spring-enter); }
[aria-checked="true"] .track { background: var(--lg-primary-fill); }
[aria-checked="true"] .thumb { transform: translateX(20px); }
[dir="rtl"] [aria-checked="true"] .thumb { transform: translateX(-20px); }
@media (pointer: coarse) { .lg-toggle { min-height: 44px; } }
</style>
