<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  LgBentoGrid, LgButton, LgEmptyState, LgGlassCard, LgGlassModal, LgIcon, LgInput, LgPageHeader, LgPagination,
  LgPill, LgSegmentedControl, LgTitaniumCard, toast,
} from '../../lib'
import { articles, categories, type Article, type BlogCategory } from '../data/blog'

const category = ref<BlogCategory>('all')
const query = ref('')
const tag = ref('')
const page = ref(1)
const perPage = 4
const reader = ref<Article>()
const email = ref('')
const emailError = ref('')
const liked = reactive(new Set<string>())
const bookmarks = reactive(new Set<string>())
const subscriptions = new Set<string>()
const feature = articles[0]
const editor = articles[4]
const tags = Array.from(new Set(articles.flatMap(article => article.tags)))
const categoryName = (value: BlogCategory) => categories.find(item => item.value === value)?.label
const matching = computed(() => {
  const words = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  return articles.filter(article => (category.value === 'all' || article.category === category.value)
    && (!tag.value || article.tags.includes(tag.value))
    && words.every(word => [article.title, article.summary, categoryName(article.category), ...article.tags].join(' ').toLocaleLowerCase().includes(word)))
})
const total = computed(() => Math.ceil(matching.value.length / perPage))
const visible = computed(() => matching.value.slice((page.value - 1) * perPage, page.value * perPage))
watch([category, query, tag], () => { page.value = 1 })
watch(email, () => { emailError.value = '' })

function resetFilters() { category.value = 'all'; query.value = ''; tag.value = ''; page.value = 1 }
function like(article: Article) {
  if (liked.has(article.id)) liked.delete(article.id)
  else liked.add(article.id)
}
function bookmark(article: Article) {
  if (bookmarks.delete(article.id)) toast.info('已移除收藏')
  else { bookmarks.add(article.id); toast.success('已收藏这篇文章') }
}
function subscribe() {
  const address = email.value.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    emailError.value = '请输入完整的邮箱地址。'
    return
  }
  if (subscriptions.has(address)) { toast.info('这个邮箱已在本次预览中订阅'); return }
  subscriptions.add(address)
  email.value = ''
  toast.success('订阅成功', { description: '邮箱已加入本次演示的订阅列表。' })
}
</script>

