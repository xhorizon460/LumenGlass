import { computed, inject, onMounted, onScopeDispose, ref, type InjectionKey, type Ref } from 'vue'
import type { Clarity, Theme } from './useTheme'
import { useViewportMode, type ViewportMode } from './useViewportMode'

export interface LayerContext {
  theme: Readonly<Ref<Theme>>
  clarity: Readonly<Ref<Clarity>>
  viewportMode: Readonly<Ref<ViewportMode>>
  forced: Readonly<Ref<boolean>>
}
export const layerKey: InjectionKey<LayerContext> = Symbol('lg-layer')

function useDocumentLayer(): LayerContext {
  const theme = ref<Theme>('light')
  const clarity = ref<Clarity>('ultra')
  const { viewportMode, forced } = useViewportMode()
  let observer: MutationObserver | undefined
  onMounted(() => {
    const root = document.documentElement
    const sync = () => {
      theme.value = root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && root.classList.contains('dark')) ? 'dark' : 'light'
      clarity.value = root.dataset.clarity === 'crystal' ? 'crystal' : 'ultra'
    }
    sync()
    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(sync)
      observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-clarity'] })
    }
  })
  onScopeDispose(() => observer?.disconnect())
  return { theme, clarity, viewportMode, forced }
}

export function useLayer() {
  const context = inject(layerKey, null) ?? useDocumentLayer()
  return {
    ...context,
    mobile: computed(() => context.viewportMode.value === 'mobile'),
    attrs: computed(() => ({
      'data-theme': context.theme.value,
      'data-clarity': context.clarity.value,
      'data-viewport': context.viewportMode.value,
      'data-forced': context.forced.value || undefined,
    })),
  }
}
