<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData, useRoute } from 'vitepress'

const { frontmatter, page } = useData()
const route = useRoute()

const progress = ref(0)
let rafId: number | null = null

const isArticlePage = computed(() => {
  return frontmatter.value.layout !== 'page' && !page.value.isNotFound
})

function computeProgress(): void {
  rafId = null
  if (!isArticlePage.value) {
    progress.value = 0
    return
  }
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
  if (scrollHeight <= 0) {
    progress.value = 0
    return
  }
  const ratio = Math.min(1, Math.max(0, window.scrollY / scrollHeight))
  progress.value = Math.round(ratio * 1000) / 10
}

function scheduleUpdate(): void {
  if (rafId !== null) return
  rafId = window.requestAnimationFrame(computeProgress)
}

watch(
  () => route.path,
  () => {
    progress.value = 0
    if (typeof window !== 'undefined') scheduleUpdate()
  },
)

onMounted(() => {
  computeProgress()
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', scheduleUpdate, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', scheduleUpdate)
  window.removeEventListener('resize', scheduleUpdate)
  if (rafId !== null) window.cancelAnimationFrame(rafId)
})
</script>

<template>
  <div v-if="isArticlePage" class="reading-progress-track" aria-hidden="true">
    <div class="reading-progress-bar" :style="{ width: `${progress}%` }" />
  </div>
</template>

<style scoped>
.reading-progress-track {
  position: fixed;
  top: var(--vp-nav-height, 64px);
  left: 0;
  right: 0;
  height: 1.5px;
  z-index: 40;
  pointer-events: none;
  background: transparent;
}

.reading-progress-bar {
  height: 100%;
  background: var(--vp-c-brand-1);
  transition: width 90ms linear;
}

@media (prefers-reduced-motion: reduce) {
  .reading-progress-bar {
    transition: none;
  }
}
</style>
