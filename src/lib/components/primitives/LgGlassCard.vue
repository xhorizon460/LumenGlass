<script setup lang="ts">
withDefaults(defineProps<{ title?: string; subtitle?: string; padded?: boolean; noPadding?: boolean; hoverable?: boolean }>(), { padded: true })
</script>

<template>
  <section class="lg-surface lg-card" :class="{ 'is-hoverable': hoverable }">
    <header v-if="title || subtitle || $slots.header || $slots.actions" class="lg-between">
      <slot name="header"><div><h2 v-if="title">{{ title }}</h2><small v-if="subtitle">{{ subtitle }}</small></div></slot>
      <div v-if="$slots.actions" class="lg-row"><slot name="actions" /></div>
    </header>
    <div class="lg-card-body" :class="{ padded: padded && !noPadding }"><slot /></div>
    <footer v-if="$slots.footer"><slot name="footer" /></footer>
  </section>
</template>

<style scoped>
.lg-card { display: flex; flex-direction: column; min-width: 0; }
.lg-card-body { display: flex; flex: 1; flex-direction: column; min-width: 0; min-height: 0; }
.padded { padding: var(--lg-pad); }
header, footer { padding: var(--lg-pad); padding-block: 14px; }
header { border-block-end: 1px solid var(--lg-line); }
footer { border-block-start: 1px solid var(--lg-line); }
h2 { margin: 0; font-size: 17px; line-height: 1.3; font-weight: 680; }
.is-hoverable { transition: transform .22s var(--lg-spring-exit), box-shadow .22s ease, outline-color .22s ease; }
.is-hoverable:focus-within { outline-color: var(--lg-blue); }
@media (hover: hover) and (pointer: fine) {
  .is-hoverable:hover { transform: translateY(-2px); box-shadow: var(--lg-card-shadow), 0 12px 28px -16px #0071e350; }
}
</style>
