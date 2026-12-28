import { computed, ref } from 'vue'

export const openGlassModalCount = ref(0)
export const settledGlassModalCount = ref(0)
export const hasOpenGlassModal = computed(() => openGlassModalCount.value > 0)
export const hasSettledGlassModal = computed(() => settledGlassModalCount.value > 0)

function track(counter: typeof openGlassModalCount) {
  counter.value++
  let active = true
  return () => {
    if (!active) return
    active = false
    counter.value = Math.max(0, counter.value - 1)
  }
}

export const registerOpenGlassModal = () => track(openGlassModalCount)
export const registerSettledGlassModal = () => track(settledGlassModalCount)
export const useGlassModalState = () => ({ hasOpenGlassModal, hasSettledGlassModal })
