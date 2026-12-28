# LumenGlass 设计规范

本规范对应 [`css/tokens.css`](../css/tokens.css)、[`css/components.css`](../css/components.css)、[`css/prose.css`](../css/prose.css) 与 [`tailwind.preset.js`](../tailwind.preset.js)。两种接入方式共享这些材质和颜色。Vue 版 **额外** 提供导航、弹层、光学折射和主题扫掠；纯 CSS 版可以直接在静态页面上使用。

## 1. 材质层级：Lens、Surface、Panel、Titanium

先用层级引导视线，再用玻璃传达层级。页面背景只有一层环境光；同一个内容区优先使用一个主材质。普通卡片之间用留白和细线分隔，在标题、主操作或活动项上用颜色。

| 材质 | 类 / 组件 | 光学规则 | 典型用途 |
| --- | --- | --- | --- |
| Lens | `.lg-lens` / `LgTopbar`、`LgMobileBottomDock` | `--lg-dock-bg` 与 `--lg-dock-blur`；亮内边、暗外轮廓和顶部反光 `--lg-sheen`；`22px` 圆角 | 浮动顶栏、底部 Dock、少量全局操作 |
| Surface | `.lg-surface` / `LgGlassCard` | `--lg-card-bg` 与 `--lg-card-blur`；较弱的环边和阴影；`18px` 圆角 | 内容卡、文章列表、侧栏、指标；`.lg-auth-card` 共用此材质 |
| Panel | `.lg-panel` / `LgGlassModal`、桌面 CSS Popover | `--lg-pop`、`blur(24px) saturate(190%)`，加深的浮层影；基础圆角 `18px` | 有操作焦点的浮层、命令面板、Toast；移动弹层使用低成本实底 |
| Titanium | `.lg-titanium` / `LgTitaniumCard` | 深色多层刷纹和蓝白反射，无背景模糊；两个主题都保持深色 | 精选、置顶规则、大卡片焦点；同一屏通常只用一张 |

Titanium 的底层是 `linear-gradient(135deg,rgba(34,36,44,.94),rgba(18,19,24,.93) 52%,rgba(26,28,35,.95))`；往上叠 `repeating-linear-gradient(118deg,#ffffff04 0 1px,transparent 1px 3px)`，再叠左下 `radial-gradient(80% 70% at 12% 100%,#389eff33,transparent 60%)` 和右上 `radial-gradient(110% 90% at 88% 4%,#ffffff38,transparent 50%)`。内边为 `1px solid #ffffff29`，阴影为 `inset 0 1px 1px #ffffff50, 0 12px 24px -12px #11162566`，内边距 `20px 22px`。卡内覆写 `--lg-text: #F5F6FA`、`--lg-secondary: #DDDFE7`、`--lg-muted: #C1C5D1`、`--lg-line: #ffffff24`、`--lg-subtle: #ffffff17` 和 `--lg-link: #8CCAFF`。在卡内使用其他语义颜色时，按深色背景检查对比度。

## 2. Light / Dark 令牌与对比度

默认由 `:root` 提供 Light；`.lg-root[data-theme="light"]` 可在深色页面里独立恢复浅色。Dark 由 `:root[data-theme="dark"]`、`.dark:not([data-theme="light"])` 或 `.lg-root[data-theme="dark"]` 选择。主题数据属性放在 `.lg-root` 上即可驱动 CSS。颜色表中的透明度为实际 CSS 值，表中的 8 位十六进制值用 `#RRGGBBAA` 表示。

