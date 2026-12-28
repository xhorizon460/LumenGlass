<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  LgBentoGrid, LgButton, LgEmptyState, LgGlassCard, LgGlassModal, LgGlassPopover,
  LgIcon, LgInput, LgKpiStrip, LgPagination, LgPill, LgSegmentedControl, LgSelect, LgSkeleton, LgTextarea, LgToggle,
  LgTitaniumCard, toggleThemeWithSweep, useLayer, useTheme, toast, type ViewportMode,
} from '../../lib'
import ActivityTable from '../shared/ActivityTable.vue'

type Preview = ViewportMode | 'auto'
withDefaults(defineProps<{ preview?: Preview }>(), { preview: 'auto' })
const emit = defineEmits<{ 'update:preview': [preview: Preview] }>()
const { theme, clarity, setClarity, toggleTheme } = useTheme()
const { viewportMode } = useLayer()
const viewportNames = { desktop: '桌面', tablet: '平板', mobile: '手机' }
const previews = [{ value: 'auto', label: '自动' }, { value: 'desktop', label: '桌面' }, { value: 'tablet', label: '平板' }, { value: 'mobile', label: '手机' }] as const
const variants = ['glass','primary','secondary','titanium-light','titanium-dark','ghost','danger'] as const
const tones = ['neutral','blue','green','orange','red','indigo'] as const
const surfaces = [
  { name: 'Lens', type: 'lens', cap: '01 / 浮动', text: '折射更明显，保留上下边缘的亮线。', icon: 'compass' },
  { name: 'Surface', type: 'surface', cap: '02 / 承载', text: '较轻的内反射，把注意力留给内容。', icon: 'layers' },
  { name: 'Panel', type: 'panel', cap: '03 / 聚焦', text: '提高底色密度，托住短时交互。', icon: 'grid' },
]
const swatches = [
  { token: 'blue', name: 'Apple Blue', light: '#0071E3', dark: '#389EFF' },
  { token: 'violet', css: 'indigo', name: 'Iris', light: '#5856D6', dark: '#8884FF' },
  { token: 'teal', name: 'Lagoon', light: '#169DB7', dark: '#45D1E6' },
  { token: 'green', name: 'Leaf', light: '#169447', dark: '#32D76B' },
  { token: 'accent', name: 'Cool Silver', light: '#CCD2DF', dark: '#CCD2DF' },
  { token: 'wall', name: 'Canvas', light: '#F5F7FB', dark: '#0A0B0F' },
]
const segment = ref('one')
const modal = ref(false)
const page = ref(1)
const form = ref({ title: '一份玻璃界面笔记', note: '', type: 'article' as string | number | null, public: true })
const showSkeleton = ref(true)
const demoOptions = [{ value: 'one', label: '最近' }, { value: 'two', label: '收藏', badge: 3 }, { value: 'three', label: '已归档', disabled: true }]
const kinds = [{ label: '文章', value: 'article' }, { label: '话题', value: 'topic' }, { label: '草稿', value: 'draft' }]
const kpis = computed(() => [
  { label: '系统色板', value: swatches.length, detail: '明暗两套取值' },
  { label: '基础材质', value: '03', detail: 'Lens / Surface / Panel' },
  { label: '当前清晰度', value: clarity.value === 'ultra' ? 'Ultra' : 'Crystal', detail: '即时生效' },
  { label: '阅读行高', value: '1.78', detail: '长文排版' },
])

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success('已复制', { description: value })
  } catch {
    toast.info(value, { description: '剪贴板不可用，可以手动复制此值。' })
  }
}
</script>

