import { computed, onMounted, onUpdated, shallowRef, type Ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'

/** Measure only when layout or selection changes; the pill travels via transform. */
export function useSlidingIndicator(host: Ref<HTMLElement | undefined>, key: Readonly<Ref<string | number | null>>) {
  const rect = shallowRef<{ x: number; y: number; w: number; h: number }>()
  const measure = () => {
    const active = key.value === null ? undefined : Array.from(host.value?.querySelectorAll<HTMLElement>('[data-option-value]') ?? [])
      .find(node => node.dataset.optionValue === String(key.value))
    if (!active || !active.offsetWidth) {
      if (rect.value) rect.value = undefined
      return
    }
    const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = active
    const last = rect.value
    if (!last || x !== last.x || y !== last.y || w !== last.w || h !== last.h) rect.value = { x, y, w, h }
  }
  onMounted(measure)
  onUpdated(measure)
  useResizeObserver(host, measure)
  return computed(() => rect.value && ({
    width: `${rect.value.w}px`,
    height: `${rect.value.h}px`,
    transform: `translate3d(${rect.value.x}px,${rect.value.y}px,0)`,
  }))
}
