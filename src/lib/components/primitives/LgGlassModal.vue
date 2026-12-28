<script lang="ts">
const dialogStack: symbol[] = []
let previousOverflow: [string, string] | undefined

function holdScroll() {
  const html = document.documentElement.style
  const body = document.body.style
  if (!previousOverflow) previousOverflow = [html.overflow, body.overflow]
  html.overflow = body.overflow = 'hidden'
}

function releaseScroll() {
  if (dialogStack.length || !previousOverflow) return
  const [html, body] = previousOverflow
  document.documentElement.style.overflow = html
  document.body.style.overflow = body
  previousOverflow = undefined
}
</script>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useLayer } from '../../composables/useLayer'
import { registerOpenGlassModal, registerSettledGlassModal } from '../../composables/useGlassModalState'
import { refreshGlassHosts } from '../../composables/useGlassRefresh'
import LgIcon from '../icons/LgIcon.vue'

const props = withDefaults(defineProps<{
  modelValue: boolean
  title?: string
  label?: string
  closeLabel?: string
  width?: number
  bodyScroll?: boolean
  modalClass?: string
  dismissOnScrim?: boolean
}>(), { width: 560, closeLabel: 'Close', bodyScroll: true, dismissOnScrim: true })
const emit = defineEmits<{ 'update:modelValue': [open: boolean]; close: [] }>()
const { attrs, mobile } = useLayer()
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const animated = computed(() => !reducedMotion.value && import.meta.env.MODE !== 'test')
const titleId = useId()
const mounted = ref(false)
const dialog = ref<HTMLElement>()
const viewport = ref<{ height: number; top: number }>()
const viewportStyle = computed(() => viewport.value ? {
  '--lg-modal-viewport-height': `${viewport.value.height}px`,
  height: `${viewport.value.height}px`,
  top: `${viewport.value.top}px`,
  bottom: 'auto',
} : undefined)
const token = Symbol('dialog')
let openedAt = 0
let beganOnScrim = false
let releaseSettled: (() => void) | undefined
const isTop = () => dialogStack.at(-1) === token

onMounted(() => { mounted.value = true })

function close() {
  if (!props.modelValue) return
  emit('update:modelValue', false)
  emit('close')
}

function pressScrim(event: MouseEvent) {
  if (!props.dismissOnScrim || !isTop()) return
  if (event.isTrusted && (!beganOnScrim || performance.now() - openedAt < 320)) return
  close()
}

function focusableIn(panel: HTMLElement) {
  return Array.from(panel.querySelectorAll<HTMLElement>(
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [contenteditable="true"], [tabindex]',
  )).filter(element => {
    if (element.matches(':disabled') || element.tabIndex < 0 || element.closest('[hidden],[inert],[aria-hidden="true"]')) return false
    for (let node: HTMLElement | null = element; node && node !== panel; node = node.parentElement) {
      const style = window.getComputedStyle(node)
      if (style.display === 'none' || style.visibility === 'hidden') return false
    }
    return true
  })
}

function handleKey(event: KeyboardEvent) {
  const panel = dialog.value
  if (!panel || !isTop() || event.defaultPrevented || event.isComposing) return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key !== 'Tab') return
  const nodes = focusableIn(panel)
  const target = document.activeElement
  const boundary = event.shiftKey ? nodes[0] : nodes.at(-1)
  if (!nodes.length || target === boundary || !nodes.some(node => node === target)) {
    event.preventDefault()
    ;(event.shiftKey ? nodes.at(-1) ?? panel : nodes[0] ?? panel).focus({ preventScroll: true })
  }
}

function markSettled() {
  if (props.modelValue && isTop() && !releaseSettled) releaseSettled = registerSettledGlassModal()
}

watch(() => mounted.value && props.modelValue, async (open, _, onCleanup) => {
  if (!open) return
  const previous = document.activeElement as HTMLElement | null
  const releaseModal = registerOpenGlassModal()
  dialogStack.push(token)
  holdScroll()
  openedAt = performance.now()
  beganOnScrim = false
  const visual = window.visualViewport
  let frame: number | undefined
  const sync = () => {
    if (!visual) return
    const height = Math.round(visual.height)
    const top = Math.round(visual.offsetTop)
    if (viewport.value?.height !== height || viewport.value?.top !== top) viewport.value = { height, top }
  }
  const scroll = () => {
    if (frame === undefined) frame = window.requestAnimationFrame(() => { frame = undefined; sync() })
  }
  const containFocus = (event: FocusEvent) => {
    if (isTop() && dialog.value && event.target instanceof Node && !dialog.value.contains(event.target)) dialog.value.focus({ preventScroll: true })
  }
  sync()
  visual?.addEventListener('resize', sync)
  visual?.addEventListener('scroll', scroll, { passive: true })
  document.addEventListener('keydown', handleKey)
  document.addEventListener('focusin', containFocus)
  onCleanup(() => {
    const restore = isTop()
    dialogStack.splice(dialogStack.indexOf(token), 1)
    releaseModal()
    releaseSettled?.()
    releaseSettled = undefined
    releaseScroll()
    visual?.removeEventListener('resize', sync)
    visual?.removeEventListener('scroll', scroll)
    document.removeEventListener('keydown', handleKey)
    document.removeEventListener('focusin', containFocus)
    if (frame !== undefined) window.cancelAnimationFrame(frame)
    const nextTop = dialogStack.at(-1)
    if (restore && previous?.isConnected) void nextTick(() => {
      if (dialogStack.at(-1) === nextTop) previous.focus({ preventScroll: true })
    })
    if (!dialogStack.length && !animated.value) refreshGlassHosts()
  })
  await nextTick()
  if (!isTop() || !dialog.value) return
  const initial = dialog.value.querySelector<HTMLElement>('[data-lg-autofocus], [autofocus]')
  if (!initial || initial.matches(':disabled')) dialog.value.focus({ preventScroll: true })
  else initial.focus({ preventScroll: true })
  if (!animated.value) markSettled()
}, { flush: 'post' })
</script>

