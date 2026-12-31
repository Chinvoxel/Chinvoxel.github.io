import { onMounted, onUnmounted } from 'vue'

const RESET_DELAY = 2000
const SHELL_LANG = /^(?:shellscript|shell|bash|sh|zsh)$/

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  // 非安全上下文兜底
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'
  document.body.appendChild(ta)
  ta.select()
  const ok = document.execCommand('copy')
  ta.remove()
  if (!ok) throw new Error('copy failed')
}

/** 插图复制按钮：document 级事件委托，卸载时解绑并清理计时器 */
export function useCopyCode() {
  const timers = new Map<HTMLButtonElement, number>()

  function flash(btn: HTMLButtonElement, label: string): void {
    btn.textContent = label
    window.clearTimeout(timers.get(btn))
    timers.set(
      btn,
      window.setTimeout(() => {
        btn.textContent = 'Copy'
        timers.delete(btn)
      }, RESET_DELAY),
    )
  }

  async function onClick(e: MouseEvent): Promise<void> {
    const target = e.target
    if (!(target instanceof Element)) return
    const btn = target.closest<HTMLButtonElement>('.fig-copy')
    const fig = btn?.closest<HTMLElement>('.fig')
    const code = fig?.querySelector('pre code')
    if (!btn || !fig || !code) return

    const clone = code.cloneNode(true) as HTMLElement
    clone.querySelectorAll('.vp-copy-ignore, .diff.remove').forEach((n) => n.remove())
    let text = clone.textContent ?? ''
    if (SHELL_LANG.test(fig.dataset.lang ?? '')) text = text.replace(/^ *(\$|>) /gm, '').trim()

    try {
      await writeClipboard(text)
      flash(btn, 'Copied')
    } catch {
      flash(btn, 'Failed')
    }
  }

  onMounted(() => document.addEventListener('click', onClick))
  onUnmounted(() => {
    document.removeEventListener('click', onClick)
    timers.forEach((id) => window.clearTimeout(id))
    timers.clear()
  })
}
