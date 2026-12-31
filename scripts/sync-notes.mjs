import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { runSecurityCheck } from './security-check.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BLOG_ROOT = path.resolve(__dirname, '..')
const DOCS_DIR = path.join(BLOG_ROOT, 'docs')
const GENERATED_META_PATH = path.join(DOCS_DIR, '.vitepress', 'articles.generated.json')
const NOTES_ROOT = process.env.NOTES_DIR || '/Users/chinvoxel/SublimeMD'
/** 与笔记仓库共用同一份敏感信息门禁，避免两边规则漂移 */
const NOTES_GATE = path.join(NOTES_ROOT, '.githooks', 'pre-commit')

const SECTION_META = {
  dev: {
    id: 'dev',
    index: '01',
    en: 'Engineering',
    title: '研发与排障',
    link: '/dev/',
    description: '现代前端编码规范、日常终端与正则速查、线上故障定位实操与 Python 笔记。',
  },
  ai: {
    id: 'ai',
    index: '02',
    en: 'Agents',
    title: 'AI 与 Agent 工程',
    link: '/ai/',
    description: '从前端工程迈向 AI Agent 开发的技能手册、框架对比与大模型原生调用实践。',
  },
  prompts: {
    id: 'prompts',
    index: '03',
    en: 'Prompts',
    title: '提示词工程体系',
    link: '/prompts/',
    description: '跨项目沉淀的研发全流程口令、UI/UX 审查去噪、项目接手与浏览器回归模板。',
  },
  indie: {
    id: 'indie',
    index: '04',
    en: 'Indie',
    title: '独立开发与方法论',
    link: '/indie/',
    description: '个人独立产品的市场切入、纯广告变现模型与高辨识度视觉风格沉淀。',
  },
}

const FEATURED_LINKS = [
  '/ai/agent-roadmap',
  '/prompts/ui/salesmartly-admin',
  '/prompts/ui/ui-ux-glossary',
  '/dev/chrome-override',
  '/indie/minigame-research',
]

/**
 * 显式白名单同步清单（严禁整库扫描！红区目录如 05-私人与凭据/、00-工作台/、01-项目/ 业务目录、99-归档/ 物理隔绝）
 */
