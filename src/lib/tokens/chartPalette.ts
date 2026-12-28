export const CHART_SERIES_COLORS = [
  '#0071E3', '#28C76F', '#5856D6', '#169DB7', '#E58200', '#8B5CF6',
  '#717786', '#68B4FF', '#169447', '#CCD2DF', '#E5352B', '#CE4C90',
] as const

export const DARK_SERIES_COLORS = [
  '#389EFF', '#32D76B', '#8884FF', '#45D1E6', '#FFA928', '#B197FC',
  '#8C909E', '#85C7FF', '#61E89A', '#535969', '#FF554A', '#FA85BF',
] as const

export const getSeriesColors = (dark = false) => dark ? DARK_SERIES_COLORS : CHART_SERIES_COLORS
export const CHART_COLORS = {
  primary: CHART_SERIES_COLORS[0],
  secondary: CHART_SERIES_COLORS[1],
  neutral: CHART_SERIES_COLORS[6],
  warning: CHART_SERIES_COLORS[4],
  danger: CHART_SERIES_COLORS[10],
} as const

export function getChartSurfaceColors(dark = false) {
  return {
    text: dark ? '#B6B9C5' : '#444955',
    grid: dark ? 'rgba(255,255,255,.07)' : 'rgba(15,23,42,.055)',
    tooltipBackground: dark ? '#1A1C24' : '#FFFFFF',
    tooltipTitle: dark ? '#F5F6FA' : '#111318',
    tooltipBody: dark ? '#B6B9C5' : '#444955',
  }
}

function rgba(hex: string, opacity: number) {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(hex)
  if (!match) return hex
  const rgb = match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1]
  const channels = rgb.match(/../g)!.map(part => Number.parseInt(part, 16))
  return `rgba(${channels.join(', ')}, ${Math.min(1, Math.max(0, opacity))})`
}

export const chartFill = (hex: string, opacity = .125) => rgba(hex, opacity)

export function createAreaGradient(context: CanvasRenderingContext2D, color: string, top: number, bottom: number, opacity = .24) {
  const gradient = context.createLinearGradient(0, top, 0, bottom)
  gradient.addColorStop(0, rgba(color, opacity))
  gradient.addColorStop(1, rgba(color, 0))
  return gradient
}
