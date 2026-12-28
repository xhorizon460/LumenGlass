<script setup lang="ts">
import { computed, useId } from 'vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  id?: string; label?: string; modelValue?: string; rows?: number; maxLength?: number
  error?: string; hint?: string; placeholder?: string; disabled?: boolean
}>(), { modelValue: '', rows: 4 })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const uid = useId()
const field = computed(() => props.id ?? `lg-textarea-${uid}`)
</script>

<template>
  <div class="lg-field">
    <label v-if="label" class="lg-label" :for="field">{{ label }}</label>
    <textarea class="lg-textarea" v-bind="$attrs" :id="field" :value="modelValue" :rows="rows" :maxlength="maxLength" :placeholder="placeholder" :disabled="disabled"
      :aria-invalid="error ? true : ($attrs['aria-invalid'] as boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined)"
      :aria-describedby="[$attrs['aria-describedby'], error || hint ? `${field}-detail` : '', maxLength === undefined ? '' : `${field}-count`].filter(Boolean).join(' ') || undefined"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)" />
    <div v-if="error || hint || maxLength !== undefined" class="lg-between">
      <p v-if="error || hint" :id="`${field}-detail`" :class="error ? 'lg-error' : 'lg-hint'">{{ error || hint }}</p>
      <span v-if="maxLength !== undefined" :id="`${field}-count`" class="lg-hint lg-counter">{{ modelValue.length }} / {{ maxLength }}</span>
    </div>
  </div>
</template>

<style scoped>
.lg-counter { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
@media (max-width: 767px) { textarea { font-size: 16px; } }
</style>