const WHITELIST = [
  // 1. 研发与排障
  {
    src: '03-开发知识库/编码规范与术语.md',
    dst: 'dev/coding-standards.md',
    sanitize: (text) =>
      text
        // 移除公司内网回归测试地址行
        .replace(/^- 回归测试地址：.*$/gm, '')
        // 重写跨篇相对链接为博客站内路径
        .replace(/\(\.\.\/02-提示词库\/研发全流程\/高频短指令与审查汇编\.md\)/g, '(/prompts/workflow/quick-commands)')
        .replace(/\(\.\.\/02-提示词库\/UI与设计系统\/UI优化关键词库\.md\)/g, '(/prompts/ui/ui-keywords)')
        .replace(/\(\.\.\/02-提示词库\/研发全流程\/(?:00-)?frontend-workflow调用模板\.md\)/g, '(/prompts/workflow/frontend-workflow)'),
  },
  {
    src: '03-开发知识库/常用命令与速查.md',
    dst: 'dev/common-commands.md',
  },
  {
    src: '03-开发知识库/线上排障-Chrome-Override.md',
    dst: 'dev/chrome-override.md',
  },
  {
    src: '03-开发知识库/Python速查.md',
    dst: 'dev/python-cheatsheet.md',
  },

  // 2. AI 与 Agent
  {
    src: '04-AI与Agent/Skills-Impeccable指南.md',
    dst: 'ai/impeccable-skill.md',
  },
  {
    src: '04-AI与Agent/Agent开发学习路线.md',
    dst: 'ai/agent-roadmap.md',
  },
  {
    src: '04-AI与Agent/Agent框架与参考资料.md',
    dst: 'ai/agent-frameworks.md',
  },
  {
    src: '04-AI与Agent/模型API调用示例.md',
    dst: 'ai/llm-http-api.md',
    sanitize: (text) =>
      text
        // 清理私人路径提示，改为通用环境变量说明
        .replace(/真实 API Key 已迁至 \[账号与服务器速查\.md\]\([^)]+\)。/g, '请通过环境变量 `DEEPSEEK_API_KEY` 注入您自己的 API Key。')
        .replace(/# 真实 Key 已隔离存放至 [^\n]+/g, '# 请通过环境变量 DEEPSEEK_API_KEY 注入真实 Key'),
  },

  // 3. 提示词工程 · 研发全流程
  {
    src: '02-提示词库/研发全流程/frontend-workflow调用模板.md',
    dst: 'prompts/workflow/frontend-workflow.md',
  },
  {
    src: '02-提示词库/研发全流程/高频短指令与审查汇编.md',
    dst: 'prompts/workflow/quick-commands.md',
  },
  {
    src: '02-提示词库/研发全流程/研发专业术语速查.md',
    dst: 'prompts/workflow/glossary.md',
    sanitize: (text) =>
      text.replace(/返回入口：\[提示词库总入口\]\(\.\.\/README\.md\)/g, '返回入口：[提示词工程总览](/prompts/)'),
  },

  // 4. 提示词工程 · UI 与设计系统
  {
    src: '02-提示词库/UI与设计系统/SaleSmartly风格后台设计提示词.md',
    dst: 'prompts/ui/salesmartly-admin.md',
  },
  {
    src: '02-提示词库/UI与设计系统/UI专项排查与去噪提示词.md',
    dst: 'prompts/ui/ui-audit-denoise.md',
    sanitize: (text) => text.replace(/\(UI优化关键词库\.md\)/g, '(/prompts/ui/ui-keywords)'),
  },
  {
    src: '02-提示词库/UI与设计系统/UI优化关键词库.md',
    dst: 'prompts/ui/ui-keywords.md',
  },
  {
    src: '02-提示词库/UI与设计系统/UI-UX设计术语全景.md',
    dst: 'prompts/ui/ui-ux-glossary.md',
  },

  // 5. 提示词工程 · 通用工程与效率
  {
    src: '02-提示词库/通用工程与效率/项目接手分析提示词.md',
    dst: 'prompts/engineering/project-onboarding.md',
  },
  {
    src: '02-提示词库/通用工程与效率/浏览器回归与排查提示词.md',
    dst: 'prompts/engineering/browser-regression.md',
  },
  {
    src: '02-提示词库/通用工程与效率/提示词结构化优化模板.md',
    dst: 'prompts/engineering/prompt-optimizer.md',
  },

  // 6. 独立开发
  {
    src: '01-项目/小游戏/品类与美术风格调研.md',
    dst: 'indie/minigame-research.md',
  },
]

/**
 * 保护正文中非代码块/非行内代码里的裸 {{...}} 占位符，避免 VitePress (Vue 编译器) 误解析为模板表达式
 */