<template>
  <div class="demo-page components-page">
    <section class="lg-surface material-hero" aria-labelledby="materials-title">
      <div class="material-copy">
        <span class="demo-kicker">Material Lab <span class="edition">VOL. 02</span></span>
        <div>
          <h1 id="materials-title" class="demo-title">LumenGlass</h1>
          <p class="hero-line">把光、层次与反馈做成一套界面。</p>
        </div>
        <p class="demo-lede">从浮动导航到长文阅读，同一套玻璃可以轻盈，也可以清晰。试切主题、改变材质，或在三个站点模板里直接操作。</p>
        <div class="lg-row hero-actions">
          <LgButton variant="primary" @click="toggleThemeWithSweep(toggleTheme, $event)"><LgIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="17" />{{ theme === 'dark' ? '切换浅色' : '切换深色' }}</LgButton>
          <LgButton variant="secondary" @click="setClarity(clarity === 'ultra' ? 'crystal' : 'ultra')"><LgIcon name="layers" :size="17" />{{ clarity === 'ultra' ? '使用 Crystal' : '使用 Ultra' }}</LgButton>
          <span class="hero-shortcut"><kbd class="demo-kbd">⌘ K</kbd> <small>快速跳转</small></span>
        </div>
      </div>
      <div class="hero-specimen" aria-hidden="true">
        <span class="specimen-index">FIG. 01 <i /> OPTICAL STACK</span>
        <div class="specimen-rings" />
        <div class="lg-panel specimen-layer specimen-base"><i /><i /><i /></div>
        <div class="lg-surface specimen-layer specimen-mid" />
        <div class="lg-lens specimen-layer specimen-top"><LgIcon name="brand" :size="54" /></div>
        <span class="specimen-caption"><i /> INDEX OF LIGHT</span>
      </div>
      <div class="lg-between hero-preview">
        <div class="lg-row"><LgIcon :name="viewportMode" :size="17" /><span>当前预览：{{ viewportNames[viewportMode] }}</span></div>
        <LgSegmentedControl :model-value="preview" :options="previews" label="预览尺寸" @update:model-value="emit('update:preview', $event)" />
      </div>
    </section>

    <div class="demo-section-head"><div><span class="demo-kicker">01 / Material</span><h2>光学层级</h2></div><small>三层玻璃 · 一块钛金属</small></div>
    <LgBentoGrid variant="equal">
      <div v-for="surface in surfaces" :key="surface.type" class="surface-sample" :class="`lg-${surface.type}`">
        <LgIcon :name="surface.icon" :size="22" /><div><small>{{ surface.cap }}</small><h3>{{ surface.name }}</h3><p>{{ surface.text }}</p></div>
      </div>
      <LgTitaniumCard class="surface-sample titanium-sample">
        <LgIcon name="sparkles" :size="22" /><div><small>04 / 聚光</small><h3>Titanium</h3><p>深色拉丝，对应封面、置顶与精选。</p></div>
      </LgTitaniumCard>
    </LgBentoGrid>
    <LgGlassCard title="界面色板" subtitle="点击色号复制当前主题值，点击变量名复制 CSS 引用。">
      <div class="swatch-grid">
        <div v-for="color in swatches" :key="color.token" class="swatch">
          <button type="button" class="swatch-color" :style="{ '--swatch': `var(--lg-${color.css ?? color.token})` }"
            :aria-label="`复制 ${color.name} 色号`" @click="copy(theme === 'dark' ? color.dark : color.light)">
            <LgIcon name="copy" :size="15" />
          </button>
          <div><strong>{{ color.name }}</strong><span class="lg-mono">{{ theme === 'dark' ? color.dark : color.light }}</span></div>
          <button type="button" class="demo-text-button lg-mono" @click="copy(`var(--lg-${color.css ?? color.token})`)">--lg-{{ color.css ?? color.token }}</button>
        </div>
      </div>
    </LgGlassCard>

    <div class="demo-section-head"><div><span class="demo-kicker">02 / Controls</span><h2>交互控件</h2></div></div>
    <div class="demo-grid">
      <LgGlassCard title="操作按钮" subtitle="光泽、层级、禁用与加载状态。">
        <div class="lg-stack">
          <div class="lg-row"><LgButton v-for="variant in variants" :key="variant" :variant="variant" @click="toast.info(`按钮：${variant}`)">{{ variant }}</LgButton></div>
          <div class="lg-row"><LgButton size="sm">小号</LgButton><LgButton size="lg">大号</LgButton><LgButton loading>加载中</LgButton><LgButton disabled>禁用</LgButton><LgButton icon-only label="星标" @click="toast.success('已标记')"><LgIcon name="bookmark" /></LgButton></div>
        </div>
      </LgGlassCard>
      <LgGlassCard title="标签与分段" subtitle="方向键、Home 和 End 可切换可用选项。">
        <div class="lg-stack">
          <div class="lg-row"><LgPill v-for="tone in tones" :key="tone" :tone="tone" dot mono>{{ tone }}</LgPill><LgPill glass dot tone="blue" text="Optical" /></div>
          <div class="lg-row"><LgSegmentedControl v-model="segment" :options="demoOptions" label="内容视图" /><small>当前：{{ segment }}</small></div>
        </div>
      </LgGlassCard>
      <LgGlassCard title="表单输入" subtitle="原生控件保留键盘、自动填充和标签关联。">
        <div class="lg-stack">
          <LgInput v-model="form.title" label="标题" prefix-icon="pen" clearable clear-label="清除标题" :error="form.title ? undefined : '请输入标题。'" />
          <LgTextarea v-model="form.note" label="内容摘要" :rows="3" :max-length="100" placeholder="写下设计背后的一个决定" />
          <LgSelect v-model="form.type" label="内容类型" :options="kinds" placeholder="选择类型" />
          <LgToggle v-model="form.public" label="公开显示" description="开启后，卡片将出现在站点目录。" />
        </div>
      </LgGlassCard>
      <LgGlassCard title="浮层与反馈" subtitle="试试弹窗的 Esc、焦点循环和移动端底部面板。">
        <div class="lg-stack">
          <div class="lg-row">
            <LgButton variant="primary" @click="modal = true">打开玻璃弹窗</LgButton>
            <LgGlassPopover label="玻璃浮层">
              <template #trigger><LgIcon name="settings" :size="17" />打开浮层</template>
              <template #default="{ close }"><div class="lg-stack"><strong>快速设置</strong><p class="demo-muted">桌面使用光学菜单，手机使用底部弹窗。</p>
                <LgToggle v-model="form.public" label="公开显示" /><LgButton size="sm" @click="close()">完成</LgButton>
              </div></template>
            </LgGlassPopover>
          </div>
          <div class="lg-row">
            <LgButton size="sm" @click="toast.success('已保存界面设置')">成功</LgButton>
            <LgButton size="sm" @click="toast.info('当前使用 ' + clarity)">信息</LgButton>
            <LgButton size="sm" @click="toast.warning('这只是一份预览')">提醒</LgButton>
            <LgButton size="sm" variant="danger" @click="toast.error('示例：操作未完成')">错误</LgButton>
          </div>
          <LgToggle v-model="showSkeleton" label="展示加载骨架" />
          <LgSkeleton v-if="showSkeleton" :lines="3" :height="13" />
          <LgEmptyState v-else icon="folder" title="还没有草稿" description="有内容时，这里会显示最新一条。" />
        </div>
      </LgGlassCard>
    </div>

    <div class="demo-section-head"><div><span class="demo-kicker">03 / Data</span><h2>数据与阅读</h2></div></div>
    <LgKpiStrip :items="kpis" />
    <LgGlassCard title="最近内容" subtitle="桌面表格 · 手机堆叠卡片" no-padding>
      <ActivityTable />
      <template #footer><LgPagination v-model:current-page="page" :total-pages="8" label="内容分页" previous-label="上一页" next-label="下一页" /></template>
    </LgGlassCard>

    <LgGlassModal v-model="modal" title="玻璃弹窗" close-label="关闭">
      <template #default="{ close }">
        <div class="lg-stack">
          <p class="demo-lede">桌面面板使用弹簧缩放，手机则从底部进入，并关闭滚动区的多重模糊。</p>
          <LgInput label="试试键盘焦点" placeholder="按 Tab 或 Shift + Tab" data-lg-autofocus />
          <div class="lg-row"><LgButton @click="close()">返回</LgButton><LgButton variant="primary" @click="toast.success('交互正常'); close()">完成</LgButton></div>
        </div>
      </template>
    </LgGlassModal>
  </div>
