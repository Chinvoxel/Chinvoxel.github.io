<script setup lang="ts">
import { computed, ref } from 'vue'
import { useWakaTime } from '../../composables/useWakaTime'
import type { WakaDayStat } from '../../types/blog'

interface HeatmapCell {
  key: string
  empty: boolean
  level: 0 | 1 | 2 | 3 | 4
  label: string
}

const { payload, status, totalHoursFormatted, todayHoursFormatted, streakDays } = useWakaTime()

const heatmapAriaLabel = computed<string>(() =>
  payload.value
    ? `最近 365 天编码活跃热力图：累计 ${totalHoursFormatted.value} 小时，今日 ${todayHoursFormatted.value} 小时，连续 ${streakDays.value} 天`
    : '最近 365 天编码活跃热力图',
)

function getLevel(hours: number): 0 | 1 | 2 | 3 | 4 {
  if (hours <= 0) return 0
  if (hours < 1.5) return 1
  if (hours < 3.5) return 2
  if (hours < 6) return 3
  return 4
}

/** 固定 UTC 解析 YYYY-MM-DD，避免不同时区下星期与月份偏移 */
function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1))
}

const recentDays = computed<WakaDayStat[]>(() => {
  if (!payload.value) return []
  return payload.value.days.slice(-364)
})

const leadingEmpty = computed<number>(() => {
  const first = recentDays.value[0]
  if (!first) return 0
  return parseIsoDate(first.date).getUTCDay()
})

const cells = computed<HeatmapCell[]>(() => {
  const list: HeatmapCell[] = []
  for (let i = 0; i < leadingEmpty.value; i++) {
    list.push({ key: `pad-${i}`, empty: true, level: 0, label: '' })
  }
  for (const d of recentDays.value) {
    const hours = d.seconds / 3600
    list.push({
      key: d.date,
      empty: false,
      level: getLevel(hours),
      label: `${d.date} · ${hours.toFixed(1)} h`,
    })
  }
  return list
})

const monthLabels = computed<string[]>(() => {
  const totalCols = Math.ceil(cells.value.length / 7)
  const labels: string[] = []
  let lastMonth = -1
  for (let col = 0; col < totalCols; col++) {
    const dayIdx = Math.max(0, col * 7 - leadingEmpty.value)
    const day = recentDays.value[dayIdx]
    const month = day ? parseIsoDate(day.date).getUTCMonth() : lastMonth
    if (month !== lastMonth && month >= 0) {
      labels.push(String(month + 1).padStart(2, '0'))
      lastMonth = month
    } else {
      labels.push('')
    }
  }
  return labels
})

const topLanguages = computed(() => (payload.value?.languages ?? []).slice(0, 4))

const tip = ref<{ visible: boolean; text: string; x: number; y: number }>({
  visible: false,
  text: '',
  x: 0,
  y: 0,
})

function showTip(el: HTMLElement, label: string): void {
  const rect = el.getBoundingClientRect()
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440
  const x = Math.min(Math.max(rect.left + rect.width / 2, 72), vw - 72)
  tip.value = { visible: true, text: label, x, y: rect.top }
}

function onCellMove(event: MouseEvent): void {
  const target = event.target as HTMLElement | null
  const label = target?.dataset?.t
  if (!target || !label) {
    tip.value.visible = false
    return
  }
  showTip(target, label)
}

function hideTip(): void {
  tip.value.visible = false
}

function langWidth(percent: number): string {
  return `${Math.min(100, Math.max(4, percent * 2.4))}%`
}
</script>

