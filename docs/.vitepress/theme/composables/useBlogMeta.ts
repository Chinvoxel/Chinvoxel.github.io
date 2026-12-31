import { computed } from 'vue'
import { useData } from 'vitepress'
import rawMeta from '../../articles.generated.json'
import { isGeneratedBlogMeta, type ArticleMeta, type GeneratedBlogMeta, type SectionMeta } from '../types/blog'

const EMPTY_META: GeneratedBlogMeta = { generatedAt: '', totalArticles: 0, featured: [], sections: [] }

/** 构建时静态导入，守卫失败时回退空目录 */
const blogMeta: GeneratedBlogMeta = isGeneratedBlogMeta(rawMeta) ? rawMeta : EMPTY_META
/** 全书顺序（部分 → 章节）的扁平列表，上一章 / 下一章跨部分连续 */
const allArticles: ArticleMeta[] = blogMeta.sections.flatMap((s) => s.articles)
const sectionById = new Map<string, SectionMeta>(blogMeta.sections.map((s) => [s.id, s]))

const DATE_FMT = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** 时间戳格式化为手册修订日期 2026.12.31（固定东八区，避免 SSR 与客户端水合不一致） */
export function formatManualDate(ts: number | undefined): string {
  if (!ts || !Number.isFinite(ts)) return ''
  const parts = DATE_FMT.formatToParts(new Date(ts))
  const get = (type: Intl.DateTimeFormatPartTypes): string => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('year')}.${get('month')}.${get('day')}`
}

export function getSection(id: unknown): SectionMeta | null {
  return typeof id === 'string' ? (sectionById.get(id) ?? null) : null
}

/** 博客目录元数据 + 当前文章定位（按 link 匹配 page.relativePath） */
export function useBlogMeta() {
  const { page } = useData()

  const currentLink = computed(() => '/' + page.value.relativePath.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1'))
  const currentIndex = computed(() => allArticles.findIndex((a) => a.link === currentLink.value))
  const current = computed<ArticleMeta | null>(() => allArticles[currentIndex.value] ?? null)
  const prev = computed<ArticleMeta | null>(() => (currentIndex.value > 0 ? allArticles[currentIndex.value - 1] : null))
  const next = computed<ArticleMeta | null>(() =>
    currentIndex.value >= 0 && currentIndex.value < allArticles.length - 1 ? allArticles[currentIndex.value + 1] : null,
  )
  const section = computed<SectionMeta | null>(() => getSection(current.value?.sectionId))

  return { blogMeta, allArticles, current, prev, next, section }
}
