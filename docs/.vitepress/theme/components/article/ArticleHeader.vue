<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { formatManualDate, useBlogMeta } from '../../composables/useBlogMeta'

const { page, frontmatter } = useData()
const { current, section } = useBlogMeta()

/** 导语 HTML 由 markdown/article.ts 在构建时从首段引用块渲染（站内内容，已转义） */
const lede = computed(() => (typeof frontmatter.value.lede === 'string' ? frontmatter.value.lede : ''))
const revised = computed(() => formatManualDate(page.value.lastUpdated))
</script>

<template>
  <header class="a-head">
    <div class="a-meta mono">
      <em v-if="current">§{{ current.chapter }}</em>
      <span v-if="section">Part {{ section.index }} {{ section.title }}</span>
      <span v-if="current">阅读 {{ current.readMinutes }} min</span>
      <span v-if="revised">修订 {{ revised }}</span>
    </div>
    <h1 data-spec="H1 · Source Serif / Noto Serif SC 700 · 64/74">{{ page.title }}</h1>
    <div v-if="lede" class="lede" v-html="lede" />
  </header>
</template>

<style scoped>
.a-head {
  padding: 56px 0 40px;
  border-bottom: 1px solid var(--ink);
}

.a-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  color: var(--ink-3);
  margin-bottom: 26px;
}

.a-meta em {
  font-style: normal;
  color: var(--blue);
}

h1 {
  font: 700 clamp(44px, 4.6vw, 64px) / 1.16 var(--f-display);
  letter-spacing: -0.03em;
  max-width: 17em;
  text-wrap: balance;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.lede {
  margin-top: 22px;
  font: 400 19px/1.75 var(--f-lede);
  color: var(--ink-2);
  max-width: 38em;
  text-wrap: pretty;
}

.lede :deep(p + p) {
  margin-top: 6px;
}

.lede :deep(a) {
  color: var(--ink);
  text-decoration: underline;
  text-decoration-color: var(--rule);
  text-underline-offset: 4px;
  transition: color 0.18s, text-decoration-color 0.18s;
}

.lede :deep(a:hover) {
  color: var(--blue);
  text-decoration-color: currentcolor;
}

.lede :deep(code) {
  font-family: var(--f-code);
  font-size: 0.8em;
  background: var(--paper-2);
  border: 1px solid var(--rule-2);
  padding: 1px 5px;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

@media (max-width: 767px) {
  .a-head {
    padding: 36px 0 28px;
  }

  .a-meta {
    margin-bottom: 18px;
  }

  h1 {
    font-size: clamp(32px, 8.2vw, 44px);
  }

  .lede {
    margin-top: 16px;
    font-size: 16px;
    line-height: 1.7;
  }
}
</style>
