<script setup lang="ts">
import BuildSequence from './BuildSequence.vue'
import TokenTable from './TokenTable.vue'
import SiteColophon from '../home/SiteColophon.vue'
import { useCommandPalette } from '../../composables/useCommandPalette'
import { useXRay } from '../../composables/useXRay'

const { open: openPalette } = useCommandPalette()
const { active: xrayActive, supported: xraySupported, toggle: toggleXRay } = useXRay()

const SHORTCUTS = [
  { keys: '⌘K / Ctrl+K', desc: '打开全局命令面板，按章节号、标题、摘要或小标题快速跳转' },
  { keys: '/', desc: '非输入状态下快速呼出搜索面板' },
  { keys: 'X', desc: '切换 X 光版式透视（12 列栅格、8pt 基线、像素标尺与规格标签）' },
  { keys: '↑ / ↓ / ↵ / ESC', desc: '命令面板内全键盘选择、确认与关闭' },
]

const STACK_ITEMS = [
  { label: 'Engine', title: 'VitePress 1.6（自定义主题）', desc: '剥离 DefaultTheme 外壳，保留 Markdown 管线、cleanUrls、外观持久化与静态构建。' },
  { label: 'Code Figures', title: '自定义 Shiki 纸墨蓝双主题 + figure.ts', desc: '代码块在编译期自动编号为 FIG_章节–序号，仅使用墨阶与制图蓝，零杂色。' },
  { label: 'Content Pipeline', title: 'SublimeMD 白名单同步 + 双安全门禁', desc: '由 sync-notes.mjs 注入章节号与小标题索引，同步前后均执行零泄密校验。' },
  { label: 'Work Log', title: 'WakaTime 每日自动拉取 + 运行时守卫', desc: 'GitHub Actions 每日定时更新 wakatime.json，前端通过类型守卫自绘 365 天网格。' },
]
</script>

<template>
  <main class="colophon-page">
    <header class="wrap c-head">
      <a class="back mono" href="/">← 返回手册首页</a>
      <div class="c-meta mono">
        <em>Appendix A</em>
        <span>Colophon &amp; Architecture</span>
        <span>工程手册 · Vol.01</span>
      </div>
      <h1 data-spec="H1 · 本手册的构造">本手册的构造</h1>
      <p class="lede">
        本站点不使用现成博客模板，所有版式、编号体系、双主题色板与交互机制都围绕「可读性与制图精度」手工编写。
      </p>
    </header>

    <BuildSequence />
    <TokenTable />

    <section class="wrap" aria-labelledby="shortcuts-head">
      <header id="shortcuts-head" class="sec-head">
        <span class="mono">Interaction</span>
        <h2>透视与快捷键</h2>
        <span class="mono">全键盘可操作</span>
      </header>

      <div class="inter-grid">
        <div class="inter-note">
          <p>
            按下 <span class="kbd">X</span> 可随时在任意页面展开 12 列栅格、8pt 基线、顶部与左侧像素标尺、十字准星与元素规格标签；触屏设备自动隐藏，绝不干扰移动端阅读。
          </p>
          <div class="inter-actions">
            <button type="button" class="act-btn mono" @click="openPalette()">
              打开命令面板 <span class="kbd">⌘K</span>
            </button>
            <button v-if="xraySupported" type="button" class="act-btn mono" @click="toggleXRay()">
              {{ xrayActive ? '关闭 X 光透视' : '体验 X 光透视' }} <span class="kbd">X</span>
            </button>
          </div>
        </div>

        <dl class="short-list">
          <div v-for="item in SHORTCUTS" :key="item.keys">
            <dt><span class="kbd">{{ item.keys }}</span></dt>
            <dd>{{ item.desc }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="wrap" aria-labelledby="stack-head">
      <header id="stack-head" class="sec-head">
        <span class="mono">Stack &amp; Source</span>
        <h2>技术栈与来源</h2>
        <span class="mono">静态构建 · 零运行时冗余</span>
      </header>

      <div class="stack-grid">
        <article v-for="item in STACK_ITEMS" :key="item.label" class="stack-card">
          <span class="mono">{{ item.label }}</span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.desc }}</p>
        </article>
      </div>
    </section>

    <SiteColophon />
  </main>
</template>

<style scoped>
.c-head {
  padding-top: 56px;
  padding-bottom: 40px;
  border-bottom: 1px solid var(--ink);
}

.back {
  display: inline-flex;
  gap: 8px;
  color: var(--ink-3);
  margin-bottom: 24px;
  transition: color 0.18s;
}

.back:hover {
  color: var(--blue);
}

.c-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  color: var(--ink-3);
  margin-bottom: 20px;
}

.c-meta em {
  font-style: normal;
  color: var(--blue);
}

.c-head h1 {
  font: 700 clamp(40px, 4.6vw, 64px)/1.16 var(--f-display);
  letter-spacing: -0.03em;
}

.lede {
  margin-top: 20px;
  font: 500 19px/1.75 var(--f-lede);
  color: var(--ink-2);
  max-width: 42em;
}

.inter-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gap);
  padding-top: 36px;
}

.inter-note {
  grid-column: 1 / span 5;
  font-size: 15.5px;
  line-height: 1.85;
  color: var(--body);
}

.inter-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.act-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 9px 14px;
  border: 1px solid var(--ink);
  color: var(--ink);
  transition: border-color 0.18s, color 0.18s;
}

.act-btn:hover {
  border-color: var(--blue);
  color: var(--blue);
}

.short-list {
  grid-column: 7 / span 6;
  border-top: 1px solid var(--ink);
}

.short-list > div {
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 16px;
  align-items: baseline;
  padding: 13px 0;
  border-bottom: 1px solid var(--rule);
}

.short-list dd {
  font-size: 14px;
  line-height: 1.7;
  color: var(--ink-2);
}

.stack-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  margin-top: 32px;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--rule);
}

.stack-card {
  padding: 24px 28px 26px 0;
  border-bottom: 1px solid var(--rule);
}

.stack-card:nth-child(odd) {
  border-right: 1px solid var(--rule);
}

.stack-card:nth-child(even) {
  padding-left: 28px;
  padding-right: 0;
}

.stack-card:nth-last-child(-n + 2) {
  border-bottom: 0;
}

.stack-card .mono {
  color: var(--blue);
}

.stack-card h3 {
  font: 700 20px/1.35 var(--f-display);
  margin: 8px 0 10px;
}

.stack-card p {
  font-size: 14px;
  line-height: 1.75;
  color: var(--ink-2);
}

@media (max-width: 1199px) {
  .inter-grid {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }
}

@media (max-width: 767px) {
  .c-head {
    padding-top: 36px;
    padding-bottom: 28px;
  }

  .lede {
    font-size: 16px;
  }

  .short-list > div {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .stack-grid {
    grid-template-columns: 1fr;
  }

  .stack-card:nth-child(odd),
  .stack-card:nth-child(even) {
    border-right: 0;
    padding: 20px 0;
  }

  .stack-card:nth-last-child(2) {
    border-bottom: 1px solid var(--rule);
  }
}
</style>
