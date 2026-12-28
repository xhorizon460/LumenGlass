<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useLayer } from '../../composables/useLayer'
import { externalNavHref, type LgNavItem, type LgNavSection } from '../../navigation/navSchema'
import LgButton from '../primitives/LgButton.vue'
import LgEmptyState from '../feedback/LgEmptyState.vue'
import LgGlassModal from '../primitives/LgGlassModal.vue'
import LgIcon from '../icons/LgIcon.vue'
import { shellLabels, type LgShellLabels } from './labels'

const props = defineProps<{ modelValue: boolean; sections: readonly LgNavSection[]; dark?: boolean; crystal?: boolean; labels?: Partial<LgShellLabels> }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; navigate: [path: string]; theme: [event: MouseEvent]; clarity: [] }>()
const copy = computed(() => ({ ...shellLabels, ...props.labels }))
const { mobile } = useLayer()
const uid = useId()
const results = ref<HTMLElement>()
const query = ref('')
const selected = ref(0)
const groups = computed(() => {
  const terms = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  return props.sections.map(section => ({
    ...section,
    items: section.items.filter(item => {
      if (item.launchpad || (item.external && !externalNavHref(item.path))) return false
      const text = [section.title, item.label, item.shortLabel, item.path, item.description, ...(item.keywords ?? [])].join(' ').toLocaleLowerCase()
      return terms.every(term => text.includes(term))
    }),
  })).filter(section => section.items.length)
})
const routes = computed(() => groups.value.flatMap(section => section.items))
const optionId = (index: number) => `lg-command-${uid}-${index}`

watch(() => props.modelValue, open => { if (open) { query.value = ''; selected.value = 0 } })
watch(query, () => { selected.value = 0; if (results.value) results.value.scrollTop = 0 })
watch(routes, items => { selected.value = Math.min(selected.value, Math.max(items.length - 1, 0)) })

function choose(item?: LgNavItem) {
  if (!item) return
  if (item.external) {
    const href = externalNavHref(item.path)
    if (href) window.open(href, '_blank', 'noopener,noreferrer')
  } else emit('navigate', item.path)
  emit('update:modelValue', false)
}
function keyboard(event: KeyboardEvent) {
  const length = routes.value.length
  if (!length || event.isComposing) return
  if (event.key === 'Enter') { event.preventDefault(); choose(routes.value[selected.value]); return }
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
  event.preventDefault()
  const step = event.key === 'ArrowUp' ? -1 : 1
  selected.value = (selected.value + step + length) % length
  document.getElementById(optionId(selected.value))?.scrollIntoView?.({ block: 'nearest' })
}
</script>

<template>
  <LgGlassModal :model-value="modelValue" :title="copy.commandTitle" :close-label="copy.close" :width="680" :body-scroll="false"
    @update:model-value="emit('update:modelValue', $event)">
    <div class="lg-command-content">
      <label class="lg-command-search">
        <LgIcon name="search" :size="19" />
        <input v-model="query" type="search" role="combobox" aria-autocomplete="list"
          :data-lg-autofocus="mobile ? undefined : ''" :aria-label="copy.search" :placeholder="copy.searchPlaceholder"
          :aria-expanded="modelValue" :aria-controls="`lg-command-list-${uid}`"
          :aria-activedescendant="routes.length ? optionId(selected) : undefined" @keydown="keyboard">
        <kbd v-if="!mobile">{{ copy.keyboard }}</kbd>
      </label>
      <div class="lg-row lg-command-actions">
        <LgButton size="sm" @click="emit('theme', $event)"><LgIcon :name="dark ? 'sun' : 'moon'" :size="16" />{{ copy.theme }}</LgButton>
        <LgButton size="sm" @click="emit('clarity')"><LgIcon name="layers" :size="16" />{{ copy.clarity }} <span class="lg-mono">{{ crystal ? 'crystal' : 'ultra' }}</span></LgButton>
      </div>
      <div :id="`lg-command-list-${uid}`" ref="results" class="lg-command-results" role="listbox" :aria-label="copy.navigation">
        <div v-for="section in groups" :key="section.id" class="lg-command-group" role="group" :aria-label="section.title">
          <h3 aria-hidden="true">{{ section.title }}</h3>
          <div v-for="item in section.items" :id="optionId(routes.indexOf(item))" :key="item.id" class="lg-command-result"
            role="option" :aria-selected="routes[selected] === item" @mousedown.prevent @click="choose(item)">
            <span class="lg-command-icon"><LgIcon :name="item.icon || 'document'" :size="18" /></span>
            <span class="lg-command-result-copy"><strong>{{ item.label }}</strong><small v-if="item.description">{{ item.description }}</small></span>
            <small v-if="item.badge !== undefined">{{ item.badge }}</small>
            <LgIcon :name="item.external ? 'arrow-up-right' : 'arrow'" :size="15" />
          </div>
        </div>
      </div>
      <LgEmptyState v-if="!routes.length" icon="search" :title="copy.noResults" role="status" />
    </div>
  </LgGlassModal>
</template>

<style scoped>
.lg-command-content { min-height: 0; display: flex; flex-direction: column; gap: 12px; }
.lg-command-search { display: flex; flex: none; align-items: center; gap: 10px; padding: 7px 11px; border: 1px solid var(--lg-line-strong); border-radius: 12px; background: var(--lg-subtle); color: var(--lg-link); }
.lg-command-search:focus-within { border-color: var(--lg-blue); }
.lg-command-search input { width: 100%; min-width: 0; min-height: 32px; padding: 0; border: 0; outline: none; background: transparent; color: var(--lg-text); font-size: 16px; }
.lg-command-search input:focus-visible { outline: none; }
.lg-command-search kbd { flex: none; padding: 3px 6px; border: 1px solid var(--lg-line); border-radius: 7px; color: var(--lg-secondary); font: 11px/1.4 var(--lg-font-mono); }
.lg-command-actions { flex: none; gap: 6px; }
.lg-command-results { display: grid; min-height: 0; gap: 9px; overflow: auto; overscroll-behavior: contain; }
.lg-command-group { display: grid; gap: 4px; padding: 8px 3px; }
h3 { margin: 0 0 3px 5px; color: var(--lg-secondary); font-size: 12.5px; font-weight: 670; }
.lg-command-result { display: flex; align-items: center; gap: 10px; min-height: 49px; padding: 5px 10px; border: 1px solid var(--lg-line); border-radius: 11px; background: var(--lg-utility-bg); cursor: pointer; }
.lg-command-result:is(:hover,[aria-selected="true"]) { background: var(--lg-utility-hover); border-color: var(--lg-blue); }
.lg-command-result-copy { flex: 1; min-width: 0; display: grid; overflow-wrap: anywhere; }
.lg-command-icon { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 9px; color: var(--lg-link); background: var(--lg-subtle); }
</style>
