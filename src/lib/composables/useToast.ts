import { readonly, shallowRef } from 'vue'

export type ToastTone = 'success' | 'info' | 'warning' | 'error'
export interface LgToast { id: number; tone: ToastTone; title: string; description?: string }
export interface ToastOptions { description?: string; duration?: number }

const queue = shallowRef<LgToast[]>([])
const toasts = readonly(queue)
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let sequence = 0

export function dismissToast(id: number) {
  clearTimeout(timers.get(id))
  timers.delete(id)
  queue.value = queue.value.filter(item => item.id !== id)
}

function add(tone: ToastTone, title: string, options: ToastOptions = {}) {
  const id = ++sequence
  if (typeof window === 'undefined') return id
  if (queue.value.length >= 5) dismissToast(queue.value[0].id)
  queue.value = [...queue.value, { id, tone, title, description: options.description }]
  const duration = options.duration ?? (tone === 'error' ? 6500 : 4000)
  if (duration > 0) timers.set(id, setTimeout(() => dismissToast(id), duration))
  return id
}

export const toast = {
  success: (title: string, options?: ToastOptions) => add('success', title, options),
  info: (title: string, options?: ToastOptions) => add('info', title, options),
  warning: (title: string, options?: ToastOptions) => add('warning', title, options),
  error: (title: string, options?: ToastOptions) => add('error', title, options),
  dismiss: dismissToast,
}

export const useToast = () => ({ toast, toasts, dismiss: dismissToast })
