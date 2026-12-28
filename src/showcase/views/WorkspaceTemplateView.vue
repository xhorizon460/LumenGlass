<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  LgBentoGrid, LgButton, LgGlassCard, LgGlassModal, LgIcon, LgInput, LgKpiStrip,
  LgPageHeader, LgPill, LgSegmentedControl, LgTitaniumCard, LgToggle, toast,
} from '../../lib'
import ActivityTable from '../shared/ActivityTable.vue'

const panels = [
  { id: 'workspace-auth-tab', ariaControls: 'workspace-auth-panel', label: '玻璃认证', value: 'auth' },
  { id: 'workspace-dashboard-tab', ariaControls: 'workspace-dashboard-panel', label: '通用工作台', value: 'dashboard' },
] as const
const panel = ref<'auth' | 'dashboard'>('auth')
const authOptions = [
  { value: 'login', label: '登录' }, { value: 'register', label: '注册' }, { value: 'reset', label: '找回密码' },
] as const
const mode = ref<'login' | 'register' | 'reset'>('login')
const email = ref('')
const name = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const formErrors = ref<Record<string, string>>({})
const confirmed = ref('')
const copy = computed(() => ({
  login: { title: '欢迎回来', subtitle: '使用邮箱与密码打开工作台。', button: '登录' },
  register: { title: '开始使用', subtitle: '创建你的工作台账户。', button: '注册' },
  reset: { title: '找回密码', subtitle: '填写邮箱，预览重置请求表单。', button: '提交重置请求' },
}[mode.value]))
watch(mode, () => { formErrors.value = {}; showPassword.value = false; password.value = ''; confirmPassword.value = ''; confirmed.value = '' })

function submitAuth() {
  const errors: Record<string, string> = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) errors.email = '请输入有效的邮箱地址。'
  if (mode.value !== 'reset' && password.value.length < 8) errors.password = '密码至少需要 8 个字符。'
  if (mode.value === 'register') {
    if (name.value.trim().length < 2) errors.name = '昵称至少需要 2 个字符。'
    if (confirmPassword.value !== password.value || !confirmPassword.value) errors.confirm = '两次输入的密码需要一致。'
  }
  formErrors.value = errors
  confirmed.value = ''
  if (Object.keys(errors).length) return
  const message = { login: '登录表单已通过验证', register: '注册表单已通过验证', reset: '重置请求已通过验证' }[mode.value]
  password.value = ''
  confirmPassword.value = ''
  showPassword.value = false
  confirmed.value = message
  toast.success(message, { description: '这是前端演示。' })
}

const metrics = ref({ visitors: 12482, views: 38062 })
const metricsInfo = ref('')
const kpis = computed(() => [
  { label: '独立访客', value: metrics.value.visitors.toLocaleString('en-US'), detail: '最近 7 天 · +12.4%' },
  { label: '页面浏览', value: metrics.value.views.toLocaleString('en-US'), detail: '最近 7 天 · +8.2%' },
  { label: '平均停留', value: '03:18', detail: '分钟与秒 · +0:12' },
  { label: '互动率', value: '6.8%', detail: '最近 7 天 · +0.6 点' },
])
const dashboardOptions = ref(false)
const showActivity = ref(true)
function refreshKpis() {
  metrics.value = { visitors: metrics.value.visitors + 7, views: metrics.value.views + 21 }
  metricsInfo.value = '示例指标已更新'
  toast.info(metricsInfo.value)
}
</script>

