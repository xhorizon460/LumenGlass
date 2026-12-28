<script setup lang="ts">
import { computed, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { GlassTabBar } from '@thegw/liquidglass-vue'
import { useOptics } from '../../composables/useOptics'
import { externalNavHref, pathMatch, type LgNavLink } from '../../navigation/navSchema'
import LgIcon from '../icons/LgIcon.vue'

const props = withDefaults(defineProps<{ items: readonly LgNavLink[]; pendingPath?: string | null; label?: string }>(), { label: 'Main navigation' })
const emit = defineEmits<{ navigate: [path: string]; launch: [] }>()
const { movingOptical } = useOptics()
const collapsed = ref(false)
let edge = 0
const options = computed(() => props.items.map(item => ({
  value: item.id, label: item.shortLabel ?? item.label, disabled: item.external && !externalNavHref(item.path),
})))
const active = computed(() => {
  const routes = props.items.filter(item => !item.launchpad && !item.external)
  if (props.pendingPath) {
    const path = props.pendingPath
    const scores = routes.map(item => ({ id: item.id, score: pathMatch(item.path, path) })).filter(item => item.score >= 0)
    return scores.sort((a, b) => b.score - a.score)[0]?.id ?? null
  }
  return routes.find(item => item.active)?.id ?? null
})
function select(id: string) {
  const entry = props.items.find(item => item.id === id)
  if (!entry) return
  if (entry.launchpad) emit('launch')
  else if (entry.external) {
    const href = externalNavHref(entry.path)
    if (href) window.open(href, '_blank', 'noopener,noreferrer')
  } else emit('navigate', entry.path)
}
useEventListener('scroll', () => {
  if (movingOptical.value) return
  const top = Math.max(0, window.scrollY)
  if (top <= 4 || edge - top >= 12) collapsed.value = false
  else if (top - edge >= 24) collapsed.value = true
  edge = collapsed.value ? Math.max(edge, top) : Math.min(edge, top)
}, { passive: true })
</script>

<template>
  <GlassTabBar v-if="movingOptical" class="lg-bottom-dock lg-optical-dock" :model-value="active" :items="options" :label="label"
    :mode="{ expanded: 'both', collapsed: 'icon' }" collapse-on-scroll :tint=".62" :blur="8" @update:model-value="select">
    <template #icon="{ index }">
      <span class="lg-dock-icon"><LgIcon :name="items[index]?.icon || 'apps'" :size="21" />
        <i v-if="items[index]?.launchpad && items[index]?.active" class="lg-dock-dot" aria-hidden="true" />
      </span>
    </template>
  </GlassTabBar>
  <nav v-else class="lg-bottom-dock lg-css-dock lg-lens" :class="{ 'is-collapsed': collapsed }" :aria-label="label">
    <button v-for="(item, index) in items" :key="item.id" type="button" :title="item.label" :aria-label="item.label"
      :disabled="options[index]?.disabled" :aria-current="item.active ? 'page' : undefined" :aria-haspopup="item.launchpad ? 'dialog' : undefined"
      :class="{ 'lg-active': active === item.id || (item.launchpad && item.active) }" @click="select(item.id)">
      <span class="lg-dock-icon"><LgIcon :name="item.icon || 'apps'" :size="21" /></span>
      <span v-if="!collapsed" class="lg-dock-label">{{ item.shortLabel || item.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.lg-bottom-dock { --bar-active: var(--lg-blue); }
.lg-optical-dock:not([data-inline]) { position: fixed; inset: auto 0 max(12px,env(safe-area-inset-bottom,0px)); z-index: var(--lg-z-dock); margin-inline: auto; width: min(calc(100% - 24px),410px); }
.lg-css-dock { position: fixed; inset: auto 0 max(12px,env(safe-area-inset-bottom,0px)); z-index: var(--lg-z-dock); display: flex; align-items: stretch; min-height: 64px; margin-inline: auto; width: min(calc(100% - 24px),410px); padding: 4px; border-radius: 999px; }
.lg-css-dock.is-collapsed { min-height: 52px; }
[data-forced] .lg-bottom-dock { max-width: 366px; }
.lg-css-dock button { display: flex; flex: 1 1 0; min-width: 0; flex-direction: column; align-items: center; justify-content: center; gap: 2px; color: var(--lg-secondary); padding: 3px; border: 1px solid transparent; border-radius: 999px; background: transparent; font: 580 11px/1.2 var(--lg-font); cursor: pointer; }
.lg-css-dock button:disabled { opacity: .5; cursor: not-allowed; }
.lg-css-dock button.lg-active { background: var(--lg-pill-active-bg); border-color: var(--lg-pill-rim); color: var(--lg-link); }
.lg-dock-icon { position: relative; display: inline-flex; }
.lg-dock-dot { position: absolute; inset: -2px -4px auto auto; width: 6px; height: 6px; border-radius: 50%; background: var(--lg-blue); }
.lg-dock-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
