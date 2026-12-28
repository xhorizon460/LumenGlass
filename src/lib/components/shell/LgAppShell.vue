<script setup lang="ts">
import { computed, nextTick, provide, ref, watch } from 'vue'
import { useTheme, type Clarity } from '../../composables/useTheme'
import { layerKey } from '../../composables/useLayer'
import { toggleThemeWithSweep } from '../../composables/useLiquidSweep'
import { useViewportMode, type ViewportMode } from '../../composables/useViewportMode'
import { useCommandShortcut } from '../../composables/useCommandShortcut'
import { hasOpenGlassModal, hasSettledGlassModal } from '../../composables/useGlassModalState'
import { useGlassRefresh } from '../../composables/useGlassRefresh'
import { buildDesktopNav, buildMobileDockNav, flattenNav, resolveNavSections, type LgNavSection } from '../../navigation/navSchema'
import LgIcon from '../icons/LgIcon.vue'
import LgButton from '../primitives/LgButton.vue'
import LgTopbar from './LgTopbar.vue'
import LgMobileTopbar from './LgMobileTopbar.vue'
import LgMobileBottomDock from './LgMobileBottomDock.vue'
import LgCommandPalette from './LgCommandPalette.vue'
import { shellLabels, type LgShellLabels } from './labels'

const props = withDefaults(defineProps<{
  brand?: string
  sections: LgNavSection[]
  currentPath?: string
  pendingPath?: string | null
  title?: string
  forcedViewport?: ViewportMode
  clarity?: Clarity
  showThemeToggle?: boolean
  showClarityToggle?: boolean
  showCommandButton?: boolean
  showMobileDock?: boolean
  maxWidth?: string
  labels?: Partial<LgShellLabels>
}>(), {
  brand: 'LumenGlass', currentPath: '', showThemeToggle: true, showClarityToggle: false,
  showCommandButton: true, showMobileDock: true, maxWidth: '1280px',
})
const emit = defineEmits<{ navigate: [path: string]; 'update:clarity': [value: Clarity] }>()
const { theme, clarity: storedClarity, isDark, setClarity, toggleTheme } = useTheme()
const actualClarity = computed(() => props.clarity ?? storedClarity.value)
const { viewportMode, viewportWidth, forced, isMobile, isTablet } = useViewportMode(() => props.forcedViewport)
provide(layerKey, { theme, clarity: actualClarity, viewportMode, forced })
const copy = computed(() => ({ ...shellLabels, ...props.labels }))
const command = ref(false)
const nav = computed(() => resolveNavSections(props.sections, props.currentPath))
const items = computed(() => flattenNav(nav.value))
const mobileItems = computed(() => buildMobileDockNav(items.value).map(localizeMore))
const desktopItems = computed(() => buildDesktopNav(items.value, isTablet.value ? 4 : viewportWidth.value < 1230 ? 5 : 6).map(localizeMore))
const dock = computed(() => isMobile.value && props.showMobileDock && mobileItems.value.length > 0)
const pageTitle = computed(() => props.title || items.value.find(item => item.active)?.label || props.brand)
const main = ref<HTMLElement>()

function localizeMore<T extends { launchpad?: boolean; path: string; label: string; shortLabel?: string }>(item: T): T {
  return item.launchpad && !item.path && item.label === 'More' ? { ...item, label: copy.value.more, shortLabel: copy.value.moreShort } : item
}
function navigate(path: string) { emit('navigate', path) }
function goHome() {
  const entry = items.value.find(item => !item.launchpad && !item.external)
  if (entry) navigate(entry.path)
}
function changeTheme(event?: MouseEvent) { toggleThemeWithSweep(toggleTheme, event) }
function changeClarity() {
  const next = actualClarity.value === 'ultra' ? 'crystal' : 'ultra'
  setClarity(next)
  emit('update:clarity', next)
}
const refresh = useGlassRefresh()
watch([theme, actualClarity, viewportMode], refresh)
watch(() => props.currentPath, async (path, previous) => {
  if (!path || path === previous) return
  await nextTick()
  if (!hasOpenGlassModal.value && document.activeElement === document.body) main.value?.focus({ preventScroll: true })
  void refresh()
})
useCommandShortcut(() => { if (!hasOpenGlassModal.value) command.value = true }, () => { command.value = false })
</script>

