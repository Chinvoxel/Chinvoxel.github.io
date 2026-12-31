import type { MarkdownRenderer } from 'vitepress'

type CoreRule = Parameters<MarkdownRenderer['core']['ruler']['push']>[1]
type StateCore = Parameters<CoreRule>[0]
type Token = StateCore['tokens'][number]

/**
 * 手写编号前缀（如 "1. "、"2.1 "、"一、"），渲染时改由 CSS 计数器统一编号。
 * 必须与 scripts/sync-notes.mjs 中的 HEADING_NO_RE 保持一致，否则命令面板锚点会对不上。
 */
export const HEADING_NO_RE = /^(?:\d+(?:\.\d+)*[.、]\s*|\d+\.\d+\s+|[一二三四五六七八九十]+[、.]\s*)/

/** 读取 markdown-it env 上的 frontmatter（外部对象，逐层校验） */
function getFrontmatter(env: unknown): Record<string, unknown> | null {
  if (!env || typeof env !== 'object') return null
  const fm = (env as { frontmatter?: unknown }).frontmatter
  return fm && typeof fm === 'object' ? (fm as Record<string, unknown>) : null
}

/** 与 markdown-it-anchor 一致：只拼接文本与行内代码 */
function inlineText(children: Token[] | null): string {
  return (children ?? [])
    .map((c) => (c.type === 'text' || c.type === 'code_inline' ? c.content : c.type === 'softbreak' || c.type === 'hardbreak' ? ' ' : ''))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 找到与 openIdx 处 *_open 配对的 *_close 下标 */
function findClose(tokens: Token[], openIdx: number): number {
  const closeType = tokens[openIdx].type.replace(/_open$/, '_close')
  const level = tokens[openIdx].level
  for (let i = openIdx + 1; i < tokens.length; i++) {
    if (tokens[i].type === closeType && tokens[i].level === level) return i
  }
  return -1
}

/** h2/h3 去掉手写编号；需在 anchor 之前执行，使锚点、大纲与 generated.json 三方一致 */
function stripHeadingNumbers(state: StateCore): void {
  const { tokens } = state
  for (let i = 0; i < tokens.length - 1; i++) {
    const open = tokens[i]
    if (open.type !== 'heading_open' || (open.tag !== 'h2' && open.tag !== 'h3')) continue
    const inline = tokens[i + 1]
    const first = inline.children?.[0]
    if (!first || first.type !== 'text') continue
    const stripped = first.content.replace(HEADING_NO_RE, '')
    if (stripped === first.content || !stripped.trim()) continue
    first.content = stripped
    inline.content = inline.content.replace(HEADING_NO_RE, '')
  }
}

/**
 * 文章页（frontmatter 带 chapter）把开头的 h1 + 导语引用块 + 分隔线移出正文，
 * 写入 frontmatter（title / lede / description），交给 ArticleHeader 整宽渲染。
 * VitePress 在渲染后读取 env.frontmatter 生成 pageData，因此这里的写入会进入客户端。
 */
function createLeadRule(md: MarkdownRenderer): CoreRule {
  return (state: StateCore) => {
    const fm = getFrontmatter(state.env)
    if (!fm || typeof fm.chapter !== 'string') return
    const { tokens } = state
    if (tokens[0]?.type !== 'heading_open' || tokens[0].tag !== 'h1') return

    const title = inlineText(tokens[1].children)
    let end = 3
    let ledeHtml = ''
    let ledeText = ''
    if (tokens[end]?.type === 'blockquote_open') {
      const close = findClose(tokens, end)
      if (close > end) {
        const inlines = tokens.slice(end, close).filter((t) => t.type === 'inline')
        ledeHtml = inlines.map((t) => `<p>${md.renderer.renderInline(t.children ?? [], md.options, state.env)}</p>`).join('')
        ledeText = inlines.map((t) => inlineText(t.children)).join(' ')
        end = close + 1
      }
    }
    if (tokens[end]?.type === 'hr') end += 1
    tokens.splice(0, end)

    if (typeof fm.title !== 'string' && title) fm.title = title
    if (ledeHtml) fm.lede = ledeHtml
    if (typeof fm.description !== 'string' && ledeText) fm.description = ledeText
  }
}

/** 文章结构插件：标题去手写编号 + 导语上移 + 行内代码免模板编译 */
export function articlePlugin(md: MarkdownRenderer): void {
  md.core.ruler.before('anchor', 'manual_heading_number', (state) => {
    stripHeadingNumbers(state)
  })
  md.core.ruler.push('manual_article_lead', createLeadRule(md))

  // 行内代码里的 {{占位符}} 会被 Vue 当作插值求值成空串（提示词模板常见），加 v-pre 原样输出
  const codeInline = md.renderer.rules.code_inline
  if (codeInline) {
    md.renderer.rules.code_inline = (tokens, idx, options, env, self) =>
      codeInline(tokens, idx, options, env, self).replace(/^<code\b/, '<code v-pre')
  }
}
