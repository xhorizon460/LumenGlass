import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import ShowcaseApp from '../src/showcase/ShowcaseApp.vue'
import BlogTemplateView from '../src/showcase/views/BlogTemplateView.vue'
import ForumTemplateView from '../src/showcase/views/ForumTemplateView.vue'
import WorkspaceTemplateView from '../src/showcase/views/WorkspaceTemplateView.vue'
import { useToast } from '../src/lib'

function button(root: ParentNode, name: string) {
  const found = Array.from(root.querySelectorAll('button')).find(element => element.textContent?.replace(/\s+/g, ' ').trim() === name)
  if (!found) throw new Error(`Missing button: ${name}`)
  return found
}
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!

async function click(root: ParentNode, name: string) {
  button(root, name).click()
  await flushPromises()
}

it('hydrates the showcase from a gallery hash and navigates without a router', async () => {
  history.replaceState(null, '', '#/blog')
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const wrapper = mount(ShowcaseApp, { attachTo: document.body })
  expect(wrapper.get('h1').text()).toBe('界面手记')
  await wrapper.get('[data-option-value="forum"]').trigger('click')
  await flushPromises()
  expect(window.location.hash).toBe('#/forum')
  expect(wrapper.get('h1').text()).toBe('界面工坊')
  window.location.hash = '/components'
  window.dispatchEvent(new HashChangeEvent('hashchange'))
  await flushPromises()
  expect(wrapper.get('h1').text()).toBe('LumenGlass')
})

it('opens a readable article, toggles bookmarks and likes, and filters the article feed', async () => {
  const wrapper = mount(BlogTemplateView, { attachTo: document.body })
  await click(wrapper.element, '阅读头条')
  expect(dialog().querySelector('.lg-prose pre code')).not.toBeNull()
  expect(dialog().querySelector('.lg-prose table')).not.toBeNull()
  await click(dialog(), '收藏文章')
  expect(button(dialog(), '已收藏').getAttribute('aria-pressed')).toBe('true')
  await click(dialog(), '喜欢 · 128')
  expect(button(dialog(), '喜欢 · 129').getAttribute('aria-pressed')).toBe('true')
  document.querySelector<HTMLButtonElement>('[aria-label="关闭文章"]')?.click()
  await flushPromises()
  await wrapper.get('[aria-label="搜索文章"]').setValue('时间机器')
  expect(wrapper.text()).toContain('没有匹配的文章')
  await click(wrapper.element, '清除筛选')
  expect(wrapper.findAll('.article-card')).toHaveLength(4)
  await wrapper.get('[aria-label="下一页"]').trigger('click')
  expect(wrapper.text()).toContain('给个人站点加一个指令面板')
  await wrapper.get('input[type="email"]').setValue('reader@example.org')
  await wrapper.get('form').trigger('submit')
  expect(useToast().toasts.value.some(item => item.title === '订阅成功')).toBe(true)
})

it('publishes a topic and then adds and updates a reply in the same live feed', async () => {
  const wrapper = mount(ForumTemplateView, { attachTo: document.body })
  await click(wrapper.element, '发布新帖')
  dialog().querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  await flushPromises()
  expect(dialog().textContent).toContain('标题至少需要')
  const title = dialog().querySelector<HTMLInputElement>('input')!
  const story = dialog().querySelector<HTMLTextAreaElement>('textarea')!
  title.value = '我的无障碍导航练习'
  story.value = '用键盘与触屏检查焦点和选中状态。'
  title.dispatchEvent(new Event('input', { bubbles: true }))
  story.dispatchEvent(new Event('input', { bubbles: true }))
  await click(dialog(), '发布帖子')
  expect(wrapper.get('.topic-card').text()).toContain('我的无障碍导航练习')
  await click(wrapper.element, '我的无障碍导航练习')
  const reply = dialog().querySelector<HTMLTextAreaElement>('textarea')!
  reply.value = '加入了可见的焦点轮廓。'
  reply.dispatchEvent(new Event('input', { bubbles: true }))
  await click(dialog(), '发表回复')
  expect(dialog().querySelector('.thread-item')?.textContent).toContain('加入了可见的焦点轮廓。')
  await click(dialog(), '赞同 · 0')
  expect(button(dialog(), '赞同 · 1').getAttribute('aria-pressed')).toBe('true')
  dialog().querySelector<HTMLButtonElement>('[aria-label="关闭讨论"]')?.click()
  await flushPromises()
  expect(wrapper.get('.topic-card').text()).toContain('1 回复')
})

it('validates auth, reveals the password on request, and updates dashboard data and settings', async () => {
  const wrapper = mount(WorkspaceTemplateView, { attachTo: document.body })
  await wrapper.get('form').trigger('submit')
  expect(wrapper.text()).toContain('请输入有效的邮箱地址')
  await wrapper.get('input[type="email"]').setValue('designer@example.org')
  await wrapper.get('input[type="password"]').setValue('demo-pass-2026')
  await wrapper.get('[aria-label="显示密码"]').trigger('click')
  expect(wrapper.get('input[autocomplete="current-password"]').attributes('type')).toBe('text')
  await wrapper.get('form').trigger('submit')
  expect(wrapper.get('[role="status"]').text()).toBe('登录表单已通过验证')
  await click(wrapper.element, '找回密码')
  expect(wrapper.find('input[type="password"]').exists()).toBe(false)
  await wrapper.get('form').trigger('submit')
  expect(wrapper.get('[role="status"]').text()).toBe('重置请求已通过验证')
  await click(wrapper.element, '通用工作台')
  expect(wrapper.text()).toContain('12,482')
  await click(wrapper.element, '刷新示例数据')
  expect(wrapper.text()).toContain('12,489')
  await wrapper.findAll('.quick-action')[1].trigger('click')
  await flushPromises()
  dialog().querySelector<HTMLButtonElement>('[role="switch"]')?.click()
  await click(dialog(), '完成')
  expect(wrapper.text()).toContain('活动表格已隐藏')
})
