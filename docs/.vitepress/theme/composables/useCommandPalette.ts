import { computed, ref } from 'vue'
import { useData, useRouter } from 'vitepress'
import { useBlogMeta } from './useBlogMeta'
import { useXRay } from './useXRay'

export interface PaletteChapterItem {
  kind: 'chapter'
  id: string
  chapter: string
  title: string
  sectionTitle: string
  subMatch?: string
  readMinutes: number
  href: string
}

export interface PaletteCommandItem {
  kind: 'command'
  id: string
  title: string
  hint?: string
  keywords: string
  run: () => void
}

export type PaletteItem = PaletteChapterItem | PaletteCommandItem

const isOpen = ref<boolean>(false)
const query = ref<string>('')
const selectedIndex = ref<number>(0)
let openerEl: HTMLElement | null = null

/**
 * 全局命令面板状态与检索逻辑（支持章节号、标题、摘要、h2/h3 小标题及内置命令）
 */
export function useCommandPalette() {
  const { isDark } = useData()
  const router = useRouter()
  const { allArticles } = useBlogMeta()
  const { supported: xraySupported, toggle: toggleXRay } = useXRay()

  function navigateToAnchor(anchorId: string): void {
    if (typeof window === 'undefined') return
    const goScroll = () => {
      const target = document.getElementById(anchorId)
      if (!target) return
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    }
    if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
      goScroll()
      return
    }
    void router.go(`/#${anchorId}`).then(() => {
      window.setTimeout(goScroll, 60)
    })
  }

  const allCommands = computed<PaletteCommandItem[]>(() => {
    const cmds: PaletteCommandItem[] = [
      {
        kind: 'command',
        id: 'cmd-toc',
        title: '跳到目录',
        hint: '首页目录',
        keywords: '目录 toc contents 首页',
        run: () => navigateToAnchor('toc'),
      },
      {
        kind: 'command',
        id: 'cmd-log',
        title: '跳到工作日志',
        hint: 'WakaTime',
        keywords: '日志 log wakatime 热力图',
        run: () => navigateToAnchor('log'),
      },
      {
        kind: 'command',
        id: 'cmd-colophon',
        title: '查看本手册的构造',
        hint: '/colophon',
        keywords: '构造 colophon 令牌 字体 工序 栅格',
        run: () => {
          void router.go('/colophon')
        },
      },
    ]

    if (xraySupported.value) {
      cmds.push({
        kind: 'command',
        id: 'cmd-xray',
        title: '切换 X 光版式透视',
        hint: 'X',
        keywords: 'x光 xray 栅格 标尺 透视',
        run: () => toggleXRay(),
      })
    }

    cmds.push(
      {
        kind: 'command',
        id: 'cmd-theme',
        title: isDark.value ? '切换到浅色（纸墨）' : '切换到深色（夜间制图）',
        hint: '主题',
        keywords: '深色 浅色 夜间 主题 dark light theme',
        run: () => {
          isDark.value = !isDark.value
        },
      },
      {
        kind: 'command',
        id: 'cmd-github',
        title: '打开 GitHub',
        hint: '外链',
        keywords: 'github 源码 仓库',
        run: () => {
          if (typeof window !== 'undefined') {
            window.open('https://github.com/Chinvoxel', '_blank', 'noopener,noreferrer')
          }
        },
      },
    )

    return cmds
  })

  const chapters = computed<PaletteChapterItem[]>(() => {
    const q = query.value.trim().toLowerCase()
    const matched: PaletteChapterItem[] = []

    for (const art of allArticles) {
      if (!q) {
        matched.push({
          kind: 'chapter',
          id: `art-${art.link}`,
          chapter: art.chapter,
          title: art.title,
          sectionTitle: art.sectionTitle,
          readMinutes: art.readMinutes,
          href: art.link,
        })
        continue
      }

      const mainHay = `§${art.chapter} ${art.chapter} ${art.title} ${art.summary} ${art.sectionTitle}`.toLowerCase()
      const hitMain = mainHay.includes(q)
      const hitHeading = art.headings.find((h) => h.text.toLowerCase().includes(q))

      if (hitMain || hitHeading) {
        matched.push({
          kind: 'chapter',
          id: `art-${art.link}`,
          chapter: art.chapter,
          title: art.title,
          sectionTitle: art.sectionTitle,
          subMatch: hitHeading ? `# ${hitHeading.text}` : undefined,
          readMinutes: art.readMinutes,
          href: !hitMain && hitHeading ? `${art.link}#${hitHeading.slug}` : art.link,
        })
      }
    }

    return matched
  })

  const commands = computed<PaletteCommandItem[]>(() => {
    const q = query.value.trim().toLowerCase()
    if (!q) return allCommands.value
    return allCommands.value.filter((c) => `${c.title} ${c.keywords}`.toLowerCase().includes(q))
  })

  const flatItems = computed<PaletteItem[]>(() => [...chapters.value, ...commands.value])

  function open(): void {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      openerEl = document.activeElement
    }
    query.value = ''
    selectedIndex.value = 0
    isOpen.value = true
  }

  function close(): void {
    if (!isOpen.value) return
    isOpen.value = false
    const target = openerEl
    openerEl = null
    if (target && typeof target.focus === 'function') {
      target.focus()
    }
  }

  function toggle(): void {
    if (isOpen.value) close()
    else open()
  }

  function move(delta: number): void {
    const len = flatItems.value.length
    if (!len) return
    selectedIndex.value = (selectedIndex.value + delta + len) % len
  }

  function execute(item?: PaletteItem): void {
    const target = item ?? flatItems.value[selectedIndex.value]
    if (!target) return
    close()
    if (target.kind === 'chapter') {
      void router.go(target.href)
    } else {
      target.run()
    }
  }

  return {
    isOpen,
    query,
    selectedIndex,
    chapters,
    commands,
    flatItems,
    open,
    close,
    toggle,
    move,
    execute,
  }
}
