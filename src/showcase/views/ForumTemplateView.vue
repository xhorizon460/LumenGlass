<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  LgBentoGrid, LgButton, LgEmptyState, LgGlassCard, LgGlassModal, LgIcon, LgInput, LgPageHeader,
  LgPill, LgSegmentedControl, LgSelect, LgTextarea, LgTitaniumCard, toast,
} from '../../lib'
import { boards, initialTopics, type Board, type Topic, type TopicBoard } from '../data/forum'

const topics = ref<Topic[]>(initialTopics.map(topic => ({ ...topic, replies: topic.replies.map(reply => ({ ...reply })) })))
const filter = ref<Board>('all')
const sort = ref<'latest' | 'popular'>('latest')
const sortOptions = [{ value: 'latest', label: '最新回复' }, { value: 'popular', label: '最热' }] as const
const tag = ref('')
const composer = ref(false)
const openedId = ref<number>()
const opened = computed(() => topics.value.find(topic => topic.id === openedId.value))
const pinned = computed(() => topics.value.find(topic => topic.board === 'pinned'))
const voted = reactive(new Set<number>())
const newTopic = ref({ title: '', board: 'showcase' as string | number | null, content: '' })
const errors = reactive({ title: '', content: '', board: '' })
const replyText = ref('')
const replyError = ref('')
const parent = ref<number>()
const [, , ...topicBoards] = boards
let nextTopic = Math.max(...initialTopics.map(topic => topic.id)) + 1
let nextReply = 20
let activity = Math.max(...initialTopics.map(topic => topic.activity))

const people = [
  { name: '林昼', role: '设计系统', count: '18 次贡献' },
  { name: '许岚', role: '社区主持', count: '14 次贡献' },
  { name: '钟青', role: '前端工程', count: '12 次贡献' },
]
const tags = computed(() => Array.from(new Set(topics.value.flatMap(topic => topic.tags))))
const feed = computed(() => topics.value
  .filter(topic => (filter.value === 'all' || topic.board === filter.value) && (!tag.value || topic.tags.includes(tag.value)))
  .sort((a, b) => (sort.value === 'popular' ? score(b) - score(a) : 0) || b.activity - a.activity))
const rootReplies = computed(() => opened.value?.replies.filter(reply => reply.parentId === undefined) ?? [])
const replyToName = computed(() => opened.value?.replies.find(reply => reply.id === parent.value)?.author)
const todayCount = computed(() => 3 + topics.value.length - initialTopics.length)

function vote(topic: Topic) { if (!voted.delete(topic.id)) voted.add(topic.id) }
function votes(topic: Topic) { return topic.votes + Number(voted.has(topic.id)) }
function score(topic: Topic) { return votes(topic) + topic.replies.length * 2 }
function boardLabel(board: TopicBoard) { return boards.find(entry => entry.value === board)?.label }
function boardTone(board: TopicBoard) {
  return { pinned: 'indigo', help: 'orange', showcase: 'blue', chat: 'neutral' }[board] as 'indigo' | 'orange' | 'blue' | 'neutral'
}
function view(id: number) { openedId.value = id; parent.value = undefined; replyText.value = ''; replyError.value = '' }
function clearFilter() { filter.value = 'all'; tag.value = '' }

function publish() {
  const title = newTopic.value.title.trim()
  const content = newTopic.value.content.trim()
  const board = topicBoards.find(item => item.value === newTopic.value.board)
  errors.title = title.length < 4 ? '标题至少需要 4 个字符。' : ''
  errors.content = content.length < 8 ? '正文至少需要 8 个字符。' : ''
  errors.board = board ? '' : '选择一个版块。'
  if (errors.title || errors.content || !board) return
  topics.value.unshift({ id: nextTopic++, title, board: board.value, author: '访客', content, tags: [], votes: 0, replies: [], activity: ++activity, updated: '刚刚' })
  newTopic.value = { title: '', board: 'showcase', content: '' }
  composer.value = false
  sort.value = 'latest'
  clearFilter()
  toast.success('话题已发布', { description: '可以在最新讨论中找到它。' })
}
function publishReply() {
  const topic = opened.value
  if (!topic) return
  const content = replyText.value.trim()
  if (!content) { replyError.value = '请先写下回复。'; return }
  topic.replies.push({ id: nextReply++, author: '访客', content, parentId: parent.value })
  topic.activity = ++activity
  topic.updated = '刚刚'
  replyText.value = ''
  replyError.value = ''
  parent.value = undefined
  toast.success('回复已发表')
}
</script>