<template>
  <Teleport to="body">
    <Transition name="lg-modal-fade" appear :css="animated"
      :duration="animated ? (mobile ? { enter: 240, leave: 170 } : { enter: 560, leave: 180 }) : undefined"
      @after-enter="markSettled" @after-leave="!dialogStack.length && refreshGlassHosts()">
      <div v-if="modelValue" v-bind="attrs" class="lg-root lg-scrim" :style="viewportStyle" data-glass-skip
        @pointerdown="beganOnScrim = $event.target === $event.currentTarget" @click.self="pressScrim">
        <section ref="dialog" class="lg-panel lg-modal" :class="modalClass" :data-sheet="mobile ? 'bottom' : 'center'"
          :style="{ '--lg-modal-width': `${width}px` }" data-glass-snapshot-root role="dialog" aria-modal="true" tabindex="-1"
          :aria-labelledby="!label && (title || $slots.header) ? titleId : undefined"
          :aria-label="label || (!title && !$slots.header ? 'Dialog' : undefined)">
          <div v-if="mobile" class="lg-sheet-handle" aria-hidden="true" />
          <header class="lg-between">
            <div :id="titleId"><slot name="header"><h2 v-if="title">{{ title }}</h2></slot></div>
            <button class="lg-btn lg-btn-ghost lg-btn-icon lg-btn-sm" type="button" :aria-label="closeLabel" @click="close"><LgIcon name="close" :size="18" /></button>
          </header>
          <div class="lg-modal-body" :class="{ 'is-contained': !bodyScroll }"><slot :close="close" /></div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lg-scrim { position: fixed; inset: 0; z-index: var(--lg-z-dialog); display: grid; place-items: center; padding: 16px; background: #070d2142; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.lg-modal { display: flex; flex-direction: column; width: min(100%,var(--lg-modal-width)); max-height: min(90dvh, calc(var(--lg-modal-viewport-height,100dvh) - 32px)); overflow: hidden; outline: none; }
.lg-modal:focus-visible { outline: none; }
.lg-modal-body { flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: var(--lg-pad); }
.lg-modal-body.is-contained { display: flex; flex-direction: column; overflow: hidden; }
header { flex: none; border-block-end: 1px solid var(--lg-line); padding: 12px 16px; }
header button { margin-inline-start: auto; border-radius: 50%; background: var(--lg-subtle); }
h2 { margin: 0; font-size: 17px; }
.lg-sheet-handle { flex: none; margin: 8px auto 0; width: 36px; height: 4px; border-radius: 4px; background: var(--lg-line-strong); }
.lg-scrim[data-viewport="mobile"] { align-items: end; padding: 6px 6px max(6px, env(safe-area-inset-bottom,0px)); background: #070d2175; -webkit-backdrop-filter: none; backdrop-filter: none; }
.lg-modal[data-sheet="bottom"] {
  max-height: min(84dvh,calc(var(--lg-modal-viewport-height,100dvh) - 12px - env(safe-area-inset-bottom,0px)));
  border-radius: 24px 24px 18px 18px; border-color: var(--lg-line-strong);
  background: var(--lg-solid); background: color-mix(in srgb,var(--lg-solid) 95%,transparent);
  box-shadow: 0 18px 52px -20px #05091473,inset 0 1px var(--lg-rim);
  -webkit-backdrop-filter: none; backdrop-filter: none;
}
[data-viewport="mobile"][data-forced] .lg-modal { width: min(378px,100%,var(--lg-modal-width)); }
[data-viewport="mobile"] .lg-modal-body { contain: layout style; -webkit-overflow-scrolling: touch; }
[data-viewport="mobile"] .lg-modal-body :deep(:is(.lg-lens,.lg-surface,.lg-panel,.lg-btn-secondary,.lg-auth-input)) { -webkit-backdrop-filter: none; backdrop-filter: none; }
.lg-modal-fade-enter-active { transition: opacity 180ms ease-out; }
.lg-modal-fade-leave-active { transition: opacity 140ms ease-in; }
.lg-modal-fade-enter-from, .lg-modal-fade-leave-to { opacity: 0; }
.lg-modal-fade-enter-active .lg-modal { transition: opacity 180ms ease-out, transform 560ms var(--lg-spring-enter); }
.lg-modal-fade-leave-active .lg-modal { transition: opacity 140ms ease-in, transform 180ms var(--lg-spring-exit); }
.lg-modal-fade-enter-from .lg-modal { opacity: 0; transform: scale(.88); }
.lg-modal-fade-leave-to .lg-modal { opacity: 0; transform: scale(.97); }
.lg-modal-fade-enter-active .lg-modal[data-sheet="bottom"] { transition: opacity 160ms ease-out, transform 240ms cubic-bezier(.22,1,.36,1); }
.lg-modal-fade-leave-active .lg-modal[data-sheet="bottom"] { transition: opacity 130ms ease-in, transform 170ms ease-in; }
.lg-modal-fade-enter-from .lg-modal[data-sheet="bottom"] { transform: translate3d(0,26px,0); }
.lg-modal-fade-leave-to .lg-modal[data-sheet="bottom"] { transform: translate3d(0,16px,0); }
</style>
