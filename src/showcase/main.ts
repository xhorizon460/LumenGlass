import { createApp } from 'vue'
import '../lib/styles.css'
import { initTheme } from '../lib'
import ShowcaseApp from './ShowcaseApp.vue'
import './showcase.css'

initTheme()
createApp(ShowcaseApp).mount('#app')
