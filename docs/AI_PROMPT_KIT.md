# LumenGlass AI Prompt Kit

将下面的提示词交给 Cursor、Claude、Codex 或 Antigravity 等编码助手。先替换方括号内的内容，再附上仓库里的 `css/`、[设计规范](DESIGN_SPEC.md) 和 [README 接入示例](../README.md)。如果只能发文本，可以把后面的速查表一起粘贴。

## 复制这段设计系统提示词

```text
在我的现有工程里实现一个 LumenGlass（光流液态玻璃）页面。保留工程已有技术栈与路由。

项目技术栈：[React / Next.js / Astro / Vue 3 / 静态 HTML，选一项]
页面用途：[个人博客 / 讨论论坛 / 产品文档 / 工作台 / 其他]
页面结构与内容：[例如：首页精选、文章列表、作者卡、订阅入口；简体中文]
需要能操作的功能：[例如：类别筛选、站内搜索、主题切换、保存偏好]
视觉默认：[light 或 dark；ultra 或 crystal，阅读型站点优先 crystal]

按以下约定实现：

1. 已有 LumenGlass 样式就直接复用。纯 CSS 路径导入 lumen-glass/css，或将 css/ 全目录放入工程后导入 css/index.css。静态 HTML 用 <link>。如果工程已有 Tailwind v3，可叠加 lumen-glass/tailwind-preset；无需为玻璃材质引入 Tailwind。Vue 3 可导入 lumen-glass 的组件与类型，并加载 lumen-glass/style.css。使用源码则引入 src/lib 和 src/lib/styles.css。仅在 Vue 路径选用内置光学效果。
2. 根节点使用 .lg-root、data-theme 与 data-clarity；静态页面用 .lg-standalone 或单独的 .lg-backdrop，把五点环境光置于最底部。Light 底色 #F5F7FB，Dark 底色 #0A0B0F；左上蓝、顶中紫、右上青绿、右下蓝、左下暖色。复制 tokens.css 的透明度、位置与渐变尺寸。两种主题沿用 Apple Blue 主按钮和冷银配色。避免高饱和满屏渐变和粗亮描边。
3. 用三层材质分配功能：.lg-lens 做导航与少量悬浮操作，用 .lg-surface 放正文、表单和列表，用 .lg-panel 放弹层。需要焦点时用一张 .lg-titanium，保留深灰刷纹和低强度反射。以 1px 高光边、外轮廓和柔和投影组合出层次。已经使用材质类时不额外叠一层 blur 或重阴影。
4. 复用 CSS 变量与语义类，避免逐块硬编码颜色。正文遵循系统 SF Pro / PingFang SC，.lg-prose 使用 15.5px / 1.78，宽度最多 72ch。指标和时间启用 tabular-nums。标题、引用、代码与表格使用真元素，代码块局部横滚，宽表格包 .lg-prose-table 并保留表头与可聚焦的滚动区域。
5. 桌面 >= 1024px 使用悬浮 Lens 顶栏和居中正文，内容区最大 1280px。768–1023px 使用紧凑顶栏，主内容与侧栏一般上下叠放。< 768px 显示移动标题栏，导航较多时用可折叠底部 Dock，预留安全区和最后一行内容的空间。窄屏的长表格用可横滚区域或等价的堆叠条目。Vue 用 LgAppShell 接收 LgNavSection[]，通过 currentPath 与 navigate 连接宿主路由；静态站提供真实 href。
6. 动效优先用 transform 和 opacity。交互进入用 --lg-spring-enter，退场用 --lg-spring-exit；按钮按压 scale(.97)，可悬停的内容卡上浮 2px。Vue 用 toggleThemeWithSweep 保留光学主题扫掠及其即时回退；纯 CSS 路径切换 data-theme 支持相同的主题，不仿制光学画布。在移动滚动弹层中关闭内层背景模糊，弹层尽量只使用一个滚动容器。
7. 支持键盘与辅助技术：保留 :focus-visible，图标按钮需要名称，输入框有 label、说明与错误关联。状态用文字和图标辅助颜色。若实现指令面板，支持 ⌘K / Ctrl+K、上下键、Enter 和 Esc；编辑输入时不拦快捷键。模态窗口控制焦点、锁滚动并在关闭后把焦点还给触发器。检查实际合成背景上的对比度。
8. 让不支持 backdrop-filter 的环境回到 --lg-solid，并遵循 prefers-reduced-transparency / prefers-reduced-motion。主题切换和基本操作在回退时都可用。纯 CSS 集成保持语义化 HTML 与最少的宿主交互脚本。

交付：给出可运行的页面、局部样式、数据和实际的交互实现。区分宿主现有功能与本地演示逻辑。若能读取框架源码，以源码为准；没有文件时按我附的备忘表实现，额外的布局规则用项目自己的命名，列明仍需核对的值。

验收：分别检查 light / dark、ultra / crystal、桌面 / 平板 / 窄屏、键盘操作，以及减少透明度和动态效果的模式。正文可读、表单有反馈、主要导航可达；移动滚动时不堆叠模糊面。
```

