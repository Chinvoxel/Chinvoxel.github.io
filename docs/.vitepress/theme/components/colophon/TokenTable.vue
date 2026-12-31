<script setup lang="ts">
interface ColorTokenRow {
  token: string
  role: string
  light: string
  dark: string
}

interface FontTokenRow {
  token: string
  family: string
  usage: string
}

interface GridSpecRow {
  label: string
  value: string
  note: string
}

const COLOR_TOKENS: ColorTokenRow[] = [
  { token: '--paper', role: '纸面主背景', light: 'oklch(0.986 0.003 255)', dark: 'oklch(0.185 0.014 262)' },
  { token: '--paper-2', role: '次级纸面 / 行内代码底', light: 'oklch(0.968 0.005 255)', dark: 'oklch(0.22 0.016 262)' },
  { token: '--ink', role: '主墨 / 标题 / 1px 墨线', light: 'oklch(0.21 0.015 260)', dark: 'oklch(0.93 0.008 255)' },
  { token: '--body', role: '长文正文墨色', light: 'oklch(0.27 0.014 260)', dark: 'oklch(0.85 0.008 258)' },
  { token: '--ink-2', role: '次级说明 / 导语 / 图注', light: 'oklch(0.42 0.012 260)', dark: 'oklch(0.75 0.01 258)' },
  { token: '--ink-3', role: '元信息 / 行号（WCAG AA）', light: 'oklch(0.55 0.01 260)', dark: 'oklch(0.66 0.012 260)' },
  { token: '--rule', role: '主分隔线', light: 'oklch(0.885 0.006 260)', dark: 'oklch(0.33 0.014 262)' },
  { token: '--rule-2', role: '弱分隔线 / 热力空位', light: 'oklch(0.935 0.004 260)', dark: 'oklch(0.265 0.014 262)' },
  { token: '--blue', role: '唯一强调色 · 制图蓝', light: 'oklch(0.54 0.2 262)', dark: 'oklch(0.72 0.14 258)' },
  { token: '--blue-2', role: '制图蓝高对比态', light: 'oklch(0.46 0.19 262)', dark: 'oklch(0.8 0.11 255)' },
  { token: '--blue-soft', role: '制图蓝浅底 / 选中行', light: 'oklch(0.955 0.025 262)', dark: 'oklch(0.27 0.05 262)' },
]

const FONT_TOKENS: FontTokenRow[] = [
  { token: '--f-display', family: 'Source Serif 4 + Noto Serif SC (700/900)', usage: '封面、章节大标题、部分标题与数字指标' },
  { token: '--f-lede', family: 'Source Serif 4 + Songti SC', usage: '封面格言与文章导语（中等字重，避免强加粗）' },
  { token: '--f-body', family: '-apple-system / PingFang SC', usage: '16.5px / 1.9 长文正文与列表' },
  { token: '--f-mono', family: 'Departure Mono (400)', usage: '11px 大写编号、FIG 图号、书眉与规格标签' },
  { token: '--f-code', family: 'SF Mono / Menlo / Consolas', usage: '13.5px / 1.75 代码块与行内代码' },
]

const GRID_SPECS: GridSpecRow[] = [
  { label: 'Max Width', value: '1320px', note: '大屏版心上限，左右留白 48px' },
  { label: 'Columns / Gutter', value: '12 col / 24px', note: '文章左 3 栏规格表 + 中 7 栏正文（限宽 700px）' },
  { label: 'Baseline', value: '8pt', note: '间距与行高对齐 8px 节奏' },
  { label: 'Running Header', value: '52px', note: '不透明纸底吸顶书眉 + 底边 1px 阅读进度线' },
  { label: 'Breakpoints', value: '1200 / 768px', note: '平板横排规格条与折叠大纲；手机单栏并关闭 X 光' },
]
</script>