<template>
  <div class="demo-page blog-page">
    <LgPageHeader title="界面手记" subtitle="设计、工程与日常工具的独立博客。">
      <template #actions><LgPill tone="blue" text="JOURNAL" mono dot /></template>
    </LgPageHeader>
    <LgBentoGrid variant="analytics">
      <LgGlassCard class="blog-feature" no-padding>
        <div class="feature-cover article-cover" :data-hue="feature.hue" aria-hidden="true">
          <span><LgIcon :name="feature.icon" :size="34" /></span><b class="lg-mono">MATERIAL STUDIES · 01</b>
        </div>
        <div class="feature-copy">
          <span class="demo-kicker">头条 / Featured</span>
          <h2>{{ feature.title }}</h2><p class="demo-lede">{{ feature.summary }}</p>
          <div class="lg-between"><small>{{ feature.date }} · {{ feature.minutes }} 分钟</small>
            <LgButton variant="primary" size="sm" @click="reader = feature">阅读头条 <LgIcon name="arrow" :size="15" /></LgButton>
          </div>
        </div>
      </LgGlassCard>
      <LgTitaniumCard class="editor-card">
        <header class="lg-between"><span class="demo-kicker">Editor's Pick</span><LgIcon name="compass" :size="24" /></header>
        <div class="editor-mark" aria-hidden="true"><LgIcon name="bookmark" :size="42" /></div>
        <div class="lg-stack"><small>精选专栏 / 交互工具</small><h2>{{ editor.title }}</h2><p>{{ editor.summary }}</p></div>
        <template #footer><LgButton variant="titanium-light" @click="reader = editor">阅读精选 <LgIcon name="arrow-up-right" :size="16" /></LgButton></template>
      </LgTitaniumCard>
    </LgBentoGrid>

    <div class="blog-filters lg-between">
      <LgSegmentedControl v-model="category" :options="categories" label="文章分类" />
      <LgInput v-model="query" class="blog-search" placeholder="搜索标题或标签" aria-label="搜索文章" type="search" prefix-icon="search" clearable clear-label="清除搜索" />
    </div>

    <LgBentoGrid>
      <div class="lg-stack">
        <div class="lg-between"><strong>文章列表</strong><div class="lg-row"><button v-if="tag" type="button" class="lg-tag" @click="tag = ''">#{{ tag }} <LgIcon name="close" :size="12" /></button><small>{{ matching.length }} 篇</small></div></div>
        <LgGlassCard v-if="!visible.length">
          <LgEmptyState icon="search" title="没有匹配的文章" description="可换一个关键词，或清除当前分类和标签。"><template #actions><LgButton @click="resetFilters">清除筛选</LgButton></template></LgEmptyState>
        </LgGlassCard>
        <LgGlassCard v-for="article in visible" :key="article.id" hoverable no-padding class="article-card">
          <div class="article-inner">
            <div class="article-cover" :data-hue="article.hue" aria-hidden="true"><span><LgIcon :name="article.icon" :size="25" /></span></div>
            <div class="article-copy">
              <div class="lg-row"><small>{{ categoryName(article.category) }}</small><span class="demo-micro">{{ article.date }}</span></div>
              <h2><button type="button" class="article-open" @click="reader = article">{{ article.title }}</button></h2>
              <p>{{ article.summary }}</p>
              <div class="lg-between meta-row">
                <div class="lg-row"><LgPill v-for="topic in article.tags" :key="topic">#{{ topic }}</LgPill></div>
                <div class="lg-row"><span class="demo-stat-chip"><LgIcon name="clock" :size="14" />{{ article.minutes }} 分钟</span>
                  <span class="demo-stat-chip"><LgIcon name="heart" :size="14" />{{ article.likes + Number(liked.has(article.id)) }}</span></div>
              </div>
            </div>
          </div>
        </LgGlassCard>
        <LgPagination v-model:current-page="page" :total-pages="total" label="文章分页" previous-label="上一页" next-label="下一页" />
      </div>
      <template #rail>
        <LgGlassCard title="关于作者">
          <div class="lg-stack">
            <div class="lg-row"><span class="lg-avatar author-avatar" aria-hidden="true">林</span><div><strong>林昼</strong><p class="demo-micro">界面设计与前端工程</p></div></div>
            <p class="demo-lede">记录那些后来还会用到的设计决定。关注可读性、浏览器的能力和日常工具。</p>
          </div>
        </LgGlassCard>
        <LgGlassCard title="热门标签">
          <div class="lg-row"><button v-for="item in tags" :key="item" type="button" class="lg-tag" :aria-pressed="tag === item" @click="tag = tag === item ? '' : item">#{{ item }}</button></div>
        </LgGlassCard>
        <LgGlassCard title="订阅新文章" subtitle="偶尔一封：新文章和工作笔记。">
          <form class="lg-stack" novalidate aria-label="订阅新文章" @submit.prevent="subscribe">
            <LgInput v-model="email" type="email" label="邮箱" autocomplete="email" placeholder="you@example.com" prefix-icon="mail" :error="emailError" />
            <LgButton variant="primary" type="submit"><LgIcon name="send" :size="16" />订阅</LgButton>
          </form>
        </LgGlassCard>
      </template>
    </LgBentoGrid>

    <LgGlassModal :model-value="Boolean(reader)" title="文章阅读" close-label="关闭文章" :width="810" @update:model-value="!$event && (reader = undefined)">
      <article v-if="reader" class="lg-prose reader">
        <div class="lg-row reader-meta"><LgPill tone="blue">{{ categoryName(reader.category) }}</LgPill><small>林昼 · {{ reader.date }} · {{ reader.minutes }} 分钟</small></div>
        <h1>{{ reader.title }}</h1>
        <p>{{ reader.summary }}</p>
        <blockquote><p>{{ reader.takeaways[0] }}</p></blockquote>
        <h2>把设计决定写进组件</h2>
        <p>{{ reader.takeaways[1] }} 把可配置项集中在页面根节点后，同一组文章卡片和阅读面板便可随全站切换主题。</p>
        <pre tabindex="0" aria-label="示例 CSS 代码"><code><span class="lg-code-comment">/* 为阅读区域选择更厚的玻璃 */</span>
<span class="lg-code-keyword">.reading-pane</span> {
  color: <span class="lg-code-string">var(--lg-text)</span>;
  background: <span class="lg-code-string">var(--lg-card-crystal)</span>;
  font-variant-numeric: tabular-nums;
}</code></pre>
        <h3>验收时看三个地方</h3>
        <div class="lg-prose-table" role="region" tabindex="0" aria-label="阅读界面检查表">
          <table><thead><tr><th scope="col">区域</th><th scope="col">检查内容</th></tr></thead>
            <tbody><tr><td>入口</td><td>标题和导航具备可见的键盘焦点</td></tr><tr><td>正文</td><td>链接、代码和引用可明显区分</td></tr><tr><td>手机</td><td>长内容可滚动，边缘和按钮仍清楚</td></tr></tbody>
          </table>
        </div>
        <h4>留给下一篇的笔记</h4><p>{{ reader.takeaways[2] }}</p>
        <hr>
        <div class="lg-row reader-actions">
          <LgButton :variant="liked.has(reader.id) ? 'primary' : 'secondary'" :aria-pressed="liked.has(reader.id)" @click="like(reader)"><LgIcon name="heart" :size="16" />喜欢 · {{ reader.likes + Number(liked.has(reader.id)) }}</LgButton>
          <LgButton :variant="bookmarks.has(reader.id) ? 'primary' : 'secondary'" :aria-pressed="bookmarks.has(reader.id)" @click="bookmark(reader)"><LgIcon name="bookmark" :size="16" />{{ bookmarks.has(reader.id) ? '已收藏' : '收藏文章' }}</LgButton>
        </div>
      </article>
    </LgGlassModal>
  </div>
