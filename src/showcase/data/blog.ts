export const categories = [
  { value: 'all', label: '全部' }, { value: 'architecture', label: '前端架构' },
  { value: 'design', label: '设计系统' }, { value: 'notes', label: '工程随笔' }, { value: 'tools', label: '效率工具' },
] as const

export type BlogCategory = typeof categories[number]['value']
export interface Article {
  id: string
  title: string
  summary: string
  category: Exclude<BlogCategory, 'all'>
  tags: string[]
  date: string
  minutes: number
  likes: number
  icon: string
  hue: 'cyan' | 'violet' | 'mint' | 'sand'
  takeaways: [string, string, string]
}

export const articles: Article[] = [
  {
    id: 'glass', title: '玻璃界面：先设计层次，再谈模糊', summary: '从一块悬浮导航开始，理解边缘高光、底色与内容对比度的关系。',
    category: 'design', tags: ['CSS', '材质', '无障碍'], date: '2026-12-18', minutes: 8, likes: 128, icon: 'layers', hue: 'cyan',
    takeaways: ['把导航、内容和临时浮层分别放在 Lens、Surface 与 Panel 上。', '边缘高光、内反射和底影由同一组变量控制，避免视觉层次倒置。', '以实际页面的文字对比度验收；阅读情境建议先使用 Crystal。'],
  },
  {
    id: 'native', title: '把网页还给浏览器：原生控件的七种用法', summary: '从键盘导航、自动填充到移动端选择器，少写一点自定义事件。',
    category: 'architecture', tags: ['HTML', '无障碍'], date: '2026-12-14', minutes: 11, likes: 96, icon: 'code', hue: 'violet',
    takeaways: ['先给每个控件关联可见标签，再考虑前缀图标和装饰。', '保留浏览器提供的键盘操作、自动填充与输入法行为。', '在小屏上用实际设备验证输入框与虚拟键盘。'],
  },
  {
    id: 'wall', title: '五点环境光：用 CSS 写一张会呼吸的壁纸', summary: '几条径向渐变足够。控制透明度，把最亮的区域留给玻璃边缘。',
    category: 'design', tags: ['CSS', '材质'], date: '2026-12-11', minutes: 6, likes: 81, icon: 'image', hue: 'mint',
    takeaways: ['先确定画布底色，然后把低透明度的光点安排在边角。', '用五层径向渐变给上方导航和下方浮动栏提供取样变化。', '暗色模式压住下方暖光，让内容保持稳定。'],
  },
  {
    id: 'logs', title: '让小型站点的更新日志更好读', summary: '版本号之外，告诉读者什么变了，以及他们下一次会看到什么。',
    category: 'notes', tags: ['写作', '文档'], date: '2026-12-08', minutes: 7, likes: 42, icon: 'document', hue: 'sand',
    takeaways: ['每条记录以读者看得到的变化为起点。', '给行为变更补一行具体的使用场景。', '发布后检查长标题、代码和表格在窄屏上的排版。'],
  },
  {
    id: 'shortcuts', title: '给个人站点加一个指令面板', summary: '让页面目录也能被搜索，并让最常用的操作保持一键可达。',
    category: 'tools', tags: ['Vue', '交互'], date: '2026-12-06', minutes: 9, likes: 74, icon: 'search', hue: 'cyan',
    takeaways: ['以导航数据为唯一来源，给每项补关键词与简短说明。', '把主题与清晰度当成动作，与搜索结果分别放置。', '测试打开、选择和关闭后的焦点恢复。'],
  },
  {
    id: 'wide-table', title: '数据表在手机上该长什么样？', summary: '允许横向浏览；对着重阅读的列表，提供一份堆叠结构。',
    category: 'architecture', tags: ['HTML', '无障碍'], date: '2026-12-04', minutes: 8, likes: 62, icon: 'chart', hue: 'violet',
    takeaways: ['保留宽屏表格语义，让列标题继续与单元格关联。', '用堆叠卡展示手机用户最需要的字段。', '切换结构时让隐藏的那份也离开可访问性树。'],
  },
  {
    id: 'read', title: '阅读界面的几个小尺度', summary: '行高、栏宽、标题节奏与代码块，会共同决定页面是否耐读。',
    category: 'notes', tags: ['写作', 'CSS'], date: '2026-12-02', minutes: 5, likes: 58, icon: 'pen', hue: 'mint',
    takeaways: ['将正文与元信息分开，使用稳定的标题刻度。', '用相近的间距组织引用、列表和图片注释。', '将密集表格放在可聚焦的横向浏览区内。'],
  },
  {
    id: 'focus', title: '用一张表检查交互的完成度', summary: '从空态到失败回退，逐个验证鼠标、键盘和触屏路径。',
    category: 'tools', tags: ['交互', '文档'], date: '2026-11-28', minutes: 10, likes: 67, icon: 'check', hue: 'sand',
    takeaways: ['把悬停、键盘聚焦和按压分别作为状态记录。', '检查功能在动画关闭或材质降级时仍然可操作。', '让成功、失败和空态有简短、具体的文字提示。'],
  },
]
