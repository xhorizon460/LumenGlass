<script setup lang="ts" generic="T extends string | number">
import { computed, ref } from 'vue'
import { GlassLens } from '@thegw/liquidglass-vue'
import { useOptics } from '../../composables/useOptics'
import { useSlidingIndicator } from '../../composables/useSlidingIndicator'
import type { LgSegmentedOption } from './segmentedOption'

const props = defineProps<{ modelValue: T; options: readonly LgSegmentedOption<T>[]; label?: string; role?: 'group' | 'tablist'; buttonRole?: 'tab' }>()
const emit = defineEmits<{ 'update:modelValue': [value: T] }>()
const host = ref<HTMLElement>()
const selected = computed(() => props.options.find(option => option.value === props.modelValue && !option.disabled))
const tab = computed(() => selected.value ?? props.options.find(option => !option.disabled))
const isTablist = computed(() => props.role === 'tablist' || props.buttonRole === 'tab')
const indicator = useSlidingIndicator(host, computed(() => selected.value?.value ?? null))
const { movingOptical } = useOptics()

function keypress(event: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || event.isComposing || !host.value) return
  const buttons = Array.from(host.value.querySelectorAll<HTMLButtonElement>('button[data-glass-option]:not(:disabled)'))
  const current = buttons.indexOf(event.target as HTMLButtonElement)
  if (!buttons.length || current < 0) return
  event.preventDefault()
  const rtl = getComputedStyle(host.value).direction === 'rtl' ? -1 : 1
  const step = (event.key === 'ArrowLeft' ? -1 : 1) * rtl
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + step + buttons.length) % buttons.length
  buttons[index].focus()
  buttons[index].click()
}
</script>

<template>
  <div ref="host" class="lg-segment" :class="{ 'has-indicator': indicator }" :role="isTablist ? 'tablist' : 'group'" :aria-label="label" data-glass-host @keydown="keypress">
    <GlassLens v-if="movingOptical" :value="selected?.value ?? null" orientation="horizontal" />
    <span v-if="indicator" aria-hidden="true" class="lg-segment-marker lg-active" data-glass-lens-skip data-glass-skip :style="indicator" />
    <button v-for="option in options" :id="option.id" :key="option.value" type="button" data-glass-option
      :data-option-value="String(option.value)" :disabled="option.disabled" :role="isTablist ? 'tab' : undefined"
      :class="{ 'is-selected': option.value === selected?.value }" :aria-controls="option.ariaControls"
      :aria-selected="isTablist ? modelValue === option.value : undefined"
      :aria-pressed="isTablist ? undefined : modelValue === option.value"
      :tabindex="isTablist ? (option.value === tab?.value ? 0 : -1) : undefined"
      @click="emit('update:modelValue', option.value)">
      <span class="lg-segment-label">
        <slot name="option" :option="option" :active="modelValue === option.value">{{ option.label }}</slot>
        <small v-if="option.badge !== undefined">{{ option.badge }}</small>
      </span>
    </button>
  </div>
</template>

<style scoped>
.lg-segment {
  position: relative; isolation: isolate; display: inline-flex; align-self: start; max-width: 100%;
  overflow-x: auto; scrollbar-width: none; padding: 3px; border: 1px solid var(--lg-line); border-radius: 12px; background: var(--lg-subtle);
}
.lg-segment-marker { position: absolute; z-index: 0; top: 0; left: 0; border: 1px solid var(--lg-pill-rim); border-radius: 9px; pointer-events: none; transition: transform .42s var(--lg-spring-enter), opacity .12s ease; }
.lg-segment:is([data-glass-traveling],[data-glass-moving]) .lg-segment-marker { opacity: 0; transition: none; }
button { position: relative; z-index: 1; flex: 1 0 auto; padding: 5px 13px; border: 1px solid transparent; border-radius: 9px; color: var(--lg-secondary); background: transparent; font: 560 13.5px/1.4 var(--lg-font); white-space: nowrap; cursor: pointer; }
button:focus-visible { outline-offset: -2px; }
button:disabled { opacity: .5; cursor: not-allowed; }
.is-selected { color: var(--lg-text); }
.lg-segment:not(.has-indicator) .is-selected { background: var(--lg-pill-active-bg); border-color: var(--lg-pill-rim); }
.lg-segment-label { display: inline-flex; align-items: center; gap: 5px; }
small { padding-inline: 5px; background: var(--lg-subtle); border-radius: 99px; font-size: .8em; }
[data-viewport="mobile"] button { padding-inline: 9px; font-size: 12.5px; }
@media (max-width: 639px) { button { padding-inline: 9px; font-size: 12.5px; } }
</style>
