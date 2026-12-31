<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useCommandPalette } from '../composables/useCommandPalette'
import { useXRay } from '../composables/useXRay'

const {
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
} = useCommandPalette()
const { toggle: toggleXRay } = useXRay()

const dialogRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const listRef = ref<HTMLElement | null>(null)

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function keepActiveVisible(): void {
  nextTick(() => {
    const active = listRef.value?.querySelector<HTMLElement>('.cp-item.on')
    active?.scrollIntoView({ block: 'nearest' })
  })
}

watch(isOpen, (opened) => {
  if (opened) {
    nextTick(() => inputRef.value?.focus())
  }
})

watch(query, () => {
  selectedIndex.value = 0
  keepActiveVisible()
})

watch(selectedIndex, () => {
  if (isOpen.value) keepActiveVisible()
})

function onDialogKeydown(e: KeyboardEvent): void {
  if (e.key !== 'Tab' || !dialogRef.value) return
  const focusables = [...dialogRef.value.querySelectorAll<HTMLElement>('input, button, [href], [tabindex]:not([tabindex="-1"])')]
  if (!focusables.length) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

function onGlobalKeydown(e: KeyboardEvent): void {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    toggle()
    return
  }

  if (isOpen.value) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(-1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      execute()
    }
    return
  }

  if (isEditableTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return

  if (e.key === '/') {
    e.preventDefault()
    open()
  } else if (e.key.toLowerCase() === 'x') {
    toggleXRay()
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  window.addEventListener('keydown', onGlobalKeydown)
})

onUnmounted(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="cp-backdrop" @click.self="close">
      <div
        ref="dialogRef"
        class="cp-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="搜索章节与命令"
        @keydown="onDialogKeydown"
      >
        <div class="cp-head">
          <span class="mono cp-find">Find</span>
          <input
            ref="inputRef"
            v-model="query"
            type="search"
            class="cp-input"
            placeholder="章节号、标题、小标题或命令"
            autocomplete="off"
            aria-label="搜索章节或命令"
          />
          <button type="button" class="kbd cp-esc" aria-label="关闭命令面板" @click="close">ESC</button>
        </div>

        <div ref="listRef" class="cp-results" role="listbox" aria-label="搜索结果">
          <div v-if="!flatItems.length" class="cp-empty mono">没有匹配的章节或命令</div>

          <template v-else>
            <div v-if="chapters.length" class="cp-group mono">Chapters</div>
            <button
              v-for="(item, idx) in chapters"
              :key="item.id"
              type="button"
              role="option"
              class="cp-item"
              :class="{ on: selectedIndex === idx }"
              :aria-selected="selectedIndex === idx"
              @mouseenter="selectedIndex = idx"
              @click="execute(item)"
            >
              <span class="mono cp-no">§{{ item.chapter }}</span>
              <span class="cp-title">
                {{ item.title }}
                <small>{{ item.subMatch || item.sectionTitle }}</small>
              </span>
              <span class="mono cp-meta">{{ item.readMinutes }} min</span>
            </button>

            <div v-if="commands.length" class="cp-group mono">Commands</div>
            <button
              v-for="(cmd, idx) in commands"
              :key="cmd.id"
              type="button"
              role="option"
              class="cp-item"
              :class="{ on: selectedIndex === chapters.length + idx }"
              :aria-selected="selectedIndex === chapters.length + idx"
              @mouseenter="selectedIndex = chapters.length + idx"
              @click="execute(cmd)"
            >
              <span class="mono cp-no">›</span>
              <span class="cp-title">{{ cmd.title }}</span>
              <span v-if="cmd.hint" class="mono cp-meta">{{ cmd.hint }}</span>
            </button>
          </template>
        </div>

        <div class="cp-foot mono">
          <span>↑↓ 选择</span>
          <span>↵ 打开</span>
          <span>ESC 关闭</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.cp-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: color-mix(in oklch, var(--paper) 78%, transparent);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 12vh;
}

.cp-dialog {
  width: min(640px, calc(100vw - 24px));
  background: var(--paper);
  border: 1px solid var(--ink);
  animation: cp-in 0.18s var(--ease);
}

@keyframes cp-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
}

.cp-head {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 54px;
  padding: 0 16px;
  border-bottom: 1px solid var(--ink);
}

.cp-find {
  color: var(--blue);
}

.cp-input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: none;
  font: 400 16.5px var(--f-body);
  color: var(--ink);
}

.cp-input::placeholder {
  color: var(--ink-3);
  opacity: 0.72;
}

.cp-input::-webkit-search-cancel-button {
  display: none;
}

.cp-esc:hover {
  border-color: var(--blue);
  color: var(--blue);
}

.cp-results {
  max-height: min(420px, 60vh);
  overflow-y: auto;
  padding: 4px 0 14px;
}

.cp-group {
  padding: 12px 16px 4px;
  color: var(--ink-3);
}

.cp-item {
  width: 100%;
  text-align: left;
  display: grid;
  grid-template-columns: 60px 1fr auto;
  gap: 12px;
  align-items: baseline;
  padding: 9px 16px;
  cursor: pointer;
}

.cp-no,
.cp-meta {
  color: var(--ink-3);
  white-space: nowrap;
}

.cp-title {
  font: 600 15.5px/1.4 var(--f-display);
  min-width: 0;
}

.cp-title small {
  font: 400 12.5px var(--f-body);
  color: var(--ink-3);
  margin-left: 8px;
}

.cp-item.on {
  background: var(--blue-soft);
}

.cp-item.on .cp-no,
.cp-item.on .cp-title {
  color: var(--blue-2);
}

.cp-foot {
  display: flex;
  gap: 18px;
  padding: 10px 16px;
  border-top: 1px solid var(--rule);
  color: var(--ink-3);
}

.cp-empty {
  padding: 28px 16px;
  color: var(--ink-3);
}

@media (max-width: 767px) {
  .cp-backdrop {
    padding-top: 7vh;
  }

  .cp-item {
    grid-template-columns: 52px 1fr;
    gap: 8px;
  }

  .cp-meta {
    display: none;
  }

  .cp-title small {
    display: block;
    margin-left: 0;
    margin-top: 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cp-dialog {
    animation: none;
  }
}
</style>
