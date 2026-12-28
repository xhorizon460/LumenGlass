import { useEventListener } from '@vueuse/core'

export function useCommandShortcut(open: () => void, escape: () => void, enabled = () => true) {
  return useEventListener('keydown', (event: KeyboardEvent) => {
    if (!enabled() || event.defaultPrevented || event.isComposing || event.repeat) return
    if (event.key === 'Escape') return escape()
    if (event.altKey || event.shiftKey || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
    const node = event.target
    if (node instanceof HTMLElement && (node.isContentEditable || node.closest('input, select, textarea, [contenteditable="true"], [contenteditable=""]'))) return
    event.preventDefault()
    open()
  })
}
