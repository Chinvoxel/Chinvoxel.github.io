import type { MarkdownRenderer } from 'vitepress'

/** 每次渲染（env 对象）独立计数，保证同页插图序号连续 */
const figCounter = new WeakMap<object, number>()

interface FenceInfo {
  lang: string
  title: string
  caption: string
}

/**
 * 解析 fence info：```json 错误示范 | 保留尾随逗号会导致解析失败
 * 第一个词是语言；其余去掉 VitePress 语法（{1,3}、:line-numbers、[title]、active）后为说明，
 * 用 " | " 分隔时后半段作为图注。
 */
function parseFenceInfo(info: string): FenceInfo {
  const [rawLang = '', ...rest] = info.trim().split(/\s+/)
  const lang = rawLang.replace(/[{:[=].*$/, '').toLowerCase() || 'text'
  const desc = rest.filter((w) => !/^[{:[]/.test(w) && w !== 'active').join(' ')
  const [title = '', caption = ''] = desc.split(/\s+\|\s+/)
  return { lang, title: title.trim(), caption: caption.trim() }
}

function readChapter(env: unknown): string {
  if (!env || typeof env !== 'object') return ''
  const fm = (env as { frontmatter?: unknown }).frontmatter
  if (!fm || typeof fm !== 'object') return ''
  const chapter = (fm as Record<string, unknown>).chapter
  return typeof chapter === 'string' ? chapter : ''
}

/** 代码块包装为编号插图：<figure class="fig"> + 标题栏（FIG_章节–序号 / 语言 · 说明 / 复制）+ 可选图注 */
export function figurePlugin(md: MarkdownRenderer): void {
  const fence = md.renderer.rules.fence
  if (!fence) return
  const esc = md.utils.escapeHtml

  md.renderer.rules.fence = (tokens, idx, options, env: unknown, self) => {
    // 先读 info：VitePress 的 preWrapper 会改写 token.info
    const { lang, title, caption } = parseFenceInfo(tokens[idx].info)
    const inner = fence(tokens, idx, options, env, self)

    let n = 1
    if (env && typeof env === 'object') {
      n = (figCounter.get(env) ?? 0) + 1
      figCounter.set(env, n)
    }
    const chapter = readChapter(env)
    const figNo = chapter ? `FIG_${chapter}–${n}` : `FIG_${n}`
    const label = title ? `${esc(lang)} · ${esc(title)}` : esc(lang)
    const cap = caption ? `<div class="fig-cap" v-pre>${esc(caption)}</div>` : ''

    return (
      `<figure class="fig" data-lang="${esc(lang)}">` +
      `<figcaption class="fig-bar mono" v-pre><span class="fig-no">${figNo}</span><span class="fig-title">${label}</span>` +
      `<button type="button" class="fig-copy" aria-label="Copy ${figNo}">Copy</button></figcaption>` +
      `${inner}${cap}</figure>\n`
    )
  }
}
