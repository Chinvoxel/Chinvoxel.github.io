<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import RunningHeader from './components/RunningHeader.vue'
import CommandPalette from './components/CommandPalette.vue'
import XRayOverlay from './components/XRayOverlay.vue'
import ManualCover from './components/home/ManualCover.vue'
import ManualContents from './components/home/ManualContents.vue'
import WorkLog from './components/home/WorkLog.vue'
import SiteColophon from './components/home/SiteColophon.vue'
import PartIndex from './components/PartIndex.vue'
import ColophonPage from './components/colophon/ColophonPage.vue'
import NotFound from './components/NotFound.vue'
import ArticleHeader from './components/article/ArticleHeader.vue'
import SpecSheet from './components/article/SpecSheet.vue'
import ArticlePager from './components/article/ArticlePager.vue'
import GiscusComments from './components/article/GiscusComments.vue'
import { useCopyCode } from './composables/useCopyCode'

type PageKind = 'notfound' | 'home' | 'part' | 'colophon' | 'doc'

const { page, frontmatter } = useData()

/** 页面类型：404 优先，其余由 frontmatter.layout 决定，文章页为默认 */
const kind = computed<PageKind>(() => {
  if (page.value.isNotFound) return 'notfound'
  const layout: unknown = frontmatter.value.layout
  return layout === 'home' || layout === 'part' || layout === 'colophon' ? layout : 'doc'
})

useCopyCode()
</script>

<template>
  <div class="manual">
    <RunningHeader :progress="kind === 'doc'" />

    <main v-if="kind === 'home'">
      <ManualCover />
      <ManualContents />
      <WorkLog />
      <SiteColophon />
    </main>

    <template v-else-if="kind === 'part'">
      <PartIndex />
      <SiteColophon />
    </template>

    <ColophonPage v-else-if="kind === 'colophon'" />

    <main v-else-if="kind === 'doc'" class="wrap article">
      <ArticleHeader />
      <div class="a-body">
        <SpecSheet />
        <div class="a-main" data-spec="BODY · 7 COL · 700PX · 16.5/31">
          <Content class="doc" />
          <ArticlePager />
          <GiscusComments :key="page.relativePath" />
        </div>
      </div>
    </main>

    <template v-else>
      <NotFound />
      <SiteColophon />
    </template>

    <CommandPalette />
    <XRayOverlay />
  </div>
</template>

<style scoped>
.a-body {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gap);
  padding-top: 48px;
  padding-bottom: 96px;
}

.a-main {
  grid-column: 5 / span 7;
  max-width: 700px;
  min-width: 0;
}

@media (max-width: 1199px) {
  .a-body {
    display: block;
    padding-top: 28px;
    padding-bottom: 72px;
  }

  .a-main {
    max-width: 720px;
    margin-top: 32px;
  }
}

@media (max-width: 767px) {
  .a-body {
    padding-top: 20px;
    padding-bottom: 56px;
  }

  .a-main {
    margin-top: 24px;
  }
}
</style>
