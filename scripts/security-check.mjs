import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DOCS_DIR = path.resolve(__dirname, '../docs')
const WAKATIME_JSON_PATH = path.join(DOCS_DIR, 'public', 'wakatime.json')
const GENERATED_META_PATH = path.join(DOCS_DIR, '.vitepress', 'articles.generated.json')

const ALLOWED_WAKATIME_TOP_KEYS = new Set([
  'generatedAt',
  'source',
  'rangeLabel',
  'totalSeconds',
  'todaySeconds',
  'streakDays',
  'languages',
  'days',
])
const ALLOWED_WAKATIME_DAY_KEYS = new Set(['date', 'count', 'seconds'])
const ALLOWED_WAKATIME_LANG_KEYS = new Set(['name', 'percent'])

/**
 * 零泄密硬门禁规则：
 * 任意一条命中即判定安全门禁失败并阻断构建/发布。
 */
const RULES = [
  {
    name: '高危密钥/Token（sk-/ghp_/waka_/AKLT/tp-cn/LTAI/AKIA）',
    regex: /\b(?:sk-[a-zA-Z0-9_-]{12,}|ghp_[a-zA-Z0-9]{20,}|waka_[a-zA-Z0-9_-]{16,}|AKLT[a-zA-Z0-9]{16,}|tp-cn[a-zA-Z0-9]{16,}|AKIA[0-9A-Z]{16}|LTAI[a-zA-Z0-9]{12,})\b/g,
  },
  {
    name: '疑似明文密码字段',
    regex: /(?:密码|password|passwd|pwd)\s*[:：=]\s*[^\s`'"]{4,}/gi,
  },
  {
    name: '个人/真实邮箱地址',
    regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    ignore: (m) => /(?:example\.com|placeholder|your-email|xxx\.com|localhost|@headless|@readonly|@enum|@property|@tsv)/i.test(m),
  },
  {
    name: '内网或公网真实 IP',
    regex: /\b(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?\b/g,
    ignore: (m) => /^(?:127\.0\.0\.1|0\.0\.0\.0|255\.255\.255\.\d+)(?::\d+)?$/.test(m),
  },
  {
    name: '本机绝对路径（/Users/...）',
    regex: /\/Users\/[a-zA-Z0-9._-]+/g,
  },
  {
    name: '内部飞书/云控制台/阿里云/公司专有敏感词',
    regex: /(?:feishu\.cn|project-key\s+[0-9a-f]{16,}|ou_[a-zA-Z0-9]{16,}|console\.cloud\.google\.com|\.env\.aliyun|aliyuncs\.com|quick-bird|kito-hk|fastbird|快鸟|lingxi-portal|05-私人与凭据|账号与服务器速查|Claude-Desktop三方API)/gi,
  },
]

function walkMarkdown(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'public') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkMarkdown(full, out)
    else if (entry.isFile() && entry.name.endsWith('.md')) out.push(full)
  }
  return out
}

function auditWakaTimeSchema(violations) {
  if (!fs.existsSync(WAKATIME_JSON_PATH)) return
  const rel = path.relative(DOCS_DIR, WAKATIME_JSON_PATH)
  let data
  try {
    data = JSON.parse(fs.readFileSync(WAKATIME_JSON_PATH, 'utf8'))
  } catch (err) {
    violations.push({ file: rel, line: 1, rule: 'WakaTime JSON 格式损坏', sample: String(err.message) })
    return
  }

  for (const key of Object.keys(data || {})) {
    if (!ALLOWED_WAKATIME_TOP_KEYS.has(key)) {
      violations.push({ file: rel, line: 1, rule: 'WakaTime 顶层非白名单字段（疑似隐私泄露）', sample: key })
    }
  }
  if (Array.isArray(data?.days)) {
    for (const day of data.days) {
      for (const k of Object.keys(day || {})) {
        if (!ALLOWED_WAKATIME_DAY_KEYS.has(k)) {
          violations.push({ file: rel, line: 1, rule: 'WakaTime days 非白名单字段', sample: k })
          break
        }
      }
    }
  }
  if (Array.isArray(data?.languages)) {
    for (const lang of data.languages) {
      for (const k of Object.keys(lang || {})) {
        if (!ALLOWED_WAKATIME_LANG_KEYS.has(k)) {
          violations.push({ file: rel, line: 1, rule: 'WakaTime languages 非白名单字段', sample: k })
          break
        }
      }
    }
  }
}

export function runSecurityCheck() {
  const files = walkMarkdown(DOCS_DIR)
  const extraJsonFiles = [WAKATIME_JSON_PATH, GENERATED_META_PATH].filter((p) => fs.existsSync(p))
  const scanTargets = [...files, ...extraJsonFiles]
  const violations = []

  for (const file of scanTargets) {
    const rel = path.relative(DOCS_DIR, file)
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    lines.forEach((line, idx) => {
      for (const rule of RULES) {
        const matches = line.match(rule.regex) || []
        for (const m of matches) {
          if (rule.ignore && rule.ignore(m)) continue
          violations.push({
            file: rel,
            line: idx + 1,
            rule: rule.name,
            sample: m.slice(0, 24) + (m.length > 24 ? '...' : ''),
          })
        }
      }
    })
  }

  auditWakaTimeSchema(violations)

  if (violations.length > 0) {
    console.error(`\n❌ [安全门禁失败] 在 docs/ 中检测到 ${violations.length} 处潜在敏感信息泄露，已阻断操作：`)
    for (const v of violations) {
      console.error(`  - ${v.file}:${v.line} [${v.rule}] -> ${v.sample}`)
    }
    process.exit(1)
  }

  console.log(`✅ [安全门禁通过] 已扫描 ${files.length} 篇博客文档与 ${extraJsonFiles.length} 份生成元数据，0 处敏感信息泄露。`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSecurityCheck()
}