| 变量 | Light | Dark | 角色 |
| --- | --- | --- | --- |
| `--lg-wall` | `#F5F7FB` | `#0A0B0F` | 壁纸底色 |
| `--lg-solid` | `#FFFFFF` | `#20222B` | 实底回退 |
| `--lg-text` | `#111318` | `#F5F6FA` | 标题、主文本 |
| `--lg-secondary` | `#444955` | `#B6B9C5` | 正文、说明、标签 |
| `--lg-muted` | `#717786` | `#8C909E` | 短注释和辅助信息 |
| `--lg-blue` | `#0071E3` | `#389EFF` | 强调、轮廓和选中指示 |
| `--lg-link` | `#0062C4` | `#68B4FF` | 链接和蓝色徽标文字 |
| `--lg-green` | `#169447` | `#32D76B` | 基础绿 |
| `--lg-vivid` | `#28C76F` | `#32D76B` | 高亮绿 |
| `--lg-indigo` | `#5856D6` | `#8884FF` | 靛蓝徽标、语法关键词 |
| `--lg-teal` | `#169DB7` | `#45D1E6` | 青色配色 |
| `--lg-orange` | `#E58200` | `#FFA928` | 强调橙、图表 |
| `--lg-red` | `#E5352B` | `#FF554A` | 强调红、图表 |
| `--lg-status-green` | `#11783A` | `var(--lg-green)` → `#32D76B` | 成功状态文本 |
| `--lg-status-orange` | `#925200` | `var(--lg-orange)` → `#FFA928` | 警告状态文本 |
| `--lg-status-red` | `#BB2921` | `#FF8279` | 错误状态、表单错误 |
| `--lg-primary-fill` | `#0071E3` | `#0071E3` | 主按钮背景 |
| `--lg-primary-hover` | `#0062C4` | `#0062C4` | 主按钮悬停背景 |
| `--lg-accent` | `#CCD2DF` | `#CCD2DF` | 冷银配色 |
| `--lg-code` | `#004F9E` | `#8CCAFF` | 行内代码文字 |
| `--lg-code-bg` | `#F0F2F6` | `#1A1C24` | 行内代码底色 |
| `--lg-code-panel` | `rgba(255,255,255,.65)` | `rgba(10,11,15,.55)` | 代码块底色 |
| `--lg-table-head` | `linear-gradient(135deg,#eff7ff,#eff1f5)` | `linear-gradient(135deg,rgba(6,50,97,.2),#1a1c24)` | 正文表头 |
| `--lg-scrollbar` | `rgba(101,108,123,.42)` | `rgba(182,185,197,.38)` | 细滚动条滑块 |
| `--lg-select-chevron` | SVG 描边 `#444955` | SVG 描边 `#B6B9C5` | 选择器箭头 |

| 表面与控件变量 | Light | Dark |
| --- | --- | --- |
| `--lg-rim` | `rgba(255,255,255,.88)` | `rgba(255,255,255,.22)` |
| `--lg-outer` | `rgba(15,23,42,.075)` | `rgba(0,0,0,.55)` |
| `--lg-card-rim` | `var(--lg-rim)` | `rgba(255,255,255,.14)` |
| `--lg-card-outer` | `rgba(15,23,42,.06)` | `rgba(0,0,0,.45)` |
| `--lg-line` | `rgba(15,23,42,.075)` | `rgba(255,255,255,.09)` |
| `--lg-line-strong` | `rgba(15,23,42,.14)` | `rgba(255,255,255,.18)` |
| `--lg-subtle` | `rgba(15,23,42,.045)` | `rgba(255,255,255,.068)` |
| `--lg-hover` | `rgba(255,255,255,.48)` | `rgba(255,255,255,.085)` |
| `--lg-pop` | `rgba(255,255,255,.82)` | `rgba(26,28,36,.86)` |
| `--lg-pill-active-bg` | `linear-gradient(180deg,rgba(255,255,255,.78),rgba(255,255,255,.46))` | `linear-gradient(180deg,#ffffff38,#ffffff1a)` |
| `--lg-pill-rim` | `#fffffff2` | `#ffffff47` |
| `--lg-nav-pill-bg` | `rgba(255,255,255,.82)` | `rgba(255,255,255,.16)` |
| `--lg-nav-pill-border` | `rgba(255,255,255,.94)` | `rgba(255,255,255,.26)` |
| `--lg-utility-bg` | `rgba(255,255,255,.58)` | `rgba(255,255,255,.08)` |
| `--lg-utility-hover` | `rgba(255,255,255,.76)` | `rgba(255,255,255,.15)` |
| `--lg-utility-border` | `rgba(255,255,255,.80)` | `rgba(255,255,255,.14)` |
| `--lg-auth-text` | `#0F141E` | `#F3F6FC` |
| `--lg-auth-muted` | `#465064` | `#B0BCD0` |
| `--lg-auth-subtle` | `#7D89A0` | `#94A3BA` |
| `--lg-auth-border` | `rgba(15,23,42,.12)` | `rgba(255,255,255,.2)` |
| `--lg-auth-line` | `rgba(15,23,42,.09)` | `rgba(255,255,255,.11)` |
| `--lg-auth-field` | `rgba(255,255,255,.44)` | `rgba(8,11,18,.46)` |
| `--lg-auth-focus` | `rgba(255,255,255,.78)` | `rgba(12,16,28,.72)` |
| `--lg-auth-track` | `rgba(15,23,42,.06)` | `rgba(255,255,255,.07)` |
| `--lg-auth-active` | `rgba(255,255,255,.86)` | `rgba(255,255,255,.16)` |

