<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import ReadingProgress from './components/ReadingProgress.vue'
import GiscusComments from './components/GiscusComments.vue'
import WakaTimeDock from './components/WakaTimeDock.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #layout-top>
      <ReadingProgress />
    </template>

    <template #doc-after>
      <GiscusComments />
    </template>

    <template #layout-bottom>
      <WakaTimeDock />
    </template>
  </Layout>
</template>
