<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import { useData, useRouter } from 'vitepress'
import ThemeToggle from './ThemeToggle.vue'
import { getSection, useBlogMeta } from '../composables/useBlogMeta'
import { useCommandPalette } from '../composables/useCommandPalette'
import { useReadingProgress } from '../composables/useReadingProgress'
import { useXRay } from '../composables/useXRay'

const props = defineProps<{
  /** 是否显示底边阅读进度线（仅文章页） */
  progress: boolean
}>()

const { page, frontmatter } = useData()
const router = useRouter()
const { blogMeta, allArticles, current } = useBlogMeta()
const { open: openPalette } = useCommandPalette()
const { active: xrayActive, supported: xraySupported, toggle: toggleXRay } = useXRay()

const edition = blogMeta.generatedAt ? new Date(blogMeta.generatedAt).getUTCFullYear() : ''

/** 书眉中栏：首页显示版次，文章页显示「§章节号 — 标题」 */
const middle = computed(() => {
  if (page.value.isNotFound) return '勘误 — 页面不存在'
  const layout: unknown = frontmatter.value.layout
  if (layout === 'home') return `${edition} 修订版 — ${blogMeta.sections.length} 部分 · ${allArticles.length} 章节`
  if (layout === 'part') {
    const section = getSection(frontmatter.value.part)
    return section ? `Part ${section.index} — ${section.title}` : page.value.title
  }
  if (layout === 'colophon') return '附录 — 本手册的构造'
  return current.value ? `§${current.value.chapter} — ${current.value.title}` : page.value.title
})

const progressEl = ref<HTMLElement | null>(null)
useReadingProgress(progressEl, toRef(props, 'progress'))

function goHomeAnchor(anchorId: string): void {
  if (typeof window === 'undefined') return
  const scrollTarget = () => {
    const el = document.getElementById(anchorId)
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }
  if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
    scrollTarget()
    return
  }
  void router.go(`/#${anchorId}`).then(() => {
    window.setTimeout(scrollTarget, 60)
  })
}
</script>

<template>
  <header class="rh">
    <div class="wrap rh-in">
      <a class="rh-brand" href="/">
        <b>Chinvoxel</b>
        <span class="mono rh-vol">工程手册 · Vol.01</span>
      </a>
      <div class="rh-mid mono">{{ middle }}</div>
      <nav class="rh-right" aria-label="站点导航">
        <a class="mono rh-link rh-desk" href="/#toc" @click.prevent="goHomeAnchor('toc')">目录</a>
        <a
          class="mono rh-link rh-desk"
          :class="{ 'is-on': frontmatter.layout === 'colophon' }"
          :aria-current="frontmatter.layout === 'colophon' ? 'page' : undefined"
          href="/colophon"
        >
          构造
        </a>
        <a class="mono rh-link rh-desk" href="/#log" @click.prevent="goHomeAnchor('log')">日志</a>
        <button
          v-if="xraySupported"
          type="button"
          class="mono rh-link rh-desk"
          :class="{ 'is-on': xrayActive }"
          :aria-pressed="xrayActive"
          @click="toggleXRay"
        >
          X 光
        </button>
        <ThemeToggle />
        <button type="button" class="srch" @click="openPalette">
          <span class="srch-text">搜索章节</span>
          <span class="kbd" aria-hidden="true">⌘K</span>
        </button>
      </nav>
    </div>
    <div v-show="progress" ref="progressEl" class="rh-prog" aria-hidden="true" />
  </header>
</template>

<style scoped>
.rh {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--paper);
  border-bottom: 1px solid var(--rule);
  transition: background-color 0.3s;
}

.rh-in {
  height: var(--rh);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: var(--gap);
}

.rh-brand {
  display: flex;
  align-items: baseline;
  gap: 10px;
  white-space: nowrap;
}

.rh-brand b {
  font: 600 15px/1 var(--f-display);
  letter-spacing: -0.01em;
}

.rh-brand span {
  color: var(--ink-3);
}

.rh-mid {
  color: var(--ink-2);
  text-align: center;
  max-width: 440px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rh-right {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 18px;
}

.rh-right :deep(.rh-link) {
  color: var(--ink-2);
  transition: color 0.18s;
  white-space: nowrap;
}

.rh-right :deep(.rh-link:hover),
.rh-right .is-on {
  color: var(--blue);
}

.srch {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 30px;
  padding: 0 6px 0 10px;
  border: 1px solid var(--rule);
  width: 184px;
  color: var(--ink-3);
  font-size: 13px;
  transition: border-color 0.18s;
}

.srch:hover {
  border-color: var(--ink-3);
}

.srch-text {
  flex: 1;
  text-align: left;
  white-space: nowrap;
}

.rh-prog {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1px;
  background: var(--blue);
  transform-origin: 0 50%;
  transform: scaleX(0);
}

@media (max-width: 1199px) {
  .rh-in {
    grid-template-columns: auto 1fr;
  }

  .rh-mid {
    display: none;
  }

  .srch {
    width: 156px;
  }
}

@media (max-width: 767px) {
  .rh-vol,
  .rh-desk {
    display: none;
  }

  .rh-right {
    gap: 14px;
  }

  .srch {
    width: auto;
    padding: 0 6px 0 8px;
    gap: 8px;
  }
}
</style>
