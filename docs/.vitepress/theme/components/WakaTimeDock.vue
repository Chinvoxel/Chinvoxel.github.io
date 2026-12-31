<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch,
  type CSSProperties,
} from 'vue'
import { useData } from 'vitepress'
import type { CalendarItem, Locale } from 'vue3-calendar-heatmap'
import SectionIcon from './SectionIcon.vue'
import { useEdgeDraggable } from '../composables/useEdgeDraggable'
import { isValidWakaTimePayload, type WakaTimePayload } from '../types/blog'

// 客户端异步加载三方热力图组件及样式，确保 VitePress SSG 构建阶段零 window/document 报错
const AsyncCalendarHeatmap = defineAsyncComponent(async () => {
  await import('vue3-calendar-heatmap/dist/style.css')
  const mod = await import('vue3-calendar-heatmap')
  return mod.CalendarHeatmap
})

const LIGHT_RANGE_COLORS: string[] = [
  '#f2f4f8',
  '#f2f4f8',
  '#dbe8fe',
  '#9cc0fc',
  '#4e89fa',
  '#1762f6',
]

const DARK_RANGE_COLORS: string[] = [
  '#1e222b',
  '#1e222b',
  '#172b52',
  '#1d448f',
  '#2f6ee2',
  '#5c97ff',
]

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#1762f6',
  Vue: '#16a34a',
  JavaScript: '#d97706',
  Python: '#2563eb',
  Markdown: '#64748b',
  CSS: '#7c3aed',
  HTML: '#ea580c',
}

const HEATMAP_LOCALE: Partial<Locale> = {
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  days: ['日', '一', '二', '三', '四', '五', '六'],
  on: '于',
  less: '少',
  more: '多',
}

const { isDark } = useData()

const dockRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const payload = ref<WakaTimePayload | null>(null)
const errorMessage = ref('')
const panelTopPx = ref(160)

const {
  side,
  isDragging,
  topPx,
  dragLeftPx,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
} = useEdgeDraggable(dockRef, {
  storageKey: 'chinvoxel:wakatime-dock:v1',
  defaultSide: 'right',
  onTap: () => togglePanel(),
  onDragStart: () => {
    if (isOpen.value) isOpen.value = false
  },
})

const dockStyle = computed<CSSProperties>(() => {
  if (isDragging.value && dragLeftPx.value !== null && topPx.value !== null) {
    return {
      left: `${dragLeftPx.value}px`,
      right: 'auto',
      top: `${topPx.value}px`,
      transform: 'none',
    }
  }
  const style: CSSProperties =
    side.value === 'left'
      ? { left: '0px', right: 'auto' }
      : { right: '0px', left: 'auto' }

  if (topPx.value !== null) {
    style.top = `${topPx.value}px`
    style.transform = 'none'
  }
  return style
})

const panelStyle = computed<CSSProperties>(() => {
  const base: CSSProperties = {
    top: `${panelTopPx.value}px`,
  }
  if (side.value === 'right') {
    base.right = '52px'
    base.left = 'auto'
  } else {
    base.left = '52px'
    base.right = 'auto'
  }
  return base
})

const rangeColor = computed(() => (isDark.value ? DARK_RANGE_COLORS : LIGHT_RANGE_COLORS))

const todayHoursLabel = computed(() => {
  if (!payload.value) return 'Waka'
  const hours = payload.value.todaySeconds / 3600
  if (hours <= 0) return '0.0h'
  return `${hours.toFixed(1)}h`
})

const totalHoursLabel = computed(() => {
  if (!payload.value) return '0.0'
  return (payload.value.totalSeconds / 3600).toFixed(1)
})

const heatmapEndDate = computed(() => {
  const days = payload.value?.days
  if (days && days.length > 0) {
    return days[days.length - 1].date
  }
  return new Date().toISOString().slice(0, 10)
})

const heatmapValues = computed(() => {
  if (!payload.value) return []
  return payload.value.days.map((d) => ({
    date: d.date,
    count: d.count,
  }))
})

function formatHeatmapTooltip(item: CalendarItem): string {
  const d = item.date
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const mins = item.count ?? 0
  if (mins <= 0) return `${dateStr} · 无编码记录`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const dur = h > 0 ? (m > 0 ? `${h}h ${m}m` : `${h}h`) : `${m}m`
  return `${dateStr} · ${dur}`
}

function getLangColor(name: string): string {
  return LANG_COLORS[name] ?? '#64748b'
}

function updatePanelPosition(): void {
  if (typeof window === 'undefined') return
  const estimatedHeight = 296
  const rect = dockRef.value?.getBoundingClientRect()
  const anchorCenter = rect ? rect.top + rect.height / 2 : window.innerHeight / 2
  const idealTop = anchorCenter - estimatedHeight / 2
  const maxTop = Math.max(72, window.innerHeight - estimatedHeight - 20)
  panelTopPx.value = Math.round(Math.max(72, Math.min(maxTop, idealTop)))
}

