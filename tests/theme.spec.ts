import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { initTheme, syncDocumentTheme, useTheme, type ThemeOptions } from '../src/lib/composables/useTheme'
import { triggerLiquidSweep, toggleThemeWithSweep } from '../src/lib/composables/useLiquidSweep'
import { modeFor, useViewportMode, type ViewportMode } from '../src/lib/composables/useViewportMode'

function setupTheme(options?: ThemeOptions) {
  let state!: ReturnType<typeof useTheme>
  const wrapper = mount(defineComponent({
    setup() { state = useTheme(options); return () => h('div', `${state.theme.value}:${state.clarity.value}`) },
  }))
  return { wrapper, state }
}

describe('appearance', () => {
  it('bootstraps valid saved values and native color scheme before mounting', () => {
    localStorage.setItem('lg-theme', 'dark')
    localStorage.setItem('lg-clarity', 'crystal')
    expect(initTheme()).toEqual({ theme: 'dark', clarity: 'crystal' })
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.dataset.clarity).toBe('crystal')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark')
    syncDocumentTheme('light', 'ultra')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('keeps custom storage separate and updates another consumer in the same document', async () => {
    const a = setupTheme({ storageKey: 'site-ui', defaultClarity: 'crystal' })
    const b = setupTheme({ storageKey: 'site-ui', defaultClarity: 'crystal' })
    a.state.toggleTheme()
    a.state.setClarity('ultra')
    await nextTick()
    expect(localStorage.getItem('site-ui')).toBe('dark')
    expect(localStorage.getItem('site-ui-clarity')).toBe('ultra')
    expect(localStorage.getItem('lg-theme')).toBeNull()
    expect(b.wrapper.text()).toBe('dark:ultra')
  })

  it('responds to changes and clears from another tab; rejects unrelated and invalid values', async () => {
    const { state } = setupTheme({ defaultTheme: 'dark', defaultClarity: 'ultra' })
    const send = (key: string | null, newValue: string | null) => window.dispatchEvent(new StorageEvent('storage', { key, newValue, storageArea: localStorage }))
    localStorage.setItem('lg-theme', 'light')
    send('lg-theme', 'light')
    localStorage.setItem('lg-clarity', 'crystal')
    send('lg-clarity', 'crystal')
    send('unrelated', 'dark')
    await nextTick()
    expect(state.theme.value).toBe('light')
    expect(state.clarity.value).toBe('crystal')
    localStorage.setItem('lg-theme', 'invalid')
    send('lg-theme', 'invalid')
    expect(state.theme.value).toBe('dark')
    localStorage.clear()
    send(null, null)
    expect(state.clarity.value).toBe('ultra')
  })

  it('keeps an in-memory choice when local storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('Denied') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Denied') })
    const { state } = setupTheme({ defaultTheme: 'dark' })
    state.setTheme('light')
    state.setClarity('crystal')
    expect(state.theme.value).toBe('light')
    expect(document.documentElement.dataset.clarity).toBe('crystal')
  })

  it('commits the theme change once in the test and reduced-motion fallbacks', async () => {
    const toggle = vi.fn()
    expect(toggleThemeWithSweep(toggle)).toBe(false)
    expect(toggle).toHaveBeenCalledOnce()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const change = vi.fn()
    expect(triggerLiquidSweep({ change, allowInTest: true, work: Promise.resolve() })).toBe(false)
    await Promise.resolve()
    await Promise.resolve()
    expect(change).toHaveBeenCalledOnce()
  })
})

it('uses the specified 768 and 1024 breakpoints and honors live viewport overrides', async () => {
  expect([767, 768, 1023, 1024].map(modeFor)).toEqual(['mobile', 'tablet', 'tablet', 'desktop'])
  const forced = ref<ViewportMode>()
  let viewport!: ReturnType<typeof useViewportMode>
  const original = window.innerWidth
  mount(defineComponent({
    setup() { viewport = useViewportMode(forced); return () => h('div', viewport.viewportMode.value) },
  }))
  window.innerWidth = 900
  window.dispatchEvent(new Event('resize'))
  await nextTick()
  expect(viewport.viewportMode.value).toBe('tablet')
  forced.value = 'mobile'
  expect(viewport.viewportMode.value).toBe('mobile')
  expect(viewport.viewportWidth.value).toBe(390)
  window.innerWidth = original
})
