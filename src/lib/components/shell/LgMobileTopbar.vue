<script setup lang="ts">
import LgIcon from '../icons/LgIcon.vue'
withDefaults(defineProps<{ title: string; brand?: string; showCommandButton?: boolean; commandLabel?: string }>(), {
  brand: 'LumenGlass', showCommandButton: true, commandLabel: 'Find a page',
})
const emit = defineEmits<{ home: []; launch: [] }>()
</script>

<template>
  <header class="lg-mobile-topbar lg-lens">
    <slot name="brand" :go-home="() => emit('home')">
      <button type="button" class="lg-btn lg-btn-icon lg-btn-ghost lg-btn-sm" :aria-label="brand" @click="emit('home')"><LgIcon name="brand" :size="26" /></button>
    </slot>
    <strong>{{ title }}</strong>
    <div class="lg-mobile-utilities">
      <button v-if="showCommandButton" type="button" class="lg-btn lg-btn-icon lg-btn-glass lg-btn-sm" aria-haspopup="dialog"
        :aria-label="commandLabel" @click="emit('launch')"><LgIcon name="search" :size="17" /></button>
      <slot name="utilities"><slot /></slot>
    </div>
  </header>
</template>

<style scoped>
.lg-mobile-topbar { position: sticky; top: max(8px,env(safe-area-inset-top,0px)); z-index: var(--lg-z-chrome); display: flex; align-items: center; gap: 7px; min-height: 54px; padding: 4px 9px; border-radius: 18px; }
strong { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; font-weight: 650; }
.lg-mobile-utilities { display: flex; align-items: center; gap: 5px; }
</style>
