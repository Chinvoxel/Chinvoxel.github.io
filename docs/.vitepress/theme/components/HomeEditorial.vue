<script setup lang="ts">
import { ref } from 'vue'
import rawBlogMeta from '../../articles.generated.json'
import SectionIcon from './SectionIcon.vue'
import { useSlidingHighlight } from '../composables/useSlidingHighlight'
import type { GeneratedBlogMeta } from '../types/blog'

const blogMeta = rawBlogMeta as GeneratedBlogMeta

// 精选阅读列表滑动高亮
const featuredListRef = ref<HTMLElement | null>(null)
const featuredHighlight = useSlidingHighlight()

// 每个专栏文章列表独立的 2D 弹性滑动高亮
const sectionListRefs = ref<Record<string, HTMLElement | null>>({})
const sectionHighlights = Object.fromEntries(
  blogMeta.sections.map((sec) => [sec.id, useSlidingHighlight()]),
) as Record<string, ReturnType<typeof useSlidingHighlight>>

function setSectionListRef(id: string, el: unknown): void {
  sectionListRefs.value[id] = el instanceof HTMLElement ? el : null
}

function onFeaturedEnter(event: Event): void {
  const target = event.currentTarget as HTMLElement | null
  featuredHighlight.moveToElement(featuredListRef.value, target)
}

function onArticleEnter(sectionId: string, event: Event): void {
  const target = event.currentTarget as HTMLElement | null
  sectionHighlights[sectionId]?.moveToElement(sectionListRefs.value[sectionId] ?? null, target)
}
</script>

<template>
  <main class="editorial-home">
    <!-- 极简纯净落款：100% 纯白零背景干扰 -->
    <p class="home-epigraph reveal-item" style="--stagger: 0">逝者如斯夫，不舍昼夜。</p>

    <!-- 1. 精选阅读目次（配备 Linear 级弹性滑动高亮底块） -->
    <section class="featured-block reveal-item" style="--stagger: 1" aria-labelledby="featured-heading">
      <div class="block-header">
        <h1 id="featured-heading" class="block-label">精选阅读</h1>
        <span class="block-meta">{{ blogMeta.featured.length }} 篇</span>
      </div>

      <ol
        ref="featuredListRef"
        class="featured-list"
        @pointerleave="featuredHighlight.hide()"
        @focusout="featuredHighlight.hide()"
      >
        <div
          class="sliding-pill"
          :style="featuredHighlight.getIndicatorStyle()"
          aria-hidden="true"
        />

        <li
          v-for="(item, idx) in blogMeta.featured"
          :key="item.link"
          class="featured-row reveal-item"
          :style="{ '--stagger': idx + 2 }"
        >
          <a
            :href="item.link"
            class="featured-link"
            @pointerenter="onFeaturedEnter"
            @focusin="onFeaturedEnter"
          >
            <span class="featured-num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <div class="featured-main">
              <span class="featured-title">{{ item.title }}</span>
              <span class="featured-summary">{{ item.summary }}</span>
            </div>
            <div class="featured-tail">
              <span class="featured-tag">{{ item.sectionTitle }}</span>
              <span class="featured-dot" aria-hidden="true">·</span>
              <span class="featured-time">{{ item.readMinutes }} min</span>
              <SectionIcon name="arrow-up-right" :size="15" class="featured-arrow" />
            </div>
          </a>
        </li>
      </ol>
    </section>

    <!-- 2. 四大专栏开放式目录索引（支持跨列 2D 弹性滑动高亮） -->
    <section class="sections-block reveal-item" style="--stagger: 7" aria-labelledby="sections-heading">
      <div class="block-header">
        <h2 id="sections-heading" class="block-label">专栏索引</h2>
        <span class="block-meta">共 {{ blogMeta.totalArticles }} 篇</span>
      </div>

      <div class="sections-grid">
        <article
          v-for="(sec, sIdx) in blogMeta.sections"
          :key="sec.index"
          class="section-col reveal-item"
          :class="{ 'is-full': sec.columns === 2 }"
          :style="{ '--stagger': sIdx + 8 }"
        >
          <div class="section-head">
            <a :href="sec.link" class="section-title-link">
              <span class="section-index">{{ sec.index }}</span>
              <SectionIcon :name="sec.icon" :size="17" class="section-svg" />
              <h3 class="section-title">{{ sec.title }}</h3>
            </a>
            <span class="section-count">{{ sec.articles.length }} 篇</span>
          </div>

          <p class="section-desc">{{ sec.description }}</p>

          <ul
            :ref="(el) => setSectionListRef(sec.id, el)"
            class="article-list"
            :class="{ 'is-two-col': sec.columns === 2 }"
            @pointerleave="sectionHighlights[sec.id]?.hide()"
            @focusout="sectionHighlights[sec.id]?.hide()"
          >
            <div
              class="sliding-pill is-compact"
              :style="sectionHighlights[sec.id]?.getIndicatorStyle()"
              aria-hidden="true"
            />

            <li v-for="art in sec.articles" :key="art.link" class="article-item">
              <a
                :href="art.link"
                class="article-link"
                @pointerenter="onArticleEnter(sec.id, $event)"
                @focusin="onArticleEnter(sec.id, $event)"
              >
                <span class="article-name">{{ art.title }}</span>
                <span class="article-meta">
                  <span class="article-time">{{ art.readMinutes }} min</span>
                  <SectionIcon name="arrow-up-right" :size="13" class="article-arrow" />
                </span>
              </a>
            </li>
          </ul>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.editorial-home {
  max-width: 940px;
  margin: 0 auto;
  padding: clamp(2rem, 4.2vw, 3.25rem) clamp(1.25rem, 4vw, 2.5rem) 5.5rem;
  color: var(--vp-c-text-1);
}