</template>

<style scoped>
.blog-feature { overflow: hidden; }
.article-cover {
  --cover-color: #469efa; --cover-other: #66dcd5;
  position: relative; display: grid; overflow: hidden; place-items: center; isolation: isolate;
  background:
    repeating-linear-gradient(130deg,transparent 0 9px,#ffffff1d 9px 10px,transparent 10px 17px),
    radial-gradient(ellipse at 87% 20%,color-mix(in srgb,var(--cover-other) 74%,transparent),transparent 62%),
    linear-gradient(155deg,color-mix(in srgb,var(--cover-color) 30%,var(--lg-wall)),color-mix(in srgb,var(--cover-color) 48%,var(--lg-wall)));
  color: var(--lg-text);
}
.article-cover[data-hue="violet"] { --cover-color: #9185fb; --cover-other: #a2d2ff; }
.article-cover[data-hue="mint"] { --cover-color: #56bca6; --cover-other: #b1d98d; }
.article-cover[data-hue="sand"] { --cover-color: #e5a777; --cover-other: #f0c8c1; }
.article-cover > span { display: grid; place-items: center; width: 53px; height: 53px; border: 1px solid #ffffff89; border-radius: 16px; color: #142846; background: #ffffff80; box-shadow: inset 0 1px #fff,0 10px 26px #253b6e21; transform: rotate(-9deg); }
.article-cover b { position: absolute; inset: auto 12px 10px auto; padding: 2px 5px; font-size: 10px; color: #11263f; background: #ffffffe0; border-radius: 4px; letter-spacing: .12em; }
.feature-cover { min-height: 145px; }
.feature-cover > span { width: 74px; height: 74px; }
.feature-copy { display: grid; gap: 8px; padding: var(--lg-pad); }
.feature-copy h2, .editor-card h2 { font-size: clamp(20px,2.55vw,29px); line-height: 1.26; font-weight: 720; text-wrap: balance; }
.editor-card { height: 100%; gap: 11px; }
.editor-card p { color: var(--lg-secondary); font-size: 14px; }
.editor-card .lg-stack { gap: 5px; }
.editor-card .lg-row { margin-top: auto; }
.editor-mark { display: grid; place-items: center; min-height: 58px; color: #c1dfff; background: radial-gradient(ellipse at center,#8ccaff1f,transparent 65%); }
.blog-filters { padding-block: 5px; }
.blog-search { min-width: min(100%,220px); }
.article-card { position: relative; }
.article-inner { display: grid; grid-template-columns: minmax(105px,25%) minmax(0,1fr); gap: 14px; padding: 10px; }
.article-inner .article-cover { border-radius: 12px; }
.article-copy { display: grid; gap: 4px; min-width: 0; padding: 5px 2px 4px 0; }
.article-copy p { font-size: 14px; color: var(--lg-secondary); }
.article-copy h2 { font-size: 18px; line-height: 1.3; }
.article-open { padding: 0; border: 0; border-radius: 0; background: transparent; color: var(--lg-text); font: inherit; font-weight: 710; text-align: start; cursor: pointer; }
.article-open::after { content: ""; position: absolute; inset: 0; border-radius: var(--lg-radius-surface); }
.article-open:hover { color: var(--lg-link); }
.meta-row { margin-top: 5px; }
.author-avatar { width: 50px; height: 50px; }
.reader { margin-inline: auto; }
.reader-meta { margin-bottom: 8px; }
.reader h1 { margin-top: 0; }
[data-viewport="mobile"] .feature-cover { min-height: 114px; }
[data-viewport="mobile"] .article-inner { grid-template-columns: 70px minmax(0,1fr); gap: 9px; }
[data-viewport="mobile"] .article-cover > span { width: 42px; height: 42px; }
[data-viewport="mobile"] .blog-filters > :deep(.lg-field) { width: 100%; }
</style>
