import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { runSecurityCheck } from './security-check.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BLOG_ROOT = path.resolve(__dirname, '..')
const DOCS_DIR = path.join(BLOG_ROOT, 'docs')
const GENERATED_META_PATH = path.join(DOCS_DIR, '.vitepress', 'articles.generated.json')
const NOTES_ROOT = process.env.NOTES_DIR || '/Users/chinvoxel/SublimeMD'

const SECTION_META = {
  dev: {
    id: 'dev',
    index: '01',
    icon: 'terminal',
    title: '研发与排障',
    link: '/dev/',
    description: '现代前端编码规范、日常终端与正则速查、线上故障定位实操与 Python 笔记。',
  },
  ai: {
    id: 'ai',
    index: '02',
    icon: 'workflow',
    title: 'AI 与 Agent 工程',
    link: '/ai/',
    description: '从前端工程迈向 AI Agent 开发的技能手册、框架对比与大模型原生调用实践。',
  },
  prompts: {
    id: 'prompts',
    index: '03',
    icon: 'braces',
    title: '提示词工程体系',
    link: '/prompts/',
    description: '跨项目沉淀的研发全流程口令、UI/UX 审查去噪、项目接手与浏览器回归模板。',
  },
  indie: {
    id: 'indie',
    index: '04',
    icon: 'compass',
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

function syncOne(item) {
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

  // 4. 收敛多余空行并落盘
  content = content.replace(/\n{3,}/g, '\n\n').trim() + '\n'
  fs.writeFileSync(dstAbs, content, 'utf8')
  return extractArticleMeta(item.dst, content)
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

function writeGeneratedMetadata(articles) {
  const byLink = new Map(articles.map((a) => [a.link, a]))
  const featured = FEATURED_LINKS.map((link) => byLink.get(link)).filter(Boolean)

  const sections = Object.values(SECTION_META).map((meta) => {
    const sectionArticles = articles.filter((a) => a.sectionId === meta.id)
    return {
      ...meta,
      columns: sectionArticles.length >= 6 ? 2 : 1,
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
  const articles = []
  for (const item of WHITELIST) {
    const meta = syncOne(item)
    articles.push(meta)
    console.log(`  ✓ ${item.src} -> docs/${item.dst} (${meta.readMinutes} min)`)
  }
  console.log(`📦 共安全同步 ${WHITELIST.length} 篇白名单文档。`)

  writeGeneratedMetadata(articles)

  // 强制执行零泄密门禁
  runSecurityCheck()
}

main()
