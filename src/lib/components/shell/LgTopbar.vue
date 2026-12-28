<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { GlassLayer, GlassLens } from '@thegw/liquidglass-vue'
import { externalNavHref, pathMatch, type LgNavLink } from '../../navigation/navSchema'
import { useOptics } from '../../composables/useOptics'
import { useSlidingIndicator } from '../../composables/useSlidingIndicator'
import LgIcon from '../icons/LgIcon.vue'

const props = withDefaults(defineProps<{
  brand?: string; items: readonly LgNavLink[]; pendingPath?: string | null; tablet?: boolean
  showCommandButton?: boolean; commandLabel?: string; navLabel?: string
}>(), { brand: 'LumenGlass', showCommandButton: true, commandLabel: 'Find a page', navLabel: 'Main navigation' })
const emit = defineEmits<{ navigate: [path: string]; launch: []; home: [] }>()
const host = ref<HTMLElement>()
const restPill = ref<HTMLElement>()
const hover = ref<string | null>(null)
const { optical, movingOptical } = useOptics()
const optics = { bevel: 1.15, refraction: 1.25, dispersion: .18, rim: 1.25, shadow: .65, dark: { tint: .30 } }
const current = computed(() => props.items.find(item => item.active)?.id ?? null)
const shown = computed(() => {
  if (props.pendingPath) {
    let score = -1
    let nearest: string | null = null
    for (const item of props.items) {
      const match = item.external || item.launchpad ? -1 : pathMatch(item.path, props.pendingPath)
      if (match > score) { score = match; nearest = item.id }
    }
    return nearest ?? props.items.find(item => item.launchpad)?.id ?? current.value
  }
  return (props.items.some(item => item.id === hover.value) ? hover.value : null) ?? current.value
})
const indicator = useSlidingIndicator(host, shown)
watch(indicator, async () => {
  await nextTick()
  restPill.value?.dispatchEvent(new Event('glass-measure'))
  restPill.value?.dispatchEvent(new Event('glass-refresh'))
})
watch(current, () => { hover.value = null })

function choose(item: LgNavLink) {
  if (item.launchpad) emit('launch')
  else if (!item.external) emit('navigate', item.path)
}
</script>

<template>
  <header class="lg-topbar lg-lens" :class="{ 'lg-topbar-tablet': tablet }">
    <div class="lg-topbar-brand">
      <slot name="brand" :go-home="() => emit('home')">
        <button type="button" class="lg-brand-button" :aria-label="brand" @click="emit('home')">
          <LgIcon name="brand" :size="30" /><span>{{ brand }}</span>
        </button>
      </slot>
    </div>
    <nav v-if="items.length" ref="host" class="lg-topbar-nav" :class="{ 'has-indicator': indicator }" :aria-label="navLabel"
      data-glass-host @mouseleave="hover = null">
      <GlassLens v-if="movingOptical" :value="shown" orientation="horizontal" />
      <span v-if="indicator" ref="restPill" class="lg-topbar-pill lg-active" :style="indicator" :data-glass-host="optical ? '' : undefined"
        data-glass-lens-skip data-glass-skip aria-hidden="true">
        <GlassLayer v-if="optical" material="clear" backdrop=".lg-topbar" :tint=".54" :blur="4"
          :live="false" :optics="optics" :swell="false" :pull="false" />
      </span>
      <component :is="item.external && externalNavHref(item.path) && !item.launchpad ? 'a' : 'button'"
        v-for="item in items" :key="item.id" :href="item.external && !item.launchpad ? externalNavHref(item.path) : undefined"
        :type="item.external && externalNavHref(item.path) && !item.launchpad ? undefined : 'button'"
        :disabled="item.external && !item.launchpad && !externalNavHref(item.path) ? true : undefined"
        :target="item.external && !item.launchpad ? '_blank' : undefined" :rel="item.external && !item.launchpad ? 'noopener noreferrer' : undefined"
        :aria-current="item.active ? 'page' : undefined" :aria-haspopup="item.launchpad ? 'dialog' : undefined"
        :aria-label="item.label" :title="item.label" :data-option-value="item.id" data-glass-option :class="{ 'is-shown': shown === item.id }"
        @mouseenter="hover = item.id" @click="choose(item)">
        <LgIcon v-if="item.icon" :name="item.icon" :size="17" /><span>{{ tablet ? item.shortLabel || item.label : item.label }}</span>
        <small v-if="item.badge !== undefined">{{ item.badge }}</small>
      </component>
    </nav>
    <div class="lg-chrome-actions">
      <button v-if="showCommandButton" type="button" class="lg-btn lg-btn-glass lg-command-trigger"
        :aria-label="commandLabel" :title="`${commandLabel} (⌘K / Ctrl+K)`" aria-haspopup="dialog" @click="emit('launch')">
        <LgIcon name="search" :size="18" /><span>{{ commandLabel }}</span><kbd>⌘ K</kbd>
      </button>
      <slot name="utilities"><slot /></slot>
    </div>
  </header>
