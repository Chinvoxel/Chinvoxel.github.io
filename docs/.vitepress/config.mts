import { defineConfig } from 'vitepress'
import { articlePlugin } from './markdown/article'
import { figurePlugin } from './markdown/figure'
import { manualDarkTheme, manualLightTheme } from './markdown/shikiThemes'

export default defineConfig({
  lang: 'zh-CN',
  title: "Chinvoxel's Blog",
  description: '前端架构、工程效率、UI/UX 与 AI Agent 实战知识花园',
  cleanUrls: true,
  lastUpdated: true,
  appearance: true,
  /** 锚点跳转偏移：以书眉底边为基准再留 32px 呼吸 */
  scrollOffset: { selector: '.rh', padding: 32 },

  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['meta', { name: 'theme-color', content: '#fafbfc' }],
    // 首次访问默认浅色：未写入偏好时落盘 light，并移除可能已被系统深色加上的 .dark
    [
      'script',
      {},
      "try{if(!localStorage.getItem('vitepress-theme-appearance')){localStorage.setItem('vitepress-theme-appearance','light');document.documentElement.classList.remove('dark');}}catch(e){}",
    ],
  ],

  markdown: {
    lineNumbers: false,
    theme: { light: manualLightTheme, dark: manualDarkTheme },
    /** 供文章页「本章大纲」使用 page.headers，仅收 h2/h3 */
    headers: { level: [2, 3] },
    config(md) {
      md.use(articlePlugin).use(figurePlugin)
    },
  },
})
