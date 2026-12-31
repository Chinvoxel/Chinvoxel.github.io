import { computed, onMounted, ref } from 'vue'
import { isValidWakaTimePayload, type WakaTimePayload } from '../types/blog'

export type WakaTimeStatus = 'idle' | 'loading' | 'ready' | 'error'

const payload = ref<WakaTimePayload | null>(null)
const status = ref<WakaTimeStatus>('idle')
let pending: Promise<void> | null = null

async function fetchWakaTime(): Promise<void> {
  if (typeof window === 'undefined') return
  if (status.value === 'ready') return
  if (pending) return pending

  status.value = 'loading'
  pending = (async () => {
    try {
      const res = await fetch('/wakatime.json', { cache: 'no-cache' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const raw: unknown = await res.json()
      if (!isValidWakaTimePayload(raw)) throw new Error('Invalid wakatime payload')
      payload.value = raw
      status.value = 'ready'
    } catch {
      status.value = 'error'
    } finally {
      pending = null
    }
  })()

  return pending
}

/**
 * 共享 WakaTime 数据加载 Hook（模块级单例，首页封面规格条与工作日志共用一次请求）
 */
export function useWakaTime() {
  onMounted(() => {
    if (status.value === 'idle') {
      void fetchWakaTime()
    }
  })

  const totalHoursFormatted = computed<string>(() => {
    if (!payload.value) return '—'
    const hours = payload.value.totalSeconds / 3600
    return hours.toLocaleString('en-US', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })
  })

  const todayHoursFormatted = computed<string>(() => {
    if (!payload.value) return '—'
    return (payload.value.todaySeconds / 3600).toFixed(1)
  })

  const streakDays = computed<string>(() => {
    if (!payload.value) return '—'
    return String(payload.value.streakDays)
  })

  return {
    payload,
    status,
    totalHoursFormatted,
    todayHoursFormatted,
    streakDays,
  }
}