组件规则：危险按钮实底为 `#BD3028`，主按钮和危险按钮使用白字；认证提交按钮从 `#0f87ff` 渐变到 `--lg-primary-fill`，悬停改用 `--lg-primary-fill` → `--lg-primary-hover`。徽标使用 `--lg-tone` 的 `12%` 混色作底，`neutral` 对应 `--lg-secondary`，`blue` 对应 `--lg-link`，`green` / `orange` / `red` 取 `--lg-status-*`，`indigo` 取 `--lg-indigo`。颜色混合不可用时，徽标回到 `--lg-subtle`。

**对比规则。** 用最终合成出的背景验收：普通文字以 `4.5:1` 为最低目标，大字、必须辨认的控制轮廓与焦点指示以 `3:1` 为最低目标。Light 的 `--lg-muted` 对白色约 `4.48:1`、对 `--lg-wall` 约 `4.18:1`，正文、字号小的关键信息和错误提示不要依赖它。`--lg-link` 在 Light 白底、Dark `--lg-solid` 上分别约为 `5.93:1`、`7.22:1`；默认主按钮实底搭配白字约 `4.70:1`。浅橙强调色不适合做浅底小字（`#E58200` 对白约 `2.79:1`），改用 `--lg-status-orange`。如果渐变较亮的一端会落在提交按钮文字下方，改用主按钮实底或压暗渐变。换壁纸、加渐变或使用半透明叠层后重新检查；必要时改用 `crystal` 或在信息区设实底。

### Tailwind v3 固定色阶

`primary` 是 Apple Blue，`accent` 是 Cool Silver，`dark` 是 Space Black 系列。这些是固定值，`dark:` 变体由 `.dark` 类启用。需要联动主题时用 `var(--lg-…)`，例如 `text-[var(--lg-text)]`。

| 阶 | `primary` | `accent` | `dark` |
| --- | --- | --- | --- |
| 50 | `#eff7ff` | `#f7f8fa` | `#f5f6fa` |
| 100 | `#dbeeff` | `#eff1f5` | `#e8eaf0` |
| 200 | `#bfe0ff` | `#dde1e8` | `#d0d4df` |
| 300 | `#8ccaff` | `#c7cbd4` | `#b6b9c5` |
| 400 | `#389eff` | `#a7adba` | `#8c909e` |
| 500 | `#0071e3` | `#858c9a` | `#5e6372` |
| 600 | `#0062c4` | `#656c7b` | `#393d4a` |
| 700 | `#004f9e` | `#474d5b` | `#272a34` |
| 800 | `#003e7d` | `#2e333f` | `#1a1c24` |
| 900 | `#063261` | `#1b1e27` | `#111218` |
| 950 | `#041f3f` | `#0e1016` | `#0a0b0f` |

背景实用类：`bg-gradient-primary` 为 `linear-gradient(135deg,#389eff,#0071e3)`；`bg-gradient-dark` 为 `linear-gradient(135deg,#1a1c24,#0a0b0f)`；`bg-gradient-glass` 为 `linear-gradient(135deg,rgba(255,255,255,.72),rgba(255,255,255,.22))`；`bg-gradient-radial` 读取 `--tw-gradient-stops`；`bg-mesh-gradient` 读取 `--lg-mesh`，搭配 `--lg-wall` 作为底色。图表系列配色可独立读取 [`chartPalette.ts`](../src/lib/tokens/chartPalette.ts) 的 `getSeriesColors(dark)` 和 `getChartSurfaceColors(dark)`；用标签和图例补充颜色编码。

