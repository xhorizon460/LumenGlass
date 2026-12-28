<script setup lang="ts">
import { useLayer } from '../../composables/useLayer'
import { useToast } from '../../composables/useToast'
import LgIcon from '../icons/LgIcon.vue'

withDefaults(defineProps<{ label?: string; dismissLabel?: string }>(), { label: 'Notifications', dismissLabel: 'Dismiss notification' })
const { attrs } = useLayer()
const { toasts, dismiss } = useToast()
const icons = { success: 'check', info: 'info', warning: 'warning', error: 'close' }
</script>

<template>
  <Teleport to="body">
    <div v-bind="attrs" class="lg-root lg-toast-region" role="region" :aria-label="label" data-glass-skip>
      <TransitionGroup name="lg-toast-slide" tag="ul" aria-live="polite" aria-relevant="additions">
        <li v-for="item in toasts" :key="item.id" class="lg-toast lg-panel" :data-tone="item.tone">
          <span class="lg-toast-icon"><LgIcon :name="icons[item.tone]" :size="17" /></span>
          <div><p class="lg-toast-title">{{ item.title }}</p><small v-if="item.description">{{ item.description }}</small></div>
          <button type="button" class="lg-btn lg-btn-ghost lg-btn-icon lg-btn-sm" :aria-label="dismissLabel" @click="dismiss(item.id)"><LgIcon name="close" :size="15" /></button>
        </li>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.lg-toast-region { position: fixed; top: calc(96px + env(safe-area-inset-top,0px)); inset-inline-end: max(14px,env(safe-area-inset-right,0px)); z-index: var(--lg-z-toast); width: min(350px, calc(100vw - 28px)); pointer-events: none; }
.lg-toast-region[data-viewport="mobile"] { top: calc(70px + env(safe-area-inset-top,0px)); }
ul { display: grid; gap: 8px; list-style: none; margin: 0; padding: 0; }
.lg-toast { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 10px; pointer-events: auto; }
.lg-toast-icon { display: grid; width: 30px; height: 30px; place-items: center; background: var(--lg-subtle); border-radius: 50%; color: var(--lg-link); }
[data-tone="success"] .lg-toast-icon { color: var(--lg-status-green); }
[data-tone="warning"] .lg-toast-icon { color: var(--lg-status-orange); }
[data-tone="error"] .lg-toast-icon { color: var(--lg-status-red); }
.lg-toast-slide-enter-active, .lg-toast-slide-leave-active, .lg-toast-slide-move { transition: opacity .19s ease, transform .32s var(--lg-spring-enter); }
.lg-toast-slide-enter-from, .lg-toast-slide-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
