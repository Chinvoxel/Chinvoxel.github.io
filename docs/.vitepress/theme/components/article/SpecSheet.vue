<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useData, type Header } from 'vitepress'
import { formatManualDate, useBlogMeta } from '../../composables/useBlogMeta'
import { useScrollSpy } from '../../composables/useScrollSpy'

const { page } = useData()
const { current, section } = useBlogMeta()

/** 只取 h2 为根（h3 在 children），与正文 CSS 计数编号一一对应 */
const outline = computed<Header[]>(() => page.value.headers.filter((h) => h.level === 2))
const revised = computed(() => formatManualDate(page.value.lastUpdated))
const backHref = computed(() => (section.value ? `/#part-${section.value.id}` : '/#toc'))

const { activeId, activeGroup } = useScrollSpy(outline)
/** <=1199px 时大纲折叠开关；切换页面自动收起 */
const outlineExpanded = ref<boolean>(false)

watch(
  () => page.value.relativePath,
  () => {
    outlineExpanded.value = false
  },
)

function pad(n: number): string {
  return String(n).padStart(2, '0')
}
</script>

<template>
  <aside class="sheet" aria-label="规格表与本章大纲" data-spec="SPEC SHEET · 3 COL · STICKY">
    <a class="back mono" :href="backHref">← 返回目录</a>
    <dl class="meta-dl">
      <div class="meta-pair">
        <dt>No.</dt>
        <dd>§{{ current?.chapter ?? '—' }}</dd>
      </div>
      <div class="meta-pair">
        <dt>Part</dt>
        <dd>{{ section?.title ?? '—' }}</dd>
      </div>
      <div class="meta-pair">
        <dt>Read</dt>
        <dd>{{ current ? `${current.readMinutes} 分钟` : '—' }}</dd>
      </div>
      <div class="meta-pair">
        <dt>Rev.</dt>
        <dd>{{ revised || '—' }}</dd>
      </div>
    </dl>
    <nav v-if="outline.length" class="ol" :class="{ 'is-expanded': outlineExpanded }" aria-label="本章大纲">
      <button
        type="button"
        class="ol-toggle mono"
        :aria-expanded="outlineExpanded"
        @click="outlineExpanded = !outlineExpanded"
      >
        <span>本章大纲（{{ outline.length }} 节）</span>
        <span>{{ outlineExpanded ? '收起 −' : '展开 +' }}</span>
      </button>
      <span class="mono ol-label">本章大纲</span>
      <div class="ol-list">
        <div v-for="(h, i) in outline" :key="h.slug" class="grp" :class="{ open: activeGroup === h.slug }">
          <a
            :href="`#${h.slug}`"
            :class="{ on: activeGroup === h.slug }"
            :aria-current="activeId === h.slug ? 'location' : undefined"
            @click="outlineExpanded = false"
          >
            <i>{{ pad(i + 1) }}</i>{{ h.title }}
          </a>
          <div v-if="h.children.length" class="subs" :inert="activeGroup !== h.slug">
            <div>
              <a
                v-for="c in h.children"
                :key="c.slug"
                :href="`#${c.slug}`"
                :class="{ on: activeId === c.slug }"
                :aria-current="activeId === c.slug ? 'location' : undefined"
                @click="outlineExpanded = false"
              >{{ c.title }}</a>
            </div>
          </div>
        </div>
      </div>
    </nav>
  </aside>
</template>

<style scoped>
.sheet {
  grid-column: 1 / span 3;
  position: sticky;
  top: calc(var(--rh) + 32px);
  align-self: start;
  max-height: calc(100vh - var(--rh) - 48px);
  overflow-y: auto;
  scrollbar-width: none;
}

.back {
  display: inline-flex;
  gap: 8px;
  color: var(--ink-3);
  margin-bottom: 22px;
  transition: color 0.18s;
}

.back:hover {
  color: var(--blue);
}

.meta-dl {
  border-top: 1px solid var(--ink);
}

.meta-pair {
  display: grid;
  grid-template-columns: 56px 1fr;
  border-bottom: 1px solid var(--rule);
}

dt,
dd {
  padding: 9px 0;
  font-size: 13px;
}

dt {
  color: var(--ink-3);
  font: 400 11px/1.9 var(--f-mono);
  letter-spacing: 0.06em;
}

.ol {
  margin-top: 30px;
}

.ol-toggle {
  display: none;
}

.ol-label {
  color: var(--ink-3);
  display: block;
  margin-bottom: 6px;
}

.ol a {
  display: grid;
  grid-template-columns: 30px 1fr;
  padding: 7px 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--ink-2);
  border-bottom: 1px solid var(--rule-2);
  transition: color 0.15s;
}

.ol a i {
  font: 400 11px/2.1 var(--f-mono);
  font-style: normal;
  color: var(--ink-3);
}

.ol a:hover {
  color: var(--ink);
}

.ol a.on {
  color: var(--ink);
  font-weight: 600;
}

.ol a.on i {
  color: var(--blue);
}

.subs {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.35s var(--ease);
}

.subs > div {
  overflow: hidden;
}

.grp.open .subs {
  grid-template-rows: 1fr;
}

.subs a {
  font-size: 13px;
  padding: 5px 0 5px 30px;
  grid-template-columns: 1fr;
  color: var(--ink-3);
  font-weight: 400;
  border-bottom: 0;
}

.subs a.on {
  color: var(--blue);
  font-weight: 400;
}

@media (max-width: 1199px) {
  .sheet {
    position: static;
    max-height: none;
    overflow: visible;
  }

  .back {
    margin-bottom: 14px;
  }

  .meta-dl {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-bottom: 1px solid var(--rule);
  }

  .meta-pair {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 14px 10px 0;
    border-bottom: 0;
    border-right: 1px solid var(--rule);
  }

  .meta-pair:not(:first-child) {
    padding-left: 14px;
  }

  .meta-pair:last-child {
    border-right: 0;
  }

  dt,
  dd {
    padding: 0;
  }

  .ol {
    margin-top: 16px;
  }

  .ol-label {
    display: none;
  }

  .ol-toggle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid var(--ink);
    color: var(--ink);
    transition: border-color 0.18s, color 0.18s;
  }

  .ol-toggle:hover {
    border-color: var(--blue);
    color: var(--blue);
  }

  .ol-list {
    display: none;
    border: 1px solid var(--rule);
    border-top: 0;
    padding: 8px 14px 12px;
  }

  .ol.is-expanded .ol-list {
    display: block;
  }
}

@media (max-width: 767px) {
  .meta-dl {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .meta-pair {
    border-right: 0;
    border-bottom: 1px solid var(--rule);
    padding: 10px 10px 10px 0;
  }

  .meta-pair:nth-child(odd) {
    border-right: 1px solid var(--rule);
  }

  .meta-pair:nth-child(even) {
    padding-left: 12px;
  }

  .meta-pair:nth-last-child(-n + 2) {
    border-bottom: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .subs {
    transition: none;
  }
}
</style>
