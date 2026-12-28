const scale = (colors) => Object.fromEntries(
  [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((step, index) => [step, `#${colors[index]}`]),
)
const move = (offset) => ({ from: { opacity: '0', transform: offset }, to: { opacity: '1', transform: 'none' } })

/** @type {Partial<import('tailwindcss').Config>} */
const preset = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: scale('eff7ff dbeeff bfe0ff 8ccaff 389eff 0071e3 0062c4 004f9e 003e7d 063261 041f3f'.split(' ')),
        accent: scale('f7f8fa eff1f5 dde1e8 c7cbd4 a7adba 858c9a 656c7b 474d5b 2e333f 1b1e27 0e1016'.split(' ')),
        dark: scale('f5f6fa e8eaf0 d0d4df b6b9c5 8c909e 5e6372 393d4a 272a34 1a1c24 111218 0a0b0f'.split(' ')),
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', '"PingFang SC"', '"Hiragino Sans GB"', '"Helvetica Neue"', '"Microsoft YaHei"', 'sans-serif'],
        mono: ['"SF Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glass: '0 20px 54px rgba(15,23,42,.12), inset 0 1px rgba(255,255,255,.78)',
        'glass-sm': '0 8px 24px rgba(15,23,42,.08), inset 0 1px rgba(255,255,255,.88)',
        glow: '0 0 0 1px rgba(0,113,227,.16), 0 10px 28px rgba(0,113,227,.14)',
        'glow-lg': '0 0 0 1px rgba(0,113,227,.2), 0 18px 48px rgba(0,113,227,.18)',
        card: '0 8px 24px rgba(15,23,42,.07), inset 0 1px rgba(255,255,255,.9)',
        'card-hover': '0 16px 36px rgba(15,23,42,.11), inset 0 1px rgba(255,255,255,.96)',
        'inner-glow': 'inset 0 1px rgba(255,255,255,.82)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-primary': 'linear-gradient(135deg,#389eff,#0071e3)',
        'gradient-dark': 'linear-gradient(135deg,#1a1c24,#0a0b0f)',
        'gradient-glass': 'linear-gradient(135deg,rgba(255,255,255,.72),rgba(255,255,255,.22))',
        'mesh-gradient': 'var(--lg-mesh)',
      },
      animation: {
        'fade-in': 'lgFade .3s ease-out',
        'slide-up': 'lgUp .3s ease-out',
        'slide-down': 'lgDown .3s ease-out',
        'slide-in-right': 'lgRight .3s ease-out',
        'scale-in': 'lgScale .2s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(.4,0,.6,1) infinite',
        shimmer: 'lgShimmer 2s linear infinite',
        glow: 'lgGlow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        lgFade: { from: { opacity: '0' }, to: { opacity: '1' } },
        lgUp: move('translateY(10px)'),
        lgDown: move('translateY(-10px)'),
        lgRight: move('translateX(20px)'),
        lgScale: move('scale(.95)'),
        lgShimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        lgGlow: { from: { boxShadow: '0 0 0 1px rgba(0,113,227,.12)' }, to: { boxShadow: '0 0 0 1px rgba(56,158,255,.3)' } },
      },
      borderRadius: { '4xl': '2rem', 'lg-control': 'var(--lg-radius-control)', 'lg-surface': 'var(--lg-radius-surface)' },
      backdropBlur: { xs: '2px' },
    },
  },
}

export default preset
