<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<{ width?: string | number; height?: string | number; rounded?: boolean | string | number; lines?: number; label?: string }>(), {
  width: '100%', height: 14, lines: 1, rounded: true,
})
const unit = (value: string | number) => typeof value === 'number' ? `${value}px` : value
const count = computed(() => Number.isFinite(props.lines) ? Math.max(1, Math.min(30, Math.floor(props.lines))) : 1)
const style = computed(() => ({
  width: unit(props.width), '--lg-skeleton-height': unit(props.height),
  '--lg-skeleton-radius': typeof props.rounded === 'boolean' ? (props.rounded ? '8px' : '0') : unit(props.rounded),
}))
</script>

<template>
  <div class="lg-skeleton" :style="style" :role="label ? 'status' : undefined" :aria-label="label" :aria-hidden="!label || undefined">
    <i v-for="line in count" :key="line" />
  </div>
</template>

<style scoped>
.lg-skeleton { display: grid; gap: 9px; max-width: 100%; }
i { display: block; min-height: var(--lg-skeleton-height); border-radius: var(--lg-skeleton-radius); background: var(--lg-subtle); }
i::after { display: block; height: var(--lg-skeleton-height); border-radius: inherit; content: ""; background: var(--lg-hover); animation: lg-skeleton-breathe 1.7s ease-in-out infinite alternate; }
i:last-child:not(:only-child) { width: 68%; }
@keyframes lg-skeleton-breathe { from { opacity: .15; } to { opacity: .85; } }
@media (prefers-reduced-motion: reduce) { i::after { animation: none; } }
</style>
