import { onMounted, onUnmounted, ref, type Ref } from 'vue'
import type { DockSide } from '../types/blog'

interface UseEdgeDraggableOptions {
  storageKey: string
  defaultSide?: DockSide
  topMargin?: number
  bottomMargin?: number
  dragThreshold?: number
  onTap: () => void
  onDragStart?: () => void
}

interface StoredDockPosition {
  side: DockSide
  topRatio: number
}

/**
 * 视口左右边缘贴边拖拽组合式 Hook：
 * - 支持鼠标与触控 Pointer Events 拖拽
 * - 区分轻点（<= 5px 触发 onTap）与拖拽（> 5px 自由移动）
 * - 松手自动磁吸回最近的左/右屏幕边缘并持久化垂直比例
 */
export function useEdgeDraggable(
  dockRef: Ref<HTMLElement | null>,
  options: UseEdgeDraggableOptions,
) {
  const {
    storageKey,
    defaultSide = 'right',
    topMargin = 72,
    bottomMargin = 24,
    dragThreshold = 5,
    onTap,
    onDragStart,
  } = options

  const side = ref<DockSide>(defaultSide)
  const isDragging = ref(false)
  const topPx = ref<number | null>(null)
  const dragLeftPx = ref<number | null>(null)

  let pointerActive = false
  let hasMoved = false
  let startX = 0
  let startY = 0
  let originLeft = 0
  let originTop = 0

  function clampTop(candidateTop: number, elHeight: number): number {
    const maxTop = Math.max(topMargin, window.innerHeight - elHeight - bottomMargin)
    return Math.max(topMargin, Math.min(maxTop, candidateTop))
  }

  function persistPosition(nextSide: DockSide, currentTop: number): void {
    try {
      const ratio = window.innerHeight > 0 ? currentTop / window.innerHeight : 0.5
      const data: StoredDockPosition = { side: nextSide, topRatio: Number(ratio.toFixed(4)) }
      window.localStorage.setItem(storageKey, JSON.stringify(data))
    } catch {
      // 隐私浏览或存储受限时静默忽略
    }
  }

  function restorePosition(): void {
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw) as Partial<StoredDockPosition>
      if (parsed.side === 'left' || parsed.side === 'right') {
        side.value = parsed.side
      }
      if (typeof parsed.topRatio === 'number' && Number.isFinite(parsed.topRatio)) {
        const elHeight = dockRef.value?.getBoundingClientRect().height ?? 116
        topPx.value = clampTop(Math.round(parsed.topRatio * window.innerHeight), elHeight)
      }
    } catch {
      // 忽略损坏缓存
    }
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    const el = dockRef.value
    if (!el) return

    pointerActive = true
    hasMoved = false
    startX = event.clientX
    startY = event.clientY
    const rect = el.getBoundingClientRect()
    originLeft = rect.left
    originTop = rect.top

    const target = event.currentTarget as HTMLElement | null
    target?.setPointerCapture?.(event.pointerId)
  }

  function onPointerMove(event: PointerEvent): void {
    if (!pointerActive) return
    const el = dockRef.value
    if (!el) return

    const dx = event.clientX - startX
    const dy = event.clientY - startY

    if (!hasMoved && Math.hypot(dx, dy) > dragThreshold) {
      hasMoved = true
      isDragging.value = true
      onDragStart?.()
    }
    if (!hasMoved) return

    const rect = el.getBoundingClientRect()
    const nextLeft = Math.max(0, Math.min(window.innerWidth - rect.width, originLeft + dx))
    const nextTop = clampTop(originTop + dy, rect.height)
    dragLeftPx.value = nextLeft
    topPx.value = nextTop
  }

  function finishDrag(event: PointerEvent): void {
    if (!pointerActive) return
    pointerActive = false

    const target = event.currentTarget as HTMLElement | null
    if (target?.hasPointerCapture?.(event.pointerId)) {
      target.releasePointerCapture(event.pointerId)
    }

    if (!hasMoved) {
      onTap()
      return
    }

    isDragging.value = false
    const el = dockRef.value
    if (!el) return

    const rect = el.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const nextSide: DockSide = centerX < window.innerWidth / 2 ? 'left' : 'right'
    const finalTop = clampTop(rect.top, rect.height)

    side.value = nextSide
    dragLeftPx.value = null
    topPx.value = finalTop
    persistPosition(nextSide, finalTop)
  }

  function handleResize(): void {
    if (topPx.value === null) return
    const elHeight = dockRef.value?.getBoundingClientRect().height ?? 116
    topPx.value = clampTop(topPx.value, elHeight)
  }

  onMounted(() => {
    restorePosition()
    window.addEventListener('resize', handleResize, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })

  return {
    side,
    isDragging,
    topPx,
    dragLeftPx,
    onPointerDown,
    onPointerMove,
    onPointerUp: finishDrag,
    onPointerCancel: finishDrag,
  }
}
