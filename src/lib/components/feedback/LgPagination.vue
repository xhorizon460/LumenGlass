<script setup lang="ts">
import { computed } from 'vue'
import LgIcon from '../icons/LgIcon.vue'
import LgButton from '../primitives/LgButton.vue'

const props = withDefaults(defineProps<{
  currentPage: number; totalPages: number; label?: string; previousLabel?: string; nextLabel?: string
}>(), { label: 'Pagination', previousLabel: 'Previous page', nextLabel: 'Next page' })
const emit = defineEmits<{ 'update:currentPage': [page: number]; change: [page: number] }>()
const count = computed(() => Number.isFinite(props.totalPages) ? Math.max(0, Math.floor(props.totalPages)) : 0)
const page = computed(() => Math.min(count.value || 1, Math.max(1, Math.floor(props.currentPage) || 1)))
const pages = computed(() => {
  if (count.value < 8) return Array.from({ length: count.value }, (_, i) => i + 1)
  if (page.value < 5) return [1, 2, 3, 4, 5, 'end', count.value]
  if (page.value > count.value - 4) return [1, 'start', count.value - 4, count.value - 3, count.value - 2, count.value - 1, count.value]
  return [1, 'start', page.value - 1, page.value, page.value + 1, 'end', count.value]
})
function go(value: number) {
  if (value >= 1 && value <= count.value && value !== page.value) {
    emit('update:currentPage', value)
    emit('change', value)
  }
}
</script>

<template>
  <nav v-if="count > 1" class="lg-pagination lg-row" :aria-label="label">
    <LgButton size="sm" icon-only :label="previousLabel" :disabled="page <= 1" @click="go(page - 1)"><LgIcon name="left" :size="16" /></LgButton>
    <span class="lg-page-count" aria-live="polite">{{ page }} / {{ count }}</span>
    <template v-for="entry in pages" :key="entry">
      <LgButton v-if="typeof entry === 'number'" class="lg-page-number" size="sm" :variant="entry === page ? 'primary' : 'ghost'"
        :aria-current="entry === page ? 'page' : undefined" @click="go(entry)">{{ entry }}</LgButton>
      <span v-else class="lg-page-number" aria-hidden="true">…</span>
    </template>
    <LgButton size="sm" icon-only :label="nextLabel" :disabled="page >= count" @click="go(page + 1)"><LgIcon name="right" :size="16" /></LgButton>
  </nav>
</template>

<style scoped>
.lg-pagination { justify-content: center; gap: 4px; }
.lg-page-count { display: none; color: var(--lg-secondary); padding-inline: 8px; font-variant-numeric: tabular-nums; }
[data-viewport="mobile"] .lg-page-number { display: none; }
[data-viewport="mobile"] .lg-page-count { display: inline; }
@media (max-width: 600px) { .lg-page-number { display: none; } .lg-page-count { display: inline; } }
</style>
