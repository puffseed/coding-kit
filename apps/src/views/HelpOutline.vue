<!--
  业务说明：帮助文档右侧「本页目录」大纲栏
  - 展示当前文档 h2 / h3 标题（items 由 useDocOutline 解析，与渲染锚点 id 同规则）
  - 作为三栏 flex 右列同高驻留（非 fixed），中间栏滚动时目录不跟着走
  - 左侧连续轨道线：条目堆叠形成贯穿竖线，当前章节段主题色高亮；点击派发 jump 跳转
  - 目录清单无可滚余量时，滚轮经 wheel-passthrough 转交中间栏
-->
<template>
  <aside
    class="help-outline"
    aria-label="本页目录"
    @wheel="onWheel"
  >
    <!-- 目录清单（无头部条）：条目直接自顶部开始 -->
    <nav ref="navRef" class="help-outline__nav">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="help-outline__item"
        :class="[
          `help-outline__item--l${item.level}`,
          { 'help-outline__item--active': item.id === activeId },
        ]"
        @click="emit('jump', item.id)"
      >
        {{ item.text }}
      </button>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { MarkdownOutlineItem } from '@/utils/markdown'

defineProps<{
  /** 大纲条目（当前文档 h2 / h3） */
  items: MarkdownOutlineItem[]
  /** 当前高亮章节锚点 id */
  activeId: string
}>()

const emit = defineEmits<{
  /** 点击大纲条目：跳转至对应章节 */
  jump: [id: string]
  /** 目录自身滚不动时，把滚轮增量交给中间栏 */
  wheelPassthrough: [deltaY: number]
}>()

const navRef = ref<HTMLElement | null>(null)

function onWheel(event: WheelEvent) {
  const nav = navRef.value
  if (!nav) return
  const { scrollTop, scrollHeight, clientHeight } = nav
  const canScroll = scrollHeight > clientHeight + 1
  if (!canScroll) {
    event.preventDefault()
    emit('wheelPassthrough', event.deltaY)
    return
  }
  const atTop = scrollTop <= 0
  const atBottom = scrollTop + clientHeight >= scrollHeight - 1
  if ((event.deltaY < 0 && atTop) || (event.deltaY > 0 && atBottom)) {
    event.preventDefault()
    emit('wheelPassthrough', event.deltaY)
  }
}
</script>

<style lang="scss" scoped>
.help-outline {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-self: stretch;
  width: 240px;
  min-height: 0;
  border-left: var(--solid);
  background: var(--surface);
  overscroll-behavior: contain;
}

/* 目录清单：右栏独立内滚；条目间留空隙避免长目录拥挤 */
.help-outline__nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: var(--size-16) var(--size-14) var(--size-16);
  display: flex;
  flex-direction: column;
  gap: var(--size-2);
}

/*
 * 目录项：须压过 ProjectReset 的 button { font-size/line-height: 1em }
 * 否则中文标题行高被压成 1em，长目录会出现字体重叠拥挤
 */
button.help-outline__item {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  min-height: var(--size-30);
  padding: var(--size-6) var(--size-8) var(--size-6) var(--size-14);
  border: none;
  /* 左侧连续轨道线：条目依次堆叠形成贯穿竖线（对齐 VitePress outline 形态） */
  border-left: 2px solid var(--border);
  border-radius: 0;
  background: transparent;
  color: var(--main-text);
  font-family: inherit;
  font-size: var(--fs-12, 12px);
  line-height: var(--lh-20, 20px);
  text-align: left;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  cursor: pointer;
  transition: color var(--dur-fast) ease;

  /* h3 与 h2 同边距对齐（分节小组锚点不缩进，避免与「概览」间出现空隙） */
  &.help-outline__item--l3 {
    padding-left: var(--size-14);
  }

  &:hover {
    color: var(--primary);
  }

  /* 当前章节：主题色文字 + 圆角指示条（叠于轨道线之上） */
  &.help-outline__item--active {
    color: var(--primary);
    font-weight: 600;

    &::before {
      content: '';
      position: absolute;
      /* 3px 指示条压在 2px 轨道线上：left -0.5px 使条心（1px）与轨道中心（1px）重合居中 */
      left: -0.5px;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: var(--size-16);
      border-radius: var(--radius-pill);
      background: var(--primary);
    }
  }
}

/* 窄视口：收起右栏 */
@media (max-width: 1080px) {
  .help-outline {
    display: none;
  }
}
</style>