<template>
  <div class="lg-root lg-shell" :style="{ '--lg-max-width': maxWidth }" :data-theme="theme" :data-clarity="actualClarity"
    :data-viewport="viewportMode" :data-forced="forced || undefined" :data-modal-settled="hasSettledGlassModal || undefined">
    <div class="lg-backdrop" aria-hidden="true" data-glass-skip />
    <div class="lg-frame" :class="{ 'has-dock': dock }">
      <component :is="isMobile ? LgMobileTopbar : LgTopbar" v-bind="isMobile
        ? { title: pageTitle, brand, showCommandButton, commandLabel: copy.search }
        : { brand, items: desktopItems, pendingPath, tablet: isTablet, showCommandButton, commandLabel: copy.search, navLabel: copy.navigation }"
        @home="goHome" @navigate="navigate" @launch="command = true">
        <template v-if="$slots.brand" #brand="scope"><slot name="brand" v-bind="scope" /></template>
        <template #utilities>
          <LgButton v-if="showClarityToggle" class="lg-shell-utility" size="sm" icon-only :label="copy.clarity"
            :aria-pressed="actualClarity === 'crystal'" @click="changeClarity"><LgIcon name="layers" :size="17" /></LgButton>
          <LgButton v-if="showThemeToggle" class="lg-shell-utility" size="sm" icon-only :label="copy.theme"
            :aria-pressed="isDark" @click="changeTheme"><LgIcon :name="isDark ? 'sun' : 'moon'" :size="17" /></LgButton>
          <slot v-if="isMobile" name="mobile-actions" />
          <slot v-else name="utilities" />
        </template>
      </component>
      <main ref="main" class="lg-main lg-stack" tabindex="-1"><slot /></main>
      <footer v-if="$slots.footer" class="lg-shell-footer"><slot name="footer" /></footer>
    </div>
    <LgMobileBottomDock v-if="dock" :items="mobileItems" :pending-path="pendingPath" :label="copy.navigation" @navigate="navigate" @launch="command = true" />
    <LgCommandPalette v-model="command" :sections="sections" :dark="isDark" :crystal="actualClarity === 'crystal'" :labels="copy"
      @navigate="navigate" @theme="changeTheme" @clarity="changeClarity" />
  </div>
</template>

<style scoped>
.lg-shell { position: relative; min-height: 100dvh; background: var(--lg-wall); overflow-x: clip; }
.lg-backdrop { z-index: 0; }
.lg-frame { position: relative; z-index: 1; max-width: var(--lg-max-width); margin-inline: auto; padding: 12px 18px 38px; }
.lg-main { margin-block-start: 20px; min-width: 0; }
.lg-main:focus-visible { outline: none; }
.lg-shell-footer { margin-block-start: 24px; }
[data-viewport="tablet"] .lg-frame { padding-inline: 14px; }
[data-viewport="mobile"] .lg-frame { padding: max(8px,env(safe-area-inset-top,0px)) 10px 24px; }
[data-viewport="mobile"] .lg-main { margin-block-start: 12px; }
[data-viewport="mobile"] .lg-frame.has-dock { padding-block-end: calc(82px + env(safe-area-inset-bottom,0px)); }
[data-viewport="mobile"][data-forced] .lg-frame { max-width: min(var(--lg-max-width),390px); }
[data-viewport="tablet"][data-forced] .lg-frame { max-width: min(var(--lg-max-width),1000px); }
[data-viewport="mobile"][data-modal-settled] > :deep(.lg-bottom-dock) { visibility: hidden; }
[data-viewport="desktop"] .lg-shell-utility { --lg-btn-size: 40px; }
</style>
