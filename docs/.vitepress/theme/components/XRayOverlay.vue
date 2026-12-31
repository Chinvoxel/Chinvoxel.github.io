<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useXRay, useXRayHost } from '../composables/useXRay'

const { active, supported } = useXRayHost()
const { close } = useXRay()

const X_TICKS = Array.from({ length: 48 }, (_, i) => (i + 1) * 64)
const Y_TICKS = Array.from({ length: 36 }, (_, i) => (i + 1) * 64)

const mkxRef = ref<HTMLElement | null>(null)
const mkyRef = ref<HTMLElement | null>(null)
const mkxvRef = ref<HTMLElement | null>(null)
const mkyvRef = ref<HTMLElement | null>(null)
const xhRef = ref<HTMLElement | null>(null)
const xvRef = ref<HTMLElement | null>(null)

let rafId = 0
let lastX = 0
let lastY = 0

function applyPointer(): void {
  rafId = 0
  if (!active.value) return
  if (mkxRef.value) mkxRef.value.style.left = `${lastX - 18}px`
  if (mkxvRef.value) mkxvRef.value.textContent = String(Math.round(lastX))
  if (mkyRef.value) mkyRef.value.style.top = `${lastY - 18}px`
  if (mkyvRef.value) mkyvRef.value.textContent = String(Math.round(lastY))
  if (xhRef.value) xhRef.value.style.top = `${lastY}px`
  if (xvRef.value) xvRef.value.style.left = `${lastX}px`
}

function onPointerMove(e: MouseEvent): void {
  if (!active.value) return
  lastX = e.clientX
  lastY = e.clientY
  if (!rafId && typeof window !== 'undefined') {
    rafId = window.requestAnimationFrame(applyPointer)
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  window.addEventListener('mousemove', onPointerMove, { passive: true })
})

onUnmounted(() => {
  if (typeof window === 'undefined') return
  if (rafId) window.cancelAnimationFrame(rafId)
  window.removeEventListener('mousemove', onPointerMove)
})
</script>

<template>
  <template v-if="supported">
    <div class="xr" aria-hidden="true">
      <div class="xr-base" />
      <div class="xr-cols">
        <i v-for="n in 12" :key="n" />
      </div>
    </div>

    <div class="rc" aria-hidden="true" />
    <div class="rx" aria-hidden="true">
      <span v-for="x in X_TICKS" :key="x" class="tick" :style="{ left: `${x - 18}px` }">{{ x }}</span>
      <div ref="mkxRef" class="xr-mk"><b ref="mkxvRef" /></div>
    </div>
    <div class="ry" aria-hidden="true">
      <span v-for="y in Y_TICKS" :key="y" class="tick" :style="{ top: `${y - 18}px` }">{{ y }}</span>
      <div ref="mkyRef" class="xr-mk"><b ref="mkyvRef" /></div>
    </div>

    <div ref="xhRef" class="xh" aria-hidden="true" />
    <div ref="xvRef" class="xv" aria-hidden="true" />

    <div class="xr-legend mono" role="status" aria-live="polite">
      <span>X-Ray</span>
      <span>12 col</span>
      <span>24 gutter</span>
      <span>8pt baseline</span>
      <a href="/colophon">构造说明</a>
      <button type="button" @click="close">按 X 关闭</button>
    </div>
  </template>
</template>
