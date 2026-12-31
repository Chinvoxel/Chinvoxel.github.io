import { onMounted, onUnmounted, watch, type Ref } from 'vue'

/**
 * 阅读进度：直接写目标元素的 transform（不走响应式，避免每帧触发组件重渲染）
 * @param target 进度线元素
 * @param enabled 仅文章页启用
 */
export function useReadingProgress(target: Ref<HTMLElement | null>, enabled: Ref<boolean>) {
  let raf = 0

  function paint(): void {
    raf = 0
    const el = target.value
    if (!el) return
    const max = document.documentElement.scrollHeight - window.innerHeight
    const ratio = enabled.value && max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    el.style.transform = `scaleX(${ratio})`
  }

  function schedule(): void {
    if (!raf) raf = requestAnimationFrame(paint)
  }

  watch([enabled, target], schedule, { flush: 'post' })

  onMounted(() => {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    schedule()
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (raf) cancelAnimationFrame(raf)
  })
}
