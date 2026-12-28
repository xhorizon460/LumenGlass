<script setup lang="ts">
import { LgGlassTable, LgPill } from '../../lib'

export interface Activity {
  name: string
  category: string
  author: string
  views: string
  status: 'published' | 'review' | 'draft'
}
withDefaults(defineProps<{ items?: readonly Activity[]; label?: string }>(), {
  items: () => [
    { name: '使用 CSS 变量建立阅读主题', category: '文章', author: '林昼', views: '2,481', status: 'published' },
    { name: '无障碍键盘导航清单', category: '文档', author: '钟青', views: '1,306', status: 'published' },
    { name: '春季界面更新记录', category: '公告', author: '许岚', views: '850', status: 'review' },
    { name: '一个深夜工具箱', category: '文章', author: '顾尧', views: '—', status: 'draft' },
  ],
  label: '近期内容列表',
})
const status = { published: { text: '已发布', tone: 'green' }, review: { text: '审阅中', tone: 'orange' }, draft: { text: '草稿', tone: 'neutral' } } as const
</script>

<template>
  <LgGlassTable :label="label">
    <table>
      <thead><tr><th scope="col">内容</th><th scope="col">分类</th><th scope="col">作者</th><th scope="col">浏览</th><th scope="col">状态</th></tr></thead>
      <tbody>
        <tr v-for="entry in items" :key="entry.name">
          <td><strong>{{ entry.name }}</strong></td><td>{{ entry.category }}</td><td>{{ entry.author }}</td><td class="lg-mono">{{ entry.views }}</td>
          <td><LgPill :tone="status[entry.status].tone" dot>{{ status[entry.status].text }}</LgPill></td>
        </tr>
      </tbody>
    </table>
    <template #mobile>
      <div class="demo-stack-cells">
        <article v-for="entry in items" :key="entry.name">
          <div class="lg-between"><strong>{{ entry.name }}</strong><LgPill :tone="status[entry.status].tone" dot>{{ status[entry.status].text }}</LgPill></div>
          <small>{{ entry.category }} · {{ entry.author }} · {{ entry.views }} 次浏览</small>
        </article>
      </div>
    </template>
  </LgGlassTable>
</template>
