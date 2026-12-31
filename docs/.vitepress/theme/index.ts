import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import HomeEditorial from './components/HomeEditorial.vue'
import SectionIcon from './components/SectionIcon.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HomeEditorial', HomeEditorial)
    app.component('SectionIcon', SectionIcon)
  },
} satisfies Theme
