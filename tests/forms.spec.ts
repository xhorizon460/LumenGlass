import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { LgInput, LgPagination, LgSelect, LgTextarea, LgToastContainer, LgToggle, useToast } from '../src/lib'

it('associates input feedback and restores focus after clearing', async () => {
  const wrapper = mount(LgInput, {
    props: { label: 'Search', modelValue: 'docs', clearable: true, error: 'Select a result' },
    attrs: { autocomplete: 'off', 'aria-describedby': 'other-note' }, attachTo: document.body,
  })
  const input = wrapper.get('input')
  expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
  expect(input.attributes('aria-describedby')).toBe(`other-note ${wrapper.get('.lg-error').attributes('id')}`)
  expect(input.attributes('aria-invalid')).toBe('true')
  expect(input.attributes('autocomplete')).toBe('off')
  await input.setValue('forum')
  await wrapper.get('[aria-label="Clear input"]').trigger('click')
  expect(wrapper.emitted('update:modelValue')).toEqual([['forum'], ['']])
  expect(wrapper.emitted('clear')).toHaveLength(1)
  expect(document.activeElement).toBe(input.element)
})

it('uses a native maxlength and updates the textarea counter with its model', async () => {
  const wrapper = mount(LgTextarea, { props: { label: 'Summary', maxLength: 12, rows: 3, modelValue: 'Hello', hint: 'Short note' } })
  expect(wrapper.get('textarea').attributes()).toMatchObject({ maxlength: '12', rows: '3' })
  expect(wrapper.get('.lg-counter').text()).toBe('5 / 12')
  await wrapper.get('textarea').setValue('Glass UI')
  expect(wrapper.emitted('update:modelValue')).toEqual([['Glass UI']])
  await wrapper.setProps({ modelValue: 'Glass UI' })
  expect(wrapper.get('.lg-counter').text()).toBe('8 / 12')
})

it('preserves a number selected from a native dropdown and forwards disabled options', async () => {
  const wrapper = mount(LgSelect, { props: {
    label: 'Size', placeholder: 'Choose', modelValue: null, options: [{ label: 'Large', value: 42 }, { label: 'Unavailable', value: 5, disabled: true }],
  } })
  expect(wrapper.get('select').element.selectedIndex).toBe(0)
  expect(wrapper.findAll('option')[2].element.disabled).toBe(true)
  await wrapper.get('select').setValue('42')
  expect(wrapper.emitted('update:modelValue')).toEqual([[42]])
})

it('exposes the switch state and does not change a disabled switch', async () => {
  const wrapper = mount(LgToggle, { props: { label: 'Show activity', modelValue: false, description: 'Adds recent activity' } })
  const toggle = wrapper.get('[role="switch"]')
  expect(toggle.attributes('aria-checked')).toBe('false')
  expect(toggle.attributes('aria-describedby')).toBe(wrapper.get('p').attributes('id'))
  await toggle.trigger('click')
  await wrapper.setProps({ modelValue: true, disabled: true })
  expect(toggle.attributes('aria-checked')).toBe('true')
  await toggle.trigger('click')
  expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
})

it('paginates within range and reports the selected page to the caller', async () => {
  const wrapper = mount(LgPagination, { props: { currentPage: 1, totalPages: 20 } })
  expect(wrapper.get('[aria-label="Previous page"]').attributes('disabled')).toBeDefined()
  await wrapper.get('[aria-label="Next page"]').trigger('click')
  expect(wrapper.emitted('update:currentPage')).toEqual([[2]])
  await wrapper.setProps({ currentPage: 20 })
  expect(wrapper.get('[aria-current="page"]').text()).toBe('20')
  expect(wrapper.get('[aria-label="Next page"]').attributes('disabled')).toBeDefined()
})

it('announces queued toasts, expires timed items, and dismisses persistent items on request', async () => {
  vi.useFakeTimers()
  const { toast, toasts } = useToast()
  mount(LgToastContainer, { attachTo: document.body })
  toast.success('Saved', { duration: 400 })
  toast.warning('Needs review', { duration: 0 })
  await flushPromises()
  expect(document.querySelector('[aria-live="polite"]')?.textContent).toContain('Saved')
  vi.advanceTimersByTime(401)
  await flushPromises()
  expect(toasts.value.map(item => item.title)).toEqual(['Needs review'])
  document.querySelector<HTMLButtonElement>('[aria-label="Dismiss notification"]')?.click()
  await flushPromises()
  expect(toasts.value).toHaveLength(0)
})