<template>
  <div class="demo-page forum-page">
    <LgPageHeader title="界面工坊" subtitle="提问、分享作品，把讨论留给后来者。" inline-actions-mobile>
      <template #actions><LgButton variant="primary" @click="composer = true"><LgIcon name="plus" :size="18" />发布新帖</LgButton></template>
    </LgPageHeader>
    <div class="lg-between forum-filters">
      <LgSegmentedControl v-model="filter" :options="boards" label="论坛版块" />
      <LgSegmentedControl v-model="sort" :options="sortOptions" label="讨论排序" />
    </div>
    <LgBentoGrid>
      <div class="lg-stack">
        <LgTitaniumCard v-if="pinned" class="forum-rules">
          <div class="lg-between"><span class="demo-kicker">Community Notes / 置顶</span><LgIcon name="shield" :size="24" /></div>
          <h2>{{ pinned.title }}</h2><p class="demo-lede">把问题说清楚、给建议留一个例子；如果有新发现，回来补上最终的答案。</p>
          <template #footer><LgButton variant="titanium-light" size="sm" @click="view(pinned.id)">阅读社区公约 <LgIcon name="arrow" :size="15" /></LgButton></template>
        </LgTitaniumCard>
        <div class="lg-between"><h2 class="feed-heading">话题列表</h2><div class="lg-row"><button v-if="tag" type="button" class="lg-tag" @click="tag = ''">#{{ tag }} <LgIcon name="close" :size="12" /></button><small>{{ feed.length }} 个话题</small></div></div>
        <LgGlassCard v-if="!feed.length">
          <LgEmptyState icon="message" title="这里还没有讨论" description="切换版块，或发起一个新话题。"><template #actions><LgButton @click="clearFilter">查看全部</LgButton></template></LgEmptyState>
        </LgGlassCard>
        <LgGlassCard v-for="topic in feed" :key="topic.id" class="topic-card" hoverable>
          <article class="topic-inner">
            <span class="lg-avatar" aria-hidden="true">{{ topic.author[0] }}</span>
            <div class="topic-copy">
              <div class="lg-row">
                <small>{{ topic.author }} · {{ topic.updated }}</small>
                <LgPill :tone="boardTone(topic.board)">{{ boardLabel(topic.board) }}</LgPill>
                <LgPill v-if="topic.solved" tone="green" dot>已解决</LgPill><LgPill v-else-if="votes(topic) >= 30" tone="red" dot>热门</LgPill>
              </div>
              <h3><button type="button" class="topic-open" @click="view(topic.id)">{{ topic.title }}</button></h3>
              <p class="topic-summary">{{ topic.content }}</p>
              <div class="lg-row">
                <span class="demo-stat-chip"><LgIcon name="message" :size="15" />{{ topic.replies.length }} 回复</span>
                <span v-for="item in topic.tags" :key="item" class="demo-stat-chip">#{{ item }}</span>
              </div>
            </div>
            <LgButton class="topic-vote" :variant="voted.has(topic.id) ? 'primary' : 'glass'" size="sm"
              :label="`赞同 ${topic.title}`" :aria-pressed="voted.has(topic.id)" @click="vote(topic)">
              <LgIcon name="up" :size="15" />{{ votes(topic) }}
            </LgButton>
          </article>
        </LgGlassCard>
      </div>
      <template #rail>
        <LgGlassCard title="社区状态" subtitle="小站也有自己的脉搏。">
          <dl class="forum-stats">
            <div><dt>今日发帖</dt><dd>{{ todayCount }}</dd></div>
            <div><dt>在线成员</dt><dd>24</dd></div>
            <div><dt>总话题</dt><dd>{{ topics.length }}</dd></div>
          </dl>
        </LgGlassCard>
        <LgGlassCard title="活跃贡献者" no-padding>
          <div class="demo-stack-cells"><div v-for="person in people" :key="person.name" class="lg-between">
            <div class="lg-row"><span class="lg-avatar" aria-hidden="true">{{ person.name[0] }}</span><div><strong>{{ person.name }}</strong><p class="demo-micro">{{ person.role }}</p></div></div>
            <small>{{ person.count }}</small>
          </div></div>
        </LgGlassCard>
        <LgGlassCard title="讨论标签">
          <div class="lg-row"><button v-for="item in tags" :key="item" type="button" class="lg-tag" :aria-pressed="tag === item" @click="tag = tag === item ? '' : item">#{{ item }}</button></div>
        </LgGlassCard>
      </template>
    </LgBentoGrid>

    <LgGlassModal v-model="composer" title="发布新帖" close-label="关闭发帖" :width="640">
      <template #default="{ close }">
        <form class="lg-stack" aria-label="发布新帖" novalidate @submit.prevent="publish">
          <LgInput v-model="newTopic.title" label="话题标题" :error="errors.title" maxlength="80" data-lg-autofocus />
          <LgSelect v-model="newTopic.board" label="选择版块" :options="topicBoards" :error="errors.board" />
          <LgTextarea v-model="newTopic.content" label="正文" :rows="6" :max-length="1000" :error="errors.content" />
          <div class="lg-row"><LgButton @click="close()">取消</LgButton><LgButton type="submit" variant="primary"><LgIcon name="send" :size="16" />发布帖子</LgButton></div>
        </form>
      </template>
    </LgGlassModal>

    <LgGlassModal :model-value="Boolean(opened)" title="话题讨论" close-label="关闭讨论" :width="730" @update:model-value="!$event && (openedId = undefined)">
      <article v-if="opened" class="lg-stack topic-thread">
        <header class="lg-between">
          <div class="lg-row"><span class="lg-avatar" aria-hidden="true">{{ opened.author[0] }}</span><div><strong>{{ opened.author }}</strong><p class="demo-micro">{{ opened.updated }}</p></div></div>
          <LgPill :tone="boardTone(opened.board)">{{ boardLabel(opened.board) }}</LgPill>
        </header>
        <div class="lg-prose"><h1>{{ opened.title }}</h1><p class="topic-body">{{ opened.content }}</p></div>
        <div class="lg-between"><LgButton size="sm" :variant="voted.has(opened.id) ? 'primary' : 'secondary'" :aria-pressed="voted.has(opened.id)" @click="vote(opened)"><LgIcon name="up" :size="16" />赞同 · {{ votes(opened) }}</LgButton><small>{{ opened.replies.length }} 条回复</small></div>
        <hr class="lg-divider">
        <div v-if="!rootReplies.length" class="demo-muted">还没有回复，可以留下第一条。</div>
        <ol v-else class="thread-list">
          <li v-for="item in rootReplies" :key="item.id" class="thread-item">
            <div class="lg-between"><strong>{{ item.author }}</strong><button type="button" class="demo-text-button" :aria-label="`回复 ${item.author}`" @click="parent = item.id">回复</button></div>
            <p class="topic-body">{{ item.content }}</p>
            <ol v-if="opened.replies.some(other => other.parentId === item.id)" class="thread-list nested">
              <li v-for="child in opened.replies.filter(other => other.parentId === item.id)" :key="child.id" class="thread-item"><strong>{{ child.author }}</strong><p class="topic-body">{{ child.content }}</p></li>
            </ol>
          </li>
        </ol>
        <form class="lg-stack reply-form" aria-label="发表回复" novalidate @submit.prevent="publishReply">
          <div v-if="replyToName" class="lg-row"><small>回复 {{ replyToName }}</small><LgButton size="sm" variant="ghost" @click="parent = undefined">取消指定回复</LgButton></div>
          <LgTextarea v-model="replyText" label="你的回复" :rows="3" :max-length="500" :error="replyError" />
          <LgButton variant="primary" type="submit"><LgIcon name="send" :size="16" />发表回复</LgButton>
        </form>
      </article>
    </LgGlassModal>
  </div>
