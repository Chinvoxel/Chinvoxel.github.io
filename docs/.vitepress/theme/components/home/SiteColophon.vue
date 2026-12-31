<script setup lang="ts">
import { useBlogMeta } from '../../composables/useBlogMeta'

const { blogMeta } = useBlogMeta()
const year = blogMeta.generatedAt ? new Date(blogMeta.generatedAt).getUTCFullYear() : 2026
</script>

<template>
  <footer class="wrap">
    <div class="colophon">
      <div class="c-left">
        <p class="mono">Colophon</p>
        <a class="c-link" href="/colophon">本手册的构造 →</a>
      </div>
      <div class="c-right">
        <p class="shortcuts">
          <span><span class="kbd">⌘K</span> 搜索</span>
          <span class="xray-hint"><span class="kbd">X</span> 版式透视</span>
        </p>
        <p class="mono c-meta">
          <a href="https://github.com/Chinvoxel" target="_blank" rel="noreferrer">GitHub</a>
          <span>·</span>
          <span>© {{ year }} Chinvoxel</span>
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.colophon {
  margin-top: 72px;
  border-top: 1px solid var(--ink);
  padding: 22px 0 64px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  color: var(--ink-2);
  font-size: 13px;
}

.colophon .mono {
  color: var(--ink-3);
}

.c-link {
  display: inline-block;
  margin-top: 8px;
  color: var(--ink);
  font-weight: 500;
  transition: color 0.18s;
}

.c-link:hover {
  color: var(--blue);
}

.c-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}

.shortcuts {
  display: inline-flex;
  gap: 14px;
  align-items: center;
}

.c-meta {
  margin-top: 8px;
  display: inline-flex;
  gap: 8px;
}

.c-meta a {
  transition: color 0.18s;
}

.c-meta a:hover {
  color: var(--blue);
}

@media (hover: none) and (pointer: coarse) {
  .xray-hint {
    display: none;
  }
}

@media (max-width: 767px) {
  .colophon {
    flex-direction: column;
    gap: 20px;
    margin-top: 48px;
    padding-bottom: 48px;
  }

  .c-right {
    text-align: left;
    align-items: flex-start;
  }
}
</style>