## 可随提示词一起粘贴：变量速查

| 变量 | Light / Dark（未分列时两者相同） | 参考用途 |
| --- | --- | --- |
| `--lg-wall` | `#F5F7FB` / `#0A0B0F` | 五点壁纸底色，覆盖其上的渐变由 `--lg-mesh` 提供 |
| `--lg-solid` | `#FFFFFF` / `#20222B` | 少透明度、不支持模糊、稳定阅读底色 |
| `--lg-text` | `#111318` / `#F5F6FA` | 标题和关键信息 |
| `--lg-secondary` | `#444955` / `#B6B9C5` | 可读正文和普通标签 |
| `--lg-muted` | `#717786` / `#8C909E` | 辅助信息；浅色的小号关键信息优先用 `--lg-secondary` |
| `--lg-blue` / `--lg-link` | `#0071E3` / `#389EFF`；`#0062C4` / `#68B4FF` | 强调与聚焦 / 链接与蓝徽标文字 |
| `--lg-primary-fill` / `--lg-primary-hover` | `#0071E3` / `#0062C4`（两个主题相同） | 实底主按钮及悬停 |
| `--lg-accent` | `#CCD2DF` | 冷银色 |
| `--lg-status-green` / `--lg-status-orange` / `--lg-status-red` | `#11783A` / `#32D76B`；`#925200` / `#FFA928`；`#BB2921` / `#FF8279` | 成功、警告、错误文字 |
| `--lg-rim` / `--lg-outer` | `rgba(255,255,255,.88)` / `rgba(255,255,255,.22)`；`rgba(15,23,42,.075)` / `rgba(0,0,0,.55)` | 1px 高光边 / 外轮廓 |
| `--lg-line` / `--lg-line-strong` | `rgba(15,23,42,.075)` / `rgba(255,255,255,.09)`；`rgba(15,23,42,.14)` / `rgba(255,255,255,.18)` | 分隔线 / 控件和表格边线 |
| `--lg-subtle` | `rgba(15,23,42,.045)` / `rgba(255,255,255,.068)` | 轻底色 |
| `--lg-pop` | `rgba(255,255,255,.82)` / `rgba(26,28,36,.86)` | Panel 背景，桌面模糊 `blur(24px) saturate(190%)` |
| `--lg-dock-bg` / `--lg-card-bg` | 由 `data-clarity` 选择 `--lg-dock-ultra` / `-crystal` 和 `--lg-card-ultra` / `-crystal` | Lens 与 Surface 背景 |
| `--lg-dock-blur` / `--lg-card-blur` | `ultra` 的模糊半径 `8px` / `10px`；`crystal` 为 `11px` / `14px` | Lens 与 Surface 的完整 `-filter` 还含饱和度等值，按主题复制 |
| `--lg-code` / `--lg-code-bg` | `#004F9E` / `#8CCAFF`；`#F0F2F6` / `#1A1C24` | 行内代码前景 / 背景 |
| `--lg-radius-small` / `--lg-radius-control` / `--lg-radius-surface` | `9px` / `11px` / `18px` | 小控件 / 控件 / 卡片 |
| `--lg-radius-lens` / `--lg-radius-sheet` / `--lg-radius-pill` | `22px` / `24px` / `999px` | Lens / Sheet / 胶囊 |
| `--lg-pad` / `--lg-gap` | `16px 18px` / `14px`；Mobile 用 `14px` / `10px` | 卡片内边距 / 布局间距 |
| `--lg-spring-enter` | `cubic-bezier(.22,1.24,.36,1)`，支持 `linear()` 时用采样曲线 | 进入和选中指示滑动 |
| `--lg-spring-exit` | `cubic-bezier(.23,1,.32,1)` | 退场 |

完整 `--lg-mesh` 配方可直接粘贴。把它加入外层主题 CSS，背景由 `.lg-standalone` 或 `.lg-backdrop` 绘制。