## 3. 五点环境光壁纸

用 `background: var(--lg-mesh), var(--lg-wall)` 让背景有空间感。每行为 `radial-gradient(宽 高 at x y, 核心颜色, transparent 截止点)`，从表上方到下方依次叠放，表首在最上层。

| 光源 | Light：尺寸与位置；颜色；截止点 | Dark：尺寸与位置；颜色；截止点 |
| --- | --- | --- |
| 左上蓝 | `48% 40% at 8% 4%`；`rgba(92,174,255,.14)`；`68%` | `48% 42% at 10% 4%`；`rgba(0,113,227,.22)`；`68%` |
| 顶部紫 | `42% 36% at 50% 0%`；`rgba(146,134,255,.11)`；`66%` | `42% 36% at 52% 0%`；`rgba(114,92,245,.18)`；`66%` |
| 右上青绿 | `46% 40% at 92% 6%`；`rgba(62,212,186,.12)`；`68%` | `46% 40% at 90% 8%`；`rgba(36,196,140,.14)`；`68%` |
| 右下蓝 | `46% 38% at 86% 92%`；`rgba(112,172,255,.09)`；`70%` | `46% 38% at 84% 92%`；`rgba(41,151,255,.13)`；`70%` |
| 左下暖色 | `44% 38% at 14% 92%`；`rgba(255,206,168,.09)`；`70%` | `44% 38% at 14% 92%`；`rgba(255,206,168,.035)`；`70%` |

`.lg-standalone` 把壁纸绘在页面容器上（最小高度 `100dvh`）；`.lg-backdrop` 是固定铺满视口且忽略指针的墙纸层，`LgAppShell` 已包含它。保留中部低频色块给正文，在站点外层统一调整光源，别为每一个滚动内容块再加一套壁纸。

## 4. 双清晰度

`data-clarity="ultra"` 是默认模式，强调透射和高饱和度。`data-clarity="crystal"` 会增加遮盖和模糊，降低滤镜饱和度，让相邻卡片在滚动或背景变化时保持稳定。长文、讨论串、高密度表格优先选 `crystal`。这是独立于 `data-theme` 的偏好，Panel 的填充和桌面模糊值不随清晰度变化。

| 主题 / 模式 | Lens 背景和滤镜 | Surface 背景和滤镜 |
| --- | --- | --- |
| Light `ultra` | `linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.07) 55%,rgba(255,255,255,.14) 100%)`；`blur(8px) saturate(260%) brightness(1.07) contrast(1.05)` | `linear-gradient(155deg,rgba(255,255,255,.56),rgba(255,255,255,.36))`；`blur(10px) saturate(210%)` |
| Light `crystal` | `linear-gradient(180deg,#ffffff57,#ffffff24 55%,#ffffff38)`；`blur(11px) saturate(235%) brightness(1.05) contrast(1.03)` | `linear-gradient(155deg,#ffffffb8,#ffffff80)`；`blur(14px) saturate(190%)` |
| Dark `ultra` | `linear-gradient(180deg,rgba(48,52,64,.26) 0%,rgba(20,22,30,.12) 55%,rgba(28,30,38,.18) 100%)`；`blur(8px) saturate(250%) brightness(1.08) contrast(1.05)` | `linear-gradient(155deg,rgba(34,36,46,.48),rgba(20,22,28,.34))`；`blur(10px) saturate(200%)` |
| Dark `crystal` | `linear-gradient(180deg,rgba(46,48,58,.38),rgba(22,24,30,.20) 55%,rgba(30,32,40,.28))`；`blur(11px) saturate(230%) brightness(1.06) contrast(1.04)` | `linear-gradient(155deg,rgba(34,36,44,.62),rgba(22,23,29,.48))`；`blur(14px) saturate(185%)` |

