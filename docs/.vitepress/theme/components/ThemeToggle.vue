<script setup lang="ts">
import { useData } from 'vitepress'

/** 沿用 VitePress 内建外观状态（localStorage 持久化 + html.dark） */
const { isDark } = useData()

function toggle(): void {
  isDark.value = !isDark.value
}
</script>

<template>
  <!-- 文案由 html.dark 的 CSS 切换，避免 SSR 与客户端首帧文案不一致 -->
  <button type="button" class="mono rh-link theme-toggle" aria-label="切换深色 / 浅色" @click="toggle">
    <span class="to-dark">深色</span>
    <span class="to-light">浅色</span>
  </button>
</template>

<style>
/* 非 scoped：Vue 的 :global(.dark) .x 会丢弃后续选择器，导致全局 .dark 被隐藏 */
.theme-toggle .to-light,
.dark .theme-toggle .to-dark {
  display: none;
}

.dark .theme-toggle .to-light {
  display: inline;
}
</style>
