export interface LgNavItem {
  id: string
  path: string
  label: string
  shortLabel?: string
  icon?: string
  badge?: string | number
  description?: string
  keywords?: string[]
  launchpad?: boolean
  pinDesktop?: boolean
  pinMobile?: boolean
  external?: boolean
}

export interface LgNavSection {
  id: string
  title: string
  items: LgNavItem[]
}

export interface LgResolvedNavItem extends LgNavItem { active: boolean }
export interface LgResolvedNavSection extends Omit<LgNavSection, 'items'> { items: LgResolvedNavItem[] }
export type LgNavLink = LgNavItem & { active?: boolean }

export function flattenNav<T extends { items: readonly LgNavItem[] }>(sections: readonly T[]): T['items'][number][] {
  return sections.flatMap(section => Array.from(section.items)) as T['items'][number][]
}

function pathname(path: string) {
  return (path.trim().replace(/^#(?=\/)/, '').split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/')
}

export function pathMatch(path: string, currentPath: string) {
  if (!path || !currentPath) return -1
  const base = pathname(path)
  const current = pathname(currentPath)
  return current === base || (base !== '/' && current.startsWith(`${base}/`)) ? base.length : -1
}

/** The deepest matching path wins; a parent never matches a sibling with the same prefix. */
export function resolveNavSections(sections: readonly LgNavSection[], currentPath = ''): LgResolvedNavSection[] {
  let best = -1
  let match: LgNavItem | undefined
  for (const item of flattenNav(sections)) {
    if (item.external || item.launchpad) continue
    const score = pathMatch(item.path, currentPath)
    if (score > best) {
      best = score
      match = item
    }
  }
  return sections.map(section => ({
    ...section,
    items: section.items.map(item => ({ ...item, active: item === match })),
  }))
}

export const LG_MORE_ITEM: Readonly<LgNavItem> = {
  id: 'lg-more',
  path: '',
  label: 'More',
  shortLabel: '全部',
  icon: 'apps',
  keywords: ['全部', 'more'],
  launchpad: true,
}

function buildBar(items: readonly LgNavLink[], capacity: number, pin: 'pinDesktop' | 'pinMobile'): LgResolvedNavItem[] {
  const limit = Number.isFinite(capacity) ? Math.max(0, Math.floor(capacity)) : items.length
  if (limit === 0) return []
  const routes = items.filter(item => !item.launchpad)
  const launch = items.find(item => item.launchpad)
  const hasMore = Boolean(launch) || routes.length > limit
  const ranked = [...routes.filter(item => item[pin]), ...routes.filter(item => !item[pin])]
  const picks = new Set(ranked.slice(0, limit - Number(hasMore)))
  const selected = routes.filter(item => picks.has(item)).map(item => ({ ...item, active: Boolean(item.active) }))
  if (hasMore) selected.push({
    ...LG_MORE_ITEM,
    ...launch,
    launchpad: true,
    active: Boolean(launch?.active) || routes.some(item => item.active && !picks.has(item)),
  })
  return selected
}

export const buildDesktopNav = (items: readonly LgNavLink[], maxVisible = 6) => buildBar(items, maxVisible, 'pinDesktop')
export const buildMobileDockNav = (items: readonly LgNavLink[], maxVisible = 5) => buildBar(items, maxVisible, 'pinMobile')

/** Only ordinary web/contact links or same-origin paths may become DOM links. */
export function externalNavHref(path: string): string | undefined {
  const href = path.trim()
  if (!href || /[\u0000-\u001f\u007f\\]/.test(href)) return
  if (/^(?:https?:\/\/|mailto:|tel:)/i.test(href) || /^\/(?!\/)/.test(href) || href.startsWith('#')) return href
}
