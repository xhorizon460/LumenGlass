# LumenGlass

[![Live Demo](https://img.shields.io/badge/Live%20Demo-LumenGlass%20Showcase-2856B9?style=for-the-badge)](https://xhorizon460.github.io/LumenGlass/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0EA5E9?style=for-the-badge)](LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5%2B-42B883?style=for-the-badge)](src/lib/)
[![Pure CSS](https://img.shields.io/badge/CSS-Framework%20Agnostic-6366F1?style=for-the-badge)](css/)

> **在线模板演示站（GitHub Pages）**：[https://xhorizon460.github.io/LumenGlass/](https://xhorizon460.github.io/LumenGlass/)
>
> 直达体验：[组件与规范](https://xhorizon460.github.io/LumenGlass/#/components) · [博客模板](https://xhorizon460.github.io/LumenGlass/#/blog) · [论坛模板](https://xhorizon460.github.io/LumenGlass/#/forum) · [工作台模板](https://xhorizon460.github.io/LumenGlass/#/workspace)

一套适合博客、论坛、文档站和工作台的光流液态玻璃（Liquid Glass）界面系统。五点环境光、三层玻璃材质和深色 Titanium 焦点卡共享同一组 `--lg-*`（LumenGlass）设计变量。主题有 `light` / `dark`，玻璃清晰度有 `ultra` / `crystal`，两者可以独立切换。

- **Pure CSS + Tailwind v3 preset**：通过 `<link>` 或 CSS 导入使用材质、表单和正文样式。适用于 React、Next.js、Astro 和静态 HTML。
- **Vue 3 + TypeScript**：提供响应式导航、指令面板、弹窗、Bento 布局、表单和消息反馈。可用时由 `@thegw/liquidglass-vue` 提供光学效果，受限时保留 CSS 样式、键盘操作与主题切换。
- **互动示例站**：展示全部基础组件，并提供博客、论坛和工作台三个模板。文章收藏、订阅、发帖、回复和表单都可在在线演示站或本地直接体验。

## 在线演示与快速开始

直接访问 [LumenGlass 在线演示站](https://xhorizon460.github.io/LumenGlass/)，或在仓库根目录启动本地预览：

```sh
pnpm install && pnpm dev
```

| 页面 | 在线直达 | 可以体验 |
| --- | --- | --- |
| 组件与规范 | [`#/components`](https://xhorizon460.github.io/LumenGlass/#/components) | 主题扫掠、清晰度、设备预览、色板和组件交互 |
| 博客模板 | [`#/blog`](https://xhorizon460.github.io/LumenGlass/#/blog) | 分类搜索、精选文章、阅读器和订阅表单 |
| 论坛模板 | [`#/forum`](https://xhorizon460.github.io/LumenGlass/#/forum) | 话题筛选、排序、投票、发帖和回复 |
| 工作台模板 | [`#/workspace`](https://xhorizon460.github.io/LumenGlass/#/workspace) | 登录、注册、找回密码界面，指标和活动列表 |

用 `⌘K` / `Ctrl+K` 查找页面。模板的数据和表单行为是前端演示，接入产品时由宿主应用提供真实认证、持久化和提交逻辑。

| 命令 | 用途 |
| --- | --- |
| `pnpm run typecheck` | 检查 Vue 和 TypeScript |
| `pnpm run test:run` | 运行 Vitest |
| `pnpm run build` | 将示例站构建到 `dist/` |
| `pnpm run build:lib` | 将 Vue 库的 ESM、样式和类型声明构建到 `dist-lib/` |

## 接入 A：Vue 3 + TypeScript

**使用构建好的包。** 在本仓库运行 `pnpm run build:lib` 后，可以运行 `pnpm pack` 打包，再在目标项目用 `pnpm add /path/to/lumen-glass-1.0.0.tgz` 安装本地包（路径和版本以实际产物为准）。宿主需提供 Vue `^3.5`。组件和样式分别导入：

```ts
// src/main.ts
import { createApp } from 'vue'
import { initTheme } from 'lumen-glass'
import 'lumen-glass/style.css'
import App from './App.vue'

initTheme()
createApp(App).mount('#app')
```

```vue
<!-- src/App.vue -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { LgAppShell, LgGlassCard, LgToastContainer, type LgNavSection } from 'lumen-glass'

const sections: LgNavSection[] = [{
  id: 'site',
  title: '站点',
  items: [
    { id: 'home', path: '/', label: '首页', icon: 'home' },
    { id: 'notes', path: '/notes', label: '笔记', icon: 'book' },
  ],
}]
const currentPath = ref('/')
const title = computed(() => currentPath.value === '/notes' ? '设计笔记' : '欢迎来访')
function navigate(path: string) { currentPath.value = path }
</script>

<template>
  <LgAppShell brand="雾光笔记" :sections="sections" :current-path="currentPath" :title="title"
    show-clarity-toggle @navigate="navigate">
    <LgGlassCard :title="title" subtitle="以内容为中心的阅读空间">
      <p>{{ currentPath === '/notes' ? '这里展示你的笔记。' : '从导航进入笔记。' }}</p>
    </LgGlassCard>
    <template #footer><small>雾光笔记 · 设计与开发</small></template>
    <LgToastContainer />
  </LgAppShell>
</template>
```

这个示例用 `ref` 演示导航，真正的站点可把 `currentPath` 接到路由或 URL 的 hash，把 `@navigate` 交给宿主处理。用 `#brand` 插槽替换默认棱镜标志（可调用插槽提供的 `goHome`），用 `#utilities`、`#mobile-actions`、`#footer` 插入站点自己的内容。`v-model:clarity` 可在应用层控制清晰度；`forcedViewport` 可用于预览。开发泛型分段控件时，可以从同一入口导入 `LgSegmentedOption` 类型，给 `LgSegmentedOption<T>` 传入字符串或数字类型。

**使用源码。** 保留 `src/lib/` 和 `css/` 的目录层级（`src/lib/styles.css` 会相对导入 `css/index.css`），在宿主准备 Vue、`@thegw/liquidglass-vue@0.6.1` 和 `@vueuse/core@^10.7`。如果入口是 `src/main.ts`，将包导入换成 `import { initTheme } from './lib'` 和 `import './lib/styles.css'`，组件和类型同样从 `./lib` 导入。两种方式都只需加载一次样式入口。

`useTheme()` 默认使用 `light` / `ultra`，把用户选择保存到 `localStorage` 的 `lg-theme`、`lg-clarity`，并同步同源标签页。在浏览器挂载前调用 `initTheme()` 可提前应用存储的选择。独立 `useTheme({ storageKey: 'my-theme' })` 会改用 `my-theme` 和 `my-theme-clarity`；`LgAppShell` 使用默认键。

## 接入 B：React / Next.js / Astro / 静态 HTML

在 React 客户端入口或 Next.js 的 `app/layout.tsx`（Pages Router 用 `pages/_app.tsx`）添加全局样式导入。在 Astro 中放在公共布局组件的 frontmatter。已安装包时使用：

```js
import 'lumen-glass/css'
```

从源码使用时，保留整个 `css/` 文件夹，通过项目中的相对路径导入 `css/index.css`。静态 HTML 把该文件夹放在页面旁边，用 `<link rel="stylesheet" href="./css/index.css">` 即可。纯 CSS 路径不要求 Vue、Tailwind 或编译步骤。主题、标签页、搜索等交互由宿主应用接管。

如果项目已经使用 Tailwind **v3**，可以在 `tailwind.config.js` 中额外接入 preset。它提供 `bg-primary-500`、`text-dark-950`、`shadow-glass`、`rounded-lg-surface` 等工具类；继续保留 CSS 导入以获得玻璃材质及模式变量。

```js
import glass from 'lumen-glass/tailwind-preset'

export default {
  presets: [glass],
  content: ['./index.html', './{src,app,pages,components}/**/*.{html,js,ts,jsx,tsx,astro,vue,mdx}'],
}
```

### 可直接粘贴的页面片段

静态站可以用这个页面骨架。下方的 Lens 导航放在 `<main>` 前面，其余四段放入 `<main>`。示例布局规则由宿主提供，可放在单独的样式表中。

```html
<!doctype html>
<html lang="zh-CN" class="lg-root lg-standalone" data-theme="light" data-clarity="crystal">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>雾光笔记</title>
  <link rel="stylesheet" href="./css/index.css">
  <style>
    body { margin: 0; }
    .demo-page { max-width: 1280px; margin-inline: auto; padding: 12px 18px 38px; }
    .demo-content { margin-block-start: 20px; }
    .demo-content > [id] { scroll-margin-block-start: 110px; }
    .demo-pad { padding: var(--lg-pad); }
    .demo-topbar {
      position: sticky; top: max(10px, env(safe-area-inset-top, 0px)); z-index: var(--lg-z-chrome);
      min-height: 76px; padding: 10px 20px; gap: 14px;
    }
    .demo-brand { color: var(--lg-text); font-weight: 720; text-decoration: none; }
    .demo-nav a {
      display: inline-flex; min-height: 44px; align-items: center; padding-inline: 12px;
      border-width: 1px; border-style: solid; border-radius: var(--lg-radius-pill); text-decoration: none;
    }
    .demo-nav a:not(.lg-active) { border-color: transparent; color: var(--lg-secondary); }
    @media (max-width: 767px) {
      .demo-page { padding: 8px 10px 24px; }
      .demo-topbar { min-height: 56px; padding: 6px 12px; gap: 4px; }
      .demo-nav a { padding-inline: 8px; }
    }
  </style>
</head>
<body>
  <div class="demo-page">
    <!-- Lens 导航放在这里 -->
    <main class="lg-stack demo-content">
      <!-- 卡片、文章、论坛帖子、登录表单放在这里 -->
    </main>
  </div>
</body>
</html>
```

**悬浮 Lens 导航。** 由宿主根据当前路由更新 `lg-active` 和 `aria-current`。

```html
<header class="lg-lens lg-between demo-topbar">
  <a class="demo-brand" href="#start">雾光笔记</a>
  <nav class="lg-row demo-nav" aria-label="主导航">
    <a class="lg-active" href="#article" aria-current="location">文章</a>
    <a href="#forum">讨论</a>
    <a href="#login">登录</a>
  </nav>
</header>
```

**Glass 卡片。** 用真实链接进入内容，卡片自身负责布局。

```html
<section class="lg-surface lg-stack demo-pad" id="start" aria-labelledby="card-title">
  <div class="lg-between">
    <h2 id="card-title">本周精选</h2>
    <span class="lg-badge lg-badge-indigo">编辑推荐</span>
  </div>
  <p>记录一次从色彩令牌到交互组件的设计过程。</p>
  <div class="lg-row">
    <a class="lg-btn lg-btn-primary" href="#article">阅读文章</a>
  </div>
</section>
```

**博客正文。** `.lg-prose` 给语义化内容统一排版；宽表格放入可聚焦的滚动容器。

```html
<article class="lg-surface lg-prose demo-pad" id="article" aria-labelledby="article-title">
  <h2 id="article-title">让玻璃感保持克制</h2>
  <p>把可读性放在第一位。正文保留足够的行高，并用 <code>crystal</code> 稳定底色。</p>
  <blockquote><p>玻璃的作用是交代层级，让读者知道哪里是内容，哪里可以操作。</p></blockquote>
  <h3>选择清晰度</h3>
  <pre><code><span class="lg-code-keyword">const</span> clarity = <span class="lg-code-string">'crystal'</span></code></pre>
  <div class="lg-prose-table" role="region" aria-label="清晰度一览" tabindex="0">
    <table>
      <thead><tr><th scope="col">模式</th><th scope="col">推荐场景</th></tr></thead>
      <tbody><tr><td>crystal</td><td>长篇文章和论坛讨论</td></tr></tbody>
    </table>
  </div>
</article>
```

**论坛帖子。** 把头像、板块、状态和时间组成容易扫描的元信息。

```html
<article class="lg-surface lg-stack demo-pad" id="forum" aria-labelledby="topic-title">
  <div class="lg-between">
    <div class="lg-row">
      <span class="lg-avatar" aria-hidden="true">林</span>
      <div><strong>林夏</strong><br><small><time datetime="2026-12-15">12 月 15 日</time></small></div>
    </div>
    <span class="lg-badge lg-badge-green">已解决</span>
  </div>
  <h2 id="topic-title">阅读区的代码表格如何适配手机？</h2>
  <p>给宽表格加局部滚动，保留表头和单元格的语义。</p>
  <div class="lg-row">
    <span class="lg-tag">前端设计</span>
    <a class="lg-btn lg-btn-sm lg-btn-ghost" href="#article">查看方案</a>
  </div>
</article>
```

**玻璃登录卡。** 示例假设宿主在 `/session` 接收 POST；用接入项目的认证方式替换该路径。

```html
<section class="lg-auth-card" id="login" aria-labelledby="login-title">
  <header class="lg-auth-head">
    <h2 class="lg-auth-title" id="login-title">欢迎回来</h2>
    <p class="lg-auth-subtitle">登录后继续阅读你的收藏。</p>
  </header>
  <form class="lg-auth-form" method="post" action="/session">
    <div class="lg-field">
      <label class="lg-label" for="login-email">邮箱</label>
      <input class="lg-auth-input" id="login-email" name="email" type="email" autocomplete="username" required>
    </div>
    <div class="lg-field">
      <label class="lg-label" for="login-password">密码</label>
      <input class="lg-auth-input" id="login-password" name="password" type="password" autocomplete="current-password" required>
    </div>
    <button class="lg-btn lg-auth-submit" type="submit">登录</button>
  </form>
</section>
```

在 React / Next.js 中，布局和元素一样；`class` 改成 `className`、`for` 改成 `htmlFor`、`tabindex="0"` 改成 `tabIndex={0}`，`autocomplete`、`datetime` 分别写成 `autoComplete`、`dateTime`。例如以下可直接作为 JSX 组件使用（加载上面的布局样式）：

```jsx
export function GlassHeader({ section = 'article' }) {
  const items = [['article', '文章'], ['forum', '讨论'], ['login', '登录']]
  return (
    <header className="lg-lens lg-between demo-topbar">
      <a className="demo-brand" href="#start">雾光笔记</a>
      <nav className="lg-row demo-nav" aria-label="主导航">
        {items.map(([id, title]) => (
          <a key={id} href={`#${id}`} className={section === id ? 'lg-active' : undefined}
            aria-current={section === id ? 'location' : undefined}>{title}</a>
        ))}
      </nav>
    </header>
  )
}
```

## 定制主题与材质

给外层 `.lg-root` 设置 `data-theme="light"` 或 `data-theme="dark"`，给需要保持稳重背景的页面设置 `data-clarity="crystal"`。让背景露出五点环境光时，静态站加 `.lg-standalone`；Vue 的 `LgAppShell` 已经渲染 `.lg-backdrop`。使用 Tailwind `dark:` 时，也要同步外层的 `.dark` 类；Vue 主题工具会自动更新 `<html>`。

把覆写放在框架样式之后。区分按钮底色（`--lg-primary-fill` / `--lg-primary-hover`）、强调色（`--lg-blue`）和文字链接（`--lg-link`），并分别检查高亮、聚焦及前景对比度。

```css
.lg-root.site-theme {
  --lg-primary-fill: #2856B9;
  --lg-primary-hover: #234BA6;
}
.lg-root.site-theme[data-theme="light"] {
  --lg-blue: #2856B9;
  --lg-link: #234BA6;
  --lg-wall: #F5F7FB;
  --lg-mesh:
    radial-gradient(48% 40% at 8% 4%, rgba(110,154,255,.14), transparent 68%),
    radial-gradient(42% 36% at 50% 0%, rgba(146,134,255,.11), transparent 66%),
    radial-gradient(46% 40% at 92% 6%, rgba(62,212,186,.12), transparent 68%),
    radial-gradient(46% 38% at 86% 92%, rgba(112,172,255,.09), transparent 70%),
    radial-gradient(44% 38% at 14% 92%, rgba(255,206,168,.09), transparent 70%);
}
.lg-root.site-theme[data-theme="dark"] {
  --lg-blue: #86ABFF;
  --lg-link: #A0BCFF;
}
```

- 保留环境光的柔和透明度，调整 `--lg-mesh` 的色彩或坐标，每次只改一束光。
- `ultra` 更通透，适合演示和视觉焦点；`crystal` 的底色更稳定，适合长文和讨论列表。
- Tailwind preset 的色阶和部分光晕是固定值。需要让实用类随主题变化时，可用 `bg-[var(--lg-primary-fill)]`；要改 preset 色阶，可在宿主的 `theme.extend.colors` 覆写。

## 项目结构

| 路径 | 内容 |
| --- | --- |
| [`css/`](css/) | 令牌、纯 CSS 组件、正文排版和聚合入口 `index.css` |
| [`tailwind.preset.js`](tailwind.preset.js) | 可选的 Tailwind v3 设计工具类配置 |
| [`src/lib/`](src/lib/) | Vue 组件、主题和导航工具、图表配色，公共入口 `index.ts` |
| [`src/showcase/`](src/showcase/) | 组件展厅与博客、论坛、工作台模板 |
| [`tests/`](tests/) | 主题、导航、组件、表单和模板交互测试 |
| `dist/` / `dist-lib/` | 示例站产物 / Vue 库 ESM、CSS 和 `.d.ts` |

查阅 [设计规范](docs/DESIGN_SPEC.md) 获取完整令牌值与布局规则，或打开 [AI Prompt Kit](docs/AI_PROMPT_KIT.md) 复制给编码助手。

## 许可证

代码和文档使用 [MIT License](LICENSE)。Vue 样式产物包含 `@thegw/liquidglass-vue` 的 MIT 样式，原版权声明如下（许可条款同为 MIT）：

```text
Copyright (c) 2026 LiquidGlass-Vue contributors
Copyright (c) 2026 Bilal Abdullah Gürşen
```
