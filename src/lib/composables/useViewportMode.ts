import { computed, onMounted, onScopeDispose, readonly, ref, toValue, type MaybeRefOrGetter } from 'vue'

export type ViewportMode = 'desktop' | 'tablet' | 'mobile'
export const modeFor = (width: number): ViewportMode => width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop'

export function readViewportWidth() {
  if (typeof window === 'undefined') return 1440
  return document.documentElement.clientWidth || window.innerWidth || window.visualViewport?.width || 1440
}

export function useViewportMode(forcedViewport?: MaybeRefOrGetter<ViewportMode | undefined>) {
  const width = ref(1440)
  const viewportMode = computed(() => toValue(forcedViewport) ?? modeFor(width.value))
  const forced = computed(() => Boolean(toValue(forcedViewport)))
  const viewportWidth = computed(() => forced.value ? { mobile: 390, tablet: 900, desktop: 1280 }[viewportMode.value] : width.value)
  let visualViewport: VisualViewport | null | undefined
  const update = () => { width.value = readViewportWidth() }
  onMounted(() => {
    visualViewport = window.visualViewport
    window.addEventListener('resize', update, { passive: true })
    window.addEventListener('pageshow', update)
    visualViewport?.addEventListener('resize', update)
    update()
  })
  onScopeDispose(() => {
    window.removeEventListener('resize', update)
    window.removeEventListener('pageshow', update)
    visualViewport?.removeEventListener('resize', update)
  })
  return {
    width: readonly(width), viewportMode, viewportWidth, forced,
    isDesktop: computed(() => viewportMode.value === 'desktop'),
    isTablet: computed(() => viewportMode.value === 'tablet'),
    isMobile: computed(() => viewportMode.value === 'mobile'),
  }
}
