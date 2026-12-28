import { defineComponent, h, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import {
  hasOpenGlassModal, LgButton, LgGlassCard, LgGlassModal, LgGlassPopover, LgGlassTable, LgPill, LgSegmentedControl,
} from '../src/lib'

it('keeps the native button contract while blocking clicks during loading', async () => {
  const click = vi.fn()
  const button = mount(LgButton, { props: { type: 'submit', loading: true, label: 'Save', onClick: click }, slots: { default: 'Save' } })
  const native = button.get('button')
  expect(native.attributes('type')).toBe('submit')
  expect(native.attributes('aria-busy')).toBe('true')
  expect(native.attributes('disabled')).toBeDefined()
  await native.trigger('click')
  expect(click).not.toHaveBeenCalled()
  await button.setProps({ loading: false })
  await native.trigger('click')
  expect(click).toHaveBeenCalledOnce()
})

it('exposes card slots and keeps readable CSS content when optical badges are unavailable', () => {
  const card = mount(LgGlassCard, {
    props: { title: 'Design notes', subtitle: 'Lighting', hoverable: true, noPadding: true },
    slots: { actions: '<button>Read</button>', footer: '<strong>Footer</strong>', default: () => h(LgPill, { tone: 'indigo', text: 'Lab', glass: true, dot: true }) },
  })
  expect(card.get('h2').text()).toBe('Design notes')
  expect(card.get('header button').text()).toBe('Read')
  expect(card.get('footer').text()).toBe('Footer')
  expect(card.get('.lg-pill').text()).toBe('Lab')
  expect(card.get('.lg-pill').attributes('data-tone')).toBe('indigo')
})

it('moves segmented tab focus and selection, skipping unavailable options', async () => {
  const options = [{ value: 'first', label: 'First' }, { value: 'off', label: 'Disabled', disabled: true }, { value: 'last', label: 'Last' }]
  const value = ref('first')
  const wrapper = mount(defineComponent({
    setup: () => () => h(LgSegmentedControl, { modelValue: value.value, options, role: 'tablist', 'onUpdate:modelValue': v => { value.value = String(v) } }),
  }), { attachTo: document.body })
  const buttons = wrapper.findAll('[role="tab"]')
  expect(buttons.map(button => button.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
  ;(buttons[0].element as HTMLButtonElement).focus()
  await buttons[0].trigger('keydown', { key: 'ArrowRight' })
  expect(document.activeElement).toBe(buttons[2].element)
  expect(value.value).toBe('last')
  expect(buttons[2].attributes('aria-selected')).toBe('true')
  await buttons[2].trigger('keydown', { key: 'Home' })
  expect(value.value).toBe('first')
})

it('locks scrolling, wraps focus, follows the visual viewport and returns focus on Escape', async () => {
  const open = ref(false)
  const visual = Object.assign(new EventTarget(), { height: 650, offsetTop: 0 })
  vi.stubGlobal('visualViewport', visual)
  const wrapper = mount(defineComponent({
    setup: () => () => [
      h('button', { id: 'open-dialog', onClick: () => { open.value = true } }, 'Open'),
      h(LgGlassModal, { modelValue: open.value, title: 'Preview', 'onUpdate:modelValue': value => { open.value = value } }, {
        default: () => [h('input', { 'data-lg-autofocus': '', 'aria-label': 'Edit name' }), h('button', { id: 'last-target' }, 'Save')],
      }),
    ],
  }), { attachTo: document.body })
  const trigger = wrapper.get<HTMLButtonElement>('#open-dialog')
  trigger.element.focus()
  await trigger.trigger('click')
  await flushPromises()
  const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
  expect(hasOpenGlassModal.value).toBe(true)
  expect(document.body.style.overflow).toBe('hidden')
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Edit name')
  visual.height = 400
  visual.offsetTop = 22
  visual.dispatchEvent(new Event('resize'))
  await flushPromises()
  expect(dialog.parentElement?.style.height).toBe('400px')
  expect(dialog.parentElement?.style.top).toBe('22px')
  const end = dialog.querySelector<HTMLButtonElement>('#last-target')!
  end.focus()
  end.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Close')
  dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  expect(open.value).toBe(true)
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
  expect(document.querySelector('[role="dialog"]')).toBeNull()
  expect(document.body.style.overflow).toBe('')
  expect(document.activeElement).toBe(trigger.element)
})

it('closes the top modal first and keeps the underlying scroll lock', async () => {
  const a = ref(true)
  const b = ref(true)
  mount(defineComponent({
    setup: () => () => [
      h(LgGlassModal, { modelValue: a.value, title: 'First', 'onUpdate:modelValue': value => { a.value = value } }),
      h(LgGlassModal, { modelValue: b.value, title: 'Second', 'onUpdate:modelValue': value => { b.value = value } }),
    ],
  }), { attachTo: document.body })
  await flushPromises()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
  await flushPromises()
  expect([a.value, b.value]).toEqual([true, false])
  expect(document.body.style.overflow).toBe('hidden')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
  await flushPromises()
  expect(document.body.style.overflow).toBe('')
})

it('opens the CSS popover with accessible controls and dismisses it on outside press', async () => {
  const wrapper = mount(LgGlassPopover, { props: { label: 'Tools' }, slots: { default: '<p>Popover content</p>' }, attachTo: document.body })
  await wrapper.get('button').trigger('click')
  await flushPromises()
  expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
  expect(document.querySelector('.lg-css-popover')?.textContent).toContain('Popover content')
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  await flushPromises()
  expect(document.querySelector('.lg-css-popover')).toBeNull()
})

it('renders a keyboard-scrollable table region and accepts the alternate mobile presentation', () => {
  const wrapper = mount(LgGlassTable, {
    props: { label: 'Changes' }, slots: {
      default: '<table><caption>Weekly changes</caption><tbody><tr><td>Article</td></tr></tbody></table>',
      mobile: '<article>Article summary</article>',
    },
  })
  expect(wrapper.get('[role="region"]').attributes()).toMatchObject({ 'aria-label': 'Changes', tabindex: '0' })
  expect(wrapper.get('caption').text()).toBe('Weekly changes')
  expect(wrapper.get('.lg-table-mobile').text()).toBe('Article summary')
})
