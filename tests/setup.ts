import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'
import { useToast } from '../src/lib/composables/useToast'

enableAutoUnmount(afterEach)

beforeEach(() => {
  window.localStorage.clear()
  document.documentElement.classList.remove('dark')
  delete document.documentElement.dataset.theme
  delete document.documentElement.dataset.clarity
  document.documentElement.style.colorScheme = ''
  document.querySelector('meta[name="color-scheme"]')?.remove()
})

afterEach(() => {
  const { toasts, dismiss } = useToast()
  toasts.value.forEach(item => dismiss(item.id))
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
