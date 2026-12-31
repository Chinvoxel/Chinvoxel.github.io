<script setup lang="ts">
import { useBlogMeta } from '../../composables/useBlogMeta'

const { prev, next } = useBlogMeta()
</script>

<template>
  <nav v-if="prev || next" class="pager" aria-label="上一章 / 下一章">
    <a v-if="prev" class="prev" :href="prev.link">
      <span class="mono">← 上一章 §{{ prev.chapter }}</span>
      <b>{{ prev.title }}</b>
    </a>
    <span v-else />
    <a v-if="next" class="next" :href="next.link">
      <span class="mono">下一章 §{{ next.chapter }} →</span>
      <b>{{ next.title }}</b>
    </a>
  </nav>
</template>

<style scoped>
.pager {
  margin-top: 80px;
  border-top: 1px solid var(--ink);
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.pager a {
  padding: 20px 0 8px;
  display: grid;
  gap: 6px;
  align-content: start;
}

.pager .next {
  grid-column: 2;
  text-align: right;
  border-left: 1px solid var(--rule);
  padding-left: 20px;
}

.pager .prev {
  padding-right: 20px;
}

.mono {
  color: var(--ink-3);
}

b {
  font: 600 22px/1.35 var(--f-display);
  transition: color 0.18s;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.pager a:hover b {
  color: var(--blue);
}

@media (max-width: 767px) {
  .pager {
    margin-top: 56px;
    grid-template-columns: 1fr;
  }

  .pager .prev {
    padding-right: 0;
    padding-bottom: 16px;
  }

  .pager .next {
    grid-column: 1;
    text-align: left;
    border-left: 0;
    border-top: 1px solid var(--rule);
    padding-left: 0;
    padding-top: 16px;
  }

  b {
    font-size: 19px;
  }
}
</style>