/* ---------- 一次性极轻纸页渐显（播完彻底静止，0 循环动画） ---------- */
.reveal-item {
  animation: paperReveal 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--stagger, 0) * 32ms);
}

@keyframes paperReveal {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ---------- 弹性滑动高亮底块 ---------- */
.sliding-pill {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  pointer-events: none;
  z-index: 0;
  will-change: transform, width, height, opacity;
}

.sliding-pill.is-compact {
  border-radius: 6px;
}

/* ---------- 极简落款 ---------- */
.home-epigraph {
  margin: 0 0 clamp(1.6rem, 3vw, 2.25rem);
  font-size: 0.92rem;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-3);
}

/* ---------- 共享区块头 ---------- */
.block-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.05rem;
}

.block-label {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-1);
}

.block-meta {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

/* ---------- 1. 精选阅读 ---------- */
.featured-list {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--vp-c-divider);
}

.featured-row {
  position: relative;
  z-index: 1;
  border-bottom: 1px solid var(--vp-c-divider);
}

.featured-link {
  display: grid;
  grid-template-columns: 2.2rem minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 1rem;
  padding: 1rem 0.65rem;
  margin: 0 -0.65rem;
  border-radius: 8px;
  text-decoration: none;
}

.featured-num {
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
  transition: color 160ms ease;
}

.featured-link:hover .featured-num,
.featured-link:focus-visible .featured-num {
  color: var(--vp-c-brand-1);
}

.featured-main {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.featured-title {
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.45;
  color: var(--vp-c-text-1);
  transition: color 160ms ease;
}

.featured-link:hover .featured-title,
.featured-link:focus-visible .featured-title {
  color: var(--vp-c-brand-1);
}

.featured-summary {
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.featured-tail {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
}

.featured-tag,
.featured-dot,
.featured-time {
  font-size: 0.78rem;
  color: var(--vp-c-text-3);
}

.featured-time {
  font-family: var(--vp-font-family-mono);
  font-variant-numeric: tabular-nums;
}

.featured-arrow {
  margin-left: 0.15rem;
  color: var(--vp-c-text-3);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms ease;
}

.featured-link:hover .featured-arrow,
.featured-link:focus-visible .featured-arrow {
  color: var(--vp-c-brand-1);
  transform: translate(2px, -2px);
}

/* ---------- 2. 专栏索引 ---------- */
.sections-block {
  margin-top: clamp(2.85rem, 5vw, 4rem);
}

.sections-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(2rem, 4vw, 2.75rem) clamp(2rem, 4vw, 3.25rem);
}

.section-col {
  padding-top: 1.2rem;
  border-top: 1px solid var(--vp-c-divider);
}

.section-col.is-full {
  grid-column: 1 / -1;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.section-title-link {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  text-decoration: none;
  color: var(--vp-c-text-1);
  transition: color 150ms ease;
}

.section-title-link:hover {
  color: var(--vp-c-brand-1);
}

.section-index {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

.section-svg {
  color: var(--vp-c-brand-1);
}

.section-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
}

.section-count {
  font-family: var(--vp-font-family-mono);
  font-size: 0.76rem;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

.section-desc {
  margin: 0.6rem 0 1.1rem;
  font-size: 0.875rem;
  line-height: 1.68;
  color: var(--vp-c-text-2);
}

.article-list {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.article-list.is-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.15rem clamp(1.75rem, 3.5vw, 3rem);
}

.article-item {
  position: relative;
  z-index: 1;
}

.article-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.44rem 0.55rem;
  margin: 0 -0.55rem;
  border-radius: 6px;
  font-size: 0.9rem;
  line-height: 1.45;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: color 150ms ease;
}

.article-link:hover,
.article-link:focus-visible {
  color: var(--vp-c-brand-1);
}

.article-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-meta {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;
}

.article-time {
  font-family: var(--vp-font-family-mono);
  font-size: 0.74rem;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}

.article-arrow {
  color: var(--vp-c-text-3);
  opacity: 0;
  transform: translate(-2px, 2px);
  transition: opacity 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms ease;
}

.article-link:hover .article-arrow,
.article-link:focus-visible .article-arrow {
  opacity: 1;
  color: var(--vp-c-brand-1);
  transform: translate(0, 0);
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .featured-link {
    grid-template-columns: 2rem minmax(0, 1fr);
    gap: 0.65rem;
  }

  .featured-tail {
    grid-column: 2;
    margin-top: 0.15rem;
  }

  .sections-grid {
    grid-template-columns: 1fr;
    gap: 2.25rem;
  }

  .article-list.is-two-col {
    grid-template-columns: 1fr;
  }

  .article-arrow {
    opacity: 0.55;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .reveal-item {
    animation: none;
  }

  .sliding-pill {
    transition: none !important;
  }

  .featured-num,
  .featured-title,
  .featured-arrow,
  .article-link,
  .article-arrow {
    transition: none;
  }

  .featured-link:hover .featured-arrow {
    transform: none;
  }
}
</style>
