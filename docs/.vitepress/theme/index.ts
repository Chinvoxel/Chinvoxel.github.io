import type { Theme } from 'vitepress'
import Layout from './Layout.vue'

// 自托管字体：中文衬线只引 700 / 900，按 unicode-range 切片按需下载
import '@fontsource/noto-serif-sc/700.css'
import '@fontsource/noto-serif-sc/900.css'
import '@fontsource-variable/source-serif-4/wght.css'
import '@fontsource/departure-mono/400.css'

import './styles/tokens.css'
import './styles/base.css'
import './styles/doc.css'
import './styles/xray.css'

/** 自定义主题：不继承 DefaultTheme，仅保留 VitePress 核心的 Markdown、Shiki、路由与外观切换 */
export default {
  Layout,
} satisfies Theme
