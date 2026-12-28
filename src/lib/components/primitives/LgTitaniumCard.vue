<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <section class="lg-titanium lg-stack">
    <header v-if="title || $slots.header" class="lg-between"><slot name="header"><h2>{{ title }}</h2></slot></header>
    <slot />
    <footer v-if="$slots.footer" class="lg-row"><slot name="footer" /></footer>
  </section>
</template>

<style scoped>
h2 { margin: 0; font-size: 17px; font-weight: 680; }
</style>
