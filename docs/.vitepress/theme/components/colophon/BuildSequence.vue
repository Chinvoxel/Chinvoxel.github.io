<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

interface BuildStep {
  id: number
  code: string
  en: string
  title: string
  desc: string
}

const STEPS: BuildStep[] = [
  {
    id: 1,
    code: '01',
    en: 'Guides',
    title: '参考线',
    desc: '先定边界：版心 1320，页边 48，基线每 8 像素一格。元素放在哪，是量出来的。',
  },
  {
    id: 2,
    code: '02',
    en: 'Grid',
    title: '栅格',
    desc: '12 列、24 槽。正文只占其中 7 列，一行不超过 40 个汉字。',
  },
  {
    id: 3,
    code: '03',
    en: 'Skeleton',
    title: '骨架',
    desc: '章节号、标题、导语、元信息四个区块先落位，再谈装饰。',
  },
  {
    id: 4,
    code: '04',
    en: 'Type',
    title: '字体',
    desc: '标题 Noto Serif SC 与 Source Serif 4，正文苹方，标注 Departure Mono。',
  },
  {
    id: 5,
    code: '05',
    en: 'Colour',
    title: '颜色',
    desc: '纸白、墨黑，一抹制图蓝只留给编号和当前位置；深色切换为夜间制图墨蓝。',
  },
  {
    id: 6,
    code: '06',
    en: 'Code',
    title: '代码',
    desc: '每个区块都是一个独立的 Vue 3 组件，可复用、零模板外壳。',
  },
]

const activeStep = ref<number>(1)
const stepEls = ref<HTMLElement[]>([])
let rafId = 0

function setStepRef(el: unknown, index: number): void {
  if (el instanceof HTMLElement) {
    stepEls.value[index] = el
  }
}

function updateActiveStep(): void {
  rafId = 0
  if (typeof window === 'undefined' || window.innerWidth < 768) return
  const threshold = window.innerHeight * 0.6
  let current = 1
  for (let i = 0; i < stepEls.value.length; i++) {
    const el = stepEls.value[i]
    const heading = el?.querySelector('h3')
    if (heading && heading.getBoundingClientRect().top < threshold) {
      current = STEPS[i].id
    }
  }
  activeStep.value = current
}

function onScroll(): void {
  if (rafId) return
  rafId = window.requestAnimationFrame(updateActiveStep)
}

function selectStep(stepId: number): void {
  activeStep.value = stepId
  const el = stepEls.value[stepId - 1]
  if (!el || typeof window === 'undefined' || window.innerWidth < 768) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
}

