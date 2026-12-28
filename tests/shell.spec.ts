import { flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { LgAppShell, type LgNavSection } from '../src/lib'

const sections: LgNavSection[] = [{
  id: 'main', title: 'Pages', items: [
    { id: 'home', path: '/', label: 'Start' },
    ...['Read', 'Forum', 'Work', 'Travel', 'Field notes', 'Resources'].map(label => ({
      id: label.toLowerCase(), path: `/${label.toLowerCase().replaceAll(' ', '-')}`, label,
      keywords: label === 'Field notes' ? ['journal', 'research'] : [],
    })),
  ],
}]

it('renders responsive chrome, preserves navigation state, and honors slots and visibility props', async () => {
  const wrapper = mount(LgAppShell, {
    props: { sections, currentPath: '/read', pendingPath: '/forum', forcedViewport: 'desktop', showClarityToggle: true, maxWidth: '910px' },
    slots: { brand: '<span>Studio mark</span>', default: '<p>Page body</p>', utilities: '<i>Desktop tools</i>', 'mobile-actions': '<i>Phone tools</i>', footer: '<span>Footer content</span>' },
    attachTo: document.body,
  })
  expect(wrapper.get('.lg-shell').attributes('style')).toContain('910px')
  expect(wrapper.get('.lg-topbar').text()).toContain('Studio mark')
  expect(wrapper.get('.lg-topbar').text()).toContain('Desktop tools')
  expect(wrapper.text()).toContain('Page body')
  expect(wrapper.text()).toContain('Footer content')
  expect(wrapper.get('[data-option-value="read"]').attributes('aria-current')).toBe('page')
  expect(wrapper.get('[data-option-value="forum"]').classes()).toContain('is-shown')
  await wrapper.get('[data-option-value="forum"]').trigger('click')
  expect(wrapper.emitted('navigate')).toEqual([['/forum']])
  await wrapper.get('[aria-label="Switch glass clarity"]').trigger('click')
  expect(wrapper.get('.lg-shell').attributes('data-clarity')).toBe('crystal')
  await wrapper.setProps({ forcedViewport: 'mobile', title: 'Mobile view', showCommandButton: false })
  expect(wrapper.find('.lg-topbar').exists()).toBe(false)
  expect(wrapper.get('.lg-mobile-topbar').text()).toContain('Mobile view')
  expect(wrapper.get('.lg-mobile-topbar').text()).toContain('Phone tools')
  expect(wrapper.find('[aria-label="Find a page"]').exists()).toBe(false)
  expect(wrapper.get('.lg-bottom-dock').text()).toContain('全部')
  await wrapper.setProps({ showMobileDock: false })
  expect(wrapper.find('.lg-bottom-dock').exists()).toBe(false)
})

it('opens by keyboard, finds a hidden page by keywords, and closes via Enter or Escape', async () => {
  const wrapper = mount(LgAppShell, { props: { sections, forcedViewport: 'desktop' }, attachTo: document.body })
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true }))
  await flushPromises()
  const input = document.querySelector<HTMLInputElement>('[role="combobox"]')!
  expect(document.activeElement).toBe(input)
  input.value = 'research journal'
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await flushPromises()
  expect(Array.from(document.querySelectorAll('[role="option"]')).map(el => el.textContent?.trim())).toEqual(['Field notes'])
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true }))
  await flushPromises()
  expect(wrapper.emitted('navigate')).toEqual([['/field-notes']])
  expect(document.querySelector('[role="dialog"]')).toBeNull()
  await wrapper.get('[aria-label="Find a page"]').trigger('click')
  await flushPromises()
  expect(document.querySelector('[role="dialog"]')).not.toBeNull()
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
  expect(document.querySelector('[role="dialog"]')).toBeNull()
})

it('leaves the shortcut available to text editing controls and synchronizes the theme button', async () => {
  const wrapper = mount(LgAppShell, {
    props: { sections, forcedViewport: 'desktop' }, attachTo: document.body,
    slots: { default: '<textarea aria-label="Draft"></textarea>' },
  })
  await wrapper.get('textarea').trigger('keydown', { key: 'k', metaKey: true })
  expect(document.querySelector('[role="dialog"]')).toBeNull()
  await wrapper.get('[aria-label="Toggle theme"]').trigger('click')
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(wrapper.get('.lg-shell').attributes('data-theme')).toBe('dark')
})