async function fetchWakaData(): Promise<void> {
  if (status.value === 'loading') return
  status.value = 'loading'
  errorMessage.value = ''
  try {
    const res = await fetch('/wakatime.json', { cache: 'no-cache' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json: unknown = await res.json()
    if (!isValidWakaTimePayload(json)) {
      throw new Error('统计数据格式不合法')
    }
    payload.value = json
    status.value = 'ready'
  } catch (err) {
    status.value = 'error'
    errorMessage.value = err instanceof Error ? err.message : '加载失败'
  }
}

function togglePanel(): void {
  const next = !isOpen.value
  isOpen.value = next
  if (next) {
    nextTick(() => updatePanelPosition())
    if (status.value === 'idle' || status.value === 'error') {
      void fetchWakaData()
    }
  }
}

function closePanel(): void {
  isOpen.value = false
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    closePanel()
  }
}

function handleWindowResize(): void {
  if (isOpen.value) updatePanelPosition()
}

watch(side, () => {
  if (isOpen.value) nextTick(() => updatePanelPosition())
})

onMounted(() => {
  // 静默预取小体积纯统计 JSON，让收起态竖条也能展示当日时长
  void fetchWakaData()
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', handleWindowResize, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', handleWindowResize)
})
</script>

<template>
  <ClientOnly>
    <!-- 右侧默认贴边收起的可拖拽悬浮 Bar -->
    <div
      ref="dockRef"
      class="waka-dock"
      :class="[`is-${side}`, { 'is-dragging': isDragging }]"
      :style="dockStyle"
    >
      <div
        class="waka-bar"
        role="button"
        tabindex="0"
        :aria-expanded="isOpen"
        aria-label="展开或拖拽 WakaTime 编码热力图"
        title="点击展开 WakaTime 热力图 · 按住可拖拽停靠左右边缘"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
        @keydown.enter.prevent="togglePanel"
        @keydown.space.prevent="togglePanel"
      >
        <span class="waka-grip" aria-hidden="true">
          <i /><i /><i /><i /><i /><i />
        </span>
        <span class="waka-live-dot" aria-hidden="true" />
        <span class="waka-hours">{{ todayHoursLabel }}</span>
        <span class="waka-mini-matrix" aria-hidden="true">
          <i class="c2" /><i class="c4" /><i class="c1" /><i class="c3" />
        </span>
      </div>
    </div>

    <!-- 点击展开的热力图浮层与透明遮罩 -->
    <div
      v-if="isOpen"
      class="waka-mask"
      aria-hidden="true"
      @click="closePanel"
    />

    <Transition name="waka-pop">
      <section
        v-if="isOpen"
        class="waka-panel"
        :class="`from-${side}`"
        :style="panelStyle"
        role="dialog"
        aria-label="WakaTime 编码热力图"
      >
        <header class="waka-panel-head">
          <div class="waka-head-left">
            <span class="waka-live-dot" aria-hidden="true" />
            <span class="waka-title">编码热力图</span>
            <span v-if="payload" class="waka-meta">
              {{ payload.rangeLabel }} · {{ totalHoursLabel }} hrs
            </span>
            <span
              v-if="payload?.source === 'placeholder'"
              class="waka-badge"
              title="尚未配置 WAKATIME_ACTIVITY_JSON_URL，当前展示安全示例数据"
            >
              示例数据
            </span>
          </div>

          <button
            type="button"
            class="waka-close"
            aria-label="关闭编码热力图"
            @click="closePanel"
          >
            <SectionIcon name="close" :size="14" />
          </button>
        </header>

        <div class="waka-body">
          <div v-if="status === 'loading'" class="waka-state">
            正在加载编码统计…
          </div>

          <div v-else-if="status === 'error'" class="waka-state">
            <span>统计加载失败（{{ errorMessage }}）</span>
            <button type="button" class="waka-retry" @click="fetchWakaData">重试</button>
          </div>

          <div v-else-if="payload" class="waka-heatmap-wrap">
            <AsyncCalendarHeatmap
              :values="heatmapValues"
              :end-date="heatmapEndDate"
              :range-color="rangeColor"
              :dark-mode="isDark"
              :round="2"
              :locale="HEATMAP_LOCALE"
              :tooltip-formatter="formatHeatmapTooltip"
              no-data-text="无编码记录"
            />
          </div>
        </div>

        <footer v-if="payload" class="waka-foot">
          <span class="waka-streak">
            今日 {{ todayHoursLabel }} · 连续活跃 {{ payload.streakDays }} 天
          </span>
          <div v-if="payload.languages.length > 0" class="waka-langs">
            <span v-for="lang in payload.languages" :key="lang.name" class="waka-lang">
              <i :style="{ backgroundColor: getLangColor(lang.name) }" />
              <span>{{ lang.name }} {{ Math.round(lang.percent) }}%</span>
            </span>
          </div>
        </footer>
      </section>
    </Transition>
  </ClientOnly>
