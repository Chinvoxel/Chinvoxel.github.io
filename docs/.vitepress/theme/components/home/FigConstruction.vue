<script setup lang="ts">
defineProps<{
  /** 版次年份 */
  year: string
}>()
</script>

<template>
  <figure class="plate" data-spec="FIG_000 · SVG 等轴爆炸图">
    <svg
      viewBox="52 24 456 446"
      role="img"
      aria-label="一篇笔记的构造：Markdown 源稿、MDAST 语法树、Vue 组件、HTML 页面四层等轴测拆解图"
    >
      <defs>
        <pattern
          id="manual-iso-hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--rule)" />
        </pattern>
      </defs>
      <g stroke="var(--rule)" stroke-dasharray="2 4">
        <line x1="70" y1="120" x2="70" y2="390" />
        <line x1="330" y1="120" x2="330" y2="390" />
        <line x1="200" y1="195" x2="200" y2="465" />
      </g>
      <g class="layer" style="--i: 0">
        <g transform="translate(200,390) matrix(0.866,0.5,-0.866,0.5,0,0)">
          <rect x="-75" y="-75" width="150" height="150" fill="url(#manual-iso-hatch)" stroke="var(--ink)" />
          <g fill="var(--ink-3)">
            <rect x="-60" y="-60" width="10" height="7" />
            <rect x="-46" y="-60" width="70" height="7" />
            <rect x="-60" y="-40" width="110" height="4" />
            <rect x="-60" y="-30" width="96" height="4" />
            <rect x="-60" y="-20" width="104" height="4" />
            <rect x="-60" y="0" width="10" height="5" />
            <rect x="-46" y="0" width="54" height="5" />
            <rect x="-60" y="16" width="112" height="4" />
            <rect x="-60" y="26" width="80" height="4" />
            <rect x="-60" y="44" width="120" height="18" fill="none" stroke="var(--ink-3)" />
          </g>
        </g>
        <line x1="330" y1="390" x2="372" y2="390" stroke="var(--ink)" />
        <circle cx="330" cy="390" r="2.5" fill="var(--ink)" />
        <text x="380" y="387">L1 · Markdown</text>
        <text x="380" y="401" class="t-sub">源稿 / SublimeMD</text>
      </g>
      <g class="layer" style="--i: 1">
        <g transform="translate(200,300) matrix(0.866,0.5,-0.866,0.5,0,0)">
          <rect x="-75" y="-75" width="150" height="150" fill="var(--paper)" stroke="var(--ink)" />
          <g stroke="var(--ink-2)" fill="var(--paper)">
            <path
              d="M0 -50 L-40 -10 M0 -50 L0 -10 M0 -50 L40 -10 M-40 -10 L-55 30 M-40 -10 L-25 30 M40 -10 L25 30 M40 -10 L55 30 M0 -10 L0 30"
              fill="none"
            />
            <circle cx="0" cy="-50" r="7" fill="var(--ink)" />
            <circle cx="-40" cy="-10" r="5" />
            <circle cx="0" cy="-10" r="5" />
            <circle cx="40" cy="-10" r="5" />
            <circle cx="-55" cy="30" r="4" />
            <circle cx="-25" cy="30" r="4" />
            <circle cx="0" cy="30" r="4" />
            <circle cx="25" cy="30" r="4" />
            <circle cx="55" cy="30" r="4" />
          </g>
        </g>
        <line x1="330" y1="300" x2="372" y2="300" stroke="var(--ink)" />
        <circle cx="330" cy="300" r="2.5" fill="var(--ink)" />
        <text x="380" y="297">L2 · MDAST</text>
        <text x="380" y="311" class="t-sub">语法树 / 13 节点</text>
      </g>
      <g class="layer" style="--i: 2">
        <g transform="translate(200,210) matrix(0.866,0.5,-0.866,0.5,0,0)">
          <rect x="-75" y="-75" width="150" height="150" fill="var(--paper)" stroke="var(--ink)" />
          <g fill="none" stroke="var(--ink-2)">
            <rect x="-62" y="-62" width="124" height="22" />
            <rect x="-62" y="-32" width="36" height="94" stroke-dasharray="3 3" />
            <rect x="-18" y="-32" width="80" height="56" />
            <rect x="-18" y="32" width="80" height="30" />
          </g>
        </g>
        <line x1="330" y1="210" x2="372" y2="210" stroke="var(--ink)" />
        <circle cx="330" cy="210" r="2.5" fill="var(--ink)" />
        <text x="380" y="207">L3 · Vue SFC</text>
        <text x="380" y="221" class="t-sub">组件 / Layout.vue</text>
      </g>
      <g class="layer" style="--i: 3">
        <g transform="translate(200,120) matrix(0.866,0.5,-0.866,0.5,0,0)">
          <rect x="-75" y="-75" width="150" height="150" fill="var(--blue-soft)" stroke="var(--blue)" />
          <g fill="var(--blue)">
            <rect x="-62" y="-62" width="124" height="6" />
            <rect x="-62" y="-44" width="70" height="14" />
            <rect x="-62" y="-20" width="124" height="3" opacity="0.55" />
            <rect x="-62" y="-12" width="110" height="3" opacity="0.55" />
            <rect x="-62" y="-4" width="118" height="3" opacity="0.55" />
            <rect x="-62" y="10" width="124" height="44" fill="none" stroke="var(--blue)" />
          </g>
        </g>
        <line x1="330" y1="120" x2="372" y2="120" stroke="var(--blue)" />
        <circle cx="330" cy="120" r="2.5" fill="var(--blue)" />
        <text x="380" y="117" class="t-blue">L4 · HTML</text>
        <text x="380" y="131" class="t-sub">页面 / 你正在读</text>
      </g>
    </svg>
    <figcaption class="mono">
      <span><b>FIG_000</b>&nbsp;&nbsp;一篇笔记的构造</span>
      <span>© {{ year }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.plate svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}

.plate .layer {
  transition: transform 0.7s var(--ease);
}

.plate:hover .layer {
  transform: translateY(calc(var(--i) * -14px));
}

.plate text {
  font-family: var(--f-mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  fill: var(--ink-2);
  text-transform: uppercase;
}

.plate .t-blue {
  fill: var(--blue);
}

.plate .t-sub {
  fill: var(--ink-3);
}

.plate figcaption {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid var(--rule);
  padding-top: 10px;
  margin-top: 8px;
  color: var(--ink-3);
}

.plate figcaption b {
  color: var(--ink);
  font-weight: 400;
}

@media (prefers-reduced-motion: reduce) {
  .plate .layer {
    transition: none;
  }

  .plate:hover .layer {
    transform: none;
  }
}
</style>