模式把 `--lg-dock-bg` / `--lg-dock-blur` 解析为选中的 `--lg-dock-ultra` 或 `--lg-dock-crystal` 及其 `-filter`；`--lg-card-bg` / `--lg-card-blur` 对应 `--lg-card-ultra` 或 `--lg-card-crystal` 及其 `-filter`。宿主可调配方而无需改组件 class。少透明度偏好使用实底回退，优先于这两个模式。

## 5. 字体、节奏、边缘与阴影

`--lg-font`：`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Helvetica Neue", "Microsoft YaHei", sans-serif`。`--lg-font-mono`：`"SF Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`。Tailwind 的 `font-sans` 同序，`font-mono` 还在 Menlo 与 Consolas 之间加入 Monaco。字体取自系统可用字体。`.lg-root` 与 `.lg-mono` 启用 `font-variant-numeric: tabular-nums`，使指标、时间和列内数字随值变化时保持对齐。

| 项目 | 默认值 | Mobile 值或补充 |
| --- | --- | --- |
| `.lg-root` 正文 | `15.5px/1.5` | `14.5px/1.5` |
| 标题 / 指标 / 大标题 | `--lg-title: 28px` / `--lg-kpi: 32px` / `--lg-hero: 40px` | `22px` / `24px` / `32px` |
| 内容内边距、卡片间距 | `--lg-pad: 16px 18px`、`--lg-gap: 14px` | `14px`、`10px` |
| `.lg-row` / `.lg-between` | `8px` 间距，自动换行 | `.lg-stack` 用 `--lg-gap` 垂直排列 |
| `.lg-prose` | `15.5px/1.78`，最大 `72ch` | 保持阅读字号 |
| 正文 `h1` / `h2` / `h3` / `h4` | `clamp(25px,4vw,32px)` / `24px` / `20px` / `17px` | 标题行高 `1.23`；`h1` / `h2` 有底线 |
| 正文段落、列表 | 段落下距 `1em`，列表左/行首缩进 `1.55em` | 列表项间距 `.35em` |
| 正文代码 | 等宽 `13px`，行内圆角 `7px`；代码块圆角 `12px`、`blur(8px)` | 代码块关闭滤镜，水平滚动 |
| 正文引用与表格 | 引用 `4px` 蓝线、底色混合 `7%` 蓝；宽表格容器圆角 `12px`、表格最小 `24rem` | 表格容器横滚，单元格 `8px 10px`（默认 `10px 12px`） |
| 小 / 中 / 大按钮 | 最低 `34px` / `40px` / `46px` | 粗指针的图标按钮最低 `44×44px` |
| 输入、文本区 | 最低 `40px` / `90px`，字体 `15px/1.45` | 优先保持可点击和可输入面积 |
| Auth Card | 宽 `min(100%,510px)`，内边距 `clamp(18px,4vw,34px)`；标题 `30px` | `≤900px` 时标题 `23px`，表单间距 `12px`（默认 `16px`） |
| Auth 输入 / 提交 | 最低 `52px` / `54px`，圆角 `15px` | `≤900px` 时最低 `45px` / `47px`，圆角 `13px` |
| 滚动条 | `thin`；WebKit `8px`，滑块 `2px` 透明外边 | 只在 `.lg-root` 及后代使用 |

| 圆角变量 | 值 | 用例 |
| --- | --- | --- |
| `--lg-radius-small` | `9px` | 小按钮 |
| `--lg-radius-control` | `11px` | 标准按钮、输入框，`rounded-lg-control` |
| `--lg-radius-surface` | `18px` | 卡片、基础浮层，`rounded-lg-surface` |
| `--lg-radius-lens` | `22px` | Lens 框架 |
| `--lg-radius-sheet` | `24px` | Sheet 尺度；移动 Vue 弹层为 `24px 24px 18px 18px` |
| `--lg-radius-pill` | `999px` | 徽标、标签、活动胶囊 |

这里的边缘遵循「内反光、外定位、下投影」：Lens `1px` border 取 `--lg-rim`，`1px` outline 取 `--lg-outer`，再用 `::before` 叠 `--lg-sheen`。Light 是 `linear-gradient(180deg,#ffffff9e,#ffffff14 48%,transparent 52%)`，Dark 是 `linear-gradient(180deg,#ffffff29,#ffffff05 48%,transparent 52%)`。Surface 用 `--lg-card-rim`、`--lg-card-outer`，不叠顶部反光层。Panel 则用 `--lg-rim` 和 `0 22px 58px -10px #080f2438, var(--lg-card-shadow)` 提升层级。

