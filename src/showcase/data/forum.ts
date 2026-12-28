export const boards = [
  { value: 'all', label: '全部讨论' }, { value: 'pinned', label: '精华置顶' },
  { value: 'help', label: '问答求助' }, { value: 'showcase', label: '作品展示' }, { value: 'chat', label: '闲聊灌水' },
] as const
export type Board = typeof boards[number]['value']
export type TopicBoard = Exclude<Board, 'all'>

export interface Reply {
  id: number
  author: string
  content: string
  parentId?: number
}
export interface Topic {
  id: number
  title: string
  board: TopicBoard
  author: string
  content: string
  tags: string[]
  votes: number
  replies: Reply[]
  activity: number
  updated: string
  solved?: boolean
}

export const initialTopics: Topic[] = [
  {
    id: 1, title: '社区公约：写好问题，也写好回答', board: 'pinned', author: '许岚',
    content: '欢迎来到界面工坊。发帖时请告诉大家你想完成什么、试过什么；分享设计时请写明可复用的部分。回复时尽量对着问题本身给出例子。感谢每一份认真留下的记录。',
    tags: ['社区', '指南'], votes: 46, activity: 3, updated: '昨天', replies: [
      { id: 1, author: '钟青', content: '给问题加一个具体的复现条件，能让建议更快落地。' },
      { id: 2, author: '许岚', content: '同意。也欢迎发出改动前后的对照说明。', parentId: 1 },
    ],
  },
  {
    id: 2, title: '手机上弹窗打开键盘时，怎么让底部按钮留在视野内？', board: 'help', author: '钟青',
    content: '输入框聚焦后，部分机型的布局高度没有立刻变化。试过给面板设最大高度，但表单最后一项有时仍然被挡住。大家通常怎样处理？',
    tags: ['移动端', '无障碍'], votes: 24, solved: true, activity: 6, updated: '18 分钟前', replies: [
      { id: 3, author: '林昼', content: '用 visualViewport.height 校正容器高度，再把内容区设为可滚动，底部动作就不会跟着页面滚走。' },
    ],
  },
  {
    id: 3, title: '用三层玻璃做了一份个人作品集', board: 'showcase', author: '林昼',
    content: '导航用了 Lens；项目卡用 Surface；作品预览在 Panel。最有效的调整是把标题和背景之间的对比度拉开，而不是继续加模糊。',
    tags: ['作品集', 'CSS'], votes: 38, activity: 5, updated: '43 分钟前', replies: [
      { id: 4, author: '顾尧', content: '封面的深色卡留得恰好，能很快找到重点项目。' },
    ],
  },
  {
    id: 4, title: '你最常用的一个键盘快捷操作是什么？', board: 'chat', author: '顾尧',
    content: '我会把快速切换和文件搜索放在同一个指令面板里。工作流不同时，大家最常用的操作会不会一样？',
    tags: ['交互', '工具'], votes: 13, activity: 4, updated: '2 小时前', replies: [
      { id: 5, author: '许岚', content: '我用得最多的是搜索页面，尤其是一个月才打开一次的设置项。' },
    ],
  },
  {
    id: 5, title: '大家如何统一浅色和深色的语义颜色？', board: 'help', author: '许岚',
    content: '比如提醒色在浅色主题中需要更深，在深色主题中却需要适当提亮。目前我把原始色和用于正文的语义色分开维护。',
    tags: ['CSS', '无障碍'], votes: 19, activity: 2, updated: '昨天', replies: [],
  },
  {
    id: 6, title: '把每周学习记录改成了可以翻阅的时间线', board: 'showcase', author: '顾尧',
    content: '每一条只有日期、一个行动和一段反思。阅读时可以按主题筛选，空态会给出本周已有的话题。',
    tags: ['作品集', '工具'], votes: 12, activity: 1, updated: '两天前', replies: [],
  },
]
