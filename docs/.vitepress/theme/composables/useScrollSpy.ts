import { computed, nextTick, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
import type { Header } from 'vitepress'

/**
 * 大纲滚动监听：同一时刻只有一个激活小标题，并给出它所属的 h2（用于只展开当前组的 h3）
 * @param headers page.headers（h2 为根，h3 在 children）
 * @param topOffset 标题顶边越过该视口坐标即视为「正在阅读」
 */
export function useScrollSpy(headers: Ref<Header[]>, topOffset = 120) {
  const activeId = ref('')
  const flatIds = computed(() => headers.value.flatMap((h) => [h.slug, ...h.children.map((c) => c.slug)]))
  let raf = 0

  function update(): void {
    raf = 0
    const ids = flatIds.value
    if (!ids.length) {
      activeId.value = ''
      return
    }
    const doc = document.documentElement
    // 滚到底时最后几节可能永远到不了阈值线，直接激活最后一项
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      activeId.value = ids[ids.length - 1]
      return
    }
    let cur = ids[0]
    for (const id of ids) {
      const el = document.getElementById(id)
      if (!el) continue
      if (el.getBoundingClientRect().top < topOffset) cur = id
      else break
    }
    activeId.value = cur
  }

  function schedule(): void {
    if (!raf) raf = requestAnimationFrame(update)
  }

  const activeGroup = computed(
    () => headers.value.find((h) => h.slug === activeId.value || h.children.some((c) => c.slug === activeId.value))?.slug ?? '',
  )

  // 站内切换文章时组件不卸载，标题列表变化后重新定位
  watch(flatIds, () => nextTick(schedule), { flush: 'post' })

  onMounted(() => {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    update()
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (raf) cancelAnimationFrame(raf)
  })

  return { activeId, activeGroup }
}