**玻璃阴影栈**（从外部投影到细入射光，保持原有顺序）：

```css
/* Light */
--lg-elevation: 0 12px 32px -8px rgba(15,23,42,.11), 0 2px 6px rgba(15,23,42,.04),
  inset 0 1.5px 1px #fffffff5, inset 0 -1px 1px #ffffff8c, inset 1.5px 0 1px #ffffffa6, inset -1.5px 0 1px #ffffffa6;
--lg-card-shadow: 0 6px 22px -6px rgba(15,23,42,.065), 0 1px 2px rgba(15,23,42,.035),
  inset 0 1px #fffffffa, inset 1px 0 #ffffffb8;
--lg-pill-shadow: 0 3px 10px rgba(0,113,227,.12), inset 0 1px white, inset 0 -1px #00000008;
--lg-utility-shadow: 0 1px 4px rgba(15,23,42,.06), inset 0 1px rgba(255,255,255,.92);

/* Dark */
--lg-elevation: 0 16px 40px -8px #0000009e, 0 2px 10px #00000059,
  inset 0 1.5px 1px #ffffff47, inset 0 -1px 1px #ffffff14, inset 1.5px 0 1px #ffffff24, inset -1.5px 0 1px #ffffff24;
--lg-card-shadow: 0 10px 30px -8px #00000080, inset 0 1px #ffffff29, inset 1px 0 #ffffff12;
--lg-pill-shadow: 0 3px 12px #00000057, inset 0 1px #ffffff4d;
--lg-utility-shadow: 0 1px 4px rgba(0,0,0,.12), inset 0 1px rgba(255,255,255,.06);
```

**Tailwind v3 固定阴影**用于局部装饰：

| 类 | 值 |
| --- | --- |
| `shadow-glass` | `0 20px 54px rgba(15,23,42,.12), inset 0 1px rgba(255,255,255,.78)` |
| `shadow-glass-sm` | `0 8px 24px rgba(15,23,42,.08), inset 0 1px rgba(255,255,255,.88)` |
| `shadow-glow` | `0 0 0 1px rgba(0,113,227,.16), 0 10px 28px rgba(0,113,227,.14)` |
| `shadow-glow-lg` | `0 0 0 1px rgba(0,113,227,.2), 0 18px 48px rgba(0,113,227,.18)` |
| `shadow-card` | `0 8px 24px rgba(15,23,42,.07), inset 0 1px rgba(255,255,255,.9)` |
| `shadow-card-hover` | `0 16px 36px rgba(15,23,42,.11), inset 0 1px rgba(255,255,255,.96)` |
| `shadow-inner-glow` | `inset 0 1px rgba(255,255,255,.82)` |

另外，preset 提供 `rounded-4xl: 2rem` 和 `backdrop-blur-xs: 2px`。组件材质已经有阴影和模糊；为非玻璃元素使用这些工具类时，保留上下层级差异。

## 6. 动效与移动性能

