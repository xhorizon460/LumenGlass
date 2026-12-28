import { computed, getCurrentInstance, onMounted, onScopeDispose, readonly, ref } from 'vue'

export type Theme = 'light' | 'dark'
export type Clarity = 'ultra' | 'crystal'
export interface ThemeOptions { storageKey?: string; defaultTheme?: Theme; defaultClarity?: Clarity }
export interface ThemeAppearance { theme: Theme; clarity: Clarity }

const localEvent = 'lg:appearance'
const themeKeys = (key = 'lg-theme') => [key, key === 'lg-theme' ? 'lg-clarity' : `${key}-clarity`] as const
const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark'
const isClarity = (value: unknown): value is Clarity => value === 'ultra' || value === 'crystal'

function readAppearance(options: ThemeOptions): ThemeAppearance {
  const fallback = { theme: options.defaultTheme ?? 'light', clarity: options.defaultClarity ?? 'ultra' }
  if (typeof window === 'undefined') return fallback
  try {
    const [themeKey, clarityKey] = themeKeys(options.storageKey)
    const t = window.localStorage.getItem(themeKey)
    const c = window.localStorage.getItem(clarityKey)
    return { theme: isTheme(t) ? t : fallback.theme, clarity: isClarity(c) ? c : fallback.clarity }
  } catch {
    return fallback
  }
}

export function syncDocumentTheme(theme: Theme, clarity: Clarity = 'ultra') {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.dataset.theme = theme
  root.dataset.clarity = clarity
  const scheme = theme === 'dark' ? 'dark' : 'only light'
  root.style.colorScheme = scheme
  if (!document.head) return
  let meta = document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'color-scheme'
    document.head.append(meta)
  }
  meta.content = scheme
}

export function initTheme(options: ThemeOptions = {}): ThemeAppearance {
  const initial = readAppearance(options)
  syncDocumentTheme(initial.theme, initial.clarity)
  return initial
}

export function useTheme(options: ThemeOptions = {}) {
  const [themeKey, clarityKey] = themeKeys(options.storageKey)
  // Start with the document bootstrap during hydration when it is present.
  const initial = readAppearance(options)
  const theme = ref(initial.theme)
  const clarity = ref(initial.clarity)
  const isDark = computed(() => theme.value === 'dark')

  function apply(appearance: ThemeAppearance) {
    theme.value = appearance.theme
    clarity.value = appearance.clarity
    syncDocumentTheme(appearance.theme, appearance.clarity)
  }

  function persist(key: string, value: string) {
    const appearance = { theme: theme.value, clarity: clarity.value }
    apply(appearance)
    if (typeof window === 'undefined') return
    try { window.localStorage.setItem(key, value) } catch { /* Retain the in-memory choice. */ }
    window.dispatchEvent(new CustomEvent(localEvent, { detail: { themeKey, appearance } }))
  }

  function receiveStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== themeKey && event.key !== clarityKey) return
    if (event.storageArea) {
      try { if (event.storageArea !== window.localStorage) return } catch { return }
    }
    const next = readAppearance(options)
    if (event.key === themeKey && isTheme(event.newValue)) next.theme = event.newValue
    if (event.key === clarityKey && isClarity(event.newValue)) next.clarity = event.newValue
    apply(next)
  }

  function receiveLocal(event: Event) {
    const { detail } = event as CustomEvent<{ themeKey: string; appearance: ThemeAppearance }>
    if (detail?.themeKey === themeKey) apply(detail.appearance)
  }

  if (getCurrentInstance()) {
    onMounted(() => {
      apply({ theme: theme.value, clarity: clarity.value })
      window.addEventListener('storage', receiveStorage)
      window.addEventListener(localEvent, receiveLocal)
    })
    onScopeDispose(() => {
      window.removeEventListener('storage', receiveStorage)
      window.removeEventListener(localEvent, receiveLocal)
    })
  }

  function setTheme(value: Theme) { theme.value = value; persist(themeKey, value) }
  function setClarity(value: Clarity) { clarity.value = value; persist(clarityKey, value) }
  function toggleTheme() { setTheme(isDark.value ? 'light' : 'dark') }

  return { theme: readonly(theme), clarity: readonly(clarity), isDark, setTheme, setClarity, toggleTheme }
}
