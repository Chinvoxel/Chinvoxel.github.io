import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BLOG_ROOT = path.resolve(__dirname, '..')
const OUTPUT_PATH = path.join(BLOG_ROOT, 'docs', 'public', 'wakatime.json')

/**
 * 轻量读取本地 .env.local（不引入额外 dotenv 依赖，且 .env.local 已列入 .gitignore）
 */
function loadLocalEnv() {
  const envPath = path.join(BLOG_ROOT, '.env.local')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '')
    if (key && !process.env[key]) process.env[key] = val
  }
}

function formatDateISO(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function computeStreak(days) {
  const byDate = new Map(days.map((d) => [d.date, d.seconds]))
  const sorted = [...byDate.keys()].sort()
  if (sorted.length === 0) return 0
  let streak = 0
  // 从最后一天往前算；若最后一天为 0，允许从前一天算起（今天刚开电脑未写满）
  let idx = sorted.length - 1
  if ((byDate.get(sorted[idx]) || 0) <= 0 && idx > 0) idx -= 1
  while (idx >= 0 && (byDate.get(sorted[idx]) || 0) > 0) {
    streak += 1
    idx -= 1
  }
  return streak
}

function sanitizePayload(rawDays, rawLanguages, source, rangeLabel) {
  const cleanDays = rawDays
    .filter((d) => typeof d?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date))
    .map((d) => {
      const seconds = Math.max(0, Math.round(Number(d.seconds) || 0))
      return {
        date: d.date,
        count: Math.round(seconds / 60),
        seconds,
      }
    })
    .sort((a, b) => a.date.localeCompare(b.date))

  // 合并同义语言名（如 Vue.js -> Vue），并过滤 Other 占位项，展示前 4 主力语言
  const langMerged = new Map()
  for (const item of rawLanguages || []) {
    if (typeof item?.name !== 'string') continue
    const rawName = item.name.trim()
    const pct = Number(item.percent) || 0
    if (!rawName || pct <= 0 || /^other$/i.test(rawName)) continue
    const normalized = /^vue\.js$/i.test(rawName) ? 'Vue' : rawName.slice(0, 24)
    langMerged.set(normalized, (langMerged.get(normalized) || 0) + pct)
  }

  const cleanLanguages = [...langMerged.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, percent]) => ({
      name,
      percent: Math.round(percent * 10) / 10,
    }))

  const totalSeconds = cleanDays.reduce((acc, d) => acc + d.seconds, 0)
  const latestDay = cleanDays[cleanDays.length - 1]
  const todaySeconds = latestDay ? latestDay.seconds : 0

  return {
    generatedAt: new Date().toISOString(),
    source,
    rangeLabel,
    totalSeconds,
    todaySeconds,
    streakDays: computeStreak(cleanDays),
    languages: cleanLanguages,
    days: cleanDays,
  }
}

