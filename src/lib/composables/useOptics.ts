import { computed, onMounted, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'

let hasWebGL: boolean | undefined

function canRenderGlass() {
  if (import.meta.env.MODE === 'test' || typeof window.WebGL2RenderingContext === 'undefined') return false
  if (hasWebGL !== undefined) return hasWebGL
  try {
    const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    hasWebGL = Boolean(probe)
    probe?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    hasWebGL = false
  }
  return hasWebGL
}

/** The CSS layer is always present, including on the server and before hydration. */
export function useOptics() {
  const usable = ref(false)
  const reducedTransparency = useMediaQuery('(prefers-reduced-transparency: reduce)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  onMounted(() => { usable.value = canRenderGlass() })
  return {
    optical: computed(() => usable.value && !reducedTransparency.value),
    movingOptical: computed(() => usable.value && !reducedTransparency.value && !reducedMotion.value),
    reducedMotion,
  }
}
