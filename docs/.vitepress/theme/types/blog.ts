export type SectionIconName =
  | 'terminal'
  | 'workflow'
  | 'braces'
  | 'compass'
  | 'arrow-up-right'
  | 'close'

export interface ArticleMeta {
  title: string
  link: string
  sectionId: string
  sectionTitle: string
  summary: string
  readMinutes: number
}

export interface SectionMeta {
  id: string
  index: string
  icon: SectionIconName
  title: string
  link: string
  description: string
  columns: 1 | 2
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

export type DockSide = 'left' | 'right'

/**
 * 运行时类型守卫：校验外部 /wakatime.json 数据结构，避免异常 JSON 导致渲染失败
 */
export function isValidWakaTimePayload(raw: unknown): raw is WakaTimePayload {
  if (!raw || typeof raw !== 'object') return false
  const obj = raw as Record<string, unknown>
  if (typeof obj.generatedAt !== 'string' || typeof obj.rangeLabel !== 'string') return false
  if (typeof obj.totalSeconds !== 'number' || typeof obj.todaySeconds !== 'number') return false
  if (typeof obj.streakDays !== 'number') return false
  if (!Array.isArray(obj.days) || !Array.isArray(obj.languages)) return false
  return true
}