function escapeBareMustache(markdown) {
  const lines = markdown.split(/\r?\n/)
  let inCode = false
  let fenceChar = ''
  let fenceLen = 0

  return lines
    .map((line) => {
      const fm = line.match(/^(\s*)(`{3,}|~{3,})(.*)$/)
      if (fm) {
        const f = fm[2]
        const rest = fm[3].trim()
        if (!inCode) {
          inCode = true
          fenceChar = f[0]
          fenceLen = f.length
        } else if (f[0] === fenceChar && f.length >= fenceLen && !rest) {
          inCode = false
        }
        return line
      }
      if (inCode || !line.includes('{{')) return line

      // 仅对不在反引号行内代码中的 {{...}} 外套反引号
      const parts = line.split(/(`[^`]*`)/g)
      return parts
        .map((part, idx) => {
          if (idx % 2 === 1) return part // 已在行内代码中
          return part.replace(/(\{\{[^{}]+\}\})/g, '`$1`')
        })
        .join('')
    })
    .join('\n')
}

const SRC_TO_BLOG_ROUTE = new Map(
  WHITELIST.map((item) => [
    path.resolve(NOTES_ROOT, item.src),
    '/' + item.dst.replace(/\.md$/, ''),
  ]),
)

function rewriteInternalLinks(markdown, srcAbs) {
  return markdown.replace(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g, (full, label, rawTarget) => {
    const trimmed = rawTarget.trim()
    if (/^(?:https?:|mailto:|#|\/|data:)/i.test(trimmed)) return full
    const [filePart, hashPart] = trimmed.split('#')
    if (!filePart || !filePart.endsWith('.md')) return full

    const resolvedSrc = path.resolve(path.dirname(srcAbs), filePart)
    const blogRoute = SRC_TO_BLOG_ROUTE.get(resolvedSrc)
    if (!blogRoute) return full

    const hash = hashPart ? `#${hashPart}` : ''
    return `[${label}](${blogRoute}${hash})`
  })
}

/**
 * 写入手册编号 frontmatter（chapter / part）；源文件自带 frontmatter 时并入其中
 * @param {string} content 正文
 * @param {{ chapter: string, part: string }} meta 手册编号信息
 */
function injectManualFrontmatter(content, meta) {
  const lines = [`chapter: "${meta.chapter}"`, `part: ${meta.part}`].join('\n')
  if (/^---\r?\n/.test(content)) return content.replace(/^---\r?\n/, `---\n${lines}\n`)
  return `---\n${lines}\n---\n\n${content}`
}

function syncOne(item, chapter) {
  const srcAbs = path.join(NOTES_ROOT, item.src)
  if (!fs.existsSync(srcAbs)) {
    throw new Error(`白名单源文件不存在: ${srcAbs}`)
  }

  const dstAbs = path.join(DOCS_DIR, item.dst)
  fs.mkdirSync(path.dirname(dstAbs), { recursive: true })

  let content = fs.readFileSync(srcAbs, 'utf8')

  // 1. 自动重写指向其他白名单文档的相对链接为博客站内路由
  content = rewriteInternalLinks(content, srcAbs)

  // 2. 执行专属脱敏与链接改写
  if (item.sanitize) {
    content = item.sanitize(content)
  }

  // 2. 自动搬运本地相对路径图片到目标文档同级 ./assets/
  content = content.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (full, alt, rawTarget) => {
    const cleanTarget = rawTarget.trim().split(/\s+/)[0]
    if (/^(?:https?:|data:|\/)/i.test(cleanTarget)) return full

    const imgSrc = path.resolve(path.dirname(srcAbs), cleanTarget)
    if (!fs.existsSync(imgSrc)) {
      throw new Error(`同步图片缺失: ${item.src} -> ${cleanTarget} (${imgSrc})`)
    }

    const imgName = path.basename(imgSrc)
    const imgDstDir = path.join(path.dirname(dstAbs), 'assets')
    fs.mkdirSync(imgDstDir, { recursive: true })
    fs.copyFileSync(imgSrc, path.join(imgDstDir, imgName))
    return `![${alt}](./assets/${imgName})`
  })

  // 3. 防止正文裸 {{...}} 触发 VitePress Vue 模板报错
  content = escapeBareMustache(content)

  // 4. 收敛多余空行，注入手册编号 frontmatter 并落盘
  content = content.replace(/\n{3,}/g, '\n\n').trim() + '\n'
  const part = item.dst.split('/')[0]
  content = injectManualFrontmatter(content, { chapter, part })
  fs.writeFileSync(dstAbs, content, 'utf8')
  return { ...extractArticleMeta(item.dst, content), chapter, headings: extractHeadings(content) }
}

function stripInlineMarkdown(raw) {
  return raw
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 手写编号前缀（如 "1. "、"2.1 "、"一、"），渲染时由 CSS 计数器统一编号。
 * 必须与 docs/.vitepress/markdown/article.ts 中的 HEADING_NO_RE 保持一致。
 */
const HEADING_NO_RE = /^(?:\d+(?:\.\d+)*[.、]\s*|\d+\.\d+\s+|[一二三四五六七八九十]+[、.]\s*)/

/** 与 VitePress 1.6 内置 slugify 完全一致（node/chunk 中的 rSpecial 规则），保证锚点对得上 */
const SLUG_CONTROL = /[\u0000-\u001f]/g
const SLUG_SPECIAL = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g
const SLUG_COMBINING = /[\u0300-\u036F]/g
function slugify(str) {
  return str
    .normalize('NFKD')
    .replace(SLUG_COMBINING, '')
    .replace(SLUG_CONTROL, '')
    .replace(SLUG_SPECIAL, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
}

/** 近似 markdown-it-anchor 的 getTokensText：只保留文本与行内代码内容 */
function headingPlainText(raw) {
  return raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(\*|_)(.+?)\1/g, '$2')
    .replace(/\\([\\`*_{}[\]()#+\-.!|])/g, '$1')
    .replace(/&amp;/g, '&')
    .trim()
}

/**
 * 提取 h2/h3 小标题（跳过代码围栏），slug 去重规则与 markdown-it-anchor 一致（全级别计数，-1/-2 后缀）
 * @returns {{ level: 2 | 3, text: string, slug: string }[]}
 */
function extractHeadings(markdown) {
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '')
  const used = new Set()
  const headings = []
  let fence = ''
  for (const line of body.split(/\r?\n/)) {
    const fm = line.match(/^\s*(`{3,}|~{3,})(.*)$/)
    if (fm) {
      if (!fence) fence = fm[1]
      else if (fm[1][0] === fence[0] && fm[1].length >= fence.length && !fm[2].trim()) fence = ''
      continue
    }
    if (fence) continue
    const hm = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/)
    if (!hm) continue
    const level = hm[1].length
    const raw = level === 2 || level === 3 ? hm[2].replace(HEADING_NO_RE, '') : hm[2]
    const text = headingPlainText(raw)
    const base = slugify(text)
    let slug = base
    for (let i = 1; used.has(slug); i++) slug = `${base}-${i}`
    used.add(slug)
    if (level === 2 || level === 3) headings.push({ level, text, slug })
  }
  return headings
}

function extractArticleMeta(dstRel, markdown) {
  const cleanBody = markdown.replace(/^---\n[\s\S]*?\n---\n/, '')
  const link = '/' + dstRel.replace(/\.md$/, '')
  const sectionId = dstRel.split('/')[0]
  const section = SECTION_META[sectionId]

  const h1Match = cleanBody.match(/^#\s+(.+)$/m)
  const fallbackName = path.basename(dstRel, '.md')
  const title = h1Match ? stripInlineMarkdown(h1Match[1]) : fallbackName

  // 优先提取首段 blockquote，否则取正文第一段非标题文本
  let summary = ''
  const bqMatch = cleanBody.match(/^>\s+(.+)$/m)
  if (bqMatch) {
    summary = stripInlineMarkdown(bqMatch[1])
  } else {
    const lines = cleanBody.split(/\r?\n/)
    let inCode = false
    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (line.startsWith('```')) {
        inCode = !inCode
        continue
      }
      if (inCode || !line || line.startsWith('#') || line.startsWith('|') || line.startsWith('![') || line.startsWith('---')) {
        continue
      }
      summary = stripInlineMarkdown(line.replace(/^[-*]\s+/, ''))
      break
    }
  }
  if (summary.length > 38) {
    const firstSentence = summary.split(/[。！？]/)[0]
    if (firstSentence && firstSentence.length >= 14 && firstSentence.length <= 40) {
      summary = firstSentence
    } else {
      // 避免把英文单词拦腰截断，并收束至单行干脆利落
      let cut = summary.slice(0, 38)
      if (/[A-Za-z0-9]$/.test(cut) && /^[A-Za-z0-9]/.test(summary.slice(38))) {
        cut = cut.replace(/[A-Za-z0-9_-]+$/, '')
      }
      summary = cut.replace(/[，、；：:（(\s]+$/, '') + '…'
    }
  }

  // 按中文字符 + 英文词粗估阅读时长（约 360 字/分钟，保底 2 分钟）
  const plainText = cleanBody
    .replace(/```[\s\S]*?```/g, (m) => m.slice(0, 2600))
    .replace(/[#>*`|\-]/g, ' ')
  const cnChars = (plainText.match(/[\u4e00-\u9fa5]/g) || []).length
  const enWords = (plainText.match(/[A-Za-z0-9_]+/g) || []).length
  const readMinutes = Math.max(2, Math.min(20, Math.round((cnChars + enWords * 0.6) / 360)))

  return {
    title,
    link,
    sectionId,
    sectionTitle: section ? section.title : sectionId,
    summary,
    readMinutes,
  }
}

/**
 * 同步前对白名单源文件执行笔记仓库的敏感信息门禁（fail-closed：门禁缺失或命中均中止同步）
 */
function runNotesGate() {
  if (!fs.existsSync(NOTES_GATE)) {
    throw new Error(`笔记仓库敏感信息门禁不存在: ${NOTES_GATE}`)
  }
  const result = spawnSync('sh', [NOTES_GATE, '--files', ...WHITELIST.map((item) => item.src)], {
    cwd: NOTES_ROOT,
    stdio: 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`白名单源文件未通过敏感信息门禁（exit ${result.status ?? 'unknown'}），已中止同步`)
  }
  console.log(`🔐 笔记源门禁通过：${WHITELIST.length} 篇白名单源文件 0 处敏感信息。`)
}

function writeGeneratedMetadata(articles) {
  const byLink = new Map(articles.map((a) => [a.link, a]))
  const featured = FEATURED_LINKS.map((link) => byLink.get(link)).filter(Boolean)

  const sections = Object.values(SECTION_META).map((meta) => {
    const sectionArticles = articles.filter((a) => a.sectionId === meta.id)
    return {
      ...meta,
      articles: sectionArticles,
    }
  })

  const payload = {
    generatedAt: new Date().toISOString(),
    totalArticles: articles.length,
    featured,
    sections,
  }

  fs.mkdirSync(path.dirname(GENERATED_META_PATH), { recursive: true })
  fs.writeFileSync(GENERATED_META_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8')
  console.log(`🗂️  已自动生成首页目录元数据: ${path.relative(BLOG_ROOT, GENERATED_META_PATH)}`)
}

function main() {
  if (!fs.existsSync(NOTES_ROOT)) {
    console.error(`❌ 笔记源目录不存在: ${NOTES_ROOT}`)
    process.exit(1)
  }

  console.log(`🚀 开始白名单同步（源目录: ${NOTES_ROOT} -> 博客: ${DOCS_DIR}）...`)
  runNotesGate()
  const articles = []
  /** 各部分内的章节序号：按白名单顺序递增，生成 "01.3" 形式的章节号 */
  const chapterCount = new Map()
  for (const item of WHITELIST) {
    const sectionId = item.dst.split('/')[0]
    const section = SECTION_META[sectionId]
    if (!section) throw new Error(`白名单目标目录未在 SECTION_META 中登记: ${item.dst}`)
    const n = (chapterCount.get(sectionId) ?? 0) + 1
    chapterCount.set(sectionId, n)
    const meta = syncOne(item, `${section.index}.${n}`)
    articles.push(meta)
    console.log(`  ✓ §${meta.chapter} ${item.src} -> docs/${item.dst} (${meta.readMinutes} min)`)
  }
  console.log(`📦 共安全同步 ${WHITELIST.length} 篇白名单文档。`)

  writeGeneratedMetadata(articles)

  // 强制执行零泄密门禁
  runSecurityCheck()
}

main()
