<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { getSection, useBlogMeta } from '../composables/useBlogMeta'
import type { SectionMeta } from '../types/blog'

const { frontmatter } = useData()
const { blogMeta } = useBlogMeta()

const currentSection = computed<SectionMeta | null>(() => getSection(frontmatter.value.part))
const sectionIndex = computed(() =>
  currentSection.value ? blogMeta.sections.findIndex((s) => s.id === currentSection.value?.id) : -1,
)
const prevSection = computed<SectionMeta | null>(() =>
  sectionIndex.value > 0 ? blogMeta.sections[sectionIndex.value - 1] : null,
)
const nextSection = computed<SectionMeta | null>(() =>
  sectionIndex.value >= 0 && sectionIndex.value < blogMeta.sections.length - 1
    ? blogMeta.sections[sectionIndex.value + 1]
    : null,
)

const totalMinutes = computed(() =>
  (currentSection.value?.articles ?? []).reduce((sum, a) => sum + a.readMinutes, 0),
)
const featuredLinks = computed(() => new Set(blogMeta.featured.map((a) => a.link)))
</script>

<template>
  <main v-if="currentSection" class="wrap part-page">
    <header class="part-head" data-spec="PART COVER · 12 COL">
      <a class="back mono" href="/#toc">← 返回全书目录</a>
      <div class="part-meta mono">
        <em>Part {{ currentSection.index }}</em>
        <span>{{ currentSection.en }}</span>
        <span>{{ currentSection.articles.length }} 章节 · 约 {{ totalMinutes }} 分钟</span>
      </div>
      <h1>{{ currentSection.title }}</h1>
      <p class="lede">{{ currentSection.description }}</p>
    </header>

    <section class="part-list" aria-label="本部分章节目录">
      <div class="part-list-head mono">
        <span>Chapters</span>
        <span>Part {{ currentSection.index }}</span>
      </div>
      <ol class="entries">
        <li v-for="art in currentSection.articles" :key="art.link" class="entry-li">
          <a class="entry" :href="art.link">
            <span class="no mono">§{{ art.chapter }}</span>
            <span class="t">
              {{ art.title }}
              <span v-if="featuredLinks.has(art.link)" class="tag mono">[精选]</span>
            </span>
            <span class="leader" aria-hidden="true" />
            <span class="pg mono">{{ art.readMinutes }} min</span>
          </a>
          <p v-if="art.summary" class="entry-desc">{{ art.summary }}</p>
        </li>
      </ol>
    </section>

    <nav v-if="prevSection || nextSection" class="part-pager" aria-label="切换部分">
      <a v-if="prevSection" class="prev" :href="prevSection.link">
        <span class="mono">← 上一部分 Part {{ prevSection.index }}</span>
        <b>{{ prevSection.title }}</b>
      </a>
      <span v-else />
      <a v-if="nextSection" class="next" :href="nextSection.link">
        <span class="mono">下一部分 Part {{ nextSection.index }} →</span>
        <b>{{ nextSection.title }}</b>
      </a>
    </nav>
  </main>
</template>

<style scoped>
.part-head {
  padding: 56px 0 40px;
  border-bottom: 1px solid var(--ink);
}

.back {
  display: inline-flex;
  gap: 8px;
  color: var(--ink-3);
  margin-bottom: 24px;
  transition: color 0.18s;
}

.back:hover {
  color: var(--blue);
}

.part-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  color: var(--ink-3);
  margin-bottom: 20px;
}

.part-meta em {
  font-style: normal;
  color: var(--blue);
}

.part-head h1 {
  font: 700 clamp(38px, 4.4vw, 60px)/1.16 var(--f-display);
  letter-spacing: -0.025em;
  word-break: keep-all;
}

.lede {
  margin-top: 20px;
  font: 500 18px/1.75 var(--f-lede);
  color: var(--ink-2);
  max-width: 44em;
}

.part-list {
  padding: 36px 0 24px;
}

.part-list-head {
  display: flex;
  justify-content: space-between;
  color: var(--ink-3);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--rule);
}

.entries {
  list-style: none;
}

.entry-li {
  border-bottom: 1px solid var(--rule-2);
  padding: 16px 0;
}

.entry {
  display: grid;
  grid-template-columns: 72px auto 1fr auto;
  align-items: baseline;
  gap: 14px;
}

.entry .no {
  color: var(--ink-3);
  transition: color 0.18s;
  white-space: nowrap;
}

.entry .t {
  font: 600 20px/1.45 var(--f-display);
  transition: color 0.18s;
  word-break: keep-all;
}

.entry .tag {
  margin-left: 10px;
  color: var(--blue);
  vertical-align: 2px;
  white-space: nowrap;
}

.entry .leader {
  align-self: end;
  margin-bottom: 7px;
  height: 2px;
  background-image: radial-gradient(circle, var(--ink-3) 0.75px, transparent 1px);
  background-size: 6px 2px;
  background-repeat: repeat-x;
  min-width: 24px;
}

.entry .pg {
  color: var(--ink-2);
  white-space: nowrap;
}

.entry-desc {
  margin-top: 6px;
  padding-left: 86px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--ink-2);
  max-width: 72ch;
}

.entry-li:hover .t,
.entry-li:hover .no,
.entry-li:focus-within .t,
.entry-li:focus-within .no {
  color: var(--blue);
}

.entry-li:hover .leader,
.entry-li:focus-within .leader {
  background-image: none;
  border-bottom: 1px solid var(--blue);
}

.part-pager {
  margin-top: 56px;
  border-top: 1px solid var(--ink);
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.part-pager a {
  padding: 20px 0 8px;
  display: grid;
  gap: 6px;
  align-content: start;
}

.part-pager .prev {
  padding-right: 20px;
}

.part-pager .next {
  grid-column: 2;
  text-align: right;
  border-left: 1px solid var(--rule);
  padding-left: 20px;
}

.part-pager .mono {
  color: var(--ink-3);
}

.part-pager b {
  font: 600 22px/1.35 var(--f-display);
  transition: color 0.18s;
}

.part-pager a:hover b {
  color: var(--blue);
}

@media (max-width: 767px) {
  .part-head {
    padding: 36px 0 28px;
  }

  .lede {
    font-size: 16px;
  }

  .entry {
    grid-template-columns: 56px 1fr auto;
    gap: 10px;
  }

  .entry .t {
    font-size: 17px;
  }

  .entry .leader {
    display: none;
  }

  .entry-desc {
    padding-left: 0;
    font-size: 13.5px;
  }

  .part-pager {
    grid-template-columns: 1fr;
  }

  .part-pager .prev {
    padding-right: 0;
    padding-bottom: 16px;
  }

  .part-pager .next {
    grid-column: 1;
    text-align: left;
    border-left: 0;
    border-top: 1px solid var(--rule);
    padding-left: 0;
    padding-top: 16px;
  }
}
</style>
