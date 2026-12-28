import { nextTick } from 'vue'
import { sweepFrom, sweepPage, type SweepFrom, type SweepOptions } from '@thegw/liquidglass-vue'

export interface LiquidSweepOptions {
  source?: Element | null
  from?: SweepFrom
  colors?: SweepOptions['colors']
  tune?: SweepOptions['tune']
  work?: Promise<unknown>
  change: SweepOptions['change']
  allowInTest?: boolean
}

export function triggerLiquidSweep({ source, from = 'center', colors, tune, work, change, allowInTest }: LiquidSweepOptions): boolean {
  let ran = false
  const workDone = work?.catch(() => undefined) ?? Promise.resolve()
  function commit() {
    if (ran) return
    ran = true
    return change()
  }
  let started = false
  if (typeof window !== 'undefined' && (import.meta.env.MODE !== 'test' || allowInTest)) {
    try {
      if (!window.matchMedia?.('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce)').matches) {
        const origin = source
          ? sweepFrom(source, from)
          : { at: { x: window.innerWidth / 2, y: window.innerHeight / 2 } }
        started = sweepPage({
          ...origin,
          ...(from === 'center' ? { keep: undefined, under: null } : {}),
          from, colors, tune, work: workDone, change: commit,
        })
      }
    } catch (error) {
      if (ran) throw error
    }
  }
  if (!started && !ran) {
    if (work) void workDone.then(commit)
    else commit()
  }
  return started
}

export function toggleThemeWithSweep(toggle: () => void, eventOrElement?: Event | Element | null, options: { allowInTest?: boolean } = {}) {
  const candidate = eventOrElement && 'currentTarget' in eventOrElement ? eventOrElement.currentTarget : eventOrElement
  return triggerLiquidSweep({
    source: typeof Element !== 'undefined' && candidate instanceof Element ? candidate : null,
    tune: { gather: 0, hold: 0, strike: 0, beat: 0, snap: 0, run: 720, letGo: 220 },
    change: () => { toggle(); return nextTick() },
    colors: null,
    allowInTest: options.allowInTest,
  })
}
