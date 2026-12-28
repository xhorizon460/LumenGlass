<script setup lang="ts">
import LgIcon from '../icons/LgIcon.vue'
withDefaults(defineProps<{ icon?: string; title: string; description?: string }>(), { icon: 'folder' })
</script>

<template>
  <div class="lg-empty">
    <span class="lg-empty-icon"><LgIcon :name="icon" :size="23" /></span>
    <strong>{{ title }}</strong>
    <p v-if="description">{{ description }}</p>
    <div v-if="$slots.actions" class="lg-row"><slot name="actions" /></div>
  </div>
</template>

<style scoped>
.lg-empty { display: grid; justify-items: center; gap: 8px; padding: 25px 16px; text-align: center; }
.lg-empty-icon { display: grid; place-items: center; width: 46px; height: 46px; border: 1px solid var(--lg-line); border-radius: 15px; color: var(--lg-link); background: var(--lg-subtle); }
.lg-empty strong { font-size: 16px; font-weight: 670; }
.lg-empty p { max-width: 48ch; color: var(--lg-secondary); }
.lg-empty .lg-row { margin-top: 5px; justify-content: center; }
</style>
