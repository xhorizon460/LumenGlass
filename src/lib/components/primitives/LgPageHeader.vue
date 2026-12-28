<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; inlineActionsMobile?: boolean }>()
</script>

<template>
  <header class="lg-between lg-heading" :class="{ 'is-inline': inlineActionsMobile }">
    <div class="lg-row lg-heading-copy"><h1>{{ title }}</h1><p v-if="subtitle">{{ subtitle }}</p></div>
    <div v-if="$slots.actions" class="lg-row lg-heading-actions"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
.lg-heading { padding: 2px 2px 0; }
h1 { margin: 0; font-size: var(--lg-title); font-weight: 720; overflow-wrap: anywhere; }
p { margin: 0; color: var(--lg-secondary); font-size: 14.5px; }
[data-viewport="mobile"] .lg-heading-copy { align-items: flex-start; flex-direction: column; gap: 1px; }
[data-viewport="mobile"] .is-inline { flex-wrap: nowrap; }
.lg-heading-actions { flex: none; }
@media (max-width: 767px) {
  .lg-heading-copy { align-items: flex-start; flex-direction: column; gap: 1px; }
  .is-inline { flex-wrap: nowrap; }
}
</style>
