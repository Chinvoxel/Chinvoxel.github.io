<script setup lang="ts">
import { computed } from 'vue'
import FigConstruction from './FigConstruction.vue'
import { formatManualDate, useBlogMeta } from '../../composables/useBlogMeta'
import { useWakaTime } from '../../composables/useWakaTime'

const { blogMeta, allArticles } = useBlogMeta()
const { totalHoursFormatted } = useWakaTime()

const generatedTs = blogMeta.generatedAt ? Date.parse(blogMeta.generatedAt) : undefined
const editionYear = computed(() =>
  generatedTs && Number.isFinite(generatedTs) ? String(new Date(generatedTs).getUTCFullYear()) : '2026',
)
const revisedDate = computed(() => formatManualDate(generatedTs) || '—')
const partCount = computed(() => String(blogMeta.sections.length).padStart(2, '0'))
const chapterCount = computed(() => String(allArticles.length).padStart(2, '0'))

function scrollToPart(partId: string): void {
  if (typeof document === 'undefined') return
  const target = document.getElementById(`part-${partId}`)
  if (!target) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<template>
  <section class="wrap cover" aria-label="手册封面">
    <div class="g12 cover-grid">
      <div class="cover-l">
        <div class="kicker mono rv">
          <em>№ 01</em>
          <span>Frontend × Agent Field Manual</span>
          <span>{{ editionYear }} Edition</span>
        </div>
        <h1 class="cover-title rv" style="--d: 1" data-spec="H1 · Noto Serif SC 900 · 118/135">
          前端与 <i>Agent</i><br />工程手册
        </h1>
        <p class="motto rv" style="--d: 2">逝者如斯夫，不舍昼夜。</p>
        <nav class="guide rv" style="--d: 3" aria-label="四部分导读" data-spec="导读 · 4 PARTS">
          <a
            v-for="sec in blogMeta.sections"
            :key="sec.id"
            :href="`#part-${sec.id}`"
            @click.prevent="scrollToPart(sec.id)"
          >
            <span class="mono">Part {{ sec.index }}</span>
            <b>{{ sec.title }}</b>
            <span class="mono">{{ sec.articles.length }} 章</span>
          </a>
        </nav>
      </div>

      <div class="cover-r rv" style="--d: 3">
        <FigConstruction :year="editionYear" />
      </div>

      <dl class="spec rv" style="--d: 4" data-spec="SPEC BAR · 4 COL">
        <div>
          <dt class="mono">Parts</dt>
          <dd>{{ partCount }}</dd>
        </div>
        <div>
          <dt class="mono">Chapters</dt>
          <dd>{{ chapterCount }}</dd>
        </div>
        <div>
          <dt class="mono">Coding Hours</dt>
          <dd>{{ totalHoursFormatted }}</dd>
        </div>
        <div>
          <dt class="mono">Revised</dt>
          <dd>{{ revisedDate }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
/* 仅设 padding-top，保留 .wrap 的水平留白 */
.cover {
  padding-top: 64px;
}

.cover-grid {
  align-items: start;
}

.cover-l {
  grid-column: 1 / span 7;
  display: flex;
  flex-direction: column;
}

.kicker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  color: var(--ink-3);
  margin-bottom: 36px;
}

.kicker em {
  font-style: normal;
  color: var(--blue);
}

.cover-title {
  font: 900 clamp(44px, 7.2vw, 118px)/1.14 var(--f-display);
  letter-spacing: -0.035em;
  word-break: keep-all;
}

.cover-title i {
  font-family: 'Source Serif 4 Variable', 'Source Serif 4', serif;
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.02em;
}

.motto {
  margin-top: 22px;
  font: 500 19px/1.6 var(--f-lede);
  color: var(--ink-2);
  letter-spacing: 0.04em;
}

.guide {
  margin-top: 44px;
  border-top: 1px solid var(--ink);
  max-width: 560px;
}

.guide a {
  display: grid;
  grid-template-columns: 76px 1fr auto;
  gap: 12px;
  align-items: baseline;
  padding: 11px 0;
  border-bottom: 1px solid var(--rule-2);
  transition: color 0.18s;
}

.guide a .mono {
  color: var(--ink-3);
  transition: color 0.18s;
}

.guide a b {
  font: 600 17px/1.4 var(--f-display);
}

.guide a:hover,
.guide a:hover .mono {
  color: var(--blue);
}

.cover-r {
  grid-column: 8 / span 5;
  padding-top: 24px;
}

.spec {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 56px;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--rule);
}

.spec div {
  padding: 14px 0 16px 16px;
  border-right: 1px solid var(--rule);
}

.spec div:first-child {
  padding-left: 0;
}

.spec div:last-child {
  border-right: 0;
}

.spec dt {
  color: var(--ink-3);
}

.spec dd {
  font: 400 30px/1.2 var(--f-display);
  letter-spacing: -0.01em;
  margin-top: 6px;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1199px) {
  .cover {
    padding-top: 48px;
  }

  .cover-l {
    grid-column: 1 / -1;
  }

  .cover-r {
    grid-column: 1 / -1;
    max-width: 520px;
    width: 100%;
    margin-inline: auto;
    padding-top: 40px;
  }

  .guide {
    max-width: 100%;
  }

  .spec {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 44px;
  }

  .spec div {
    padding: 14px 16px 16px 0;
    border-right: 0;
    border-bottom: 1px solid var(--rule);
  }

  .spec div:nth-child(odd) {
    border-right: 1px solid var(--rule);
    padding-right: 16px;
  }

  .spec div:nth-child(even) {
    padding-left: 16px;
  }

  .spec div:nth-last-child(-n + 2) {
    border-bottom: 0;
  }
}

@media (max-width: 767px) {
  .cover {
    padding-top: 32px;
  }

  .kicker {
    margin-bottom: 22px;
  }

  .motto {
    font-size: 16px;
    margin-top: 16px;
  }

  .guide {
    margin-top: 30px;
  }

  .guide a {
    grid-template-columns: 66px 1fr auto;
    gap: 8px;
  }

  .guide a b {
    font-size: 15px;
  }

  .spec dd {
    font-size: 24px;
  }
}
</style>
