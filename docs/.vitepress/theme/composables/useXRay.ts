import { onMounted, onUnmounted, ref, watch } from 'vue'

const active = ref<boolean>(false)
const supported = ref<boolean>(true)

function detectSupport(): boolean {
  if (typeof window === 'undefined') return true
  const isCoarseTouch = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false
  return !isCoarseTouch && window.innerWidth >= 768
}

function syncBodyClass(on: boolean): void {
  if (typeof document === 'undefined') return
  document.body.classList.toggle('xray', on)
}

/**
 * X 光版式透视全局状态（模块级单例；触屏与 <768px 视口自动禁用）
 */
export function useXRay() {
  function toggle(): void {
    if (!supported.value) return
    active.value = !active.value
    syncBodyClass(active.value)
  }

  function close(): void {
    if (!active.value) return
    active.value = false
    syncBodyClass(false)
  }

  return {
    active,
    supported,
    toggle,
    close,
  }
}

/**
 * 由根级 XRayOverlay 挂载：监听屏幕/指针能力变化并维护 body.xray 类
 */
export function useXRayHost() {
  function refresh(): void {
    const ok = detectSupport()
    supported.value = ok
    if (!ok && active.value) {
      active.value = false
    }
    syncBodyClass(active.value && ok)
  }

  const stopWatch = watch(active, (val) => {
    syncBodyClass(val && supported.value)
  })

  onMounted(() => {
    if (typeof window === 'undefined') return
    refresh()
    window.addEventListener('resize', refresh, { passive: true })
  })

  onUnmounted(() => {
    stopWatch()
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', refresh)
    }
    syncBodyClass(false)
  })

  return { active, supported }
}
