<script setup lang="ts">
import { computed, useId } from 'vue'

defineOptions({ inheritAttrs: false })
type Value = string | number
interface Option { label: string; value: Value; disabled?: boolean }
const props = withDefaults(defineProps<{
  id?: string; label?: string; modelValue?: Value | null; options: readonly Option[]
  placeholder?: string; error?: string; hint?: string; disabled?: boolean
}>(), { modelValue: null })
const emit = defineEmits<{ 'update:modelValue': [value: Value | null] }>()
const uid = useId()
const field = computed(() => props.id ?? `lg-select-${uid}`)
const selected = computed({ get: () => props.modelValue, set: value => emit('update:modelValue', value) })
</script>

<template>
  <div class="lg-field">
    <label v-if="label" class="lg-label" :for="field">{{ label }}</label>
    <select v-model="selected" class="lg-select" v-bind="$attrs" :id="field" :disabled="disabled"
      :aria-invalid="error ? true : ($attrs['aria-invalid'] as boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined)"
      :aria-describedby="[$attrs['aria-describedby'], error || hint ? `${field}-detail` : ''].filter(Boolean).join(' ') || undefined">
      <option v-if="placeholder" disabled hidden :value="null">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">{{ option.label }}</option>
    </select>
    <p v-if="error || hint" :id="`${field}-detail`" :class="error ? 'lg-error' : 'lg-hint'">{{ error || hint }}</p>
  </div>
</template>

<style scoped>
@media (max-width: 767px) { select { font-size: 16px; } }
</style>
