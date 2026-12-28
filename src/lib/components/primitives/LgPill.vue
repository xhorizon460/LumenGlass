<script setup lang="ts">
import { computed } from 'vue'
import { GlassBadge } from '@thegw/liquidglass-vue'
import { useOptics } from '../../composables/useOptics'

const props = withDefaults(defineProps<{
  tone?: 'neutral' | 'blue' | 'green' | 'orange' | 'red' | 'indigo'
  dot?: boolean
  mono?: boolean
  glass?: boolean
  text?: string
}>(), { tone: 'neutral' })
const { optical } = useOptics()
const colors = { neutral: '#717786', blue: '#0071E3', green: '#28C76F', orange: '#E58200', red: '#E5352B', indigo: '#5856D6' }
const dotColor = computed(() => props.dot ? colors[props.tone] : 'transparent')
</script>

<template>
  <GlassBadge v-if="glass && optical && text" class="lg-pill-glass" :class="{ 'lg-mono': mono }" :text="text" :dot-color="dotColor" :tint=".65" />
  <span v-else class="lg-badge lg-pill" :class="{ 'lg-mono': mono }" :data-tone="tone">
    <i v-if="dot" class="lg-badge-dot" aria-hidden="true" /><slot>{{ text }}</slot>
  </span>
</template>