<template>
  <section class="wrap" aria-labelledby="tokens-head">
    <header id="tokens-head" class="sec-head">
      <span class="mono">Design Tokens</span>
      <h2>设计令牌</h2>
      <span class="mono">OKLCH · 双主题语义对应</span>
    </header>

    <div class="block">
      <h3 class="sub-head mono">01 · 色板（浅色「纸墨」 / 深色「夜间制图」）</h3>
      <div class="table-wrap">
        <table class="tok-table">
          <thead>
            <tr class="mono">
              <th>Token</th>
              <th>纸墨 Light</th>
              <th>夜间制图 Dark</th>
              <th>职责</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in COLOR_TOKENS" :key="row.token">
              <td class="code-cell"><code>{{ row.token }}</code></td>
              <td class="val-cell">
                <i class="dot" :style="{ background: row.light }" aria-hidden="true" />
                <span>{{ row.light }}</span>
              </td>
              <td class="val-cell">
                <i class="dot" :style="{ background: row.dark }" aria-hidden="true" />
                <span>{{ row.dark }}</span>
              </td>
              <td class="role-cell">{{ row.role }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="block">
      <h3 class="sub-head mono">02 · 字体分工（自托管 @fontsource 按需切片）</h3>
      <div class="table-wrap">
        <table class="tok-table">
          <thead>
            <tr class="mono">
              <th>Token</th>
              <th>字体栈</th>
              <th>用途</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in FONT_TOKENS" :key="row.token">
              <td class="code-cell"><code>{{ row.token }}</code></td>
              <td>{{ row.family }}</td>
              <td class="role-cell">{{ row.usage }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="block">
      <h3 class="sub-head mono">03 · 栅格与节奏</h3>
      <dl class="grid-spec">
        <div v-for="spec in GRID_SPECS" :key="spec.label">
          <dt class="mono">{{ spec.label }}</dt>
          <dd class="val">{{ spec.value }}</dd>
          <dd class="note">{{ spec.note }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.block {
  padding-top: 40px;
}

.sub-head {
  color: var(--blue);
  margin-bottom: 16px;
}

.table-wrap {
  overflow-x: auto;
  border-top: 1px solid var(--ink);
}

.tok-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
  min-width: 640px;
}

.tok-table th,
.tok-table td {
  text-align: left;
  padding: 11px 14px 11px 0;
  border-bottom: 1px solid var(--rule);
  vertical-align: middle;
}

.tok-table th {
  color: var(--ink-3);
  border-bottom: 1px solid var(--ink);
}

.code-cell code {
  font-family: var(--f-code);
  font-size: 12.5px;
  color: var(--ink);
}

.val-cell {
  font-family: var(--f-code);
  font-size: 12px;
  color: var(--ink-2);
  white-space: nowrap;
}

.dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1px solid var(--rule);
  vertical-align: -2px;
  margin-right: 8px;
}

.role-cell {
  color: var(--ink-2);
}

.grid-spec {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--rule);
}

.grid-spec > div {
  padding: 16px 16px 18px 0;
  border-right: 1px solid var(--rule);
}

.grid-spec > div:not(:first-child) {
  padding-left: 16px;
}

.grid-spec > div:last-child {
  border-right: 0;
}

.grid-spec dt {
  color: var(--ink-3);
}

.grid-spec .val {
  font: 600 22px/1.3 var(--f-display);
  margin-top: 6px;
  font-variant-numeric: tabular-nums;
}

.grid-spec .note {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--ink-2);
}

@media (max-width: 1199px) {
  .grid-spec {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .grid-spec > div {
    border-right: 0;
    border-bottom: 1px solid var(--rule);
    padding: 16px 16px 16px 0;
  }

  .grid-spec > div:nth-child(odd) {
    border-right: 1px solid var(--rule);
  }

  .grid-spec > div:nth-child(even) {
    padding-left: 16px;
  }

  .grid-spec > div:last-child {
    border-bottom: 0;
  }
}

@media (max-width: 767px) {
  .grid-spec {
    grid-template-columns: 1fr;
  }

  .grid-spec > div:nth-child(odd),
  .grid-spec > div:nth-child(even) {
    border-right: 0;
    padding-left: 0;
    padding-right: 0;
  }
}
</style>
