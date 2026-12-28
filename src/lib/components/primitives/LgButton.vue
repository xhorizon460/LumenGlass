<script setup lang="ts">
import { computed } from 'vue'
import { GlassLayer } from '@thegw/liquidglass-vue'
import { useOptics } from '../../composables/useOptics'

const props = withDefaults(defineProps<{
  variant?: 'glass' | 'primary' | 'secondary' | 'titanium-light' | 'titanium-dark' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  label?: string
  iconOnly?: boolean
  loading?: boolean
  disabled?: boolean
}>(), { variant: 'glass', size: 'md', type: 'button' })

const { optical } = useOptics()
const useGlass = computed(() => optical.value && ['glass', 'primary', 'titanium-light', 'titanium-dark'].includes(props.variant))
</script>

<template>
  <button class="lg-btn" :class="[`lg-btn-${variant}`, `lg-btn-${size}`, { 'lg-btn-icon': iconOnly }]"
    :type="type" :title="label" :aria-label="label" :disabled="disabled || loading" :aria-busy="loading || undefined"
    :data-glass-host="useGlass ? '' : undefined">
    <GlassLayer v-if="useGlass" material="tinted" :swell="false" :pull="false" />
    <span class="lg-button-content">
      <i v-if="loading" class="lg-button-spin" aria-hidden="true" />
      <slot v-else name="icon" />
      <slot v-if="!loading || !iconOnly" />
    </span>
  </button>
</template>

<style scoped>
.lg-btn { position: relative; isolation: isolate; }
.lg-button-content { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: inherit; }
.lg-button-spin { width: 14px; height: 14px; flex: none; border: 1.5px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: lg-button-turn .7s linear infinite; }
@keyframes lg-button-turn { to { transform: rotate(1turn); } }
@media (prefers-reduced-motion: reduce) { .lg-button-spin { animation: none; } }
</style>