</template>

<style scoped>
.waka-dock {
  position: fixed;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  z-index: 60;
  touch-action: none;
  user-select: none;
  transition: left 260ms cubic-bezier(0.16, 1, 0.3, 1),
    right 260ms cubic-bezier(0.16, 1, 0.3, 1),
    top 260ms cubic-bezier(0.16, 1, 0.3, 1);
}

.waka-dock.is-dragging {
  transition: none;
}

.waka-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 13px 9px;
  background: var(--blog-float-bg);
  backdrop-filter: saturate(160%) blur(16px);
  -webkit-backdrop-filter: saturate(160%) blur(16px);
  border: 1px solid var(--vp-c-divider);
  border-right: none;
  border-radius: 12px 0 0 12px;
  box-shadow: var(--blog-float-shadow);
  cursor: grab;
  transition: padding 180ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 180ms ease,
    border-radius 200ms ease;
}

.waka-dock.is-left .waka-bar {
  border-left: none;
  border-right: 1px solid var(--vp-c-divider);
  border-radius: 0 12px 12px 0;
}

.waka-dock.is-dragging .waka-bar {
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 12px;
  cursor: grabbing;
}

.waka-bar:hover {
  border-color: var(--vp-c-border);
  padding-left: 11px;
  padding-right: 11px;
}

.waka-grip {
  display: grid;
  grid-template-columns: repeat(2, 3px);
  gap: 2.5px;
  opacity: 0.32;
  transition: opacity 160ms ease;
}

.waka-bar:hover .waka-grip {
  opacity: 0.65;
}

.waka-grip i {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--vp-c-text-2);
  display: block;
}

.waka-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.14);
  flex-shrink: 0;
}

.waka-hours {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
  letter-spacing: 0.02em;
}

.waka-mini-matrix {
  display: grid;
  grid-template-columns: repeat(2, 5px);
  gap: 2px;
}

.waka-mini-matrix i {
  width: 5px;
  height: 5px;
  border-radius: 1.5px;
  display: block;
}

.waka-mini-matrix .c1 { background: #dbe8fe; }
.waka-mini-matrix .c2 { background: #9cc0fc; }
.waka-mini-matrix .c3 { background: #4e89fa; }
.waka-mini-matrix .c4 { background: #1762f6; }

/* ---------- Popover Panel ---------- */
.waka-mask {
  position: fixed;
  inset: 0;
  z-index: 68;
  background: rgba(15, 23, 42, 0.08);
}

.waka-panel {
  position: fixed;
  z-index: 70;
  width: min(700px, calc(100vw - 68px));
  padding: 18px 20px 16px;
  border-radius: 14px;
  background: var(--blog-float-bg);
  backdrop-filter: saturate(160%) blur(20px);
  -webkit-backdrop-filter: saturate(160%) blur(20px);
  border: 1px solid var(--vp-c-divider);
  box-shadow: var(--blog-popover-shadow);
  color: var(--vp-c-text-1);
}

.waka-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.waka-head-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.waka-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.waka-meta {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

.waka-badge {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}

.waka-close {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: none;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease;
}

.waka-close:hover {
  background: var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.waka-body {
  min-height: 120px;
}

.waka-state {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.waka-retry {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: transparent;
  color: var(--vp-c-brand-1);
  font-size: 12px;
  cursor: pointer;
}

.waka-heatmap-wrap {
  overflow-x: auto;
  padding-bottom: 4px;
}

.waka-heatmap-wrap :deep(svg.vch__wrapper) {
  min-width: 600px;
}

.waka-heatmap-wrap :deep(.vch__legend) {
  margin-top: 6px;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.waka-foot {
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px solid var(--vp-c-divider);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}

.waka-langs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.waka-lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.waka-lang i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
}

/* Transition */
.waka-pop-enter-active,
.waka-pop-leave-active {
  transition: opacity 180ms ease, transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.waka-pop-enter-from,
.waka-pop-leave-to {
  opacity: 0;
  transform: scale(0.97) translateX(8px);
}

.waka-panel.from-left.waka-pop-enter-from,
.waka-panel.from-left.waka-pop-leave-to {
  transform: scale(0.97) translateX(-8px);
}

@media (max-width: 768px) {
  .waka-dock {
    top: auto !important;
    bottom: 20px;
    right: 14px !important;
    left: auto !important;
    transform: none !important;
  }

  .waka-bar {
    flex-direction: row;
    padding: 8px 12px;
    border: 1px solid var(--vp-c-divider) !important;
    border-radius: 999px !important;
  }

  .waka-grip {
    display: none;
  }

  .waka-hours {
    writing-mode: horizontal-tb;
  }

  .waka-panel {
    left: 12px !important;
    right: 12px !important;
    width: auto;
    top: auto !important;
    bottom: 68px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .waka-dock,
  .waka-bar,
  .waka-pop-enter-active,
  .waka-pop-leave-active {
    transition: none;
  }
}
</style>
