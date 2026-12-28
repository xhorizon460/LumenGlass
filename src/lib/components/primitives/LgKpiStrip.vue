<script setup lang="ts">
defineProps<{ items?: readonly { label: string; value: string | number; detail?: string }[] }>()
</script>

<template>
  <div class="lg-surface lg-kpis">
    <slot>
      <div v-for="(entry, index) in items" :key="entry.label" class="lg-kpi">
        <div class="lg-between"><span>{{ entry.label }}</span><slot name="badge" :index="index" /></div>
        <strong>{{ entry.value }}</strong>
        <slot name="detail" :index="index"><small v-if="entry.detail">{{ entry.detail }}</small></slot>
      </div>
    </slot>
  </div>
</template>

<style scoped>
.lg-kpis { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); padding-block: 17px; }
.lg-kpis > :deep(*) { min-width: 0; padding-inline: 20px; overflow-wrap: anywhere; }
.lg-kpis > :deep(* + *) { border-inline-start: 1px solid var(--lg-line); }
.lg-kpi { display: flex; flex-direction: column; gap: 7px; color: var(--lg-secondary); font-size: 14px; }
.lg-kpi strong { color: var(--lg-text); font-size: var(--lg-kpi); line-height: 1.1; font-weight: 720; font-variant-numeric: tabular-nums; }
:is([data-viewport="mobile"],[data-viewport="tablet"]) .lg-kpis { --lg-columns: 2; }
@media (max-width: 1023px) { .lg-kpis:not([data-viewport="desktop"] .lg-kpis) { --lg-columns: 2; } }
.lg-kpis { grid-template-columns: repeat(var(--lg-columns,4), minmax(0,1fr)); }
:is([data-viewport="mobile"],[data-viewport="tablet"]) .lg-kpis > :deep(*) { padding-inline: 12px; }
.lg-kpis > :deep(:nth-child(n+3)) { padding-block-start: var(--lg-kpi-row-space,0); }
</style>
