<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{ name: string; size?: number | string; label?: string }>(), { size: 20 })
const id = useId()
const icons: Record<string, string> = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  grid: 'M3.5 3.5h6v6h-6zm11 0h6v6h-6zm0 11h6v6h-6zm-11 0h6v6h-6z',
  apps: 'M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01',
  book: 'M12 5.5C9.2 3.4 6.1 3.4 3 4.5v15c3.1-1.1 6.2-1.1 9 1 2.8-2.1 5.9-2.1 9-1v-15c-3.1-1.1-6.2-1.1-9 1v15',
  document: 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
  pen: 'm4 16 11-11 4 4L8 20H4zm9-9 4 4m-3 9h6',
  message: 'M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L4 21l1.5-4.4a8.5 8.5 0 1 1 15-5.1ZM8 11.5h.01m4 0h.01m4 0h.01',
  heart: 'M12 20.3 4.7 13a4.7 4.7 0 0 1 6.6-6.7l.7.7.7-.7a4.7 4.7 0 0 1 6.6 6.7z',
  bookmark: 'M6 4h12v16l-6-4-6 4z',
  flame: 'M13 3c.4 4-1.8 4.9-1.8 7a3 3 0 0 0 .5 1.6c-2.5-.4-3.2-2.4-3.2-3.8C5.6 10 5 12.1 5 14a7 7 0 0 0 14 0c0-3.6-2.6-7.8-6-11Z',
  hash: 'M10 3 7 21M17 3l-3 18M4 9h16M3 15h16',
  tag: 'M3 4h8l10 10-7 7L3 10zm4 4h.01',
  share: 'M12 15V3m-4 4 4-4 4 4M5 12v8h14v-8',
  code: 'm8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16',
  compass: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5-4-2.4 5.6L8 16l2.4-5.6L16 8Z',
  sparkles: 'm11.5 3 2.1 5.9 5.9 2.1-5.9 2.1-2.1 5.9-2.1-5.9-5.9-2.1 5.9-2.1zM19 3v4m-2-2h4m-2 12v4m-2-2h4',
  layers: 'm12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
  chart: 'M4 4v16h16M8 15l4-5 4 2 4-6',
  pulse: 'M2 12h5l2-6 4 12 2-6h7',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21v-2a7 5 0 0 1 14 0v2',
  people: 'M14 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM4 20v-2a7 5 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 2 4v2',
  bell: 'M18 8a6 6 0 0 0-12 0v5l-2 3h16l-2-3zm-8 11a2 2 0 0 0 4 0',
  search: 'M16.5 10.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM15 15l5 5',
  moon: 'M19.5 15.2A8.1 8.1 0 0 1 9 4a8.3 8.3 0 1 0 10.5 11.2Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19',
  settings: 'm10 3-.6 2.6-2 .9L5 5.4l-2 3.5 2 1.7v2.8l-2 1.7 2 3.5 2.4-1.1 2 .9L10 21h4l.6-2.6 2-.9 2.4 1.1 2-3.5-2-1.7v-2.8l2-1.7-2-3.5-2.4 1.1-2-.9L14 3zM14.6 12a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0Z',
  shield: 'm12 3 7 3v6c0 4.1-3.3 7.2-7 9-3.7-1.8-7-4.9-7-9V6zm-3 9 2 2 4-4',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18m-9-9c-4 4-4 14 0 18 4-4 4-14 0-18Z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  image: 'M4 4h16v16H4zm0 12 5-5 4 4 2-2 5 5m-4-9h.01',
  trophy: 'M8 4h8v7a4 4 0 0 1-8 0zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 0h8',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  check: 'm5 12 4 4L19 6',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  down: 'm6 9 6 6 6-6',
  up: 'm6 15 6-6 6 6',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  'arrow-up-right': 'M6 18 18 6M8 6h10v10',
  copy: 'M8 8h12v12H8zm8-4H4v12',
  refresh: 'M20 11a8 8 0 0 0-13-5L4 9m0-5v5h5m-5 4a8 8 0 0 0 13 5l3-3m0 5v-5h-5',
  desktop: 'M3 4h18v13H3zm9 13v4m-4 0h8',
  tablet: 'M5 3h14v18H5zm7 15h.01',
  mobile: 'M7 3h10v18H7zm4 15h2',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  'eye-off': 'm3 3 18 18M10 6c.6-.1 1.3-.2 2-.2 6.5 0 10 6.2 10 6.2a15 15 0 0 1-3.2 3.5m-2.8 1.7a10 10 0 0 1-4 .8C5.5 18 2 12 2 12a15 15 0 0 1 4-4',
  filter: 'M4 5h16l-6 7v6l-4 2v-8z',
  send: 'm3 10 18-6-6 17-4-7zm8 4L21 4',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-1v5m0-8h.01',
  warning: 'M12 3 2 20h20zm0 6v4m0 3h.01',
  mail: 'M3 5h18v14H3zm0 1 9 7 9-7',
  lock: 'M6 10h12v11H6zm3 0V7a3 3 0 0 1 6 0v3m-3 4v3',
}
</script>

<template>
  <svg class="lg-icon" :width="size" :height="size" viewBox="0 0 24 24" fill="none"
    :aria-hidden="label ? undefined : true" :aria-label="label" :role="label ? 'img' : undefined" focusable="false">
    <g v-if="name === 'brand'">
      <defs>
        <linearGradient :id="`${id}-prism`" x1="2" y1="2" x2="19" y2="23" gradientUnits="userSpaceOnUse">
          <stop stop-color="#DDF4FF" />
          <stop offset=".46" stop-color="#48A4F7" />
          <stop offset="1" stop-color="#3456AD" />
        </linearGradient>
      </defs>
      <path d="M8.9 3.2a6.4 6.4 0 0 1 6.2 0l4.2 2.45a4 4 0 0 1 2 3.46v5.8a4 4 0 0 1-2 3.46l-4.2 2.45a6.4 6.4 0 0 1-6.2 0L4.7 18.4a4 4 0 0 1-2-3.47v-5.8a4 4 0 0 1 2-3.47z" :fill="`url(#${id}-prism)`" stroke="#7CBFFF" stroke-width=".6" />
      <path d="m12 4.2 6.8 7.5L12 19.8l-6.8-8.1z" fill="#E5F5FF" fill-opacity=".32" stroke="#F4FBFF" stroke-width=".8" />
      <path d="m5.2 11.7 6.8 2.5 6.8-2.5M12 4.2v10" stroke="#F4FBFF" stroke-opacity=".72" stroke-width=".65" />
    </g>
    <path v-else :d="icons[name] ?? icons.layers" stroke="currentColor" :stroke-width="name === 'apps' ? 2.7 : 1.65" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>

<style scoped>
.lg-icon { display: inline-block; flex: none; vertical-align: middle; }
</style>