</template>

<style scoped>
.lg-topbar { position: sticky; top: max(10px,env(safe-area-inset-top,0px)); z-index: var(--lg-z-chrome); display: flex; align-items: center; min-height: 76px; padding: 0 20px; gap: 14px; }
.lg-topbar-brand { flex: none; padding-inline-end: 14px; border-inline-end: 1px solid var(--lg-line-strong); }
.lg-brand-button { display: flex; align-items: center; gap: 8px; padding: 0; border: 0; background: none; color: var(--lg-text); font: 720 20px/1 var(--lg-font); cursor: pointer; white-space: nowrap; }
.lg-brand-button span { max-width: 140px; overflow: hidden; text-overflow: ellipsis; }
.lg-topbar-nav { position: relative; isolation: isolate; display: flex; flex: 0 1 auto; align-items: center; min-width: 0; gap: 4px; overflow-x: auto; scrollbar-width: none; }
.lg-topbar-nav :is(button,a) {
  position: relative; z-index: 1; display: flex; flex: none; align-items: center; justify-content: center; gap: 6px;
  height: 44px; padding: 0 12px; border: 1px solid transparent; border-radius: 999px; background: transparent; color: var(--lg-secondary);
  font: 600 15px/1.2 var(--lg-font); text-decoration: none; white-space: nowrap; cursor: pointer; transition: color .12s;
}
.lg-topbar-nav :is(button,a):focus-visible { outline-offset: -2px; }
.lg-topbar-nav .is-shown { color: var(--lg-link); }
.lg-topbar-nav button:disabled { opacity: .5; cursor: not-allowed; }
.lg-topbar-nav:not(.has-indicator) .is-shown { background: var(--lg-pill-active-bg); border-color: var(--lg-pill-rim); box-shadow: var(--lg-pill-shadow); }
.lg-topbar-nav small { padding: 1px 5px; border-radius: 999px; background: var(--lg-subtle); font-size: 11px; }
.lg-topbar-pill { position: absolute; z-index: 0; inset: 0 auto auto 0; border: 1px solid var(--lg-nav-pill-border); border-radius: 999px; background-color: var(--lg-nav-pill-bg); pointer-events: none; transition: transform .44s var(--lg-spring-enter), opacity .12s ease; }
.lg-topbar-nav:is([data-glass-traveling],[data-glass-moving]) .lg-topbar-pill { opacity: 0; transition: none; }
.lg-chrome-actions { margin-inline-start: auto; flex: none; display: flex; align-items: center; gap: 7px; }
.lg-command-trigger { min-height: 44px; padding-inline: 12px; font-weight: 560; }
kbd { padding: 2px 5px; margin-inline-start: 5px; border: 1px solid var(--lg-line-strong); border-radius: 6px; font: 12px/1.3 var(--lg-font-mono); color: var(--lg-secondary); }
.lg-topbar-tablet { min-height: 66px; padding-inline: 12px; gap: 8px; }
.lg-topbar-tablet .lg-topbar-brand { padding-inline-end: 8px; }
.lg-topbar-tablet .lg-topbar-nav :is(button,a) { height: 38px; padding-inline: 9px; }
.lg-topbar-tablet :is(.lg-command-trigger span,kbd,.lg-brand-button span) { display: none; }
@media (max-width: 1090px) {
  .lg-command-trigger span, kbd { display: none; }
}
</style>