onMounted(() => {
  if (typeof window === 'undefined') return
  updateActiveStep()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onUnmounted(() => {
  if (typeof window === 'undefined') return
  if (rafId) window.cancelAnimationFrame(rafId)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <section class="wrap" aria-labelledby="build-seq">
    <header id="build-seq" class="sec-head">
      <span class="mono">Process</span>
      <h2>六道工序</h2>
      <span class="mono seq-sub-desk">滚动驱动 · 01–06</span>
      <span class="mono seq-sub-mob">静态分步 · 01–06</span>
    </header>

    <!-- 桌面与平板：左文字滚动叙事 + 右吸顶舞台 -->
    <div class="build-desktop">
      <div class="steps">
        <div
          v-for="(step, idx) in STEPS"
          :key="step.id"
          :ref="(el) => setStepRef(el, idx)"
          class="step"
          :class="{ on: activeStep === step.id }"
        >
          <button type="button" class="step-trigger" @click="selectStep(step.id)">
            <span class="mono">{{ step.code }} / {{ step.en }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
          </button>
        </div>
      </div>

      <div class="stage-w">
        <div class="stage" :data-s="activeStep" data-spec="STAGE · 滚动驱动">
          <div class="st-label mono"><b>{{ String(activeStep).padStart(2, '0') }}</b> / 06</div>
          <div class="st-guides" aria-hidden="true">
            <i style="left: 44px; top: 0; bottom: 0; width: 1px" />
            <i style="right: 44px; top: 0; bottom: 0; width: 1px" />
            <i style="top: 44px; left: 0; right: 0; height: 1px" />
            <i style="bottom: 44px; left: 0; right: 0; height: 1px" />
          </div>
          <div class="st-cols" aria-hidden="true">
            <i v-for="n in 12" :key="n" />
          </div>
          <div class="st-box mono" style="top: 96px; height: 22px"><span>§ No. + Part</span></div>
          <div class="st-box mono" style="top: 130px; height: 90px"><span>Title / H1</span></div>
          <div class="st-box mono" style="top: 234px; height: 84px"><span>Lede</span></div>
          <div class="st-box mono" style="top: 332px; height: 36px"><span>Meta</span></div>
          <div class="st-type">
            <div class="k mono">§01.3 — Part 01 研发与排障</div>
            <div class="h">使用 Chrome Override 拦截修改线上接口数据</div>
            <div class="p">无需搭建本地环境，利用 Chrome DevTools 零代码拦截并篡改线上 API 响应。</div>
            <div class="m mono">
              <span>阅读 2 min</span>
              <span>修订 2026.12.31</span>
            </div>
          </div>
          <div class="st-code">
            <span class="c">&lt;!-- ArticleHeader.vue --&gt;</span><br />
            &lt;<span class="b">ArticleHeader</span><br />
            &nbsp;&nbsp;:chapter="'01.3'"<br />
            &nbsp;&nbsp;:title="page.title" /&gt;
          </div>
        </div>
      </div>
    </div>

    <!-- 移动端 (<768px)：静态六张卡片依次排列，避免粘滞舞台遮挡 -->
    <div class="build-mobile">
      <article v-for="step in STEPS" :key="step.id" class="m-card">
        <div class="m-head">
          <span class="mono m-code">{{ step.code }} / {{ step.en }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.desc }}</p>
        </div>
        <div class="stage m-stage" :data-s="step.id" aria-hidden="true">
          <div class="st-label mono"><b>{{ step.code }}</b> / 06</div>
          <div class="st-guides">
            <i style="left: 20px; top: 0; bottom: 0; width: 1px" />
            <i style="right: 20px; top: 0; bottom: 0; width: 1px" />
            <i style="top: 20px; left: 0; right: 0; height: 1px" />
            <i style="bottom: 20px; left: 0; right: 0; height: 1px" />
          </div>
          <div class="st-cols m-cols">
            <i v-for="n in 12" :key="n" />
          </div>
          <div class="st-box m-box mono" style="top: 48px; height: 18px"><span>§ No. + Part</span></div>
          <div class="st-box m-box mono" style="top: 74px; height: 52px"><span>Title / H1</span></div>
          <div class="st-box m-box mono" style="top: 134px; height: 42px"><span>Lede</span></div>
          <div class="st-type m-type">
            <div class="k mono">§01.3 — Part 01 研发与排障</div>
            <div class="h">使用 Chrome Override 拦截修改线上接口数据</div>
            <div class="p">利用 Chrome DevTools 零代码拦截并篡改线上 API 响应。</div>
            <div class="m mono"><span>阅读 2 min</span><span>修订 2026.12.31</span></div>
          </div>
          <div class="st-code m-code-box">
            <span class="c">&lt;!-- ArticleHeader.vue --&gt;</span><br />
            &lt;<span class="b">ArticleHeader</span> :chapter="'01.3'" /&gt;
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.build-desktop {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gap);
}

.steps {
  grid-column: 1 / span 5;
}

.step {
  min-height: 64vh;
  padding-top: 14vh;
}

.step-trigger {
  display: block;
  text-align: left;
  width: 100%;
}

.step .mono {
  color: var(--ink-3);
  transition: color 0.3s;
}

.step h3 {
  font: 900 clamp(38px, 3.8vw, 52px)/1.08 var(--f-display);
  letter-spacing: -0.03em;
  margin: 12px 0 14px;
  color: var(--rule);
  transition: color 0.3s;
}

.step p {
  font-size: 15.5px;
  line-height: 1.85;
  color: var(--ink-3);
  max-width: 34ch;
  transition: color 0.3s;
}

.step.on .mono {
  color: var(--blue);
}

.step.on h3 {
  color: var(--ink);
}

.step.on p {
  color: var(--ink-2);
}

.stage-w {
  grid-column: 7 / span 6;
  position: sticky;
  top: calc(var(--rh) + max(24px, (100vh - var(--rh) - 470px) / 2));
  height: 470px;
  align-self: start;
  margin-top: 14vh;
  margin-bottom: 12vh;
}

.stage {
  position: relative;
  height: 100%;
  border: 1px solid var(--ink);
  background: var(--paper);
  overflow: hidden;
}

.stage > * {
  position: absolute;
  transition: opacity 0.55s var(--ease), transform 0.55s var(--ease);
}

.st-label {
  left: 14px;
  top: 12px;
  color: var(--ink-3);
  z-index: 2;
}

.st-label b {
  color: var(--blue);
  font-weight: 400;
}

.st-guides {
  inset: 0;
  opacity: 0;
}

.st-guides i {
  position: absolute;
  background: var(--blue);
  opacity: 0.7;
}

.st-cols {
  inset: 44px;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 10px;
  opacity: 0;
}

.st-cols i {
  background: color-mix(in oklch, var(--blue) 9%, transparent);
}

.st-box {
  left: 44px;
  right: 44px;
  border: 1px dashed var(--ink-3);
  opacity: 0;
  transform: translateY(8px);
  display: flex;
  align-items: center;
  padding: 0 12px;
}

.st-box span {
  color: var(--ink-3);
}

.st-type {
  left: 44px;
  right: 44px;
  top: 96px;
  opacity: 0;
  transform: translateY(8px);
}

.st-type .k {
  color: var(--ink-3);
  transition: color 0.4s;
}

.st-type .h {
  font: 700 30px/1.25 var(--f-display);
  letter-spacing: -0.02em;
  margin: 12px 0;
  word-break: keep-all;
}

.st-type .p {
  font: 500 15px/1.8 var(--f-lede);
  color: var(--ink-2);
  text-wrap: pretty;
}

.st-type .m {
  display: flex;
  gap: 18px;
  margin-top: 18px;
  padding-top: 12px;
  border-top: 1px solid var(--rule);
  color: var(--ink-3);
}

.st-type .m span {
  transition: color 0.4s;
}

.st-code {
  right: 18px;
  bottom: 18px;
  width: 280px;
  border: 1px solid var(--ink);
  background: var(--paper);
  padding: 12px 14px;
  font: 400 11.5px/1.7 var(--f-code);
  opacity: 0;
  transform: translateY(12px);
}

.st-code .c {
  color: var(--ink-3);
}

.st-code .b {
  color: var(--blue);
}

.stage[data-s='1'] .st-guides,
.stage[data-s='2'] .st-guides,
.stage[data-s='3'] .st-guides {
  opacity: 1;
}

.stage[data-s='2'] .st-cols,
.stage[data-s='3'] .st-cols {
  opacity: 1;
}

.stage[data-s='3'] .st-box {
  opacity: 1;
  transform: none;
}

.stage[data-s='4'] .st-type,
.stage[data-s='5'] .st-type,
.stage[data-s='6'] .st-type {
  opacity: 1;
  transform: none;
}

.stage[data-s='5'] .st-type .k,
.stage[data-s='6'] .st-type .k,
.stage[data-s='5'] .st-type .m span:first-child,
.stage[data-s='6'] .st-type .m span:first-child {
  color: var(--blue);
}

.stage[data-s='6'] .st-code {
  opacity: 1;
  transform: none;
}

.build-mobile,
.seq-sub-mob {
  display: none;
}

@media (max-width: 1199px) {
  .stage-w {
    grid-column: 6 / span 7;
  }

  .st-type .h {
    font-size: 24px;
  }
}

@media (max-width: 767px) {
  .build-desktop,
  .seq-sub-desk {
    display: none;
  }

  .seq-sub-mob {
    display: inline;
  }

  .build-mobile {
    display: grid;
    gap: 28px;
    padding-top: 28px;
  }

  .m-card {
    border-bottom: 1px solid var(--rule);
    padding-bottom: 28px;
  }

  .m-code {
    color: var(--blue);
  }

  .m-head h3 {
    font: 900 28px/1.15 var(--f-display);
    margin: 8px 0 8px;
  }

  .m-head p {
    font-size: 14.5px;
    line-height: 1.75;
    color: var(--ink-2);
    margin-bottom: 16px;
  }

  .m-stage {
    height: 230px;
  }

  .m-cols {
    inset: 20px;
    gap: 4px;
  }

  .m-box {
    left: 20px;
    right: 20px;
  }

  .m-type {
    left: 20px;
    right: 20px;
    top: 44px;
  }

  .m-type .h {
    font-size: 19px;
    margin: 6px 0;
  }

  .m-type .p {
    font-size: 13px;
    line-height: 1.65;
  }

  .m-type .m {
    margin-top: 10px;
    padding-top: 8px;
  }

  .m-code-box {
    left: 14px;
    right: 14px;
    bottom: 12px;
    width: auto;
    padding: 8px 10px;
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stage > * {
    transition: none;
  }
}
</style>