</template>

<style scoped>
.material-hero { display: grid; grid-template-columns: minmax(0,1.12fr) minmax(0,1fr); overflow: hidden; }
.material-copy { display: grid; align-content: center; justify-items: start; gap: 18px; padding: clamp(22px,4.1vw,52px); }
.material-copy .demo-lede { max-width: 43ch; }
.edition { margin-inline-start: 5px; padding: 2px 6px; color: var(--lg-secondary); border: 1px solid var(--lg-line-strong); border-radius: 5px; letter-spacing: .08em; }
.hero-line { margin-top: 5px; color: var(--lg-secondary); font-size: clamp(14px,1.65vw,20px); font-weight: 600; letter-spacing: -.02em; }
.hero-actions { gap: 8px; }
.hero-shortcut { margin-inline-start: 4px; }
.hero-preview { grid-column: 1 / -1; padding: 11px clamp(14px,3.5vw,36px); border-top: 1px solid var(--lg-line); background: var(--lg-subtle); color: var(--lg-secondary); font-size: 13px; }
.hero-specimen {
  position: relative; min-height: 293px; display: grid; place-items: center; isolation: isolate; overflow: hidden;
  border-inline-start: 1px solid var(--lg-line);
  background:
    linear-gradient(90deg,var(--lg-line) 1px,transparent 1px) center / 34px 34px,
    linear-gradient(var(--lg-line) 1px,transparent 1px) center / 34px 34px,
    radial-gradient(ellipse 42% 54% at 47% 50%,color-mix(in srgb,var(--lg-blue) 28%,transparent),transparent),
    radial-gradient(ellipse 46% 40% at 81% 44%,color-mix(in srgb,var(--lg-teal) 22%,transparent),transparent);
}
.specimen-rings { position: absolute; width: 235px; aspect-ratio: 1; border-radius: 50%; border: 1px solid var(--lg-line-strong); box-shadow: 0 0 0 28px var(--lg-subtle), 0 0 0 29px var(--lg-line), 0 0 0 54px var(--lg-subtle), 0 0 0 55px var(--lg-line); }
.specimen-index, .specimen-caption { position: absolute; color: var(--lg-secondary); z-index: 1; font: 560 10px/1.5 var(--lg-font-mono); letter-spacing: .13em; }
.specimen-index { top: 16px; inset-inline-start: 16px; }
.specimen-index i, .specimen-caption i { display: inline-block; width: 12px; height: 1px; margin-inline: 4px; vertical-align: middle; background: var(--lg-blue); }
.specimen-caption { bottom: 14px; inset-inline-end: 15px; }
.specimen-layer { position: absolute; width: min(41%,200px); height: min(40%,125px); border-radius: 24px; transform: rotate(-18deg) skew(12deg); }
.specimen-base { display: flex; align-items: flex-end; padding: 12px; gap: 4px; translate: 28px 38px; }
.specimen-base i { width: 5px; height: 5px; background: var(--lg-link); opacity: .55; border-radius: 50%; }
.specimen-mid { translate: 0 0; }
.specimen-top { display: grid; place-items: center; translate: -26px -33px; backdrop-filter: blur(8px) saturate(180%); }
.specimen-top svg { transform: skew(-12deg) rotate(18deg); filter: drop-shadow(0 5px 12px #0071e355); }
.surface-sample { display: flex; align-items: flex-start; min-height: 106px; gap: 12px; padding: var(--lg-pad); }
.surface-sample > svg { color: var(--lg-link); margin-top: 5px; }
.surface-sample h3 { margin: 2px 0; font-size: 18px; font-weight: 690; }
.surface-sample p { color: var(--lg-secondary); font-size: 13.5px; }
.surface-sample small { font: 560 11px/1.4 var(--lg-font-mono); }
.titanium-sample { flex-direction: row; }
.swatch-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(132px,1fr)); gap: 12px; }
.swatch { display: grid; gap: 6px; }
.swatch > div { display: grid; font-size: 13px; }
.swatch .lg-mono { font-size: 11.5px; color: var(--lg-secondary); }
.swatch-color { display: grid; place-content: end; height: 50px; padding: 6px; cursor: pointer; border: 1px solid var(--lg-line-strong); border-radius: 9px; background: var(--swatch); box-shadow: inset 0 1px #ffffff60; }
.swatch-color svg { width: 23px; height: 23px; padding: 4px; border-radius: 5px; color: #111318; background: #ffffffe0; }
[data-viewport="mobile"] .material-hero { grid-template-columns: 1fr; }
[data-viewport="mobile"] .hero-specimen { min-height: 175px; order: -1; border-inline-start: 0; border-bottom: 1px solid var(--lg-line); }
[data-viewport="mobile"] .specimen-layer { height: 72px; width: 130px; }
[data-viewport="mobile"] .material-copy { gap: 13px; }
</style>
