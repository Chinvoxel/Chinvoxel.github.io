<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData, useRoute } from 'vitepress'

const GISCUS_CONFIG = {
  repo: 'Chinvoxel/comment',
  repoId: 'R_kgDOH9hZSg',
  category: 'Announcements',
  categoryId: 'DIC_kwDOH9hZSs4CRUpZ',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'top',
  lang: 'zh-CN',
  loading: 'lazy',
} as const

const { frontmatter, isDark, page } = useData()
const route = useRoute()
const containerRef = ref<HTMLElement | null>(null)

const shouldRender = computed(() => {
  return frontmatter.value.layout !== 'page' && frontmatter.value.comments !== false && !page.value.isNotFound
})

const giscusTheme = computed(() => (isDark.value ? 'dark_dimmed' : 'light'))

function mountGiscus(): void {
  const el = containerRef.value
  if (!el || !shouldRender.value) return

  el.innerHTML = ''
  const script = document.createElement('script')
  script.src = 'https://giscus.app/client.js'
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

function syncGiscusTheme(): void {
  const iframe = containerRef.value?.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
  if (!iframe?.contentWindow) return
  iframe.contentWindow.postMessage(
    { giscus: { setConfig: { theme: giscusTheme.value } } },
    'https://giscus.app',
  )
}

watch(
  () => route.path,
  () => {
    if (typeof window !== 'undefined') mountGiscus()
  },
)

watch(isDark, () => {
  syncGiscusTheme()
})

onMounted(() => {
  mountGiscus()
})

onUnmounted(() => {
  if (containerRef.value) containerRef.value.innerHTML = ''
})
</script>

<template>
  <section v-if="shouldRender" class="giscus-wrapper" aria-label="文章评论区">
    <div ref="containerRef" class="giscus-mount" />
  </section>
</template>

<style scoped>
.giscus-wrapper {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
}

.giscus-mount {
  min-height: 120px;
}
</style>
