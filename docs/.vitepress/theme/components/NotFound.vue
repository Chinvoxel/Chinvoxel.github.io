<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { useCommandPalette } from '../composables/useCommandPalette'

const route = useRoute()
const { open: openPalette } = useCommandPalette()

const missingPath = computed(() => route.path || '/')
</script>

<template>
  <main class="wrap errata">
    <div class="errata-inner">
      <div class="meta mono">
        <em>ERRATA · 404</em>
        <span>PAGE NOT INDEXED</span>
      </div>
      <h1>此页尚未编入目录</h1>
      <p class="desc">
        你访问的路径 <code>{{ missingPath }}</code> 不在当前修订版收录范围内，可能已迁移或尚未发布。
      </p>
      <div class="actions">
        <a class="btn primary mono" href="/">← 返回目录首页</a>
        <button type="button" class="btn mono" @click="openPalette()">
          搜索全书章节 <span class="kbd">⌘K</span>
        </button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.errata {
  padding-top: 88px;
  padding-bottom: 120px;
}

.errata-inner {
  max-width: 640px;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--rule);
  padding: 40px 0 44px;
}

.meta {
  display: flex;
  gap: 20px;
  color: var(--ink-3);
  margin-bottom: 20px;
}

.meta em {
  font-style: normal;
  color: var(--blue);
}

h1 {
  font: 700 clamp(34px, 4vw, 48px)/1.2 var(--f-display);
  letter-spacing: -0.025em;
}

.desc {
  margin-top: 18px;
  font-size: 15.5px;
  line-height: 1.85;
  color: var(--ink-2);
}

.desc code {
  font-family: var(--f-code);
  font-size: 0.9em;
  background: var(--paper-2);
  border: 1px solid var(--rule-2);
  padding: 1px 6px;
}

.actions {
  margin-top: 32px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border: 1px solid var(--ink);
  color: var(--ink);
  transition: border-color 0.18s, color 0.18s, background-color 0.18s;
}

.btn.primary {
  background: var(--ink);
  color: var(--paper);
}

.btn.primary:hover {
  background: var(--blue);
  border-color: var(--blue);
}

.btn:not(.primary):hover {
  border-color: var(--blue);
  color: var(--blue);
}

@media (max-width: 767px) {
  .errata {
    padding-top: 48px;
    padding-bottom: 80px;
  }
}
</style>
