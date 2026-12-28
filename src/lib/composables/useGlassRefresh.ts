import { nextTick } from 'vue'

let frame: number | undefined
let late: number | undefined

function redraw() {
  for (const host of document.querySelectorAll('[data-glass-host]')) {
    host.dispatchEvent(new Event('glass-measure'))
    host.dispatchEvent(new Event('glass-refresh'))
  }
}

/** Coalesce overlapping layout requests into one pass and a final settled pass. */
export function refreshGlassHosts() {
  if (typeof document === 'undefined') return
  if (frame === undefined) {
    const schedule = window.requestAnimationFrame?.bind(window) ?? ((fn: () => void) => window.setTimeout(fn, 0))
    frame = schedule(() => { frame = undefined; redraw() })
  }
  window.clearTimeout(late)
  late = window.setTimeout(redraw, 180)
}

export function useGlassRefresh() {
  return () => nextTick(refreshGlassHosts)
}
