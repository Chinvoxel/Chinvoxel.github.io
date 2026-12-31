<script setup lang="ts">
import { computed } from 'vue'
import { useBlogMeta } from '../../composables/useBlogMeta'

const { blogMeta, allArticles } = useBlogMeta()

const totalMinutes = computed(() => allArticles.reduce((sum, a) => sum + a.readMinutes, 0))
const featuredLinks = computed(() => new Set(blogMeta.featured.map((a) => a.link)))
</script>

<template>
  <section class="wrap" aria-labelledby="toc">
    <header id="toc" class="sec-head" data-spec="CONTENTS · 12 COL">
      <span class="mono">Contents</span>
      <h2>目录</h2>
      <span class="mono">{{ allArticles.length }} 章节 · 约 {{ totalMinutes }} 分钟</span>
    </header>

    <div class="parts">
      <div v-for="sec in blogMeta.sections" :id="`part-${sec.id}`" :key="sec.id" class="part">
        <div class="part-aside">
          <div class="part-no mono">Part {{ sec.index }} · {{ sec.en }}</div>
          <h3>
            <a :href="sec.link">{{ sec.title }}</a>
          </h3>
          <p>{{ sec.description }}</p>
          <a class="part-all mono" :href="sec.link">查看本部分 →</a>
        </div>

        <ol class="entries">
          <li v-for="art in sec.articles" :key="art.link" class="entry-li">
            <a class="entry" :href="art.link">
              <span class="no mono">§{{ art.chapter }}</span>
              <span class="t">
                {{ art.title }}
                <span v-if="featuredLinks.has(art.link)" class="tag mono">[精选]</span>
              </span>
              <span class="leader" aria-hidden="true" />
              <span class="pg mono">{{ art.readMinutes }} min</span>
            </a>
            <div v-if="art.summary" class="entry-sum">
              <div>
                <p>{{ art.summary }}</p>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.part {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gap);
  padding: 36px 0 40px;
  border-bottom: 1px solid var(--rule);
  scroll-margin-top: calc(var(--rh) + 16px);
}

.part-aside {
  grid-column: 1 / span 3;
  position: sticky;
  top: calc(var(--rh) + 24px);
  align-self: start;
}

.part-no {
  color: var(--blue);
}

.part-aside h3 {
  font: 700 24px/1.25 var(--f-display);
  margin: 10px 0;
}

.part-aside h3 a {
  transition: color 0.18s;
}

.part-aside h3 a:hover {
  color: var(--blue);
}

.part-aside p {
  font-size: 13px;
  line-height: 1.7;
  color: var(--ink-2);
  max-width: 26ch;
}

.part-all {
  display: inline-block;
  margin-top: 14px;
  color: var(--ink-3);
  transition: color 0.18s;
}

.part-all:hover {
  color: var(--blue);
}

.entries {
  grid-column: 4 / span 9;
  list-style: none;
}

.entry {
  display: grid;
  grid-template-columns: 72px auto 1fr auto;
  align-items: baseline;
  gap: 14px;
  padding: 13px 0 12px;
  border-bottom: 1px solid var(--rule-2);
}

.entry .no {
  color: var(--ink-3);
  transition: color 0.18s;
  white-space: nowrap;
}

.entry .t {
  font: 600 19px/1.45 var(--f-display);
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

.entry-sum {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.35s var(--ease);
}

.entry-sum > div {
  overflow: hidden;
}

.entry-sum p {
  padding: 0 0 14px 86px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--ink-2);
  max-width: 70ch;
}

.entry-li:hover .entry-sum,
.entry-li:focus-within .entry-sum {
  grid-template-rows: 1fr;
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

@media (max-width: 1199px) {
  .part {
    display: block;
    padding: 32px 0;
  }

  .part-aside {
    position: static;
    margin-bottom: 20px;
  }

  .part-aside p {
    max-width: 56ch;
  }
}

@media (max-width: 767px) {
  .entry {
    grid-template-columns: 56px 1fr auto;
    gap: 10px;
  }

  .entry .t {
    font-size: 16.5px;
  }

  .entry .leader {
    display: none;
  }

  .entry-sum p {
    padding: 0 0 12px 0;
    font-size: 13.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .entry-sum {
    transition: none;
  }
}
</style>