- **弹簧。** 进入 `--lg-spring-enter: cubic-bezier(.22, 1.24, .36, 1)` 有轻微回弹；支持 CSS `linear()` 的浏览器用 `linear(0,.094,.303,.54,.752,.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,.993,.991,.991,.993,.995,1)`。离场 `--lg-spring-exit: cubic-bezier(.23, 1, .32, 1)` 平稳收束。
- **主题扫掠。** `toggleThemeWithSweep` 以触发元素（或视口中心）作为源，通过 `sweepFrom` / `sweepPage` 提交主题，`run: 720`、`letGo: 220`，其余阶段 `gather`、`hold`、`strike`、`beat`、`snap` 为 `0`。扫掠不可用、运行在默认测试环境或用户要求减少动态 / 透明度时，直接应用主题。纯 CSS 站点切换外层主题和系统色彩方案即可。
- **微交互。** 顶栏活动胶囊移动 `.44s`，分段指示 `.42s`，Toggle 滑块 `.36s`，都用进入曲线。普通按钮按下 `scale(.97)`，默认过渡 `.16s`；支持悬停的精细指针下，`hoverable` 内容卡上浮 `2px`，历时 `.22s`。Toast 使用 `.19s` 渐隐与 `.32s` 位移动画。
- **弹层。** 桌面 Modal 面板从 `scale(.88)` 在 `560ms` 内弹入；离场用 `180ms` 收缩到 `scale(.97)`。移动 Sheet 改为 `26px` 上滑进入（`240ms`）和 `16px` 下滑离场（`170ms`），背景约为 `95%` `--lg-solid`（可用时用 `color-mix`），Scrim 和 Sheet 不模糊。
- **移动反卡顿。** 滚动 Modal 内不要叠加多个高成本的 `backdrop-filter`；已内置禁用滚动区 Lens / Surface / Panel / Secondary 按钮 / Auth 输入的模糊，以及移动正文代码块的模糊。用 `transform`、`opacity` 做滑移；尺寸在布局或选择变化时测量，避免每帧都读布局。优先用一个局部滚动容器，并给 flex 子项预留 `min-height: 0`。移动弹层跟踪 `visualViewport`，键盘弹出时依实际可视高度限制内容。

Preset 还提供简单的 `animate-fade-in` / `slide-up` / `slide-down` / `slide-in-right`（均 `.3s ease-out`），`animate-scale-in`（`.2s ease-out`），以及 `animate-pulse-slow`（`3s cubic-bezier(.4,0,.6,1)`）、`animate-shimmer`（`2s linear`）、`animate-glow`（`2s ease-in-out alternate`）三种循环。用循环动画表达持续状态，给静态内容留出视觉安静区。

## 7. 响应式 Shell 与导航

| 视口 | 范围 | Vue 布局 |
| --- | --- | --- |
| Desktop | `≥1024px` | `LgTopbar` 悬浮 Lens，高 `≥76px`；`<1230px` 展示最多 5 个导航槽位，`≥1230px` 最多 6 个；内容区默认最大 `1280px` |
| Tablet | `768–1023px` | 紧凑的 `LgTopbar` 高 `≥66px`，最多 4 个槽位，优先显示 `shortLabel`；Bento 的主栏和侧栏上下排列，等宽网格两列 |
| Mobile | `<768px` | `LgMobileTopbar` 高 `≥54px`，保留标题和搜索入口；可选 `LgMobileBottomDock` 最多 5 个槽位；Bento 单列 |

`LgAppShell` 接收 `sections: LgNavSection[]`、`currentPath`、`pendingPath`，发出 `navigate(path)`；宿主维护路由。当前项由最长的路径段匹配决定。`pinDesktop` / `pinMobile` 让重要入口优先保留；超出容量时，导航最后一个槽位改为 `More` / `全部`，通往指令面板。

移动 Dock 展开时显示图标与文字，向下滚动后收为图标。CSS 回退的展开高度 `64px`、折叠高度 `52px`，宽 `min(calc(100% - 24px),410px)`，距底 `max(12px, env(safe-area-inset-bottom,0px))`。Shell 底部有 Dock 时为内容加 `calc(82px + env(safe-area-inset-bottom,0px))` 空间。`forcedViewport` 可以预览 Desktop / Tablet / Mobile；实际 CSS 媒体查询仍按窗口尺寸工作。静态版需由宿主实现同样的切换和安全区。

`LgCommandPalette` 可由按钮、`⌘K` / `Ctrl+K` 或 `More` 打开，检索页面名、分组、路径、说明和关键词，可切换主题与清晰度。列表支持 ↑ / ↓、Enter，Esc 关闭。正在编辑文本或其他模态弹层打开时，Shell 不抢占全局搜索快捷键。

默认叠放：顶部 `--lg-z-chrome: 35`，底部 `--lg-z-dock: 45`，Modal `--lg-z-dialog: 80`，Popover `--lg-z-popover: 130`，Toast `--lg-z-toast: 9999`。光学桥接为第三方非内联对话框保留 `120` / `121`，只在对应锚点上消除重复的 Tailwind translate，宿主的普通布局工具类可照常使用。

