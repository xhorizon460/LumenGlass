<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'default' | 'analytics' | 'equal'; columns?: 2 | 3 }>(), { variant: 'default', columns: 2 })
</script>

<template>
  <div class="lg-bento" :data-layout="variant" :data-columns="columns" :data-single="variant === 'default' && !$slots.rail ? true : undefined">
    <slot />
    <aside v-if="$slots.rail" class="lg-stack"><slot name="rail" /></aside>
  </div>
</template>

<style scoped>
.lg-bento { display: grid; grid-template-columns: minmax(0,1fr) minmax(290px, min(34%, 416px)); align-items: start; gap: var(--lg-gap); min-width: 0; }
.lg-bento[data-layout="analytics"] { grid-template-columns: minmax(0,1.62fr) minmax(285px,1fr); }
.lg-bento[data-layout="equal"] { grid-template-columns: repeat(2,minmax(0,1fr)); }
.lg-bento[data-layout="equal"][data-columns="3"] { grid-template-columns: repeat(3,minmax(0,1fr)); }
.lg-bento[data-single] { grid-template-columns: minmax(0,1fr); }
:is([data-viewport="tablet"],[data-viewport="mobile"]) .lg-bento:not([data-layout="equal"]),
[data-viewport="mobile"] .lg-bento[data-layout] { grid-template-columns: minmax(0,1fr); }
[data-viewport="tablet"] .lg-bento[data-layout="equal"] { grid-template-columns: repeat(2,minmax(0,1fr)); }
[data-viewport="tablet"] .lg-bento > aside { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); align-items: start; }
@media (max-width: 1023px) {
  .lg-bento:not([data-layout="equal"]):not([data-viewport="desktop"] .lg-bento) { grid-template-columns: minmax(0,1fr); }
}
@media (max-width: 767px) {
  .lg-bento[data-layout]:not([data-forced] .lg-bento) { grid-template-columns: minmax(0,1fr); }
}
</style>