async function fetchJson(url, headers = {}) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'chinvoxel-blog-sync/1.0', ...headers },
      signal: AbortSignal.timeout(25000),
    })
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} (${url.split('?')[0]})`)
    }
    return await res.json()
  } catch (fetchErr) {
    // Node 原生 fetch 在部分本地代理环境下会直连超时，回退 curl（自动继承系统/环境变量代理）
    const args = ['-fsSL', '--max-time', '30', '-A', 'chinvoxel-blog-sync/1.0']
    for (const [k, v] of Object.entries(headers)) {
      args.push('-H', `${k}: ${v}`)
    }
    args.push(url)
    try {
      const { stdout } = await execFileAsync('curl', args, { maxBuffer: 10 * 1024 * 1024 })
      return JSON.parse(stdout)
    } catch {
      throw fetchErr
    }
  }
}

/**
 * 方式 A（推荐）：读取 WakaTime 官方 Share Embeddable JSON URL（仅含 Coding Activity / Languages，物理不含项目名）
 */
async function syncFromShareUrls(activityUrl, languagesUrl) {
  const activityJson = await fetchJson(activityUrl)
  const rawList = Array.isArray(activityJson?.data) ? activityJson.data : []

  const days = rawList.map((entry) => ({
    date: entry?.range?.date || entry?.date,
    seconds: entry?.grand_total?.total_seconds ?? entry?.total_seconds ?? 0,
  }))

  let languages = []
  if (languagesUrl) {
    try {
      const langJson = await fetchJson(languagesUrl)
      const list = Array.isArray(langJson?.data) ? langJson.data : []
      languages = list.map((item) => ({
        name: item?.name,
        percent: item?.percent,
      }))
    } catch (err) {
      console.warn(`⚠️  读取 WakaTime Languages Share JSON 失败，已跳过语言分布: ${err.message}`)
    }
  }

  return sanitizePayload(days, languages, 'wakatime-share', `最近 ${days.length || 180} 天`)
}

/**
 * 方式 B（备选）：使用个人 OAuth 2.0 Bearer Token 拉取最近 180 天 summaries（内存层立即剥离 projects/entities/branches）
 */
async function syncFromOAuth(token) {
  const end = new Date()
  const start = new Date(end.getTime() - 364 * 86400 * 1000)
  const url = `https://api.wakatime.com/api/v1/users/current/summaries?start=${formatDateISO(start)}&end=${formatDateISO(end)}`
  const json = await fetchJson(url, { Authorization: `Bearer ${token}` })
  const rows = Array.isArray(json?.data) ? json.data : []

  const langTotals = new Map()
  let langGrand = 0
  const days = rows.map((row) => {
    const secs = Number(row?.grand_total?.total_seconds) || 0
    if (Array.isArray(row?.languages)) {
      for (const l of row.languages) {
        const s = Number(l?.total_seconds) || 0
        if (l?.name && s > 0) {
          langTotals.set(l.name, (langTotals.get(l.name) || 0) + s)
          langGrand += s
        }
      }
    }
    return { date: row?.range?.date, seconds: secs }
  })

  const languages = [...langTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, secs]) => ({
      name,
      percent: langGrand > 0 ? (secs / langGrand) * 100 : 0,
    }))

  return sanitizePayload(days, languages, 'wakatime-oauth', '最近一年')
}

function buildPlaceholderPayload() {
  const today = new Date()
  const days = []
  let seed = 20261231
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400 * 1000)
    const dow = d.getDay()
    const r = nextRand()
    let hours = 0
    if (dow === 0 || dow === 6) {
      hours = r < 0.48 ? 0 : 0.8 + r * 3.2
    } else {
      hours = r < 0.14 ? 0 : 1.5 + r * 5.8
    }
    if (i === 0) hours = 4.6
    days.push({
      date: formatDateISO(d),
      seconds: Math.round(hours * 3600),
    })
  }

  return sanitizePayload(
    days,
    [
      { name: 'TypeScript', percent: 48.2 },
      { name: 'Vue', percent: 26.8 },
      { name: 'Python', percent: 15.6 },
      { name: 'Markdown', percent: 9.4 },
    ],
    'placeholder',
    '最近一年',
  )
}

async function main() {
  loadLocalEnv()
  const activityUrl = (process.env.WAKATIME_ACTIVITY_JSON_URL || '').trim()
  const languagesUrl = (process.env.WAKATIME_LANGUAGES_JSON_URL || '').trim()
  const oauthToken = (process.env.WAKATIME_OAUTH_TOKEN || '').trim()

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true })

  try {
    if (activityUrl) {
      console.log('📊 正在通过 WakaTime Share JSON 同步脱敏统计...')
      const payload = await syncFromShareUrls(activityUrl, languagesUrl)
      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8')
      console.log(`✅ WakaTime 统计同步完成（${payload.days.length} 天，共 ${(payload.totalSeconds / 3600).toFixed(1)}h）`)
      return
    }

    if (oauthToken) {
      console.log('📊 正在通过 WakaTime OAuth 同步脱敏统计...')
      const payload = await syncFromOAuth(oauthToken)
      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8')
      console.log(`✅ WakaTime 统计同步完成（${payload.days.length} 天，共 ${(payload.totalSeconds / 3600).toFixed(1)}h）`)
      return
    }
  } catch (err) {
    console.warn(`⚠️  WakaTime 在线拉取失败，将保留现有静态数据兜底: ${err.message}`)
  }

  if (fs.existsSync(OUTPUT_PATH)) {
    console.log('ℹ️  保留现有 docs/public/wakatime.json。')
    return
  }

  const placeholder = buildPlaceholderPayload()
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(placeholder, null, 2) + '\n', 'utf8')
  console.log('ℹ️  已初始化安全占位数据 docs/public/wakatime.json（配置 WAKATIME_ACTIVITY_JSON_URL 后自动切为真实数据）。')
}

main()
