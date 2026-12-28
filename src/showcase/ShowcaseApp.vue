<script setup lang="ts">
import { computed, markRaw, nextTick, onMounted, onScopeDispose, ref } from 'vue'
import { LgAppShell, LgIcon, LgToastContainer, type LgNavSection, type LgShellLabels, type ViewportMode } from '../lib'
import ComponentsView from './views/ComponentsView.vue'
import BlogTemplateView from './views/BlogTemplateView.vue'
import ForumTemplateView from './views/ForumTemplateView.vue'
import WorkspaceTemplateView from './views/WorkspaceTemplateView.vue'

const views = {
  '/components': markRaw(ComponentsView),
  '/blog': markRaw(BlogTemplateView),
  '/forum': markRaw(ForumTemplateView),
  '/workspace': markRaw(WorkspaceTemplateView),
}
type Page = keyof typeof views
const routes: LgNavSection[] = [
  { id: 'system', title: '设计系统', items: [
    { id: 'components', path: '/components', label: '组件与规范', shortLabel: '组件', icon: 'layers', description: '材质、色板、动效与组件交互', keywords: ['glass', 'design system', 'tokens', 'CSS', 'Vue'], pinMobile: true },
  ] },
  { id: 'templates', title: '站点模板', items: [
    { id: 'blog', path: '/blog', label: '博客模板', shortLabel: '博客', icon: 'book', description: '专栏、标签、文章阅读与订阅', keywords: ['blog', 'prose', '文章'] },
    { id: 'forum', path: '/forum', label: '论坛模板', shortLabel: '论坛', icon: 'message', description: '话题、作品、讨论与回复', keywords: ['forum', 'community', '帖子'] },
    { id: 'workspace', path: '/workspace', label: '工作台模板', shortLabel: '工作台', icon: 'grid', description: '玻璃认证卡和站点概览', keywords: ['workspace', 'dashboard', 'auth', '登录'] },
  ] },
]
const labels: Partial<LgShellLabels> = {
  navigation: '主导航', search: '搜索页面', searchPlaceholder: '查找页面、模板或关键词',
  commandTitle: '指令面板', more: '全部', theme: '切换主题', clarity: '切换玻璃清晰度', close: '关闭', noResults: '没有符合条件的页面',
}
const isPage = (path: string): path is Page => Object.hasOwn(views, path)
function readHash(): Page {
  const value = window.location.hash.slice(1).split(/[?]/, 1)[0]
  return isPage(value) ? value : '/components'
}
const page = ref<Page>(readHash())
const preview = ref<ViewportMode | 'auto'>('auto')
const forced = computed(() => preview.value === 'auto' ? undefined : preview.value)

function followHash() {
  const next = readHash()
  if (window.location.hash !== `#${next}`) history.replaceState(history.state, '', `#${next}`)
  if (page.value === next) return
  page.value = next
  void nextTick(() => window.scrollTo({ top: 0, behavior: 'instant' }))
}
function navigate(path: string) {
  if (!isPage(path) || page.value === path) return
  window.location.hash = path
  followHash()
}
function setPreview(value: ViewportMode | 'auto') { preview.value = value }
onMounted(() => { followHash(); window.addEventListener('hashchange', followHash) })
onScopeDispose(() => window.removeEventListener('hashchange', followHash))
</script>

<template>
  <LgAppShell :sections="routes" :current-path="page" :forced-viewport="forced" :labels="labels" show-clarity-toggle @navigate="navigate">
    <KeepAlive>
      <component :is="views[page]" v-bind="page === '/components' ? { preview, 'onUpdate:preview': setPreview } : {}" />
    </KeepAlive>
    <template #footer>
      <div class="demo-footer lg-between">
        <div class="lg-row"><LgIcon name="brand" :size="22" /><strong>LumenGlass</strong><small>材质实验室 · 光流玻璃设计系统</small></div>
        <nav class="lg-row" aria-label="模板导航">
          <a href="#/components">组件</a><a href="#/blog">博客</a><a href="#/forum">论坛</a><a href="#/workspace">工作台</a>
          <a href="https://github.com/xhorizon460/LumenGlass" target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </div>
    </template>
    <LgToastContainer label="通知" dismiss-label="关闭通知" />
  </LgAppShell>
</template>
