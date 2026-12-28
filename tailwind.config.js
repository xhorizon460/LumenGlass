import liquidGlass from './tailwind.preset.js'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,tsx,ts}'],
  presets: [liquidGlass],
}
