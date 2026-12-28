import { describe, expect, it } from 'vitest'
import { buildDesktopNav, buildMobileDockNav, externalNavHref, flattenNav, resolveNavSections, type LgNavSection } from '../src/lib/navigation/navSchema'

const sections: LgNavSection[] = [
  { id: 'main', title: 'Main', items: [
    { id: 'home', path: '/', label: 'Home' },
    { id: 'read', path: '/read', label: 'Read', pinMobile: true },
    { id: 'article', path: '/read/feature', label: 'Feature' },
  ] },
  { id: 'extra', title: 'Extra', items: [
    { id: 'forum', path: '/forum', label: 'Forum', pinDesktop: true },
    { id: 'docs', path: 'https://example.com', label: 'Docs', external: true },
  ] },
]

describe('navigation', () => {
  it('selects the deepest path once and never matches a sibling prefix', () => {
    expect(flattenNav(resolveNavSections(sections, '#/read/feature/chapter/?line=10')).filter(item => item.active).map(item => item.id)).toEqual(['article'])
    expect(flattenNav(resolveNavSections(sections, '/reader')).some(item => item.active)).toBe(false)
    expect(flattenNav(resolveNavSections(sections, '/?tab=all'))[0].active).toBe(true)
    expect(flattenNav(resolveNavSections(sections, 'https://example.com')).some(item => item.active)).toBe(false)
    expect(sections[0].items[2]).not.toHaveProperty('active')
  })

  it('reserves capacity for one launcher, respects pins, and marks a hidden current page', () => {
    const items = flattenNav(resolveNavSections(sections, '/read/feature'))
    const desktop = buildDesktopNav(items, 3)
    expect(desktop.map(item => item.id)).toEqual(['home', 'forum', 'lg-more'])
    expect(desktop[2]).toMatchObject({ launchpad: true, active: true, label: 'More', shortLabel: '全部' })
    expect(buildMobileDockNav(items, 2).map(item => item.id)).toEqual(['read', 'lg-more'])
    expect(buildMobileDockNav(items, 1)).toHaveLength(1)
    expect(buildDesktopNav(items, 0)).toEqual([])
  })

  it('does not add More at the exact limit and supports a custom launcher', () => {
    const items = flattenNav(sections)
    expect(buildDesktopNav(items, items.length).some(item => item.launchpad)).toBe(false)
    const custom = [...items, { id: 'apps', label: 'All pages', path: '', launchpad: true }]
    expect(buildDesktopNav(custom, 8).at(-1)?.label).toBe('All pages')
  })

  it('permits ordinary links without turning script schemes into navigation', () => {
    expect(externalNavHref('https://example.org/path')).toBe('https://example.org/path')
    expect(externalNavHref('/docs')).toBe('/docs')
    expect(externalNavHref('JaVaScRiPt:alert(1)')).toBeUndefined()
    expect(externalNavHref('//example.org')).toBeUndefined()
  })
})
