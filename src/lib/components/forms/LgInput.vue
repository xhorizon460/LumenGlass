<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import LgIcon from '../icons/LgIcon.vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  id?: string
  label?: string
  modelValue?: string
  placeholder?: string
  type?: string
  prefixIcon?: string
  clearable?: boolean
  clearLabel?: string
  error?: string
  hint?: string
  disabled?: boolean
}>(), { modelValue: '', type: 'text', clearLabel: 'Clear input' })
const emit = defineEmits<{ 'update:modelValue': [value: string]; clear: [] }>()
const uid = useId()
const inputId = computed(() => props.id ?? `lg-input-${uid}`)
const input = ref<HTMLInputElement>()
function clear() {
  emit('update:modelValue', '')
  emit('clear')
  input.value?.focus()
}
</script>

<template>
  <div class="lg-field">
    <label v-if="label" class="lg-label" :for="inputId">{{ label }}</label>
    <div class="lg-input-wrap" :class="{ 'has-prefix': prefixIcon || $slots.prefix, 'has-suffix': $slots.suffix || (clearable && modelValue && !disabled) }">
      <span v-if="prefixIcon || $slots.prefix" class="lg-input-prefix" aria-hidden="true"><slot name="prefix"><LgIcon v-if="prefixIcon" :name="prefixIcon" :size="17" /></slot></span>
      <input ref="input" class="lg-input" v-bind="$attrs" :id="inputId" :type="type" :value="modelValue" :placeholder="placeholder" :disabled="disabled"
        :aria-invalid="error ? true : ($attrs['aria-invalid'] as boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined)" :aria-describedby="[$attrs['aria-describedby'], error || hint ? `${inputId}-detail` : ''].filter(Boolean).join(' ') || undefined"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)">
      <div v-if="$slots.suffix || (clearable && modelValue && !disabled)" class="lg-input-actions">
        <slot name="suffix" />
        <button v-if="clearable && modelValue && !disabled" type="button" class="lg-input-clear" :aria-label="clearLabel" @click="clear"><LgIcon name="close" :size="15" /></button>
      </div>
    </div>
    <p v-if="error || hint" :id="`${inputId}-detail`" :class="error ? 'lg-error' : 'lg-hint'">{{ error || hint }}</p>
  </div>
</template>

<style scoped>
.lg-input-wrap { position: relative; display: flex; align-items: center; }
.lg-input-prefix, .lg-input-actions { position: absolute; z-index: 1; display: inline-flex; align-items: center; color: var(--lg-muted); }
.lg-input-prefix { inset-inline-start: 12px; pointer-events: none; }
.lg-input-actions { inset-inline-end: 6px; gap: 2px; }
.has-prefix input { padding-inline-start: 36px; }
.has-suffix input { padding-inline-end: var(--lg-input-suffix-pad, 42px); }
.lg-input-clear { display: grid; place-items: center; width: 30px; height: 30px; border: 0; border-radius: 50%; background: transparent; color: var(--lg-secondary); cursor: pointer; }
.lg-input-clear:hover { background: var(--lg-subtle); }
@media (max-width: 767px) { input { font-size: 16px; } }
</style>