<template>
  <section class="wrap" aria-labelledby="log">
    <header id="log" class="sec-head">
      <span class="mono">Appendix B</span>
      <h2>工作日志</h2>
      <span class="mono">数据源 · WakaTime</span>
    </header>

    <p v-if="status === 'error'" class="log-fallback mono">日志暂不可用</p>

    <div v-else class="log">
      <figure class="log-fig" data-spec="FIG_B1 · 53 × 7 · 11PX">
        <div class="hm-scroll">
          <div class="hm-months mono" aria-hidden="true">
            <span v-for="(m, idx) in monthLabels" :key="idx">{{ m }}</span>
          </div>
          <div
            class="hm"
            role="img"
            :aria-label="heatmapAriaLabel"
            @mousemove="onCellMove"
            @mouseleave="hideTip"
          >
            <template v-for="cell in cells" :key="cell.key">
              <i v-if="cell.empty" class="empty" aria-hidden="true" />
              <i v-else :data-l="cell.level" :data-t="cell.label" aria-hidden="true" />
            </template>
          </div>
        </div>
        <figcaption class="mono">
          <span><b>FIG_B1</b>&nbsp;&nbsp;{{ payload?.rangeLabel ?? '365 天编码日志' }}</span>
          <span class="legend" aria-hidden="true">
            少
            <i class="swatch" data-l="0" />
            <i class="swatch" data-l="1" />
            <i class="swatch" data-l="2" />
            <i class="swatch" data-l="3" />
            <i class="swatch" data-l="4" />
            多
          </span>
        </figcaption>
      </figure>

      <dl class="log-side">
        <div>
          <dt class="mono">Today</dt>
          <dd>{{ todayHoursFormatted }}<small>h</small></dd>
        </div>
        <div>
          <dt class="mono">Streak</dt>
          <dd>{{ streakDays }}<small>天</small></dd>
        </div>
        <div v-if="topLanguages.length">
          <dt class="mono">Languages</dt>
          <dd class="langs">
            <div v-for="lang in topLanguages" :key="lang.name" class="lang">
              <span>{{ lang.name }}</span>
              <span class="bar"><b :style="{ width: langWidth(lang.percent) }" /></span>
              <span class="mono">{{ lang.percent.toFixed(1) }}%</span>
            </div>
          </dd>
        </div>
      </dl>
    </div>

    <div
      class="tip"
      role="status"
      aria-live="polite"
      :class="{ show: tip.visible }"
      :style="{ left: `${tip.x}px`, top: `${tip.y}px` }"
    >
      {{ tip.text }}
    </div>
  </section>
</template>

<style scoped>
.log-fallback {
  padding: 36px 0 24px;
  color: var(--ink-3);
}

.log {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gap);
  padding: 40px 0 24px;
}

.log-fig {
  grid-column: 1 / span 9;
  min-width: 0;
}

.hm-scroll {
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: thin;
}

.hm-months {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 14px;
  color: var(--ink-3);
  margin-bottom: 8px;
  height: 14px;
  width: max-content;
}

.hm {
  display: grid;
  grid-template-rows: repeat(7, 11px);
  grid-auto-flow: column;
  grid-auto-columns: 11px;
  gap: 3px;
  width: max-content;
  min-height: 95px;
}

.hm i {
  display: block;
  background: var(--rule-2);
  outline: 1px solid transparent;
  outline-offset: 1px;
}

.hm i.empty {
  visibility: hidden;
}

.hm i[data-l='1'],
.swatch[data-l='1'] {
  background: color-mix(in oklch, var(--blue) 22%, var(--paper));
}

.hm i[data-l='2'],
.swatch[data-l='2'] {
  background: color-mix(in oklch, var(--blue) 45%, var(--paper));
}

.hm i[data-l='3'],
.swatch[data-l='3'] {
  background: color-mix(in oklch, var(--blue) 72%, var(--paper));
}

.hm i[data-l='4'],
.swatch[data-l='4'] {
  background: var(--blue-2);
}

.hm i:not(.empty):hover,
.hm i:not(.empty):focus-visible {
  outline-color: var(--ink);
}

.log-fig figcaption {
  margin-top: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  border-top: 1px solid var(--rule);
  padding-top: 10px;
  color: var(--ink-3);
}

.log-fig figcaption b {
  color: var(--ink);
  font-weight: 400;
}

.legend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.swatch {
  display: inline-block;
  width: 9px;
  height: 9px;
  background: var(--rule-2);
}

.log-side {
  grid-column: 10 / span 3;
  display: grid;
  gap: 18px;
  align-content: start;
}

.log-side dt {
  color: var(--ink-3);
}

.log-side dd {
  font: 400 34px/1.1 var(--f-display);
  font-variant-numeric: tabular-nums;
  margin-top: 4px;
}

.log-side dd small {
  font: 400 13px var(--f-body);
  color: var(--ink-3);
  margin-left: 4px;
}

.log-side dd.langs {
  font: 400 13px/1.4 var(--f-body);
}

.lang {
  display: grid;
  grid-template-columns: 84px 1fr 48px;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  margin-top: 8px;
}

.lang .bar {
  height: 3px;
  background: var(--rule-2);
}

.lang .bar b {
  display: block;
  height: 100%;
  background: var(--ink);
}

.lang .mono {
  text-align: right;
  color: var(--ink-2);
}

.tip {
  position: fixed;
  z-index: 90;
  pointer-events: none;
  background: var(--ink);
  color: var(--paper);
  padding: 6px 9px;
  font: 400 11px/1.4 var(--f-mono);
  letter-spacing: 0.04em;
  opacity: 0;
  transform: translate(-50%, calc(-100% - 10px));
  transition: opacity 0.12s;
  white-space: nowrap;
}

.tip.show {
  opacity: 1;
}

@media (max-width: 1199px) {
  .log {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  .log-side {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }
}

@media (max-width: 767px) {
  .log-side {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .log-side > div:last-child {
    grid-column: 1 / -1;
  }
}
</style>
