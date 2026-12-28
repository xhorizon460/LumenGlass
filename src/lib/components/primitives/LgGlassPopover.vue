<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { GlassMenu, GlassMenuContent, GlassMenuTrigger } from '@thegw/liquidglass-vue'
import { useLayer } from '../../composables/useLayer'
import { useOptics } from '../../composables/useOptics'
import LgGlassModal from './LgGlassModal.vue'

const props = withDefaults(defineProps<{ label: string; width?: number; circle?: boolean }>(), { width: 296 })
const { attrs, mobile } = useLayer()
const { movingOptical } = useOptics()
const id = useId()
const open = ref(false)
const trigger = ref<HTMLButtonElement>()
const panel = ref<HTMLElement>()
const placement = ref({ left: '8px', top: '8px' })
const fallbackOpen = computed(() => open.value && !mobile.value && !movingOptical.value)
const triggerClass = computed(() => ['lg-btn', 'lg-btn-glass', 'lg-popover-trigger', { 'is-circle': props.circle }])

function place() {
  if (!fallbackOpen.value || !trigger.value || !panel.value) return
  const anchor = trigger.value.getBoundingClientRect()
  const w = panel.value.offsetWidth
  const h = panel.value.offsetHeight
  const left = Math.max(8, Math.min(anchor.right - w, window.innerWidth - w - 8))
  const below = anchor.bottom + 8
  const top = below + h <= window.innerHeight - 8 ? below : Math.max(8, anchor.top - h - 8)
  placement.value = { left: `${left}px`, top: `${top}px` }
}
function close(restore = false) {
  open.value = false
  if (restore) void nextTick(() => trigger.value?.focus({ preventScroll: true }))
}
function dismissOutside(event: Event) {
  if (!fallbackOpen.value || !(event.target instanceof Node)) return
  if (!panel.value?.contains(event.target) && !trigger.value?.contains(event.target)) close()
}

watch(fallbackOpen, async enabled => {
  if (!enabled) return
  await nextTick()
  place()
  panel.value?.focus({ preventScroll: true })
})
useResizeObserver(panel, place)
useEventListener('resize', place)
useEventListener('scroll', place, { capture: true, passive: true })
useEventListener('pointerdown', dismissOutside, true)
useEventListener('focusin', dismissOutside)
useEventListener('keydown', (event: KeyboardEvent) => {
  if (fallbackOpen.value && event.key === 'Escape' && !event.defaultPrevented) {
    event.preventDefault()
    close(true)
  }
})
</script>

<template>
  <GlassMenu v-if="!mobile && movingOptical" v-model:open="open" mode="dropdown">
    <GlassMenuTrigger as-child>
      <button ref="trigger" type="button" :class="triggerClass" :aria-label="label" :title="label">
        <slot name="trigger" :open="open">{{ label }}</slot>
      </button>
    </GlassMenuTrigger>
    <GlassMenuContent side="bottom" align="end" :side-offset="8" :aria-label="label" class="lg-optical-popover" :style="{ width: `${width}px` }">
      <div v-bind="attrs" class="lg-root lg-popover-content" data-glass-item><slot :close="() => close(true)" /></div>
    </GlassMenuContent>
  </GlassMenu>
  <template v-else>
    <button ref="trigger" type="button" :class="triggerClass" :aria-label="label" :title="label"
      :aria-expanded="open" :aria-controls="open ? id : undefined" aria-haspopup="dialog" @click="open = !open">
      <slot name="trigger" :open="open">{{ label }}</slot>
    </button>
    <LgGlassModal v-if="mobile" v-model="open" :title="label"><div :id="id"><slot :close="() => close(true)" /></div></LgGlassModal>
    <Teleport v-else to="body">
      <div v-if="open" v-bind="attrs" class="lg-root">
        <div :id="id" ref="panel" class="lg-css-popover lg-panel" :style="{ ...placement, width: `${width}px` }"
          role="dialog" :aria-label="label" tabindex="-1" data-glass-skip>
          <slot :close="() => close(true)" />
        </div>
      </div>
    </Teleport>
  </template>
</template>

<style scoped>
.lg-popover-trigger.is-circle { width: var(--lg-btn-size); padding: 0; border-radius: 50%; }
.lg-css-popover, .lg-optical-popover { max-width: calc(100vw - 16px); max-height: calc(100dvh - 16px); }
.lg-css-popover { position: fixed; z-index: var(--lg-z-popover); overflow: auto; padding: 16px; border-radius: 20px; }
.lg-css-popover:focus-visible { outline: none; }
.lg-optical-popover { padding: 16px !important; border-radius: 20px !important; }
.lg-optical-popover[data-glass-popup] { --glass-items: 0; --glass-gap: .06; --glass-fade: .22; }
.lg-popover-content { max-height: calc(100dvh - 48px); overflow: auto; color: var(--lg-text); }
</style>
