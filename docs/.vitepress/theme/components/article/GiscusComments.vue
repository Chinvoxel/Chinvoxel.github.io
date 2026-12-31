<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

/** Giscus 配置：挂载在博客主仓库 Discussions（pathname 映射） */
const GISCUS_CONFIG = {
  repo: 'Chinvoxel/Chinvoxel.github.io',
  repoId: 'MDEwOlJlcG9zaXRvcnkxOTgxMzg5OTE=',
  category: 'Announcements',
  categoryId: 'DIC_kwDOC89cb84DO1aP',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'top',
  lang: 'zh-CN',
  loading: 'lazy',
} as const

const GISCUS_ORIGIN = 'https://giscus.app'

const { frontmatter, isDark } = useData()
const containerRef = ref<HTMLElement | null>(null)

const shouldRender = computed(() => frontmatter.value.comments !== false)
/** 无边框浅色 / 透明深色，外框由本组件的墨线负责 */
const giscusTheme = computed(() => (isDark.value ? 'transparent_dark' : 'noborder_light'))

function mountGiscus(): void {
  const el = containerRef.value
  if (!el || !shouldRender.value) return

  el.innerHTML = ''
  const script = document.createElement('script')
  script.src = `${GISCUS_ORIGIN}/client.js`
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('data-repo', GISCUS_CONFIG.repo)
  script.setAttribute('data-repo-id', GISCUS_CONFIG.repoId)
  script.setAttribute('data-category', GISCUS_CONFIG.category)
  script.setAttribute('data-category-id', GISCUS_CONFIG.categoryId)
  script.setAttribute('data-mapping', GISCUS_CONFIG.mapping)
  script.setAttribute('data-strict', GISCUS_CONFIG.strict)
  script.setAttribute('data-reactions-enabled', GISCUS_CONFIG.reactionsEnabled)
  script.setAttribute('data-emit-metadata', GISCUS_CONFIG.emitMetadata)
  script.setAttribute('data-input-position', GISCUS_CONFIG.inputPosition)
  script.setAttribute('data-theme', giscusTheme.value)
  script.setAttribute('data-lang', GISCUS_CONFIG.lang)
  script.setAttribute('data-loading', GISCUS_CONFIG.loading)
  el.appendChild(script)
}

/** 深浅切换时通知 iframe 换主题，不重新加载评论 */
function syncGiscusTheme(): void {
  const iframe = containerRef.value?.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
  iframe?.contentWindow?.postMessage({ giscus: { setConfig: { theme: giscusTheme.value } } }, GISCUS_ORIGIN)
}

watch(giscusTheme, syncGiscusTheme)

// 父组件以 page.relativePath 作 key，换文章即重建本组件并重新挂载
onMounted(mountGiscus)

onUnmounted(() => {
  if (containerRef.value) containerRef.value.innerHTML = ''
})
</script>

<template>
  <section v-if="shouldRender" class="cm" aria-label="文章评论区">
    <header class="cm-head mono">
      <span>Comments</span>
      <span>评论 · Giscus</span>
    </header>
    <div ref="containerRef" class="cm-mount" />
  </section>
</template>

<style scoped>
.cm {
  margin-top: 64px;
  border-top: 1px solid var(--ink);
}

.cm-head {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--rule);
  color: var(--ink-3);
}

.cm-head span:first-child {
  color: var(--blue);
}

.cm-mount {
  min-height: 160px;
  padding-top: 24px;
}
</style>