```css
.lg-root[data-theme="light"] {
  --lg-wall: #F5F7FB;
  --lg-mesh:
    radial-gradient(48% 40% at 8% 4%, rgba(92,174,255,.14), transparent 68%),
    radial-gradient(42% 36% at 50% 0%, rgba(146,134,255,.11), transparent 66%),
    radial-gradient(46% 40% at 92% 6%, rgba(62,212,186,.12), transparent 68%),
    radial-gradient(46% 38% at 86% 92%, rgba(112,172,255,.09), transparent 70%),
    radial-gradient(44% 38% at 14% 92%, rgba(255,206,168,.09), transparent 70%);
}
.lg-root[data-theme="dark"] {
  --lg-wall: #0A0B0F;
  --lg-mesh:
    radial-gradient(48% 42% at 10% 4%, rgba(0,113,227,.22), transparent 68%),
    radial-gradient(42% 36% at 52% 0%, rgba(114,92,245,.18), transparent 66%),
    radial-gradient(46% 40% at 90% 8%, rgba(36,196,140,.14), transparent 68%),
    radial-gradient(46% 38% at 84% 92%, rgba(41,151,255,.13), transparent 70%),
    radial-gradient(44% 38% at 14% 92%, rgba(255,206,168,.035), transparent 70%);
}
```

## 可随提示词一起粘贴：类与组件速查

| 目标 | 纯 CSS | Vue |
| --- | --- | --- |
| 主题与版心 | `.lg-root`, `.lg-standalone`, `.lg-backdrop`；宿主设置宽度和定位 | `LgAppShell`、`useTheme`；`#brand`、`#utilities`、`#mobile-actions`、`#footer` |
| 顶栏、活动项 | `.lg-lens`, `.lg-active`；宿主实现当前项与路由 | `LgTopbar`、`LgMobileTopbar`、`LgMobileBottomDock`、`LgCommandPalette` |
| 页头、列表、精选 | `.lg-surface`, `.lg-titanium`, `.lg-stack`, `.lg-row`, `.lg-between`, `.lg-mono` | `LgPageHeader`、`LgBentoGrid`、`LgGlassCard`、`LgTitaniumCard`、`LgKpiStrip` |
| 常用按钮 | `.lg-btn` 加一个 `.lg-btn-{primary,secondary,glass,ghost,danger,titanium-light,titanium-dark}`；可加 `.lg-btn-sm`、`.lg-btn-lg`、`.lg-btn-icon` | `LgButton` 的 `variant`、`size`；图标按钮传 `label` |
| 徽标、标签 | `.lg-badge`（`data-tone` 可选 `blue`、`green`、`orange`、`red`、`indigo`）、`.lg-badge-dot`、`.lg-tag`, `.lg-avatar`, `.lg-divider` | `LgPill`、`LgIcon`、`LgSegmentedControl` |
| 普通表单 | `.lg-field`, `.lg-label`, `.lg-input`, `.lg-textarea`, `.lg-select`, `.lg-hint`, `.lg-error` | `LgInput`、`LgTextarea`、`LgSelect`、`LgToggle` 的 `v-model` |
| Auth 表单 | `.lg-auth-card`, `.lg-auth-head`, `.lg-auth-title`, `.lg-auth-subtitle`, `.lg-auth-tabs`, `.lg-auth-tab`, `.lg-auth-form`, `.lg-auth-input`, `.lg-btn.lg-auth-submit` | 相同 CSS，与自有认证流程或工作台示例配合 |
| 正文与代码 | `.lg-prose`, `.lg-prose-table`, `.lg-code-keyword`, `.lg-code-string`, `.lg-code-comment` | HTML 内容包在 `.lg-prose` 中；数据列表也可用 `LgGlassTable` |
| 弹层与反馈 | `.lg-panel`, `.lg-toast`, `.lg-toast-title`；宿主处理显示、关闭、通知读出 | `LgGlassModal`、`LgGlassPopover`、`LgToastContainer` + `useToast()` |
| 轻量分页和加载 | 语义导航与 `.lg-btn`；空状态用标题描述 | `LgPagination`、`LgSkeleton`、`LgEmptyState` |

给助手指定明确的内容骨架。例如：「博客：首页用两栏精选，下面按主题筛选；文章页默认 `crystal`，配可键盘滚动的示例表格」「论坛：置顶栏只用一张 Titanium 卡，帖子行含板块标签、作者、时间、回复计数，移动端可用底部 Sheet 发帖」。完整取值、投影层和回退条件见 [设计规范](DESIGN_SPEC.md)。