</template>

<style scoped>
.forum-rules { gap: 10px; }
.forum-rules h2 { font-size: clamp(19px,2.5vw,26px); line-height: 1.25; font-weight: 720; }
.feed-heading { font-size: 17px; font-weight: 680; }
.topic-inner { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: start; gap: 11px; }
.topic-copy { min-width: 0; display: grid; gap: 5px; }
.topic-copy h3 { font-size: 17px; line-height: 1.36; }
.topic-open { padding: 0; border: 0; background: transparent; color: var(--lg-text); font: inherit; font-weight: 700; text-align: start; cursor: pointer; overflow-wrap: anywhere; }
.topic-open:hover { color: var(--lg-link); }
.topic-summary { color: var(--lg-secondary); font-size: 14px; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow-wrap: anywhere; }
.topic-vote { min-width: 48px; padding-inline: 7px; }
.topic-body { white-space: pre-wrap; overflow-wrap: anywhere; }
.forum-stats { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); margin: 0; }
.forum-stats div + div { border-inline-start: 1px solid var(--lg-line); padding-inline-start: 9px; }
dt { color: var(--lg-secondary); font-size: 12px; }
dd { margin: 0; color: var(--lg-text); font-size: 24px; font-weight: 710; }
.thread-list { list-style: none; display: grid; gap: 8px; margin: 0; padding: 0; }
.thread-item { padding: 9px 11px; border-radius: 10px; background: var(--lg-subtle); }
.thread-item p { color: var(--lg-secondary); }
.nested { margin: 8px 0 0 4px; padding-inline-start: 8px; border-inline-start: 2px solid var(--lg-line-strong); }
.reply-form { margin-top: 4px; }
.reply-form > .lg-btn { justify-self: start; }
[data-viewport="mobile"] .topic-inner { gap: 7px; }
[data-viewport="mobile"] .topic-inner > .lg-avatar { width: 30px; height: 30px; }
[data-viewport="mobile"] .topic-vote { min-width: 40px; }
</style>
