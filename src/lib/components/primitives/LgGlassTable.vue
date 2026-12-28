<script setup lang="ts">
import { onMounted, onUpdated, ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'

withDefaults(defineProps<{ label?: string }>(), { label: 'Table' })
const scroller = ref<HTMLElement>()
const more = ref(false)
function measure() {
  const node = scroller.value
  more.value = Boolean(node && node.scrollWidth - Math.abs(node.scrollLeft) - node.clientWidth > 1)
}
useResizeObserver(scroller, measure)
onMounted(measure)
onUpdated(measure)
</script>

<template>
  <div class="lg-table" :class="{ 'has-mobile': $slots.mobile, 'has-overflow': more }">
    <div ref="scroller" class="lg-table-scroll" tabindex="0" role="region" :aria-label="label" @scroll.passive="measure"><slot /></div>
    <div v-if="$slots.mobile" class="lg-table-mobile"><slot name="mobile" /></div>
  </div>
</template>

<style scoped>
.lg-table { position: relative; min-width: 0; max-width: 100%; border-radius: inherit; overflow: hidden; }
.lg-table-scroll { overflow-x: auto; overscroll-behavior-inline: contain; }
.lg-table-scroll:focus-visible { outline-offset: -2px; }
.has-overflow::after { content: ""; position: absolute; inset-block: 0; inset-inline-end: 0; width: 18px; pointer-events: none; background: linear-gradient(90deg,transparent,var(--lg-line)); }
.lg-table-mobile { display: none; }
[data-viewport="mobile"] .has-mobile :is(.lg-table-scroll), [data-viewport="mobile"] .has-mobile::after { display: none; }
[data-viewport="mobile"] .lg-table-mobile { display: block; }
@media (max-width: 767px) {
  .has-mobile:not([data-forced] .has-mobile) .lg-table-scroll, .has-mobile:not([data-forced] .has-mobile)::after { display: none; }
  .lg-table-mobile:not([data-forced] .lg-table-mobile) { display: block; }
}
:deep(table) { width: 100%; border-spacing: 0; white-space: nowrap; text-align: start; font-size: 14px; }
:deep(th), :deep(td) { padding: 12px 16px; border-block-end: 1px solid var(--lg-line); }
:deep(th) { background: var(--lg-subtle); color: var(--lg-secondary); font-size: 13px; font-weight: 620; }
:deep(tbody tr:last-child td) { border-block-end: 0; }
:deep(tbody tr:hover) { background: var(--lg-hover); }
</style>