<template>
  <div class="demo-page workspace-page">
    <LgPageHeader title="站点工作台" subtitle="从进入站点，到浏览一周的变化。" />
    <div class="workspace-tabs">
      <LgSegmentedControl v-model="panel" :options="panels" label="工作台预览" role="tablist" />
    </div>

    <div v-if="panel === 'auth'" id="workspace-auth-panel" class="auth-preview" role="tabpanel" aria-labelledby="workspace-auth-tab">
      <LgTitaniumCard class="workspace-intro">
        <div class="lg-between"><span class="demo-kicker">Access / 01</span><LgIcon name="shield" :size="23" /></div>
        <div class="auth-mark" aria-hidden="true"><LgIcon name="brand" :size="60" /></div>
        <div class="lg-stack"><h2>给网站一个清晰的入口</h2><p class="demo-lede">将登录、注册与找回密码放在同一张玻璃卡里。原生输入控件和清楚的校验信息，让键盘和触屏都能顺畅完成操作。</p></div>
        <template #footer><LgPill tone="neutral">表单预览</LgPill><small>输入仅用于本次校验</small></template>
      </LgTitaniumCard>

      <section class="lg-surface lg-auth-card" aria-labelledby="auth-title">
        <header class="lg-auth-head"><span class="demo-kicker">Account</span><h2 id="auth-title" class="lg-auth-title">{{ copy.title }}</h2><p class="lg-auth-subtitle">{{ copy.subtitle }}</p></header>
        <div class="lg-auth-tabs" role="group" aria-label="认证方式">
          <button v-for="item in authOptions" :key="item.value" type="button" class="lg-auth-tab" :aria-pressed="mode === item.value" @click="mode = item.value">{{ item.label }}</button>
        </div>
        <form class="lg-auth-form" aria-label="认证表单" novalidate @submit.prevent="submitAuth">
          <LgInput v-if="mode === 'register'" v-model="name" class="lg-auth-input" label="昵称" prefix-icon="user" autocomplete="nickname" :error="formErrors.name" />
          <LgInput v-model="email" class="lg-auth-input" label="邮箱" type="email" prefix-icon="mail" autocomplete="email" placeholder="you@example.com" :error="formErrors.email" />
          <LgInput v-if="mode !== 'reset'" v-model="password" class="lg-auth-input" label="密码" :type="showPassword ? 'text' : 'password'" prefix-icon="lock"
            :autocomplete="mode === 'register' ? 'new-password' : 'current-password'" :error="formErrors.password">
            <template #suffix>
              <LgButton size="sm" icon-only variant="ghost" :label="showPassword ? '隐藏密码' : '显示密码'"
                :aria-pressed="showPassword" @click="showPassword = !showPassword"><LgIcon :name="showPassword ? 'eye-off' : 'eye'" :size="18" /></LgButton>
            </template>
          </LgInput>
          <LgInput v-if="mode === 'register'" v-model="confirmPassword" class="lg-auth-input" label="确认密码" :type="showPassword ? 'text' : 'password'"
            prefix-icon="lock" autocomplete="new-password" :error="formErrors.confirm" />
          <p v-if="confirmed" class="auth-confirmed lg-row" role="status"><LgIcon name="check" :size="16" />{{ confirmed }}</p>
          <LgButton type="submit" variant="primary" class="lg-auth-submit">{{ copy.button }}</LgButton>
        </form>
      </section>
    </div>

    <section v-else id="workspace-dashboard-panel" role="tabpanel" aria-labelledby="workspace-dashboard-tab" class="lg-stack">
      <LgTitaniumCard class="dashboard-banner">
        <div class="lg-between">
          <div><span class="demo-kicker">Overview / 07</span><h2>过去七天的站点概况</h2><p class="demo-lede">跟随访问、阅读与互动，看看哪些内容被留下。</p></div>
          <LgButton variant="titanium-light" @click="refreshKpis"><LgIcon name="refresh" :size="17" />刷新示例数据</LgButton>
        </div>
      </LgTitaniumCard>
      <p v-if="metricsInfo" class="demo-micro" role="status">{{ metricsInfo }}</p>
      <LgKpiStrip :items="kpis" />
      <LgBentoGrid>
        <LgGlassCard v-if="showActivity" title="近期内容活动" subtitle="最近发布、审阅或保存的站点内容。" no-padding>
          <ActivityTable />
        </LgGlassCard>
        <LgGlassCard v-else title="近期内容活动"><p class="demo-lede">活动表格已隐藏。可以在工作台设置里重新显示。</p></LgGlassCard>
        <template #rail>
          <LgGlassCard title="快速操作" no-padding>
            <div class="demo-stack-cells quick-actions">
              <button type="button" class="quick-action lg-row" @click="refreshKpis"><LgIcon name="pulse" /><span><strong>更新概况</strong><small>刷新当前访客与浏览数据</small></span><LgIcon name="arrow" :size="16" /></button>
              <button type="button" class="quick-action lg-row" @click="dashboardOptions = true"><LgIcon name="settings" /><span><strong>工作台设置</strong><small>选择是否显示近期活动</small></span><LgIcon name="arrow" :size="16" /></button>
              <button type="button" class="quick-action lg-row" @click="panel = 'auth'"><LgIcon name="shield" /><span><strong>认证预览</strong><small>返回玻璃登录表单</small></span><LgIcon name="arrow" :size="16" /></button>
            </div>
          </LgGlassCard>
        </template>
      </LgBentoGrid>
    </section>

    <LgGlassModal v-model="dashboardOptions" title="工作台设置" close-label="关闭设置">
      <template #default="{ close }">
        <div class="lg-stack"><LgToggle v-model="showActivity" label="显示近期活动" description="控制工作台中的表格与手机卡片。" />
          <LgButton variant="primary" @click="toast.success('已更新工作台设置'); close()">完成</LgButton></div>
      </template>
    </LgGlassModal>
  </div>
</template>

<style scoped>
.workspace-tabs { display: flex; }
.auth-preview { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.04fr); align-items: stretch; gap: 18px; width: min(100%,980px); margin: 4px auto 0; }
.workspace-intro { align-content: start; padding: clamp(17px,3vw,30px); }
.workspace-intro h2 { font-size: clamp(23px,2.7vw,34px); line-height: 1.15; font-weight: 720; text-wrap: balance; }
.workspace-intro :deep(.lg-badge) { color: #f5f6fa; background: #ffffff1e; }
.auth-mark { display: grid; place-items: center; min-height: 132px; border-radius: 14px; background: radial-gradient(ellipse at center,#48a4f736,transparent 65%), repeating-linear-gradient(110deg,transparent 0 9px,#ffffff0a 9px 10px); }
.lg-auth-head h2 { margin-top: 5px; }
.lg-auth-tabs { margin-block-end: 17px; }
.lg-auth-submit { margin-top: 5px; }
.auth-confirmed { color: var(--lg-status-green); font-size: 13px; }
.dashboard-banner h2 { font-size: clamp(22px,3vw,31px); font-weight: 710; }
.dashboard-banner p { margin-top: 3px; }
.quick-actions { display: grid; }
.quick-action { width: 100%; flex-wrap: nowrap; border: 0; background: none; color: var(--lg-text); text-align: start; font: inherit; cursor: pointer; }
.quick-action:focus-visible { outline-offset: -2px; }
.quick-action:hover { background: var(--lg-hover); }
.quick-action > span { flex: 1; min-width: 0; display: grid; }
.quick-action svg { color: var(--lg-link); }
[data-viewport="mobile"] .auth-preview { grid-template-columns: minmax(0,1fr); }
[data-viewport="mobile"] .auth-mark { min-height: 88px; }
</style>