## 8. 可访问性与渐进回退

- 无模糊支持时，`@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` 让 Lens、Surface、Panel、Auth 卡和 Toast 使用 `--lg-solid`。内容位置、轮廓和阅读顺序保留。
- `prefers-reduced-transparency: reduce` 让上述表面、认证输入、玻璃与次级按钮、正文代码块回到实底，取消 `.lg-root` 及其后代的背景模糊。Vue 不启用光学画布或扫掠。
- `prefers-reduced-motion: reduce` 关闭 `.lg-root` 内的 CSS 动画和过渡，关闭平滑滚动；Vue 停用移动光学效果和主题扫掠，Modal 不等待进场动画。主题、导航和组件状态照常更新。
- Vue 在挂载时探测 WebGL2，无法用光学渲染时保留 CSS 胶囊、底部 Dock 和桌面浮层。纯 CSS 不需要探测 WebGL。受限渲染也要验证选中项、弹窗和拨动开关实际可用。
- 保留 `:focus-visible` 的 `2px solid var(--lg-blue)` 和 `2px` 偏移，标题、导航和图标按钮有可读名称。聚焦环清晰可见时，分段控件用箭头、Home / End 选择；Tab 组要为选项关联对应面板。表单用 label、`aria-describedby` 和 `aria-invalid` 关联说明及错误。状态徽标加文字，投票等开关添加 `aria-pressed` / `aria-checked`。
- Modal 提供标题或 `aria-label`，锁住后台滚动，限制 Tab 范围，关闭后恢复焦点。手机端不为搜索主动弹出软键盘。静态接入如果实现自己的模态交互，同样需要打开后的焦点位置、Esc、焦点回退和遮罩点击保护。
- 对可横滚的正文表格保留真 `<table>`，用带 `role="region"`、可读 `aria-label`、`tabindex="0"` 的 `.lg-prose-table` 包裹。正文链接默认有下划线，代码颜色和提示文本要能在相应背景上辨认。
- 弹层传送到 `body` 时有独立的 `.lg-root` 和主题属性。做全局换肤时，把规则应用到所有相应的 `.lg-root[data-theme="…"]`（包括浮层）；只写某个页面容器下的颜色覆写，传送出去的节点不会继承。

## 9. 页面配方

| 场景 | 组成 | 交互与小屏 |
| --- | --- | --- |
| 博客 | Lens 顶栏 → Bento 精选区（Surface 主卡 + Titanium 专栏）→ 分类与搜索 → 文章卡列表 + 作者、标签、订阅 | 用 `crystal` 加 `.lg-prose` 做阅读页。层级依次是标题、时间、标签和正文；窄屏侧栏下移，表格只在块内横滚。示例为 [`BlogTemplateView.vue`](../src/showcase/views/BlogTemplateView.vue)。 |
| 论坛 | `LgPageHeader` 和主操作 → 分组筛选 + 排序 → Titanium 置顶规则和 Surface 话题列表；侧栏显示活动、贡献者、热门标签 | 保持作者、板块、回复数和状态的稳定列序。发帖用 Modal，详情和回帖给长文本留空间；手机上用 Sheet 或独立页。示例为 [`ForumTemplateView.vue`](../src/showcase/views/ForumTemplateView.vue)。 |
| 文档站 | Lens 顶栏用于全局导航，主区用 `72ch` 的 `.lg-prose`，辅助目录可用单层 Surface | 使用 `crystal`，标题节点有稳定锚点，滚动定位时给悬浮顶栏预留间距。表格保留表头、代码使用局部横滚；窄屏把目录折叠为可访问的 `<details>` 或独立导航。 |
| 工作台 | Surface 指标条 + 内容列表、Titanium 快捷入口；认证页用 `.lg-auth-card` | `LgBentoGrid` 的 `analytics` 为 `minmax(0,1.62fr) minmax(285px,1fr)`；`LgGlassTable` 可用 `#mobile` 槽提供堆叠条目。标签、数字和趋势可分辨，避免在每个数据格上叠玻璃。示例为 [`WorkspaceTemplateView.vue`](../src/showcase/views/WorkspaceTemplateView.vue)。 |
