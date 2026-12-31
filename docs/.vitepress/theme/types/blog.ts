/** 文章 h2/h3 小标题（sync-notes.mjs 生成，供命令面板搜索与锚点跳转） */
export interface ArticleHeading {
  level: 2 | 3
  text: string
  slug: string
}

export interface ArticleMeta {
  title: string
  link: string
  sectionId: string
  sectionTitle: string
  summary: string
  readMinutes: number
  /** 手册章节号，如 "01.3" */
  chapter: string
  headings: ArticleHeading[]
}

export interface SectionMeta {
  id: string
  /** 部分编号，如 "01" */
  index: string
  /** 英文部分名（标注字体用） */
  en: string
  title: string
  link: string
  description: string
  articles: ArticleMeta[]
}

export interface GeneratedBlogMeta {
  generatedAt: string
  totalArticles: number
  featured: ArticleMeta[]
  sections: SectionMeta[]
}

export interface WakaDayStat {
  date: string
  count: number
  seconds: number
}

export interface WakaLanguageStat {
  name: string
  percent: number
}

export type WakaSourceType = 'wakatime-share' | 'wakatime-oauth' | 'placeholder'

export interface WakaTimePayload {
  generatedAt: string
  source: WakaSourceType
  rangeLabel: string
  totalSeconds: number
  todaySeconds: number
  streakDays: number
  languages: WakaLanguageStat[]
  days: WakaDayStat[]
}

function isRecord(raw: unknown): raw is Record<string, unknown> {
  return !!raw && typeof raw === 'object'
}

function isArticleMeta(raw: unknown): raw is ArticleMeta {
  if (!isRecord(raw)) return false
  return (
    typeof raw.title === 'string' &&
    typeof raw.link === 'string' &&
    typeof raw.sectionId === 'string' &&
    typeof raw.chapter === 'string' &&
    typeof raw.readMinutes === 'number' &&
    Array.isArray(raw.headings)
  )
}

/**
 * 运行时类型守卫：校验 articles.generated.json，结构异常时回退为空目录而不是渲染崩溃
 */
export function isGeneratedBlogMeta(raw: unknown): raw is GeneratedBlogMeta {
  if (!isRecord(raw) || typeof raw.generatedAt !== 'string' || !Array.isArray(raw.sections)) return false
  return raw.sections.every(
    (s) => isRecord(s) && typeof s.id === 'string' && typeof s.index === 'string' && Array.isArray(s.articles) && s.articles.every(isArticleMeta),
  )
}

/**
 * 运行时类型守卫：校验外部 /wakatime.json 数据结构，避免异常 JSON 导致渲染失败
 */
export function isValidWakaTimePayload(raw: unknown): raw is WakaTimePayload {
  if (!isRecord(raw)) return false
  if (typeof raw.generatedAt !== 'string' || typeof raw.rangeLabel !== 'string') return false
  if (typeof raw.totalSeconds !== 'number' || typeof raw.todaySeconds !== 'number') return false
  if (typeof raw.streakDays !== 'number') return false
  if (!Array.isArray(raw.days) || !Array.isArray(raw.languages)) return false
  return true
}
