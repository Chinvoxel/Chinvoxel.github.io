import { ref, type CSSProperties } from 'vue'

interface HighlightRect {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Linear / Vercel 级列表弹性滑动高亮底块 Hook：
 * - 首次进入列表时直接在目标行柔和淡入（不会从 (0,0) 突兀飞入）
 * - 在列表项间移动或跨列移动时，底块平滑跟手滑行
 * - 同时支持鼠标 hover 与键盘 Tab focusin
 */
export function useSlidingHighlight() {
  const visible = ref(false)
  const animatePosition = ref(false)
  const rect = ref<HighlightRect>({ x: 0, y: 0, width: 0, height: 0 })

  function moveToElement(container: HTMLElement | null, item: HTMLElement | null): void {
    if (!container || !item) return
    const cRect = container.getBoundingClientRect()
    const iRect = item.getBoundingClientRect()
    const next: HighlightRect = {
      x: iRect.left - cRect.left,
      y: iRect.top - cRect.top,
      width: iRect.width,
      height: iRect.height,
    }

    if (!visible.value) {
      // 首次出现先关闭位移过渡就位，再开启淡入与后续滑动过渡
      animatePosition.value = false
      rect.value = next
      visible.value = true
      if (typeof window !== 'undefined') {
        window.requestAnimationFrame(() => {
          animatePosition.value = true
        })
      }
      return
    }

    animatePosition.value = true
    rect.value = next
  }

  function hide(): void {
    visible.value = false
    animatePosition.value = false
  }

  function getIndicatorStyle(): CSSProperties {
    return {
      opacity: visible.value ? 1 : 0,
      width: `${rect.value.width}px`,
      height: `${rect.value.height}px`,
      transform: `translate3d(${rect.value.x}px, ${rect.value.y}px, 0)`,
      transition: animatePosition.value
        ? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), width 220ms cubic-bezier(0.22, 1, 0.36, 1), height 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease'
        : 'opacity 150ms ease',
    }
  }

  return {
    moveToElement,
    hide,
    getIndicatorStyle,
  }
}
