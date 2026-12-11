<!--
  业务说明：coding-ui · 【Timeline 时间线】
  - 能力：按时间戳排列的活动流 · 自定义节点（颜色/尺寸/图标）· 时间戳位置（顶上/侧旁）
  - 默认布局（top）：时间在上 → 下方「标题 | 状态徽标」同行（与竖式 Steps 同构）
  - 可选 side：标题与时间左右排布 + 右侧状态徽标
  - 约定：Timeline 强调时间戳叙事，非任务进度

  ========== 使用示例 ==========
  <Timeline :items="[{ timestamp: '10:24', title: '下单', status: 'completed' }]" />
  <Timeline timestamp-position="side" :items="items" />
-->
<script setup lang="ts">
defineOptions({ name: 'Timeline' })

/** 时间线项状态 */
export type TimelineStatus = 'completed' | 'active' | 'pending'

/** 时间线项 */
export interface TimelineItem {
  /** 标题 */
  title: string
  /** 时间戳文案 */
  timestamp?: string
  /** 状态徽标文案（可选；默认按 status 推导） */
  statusText?: string
  /** 状态 */
  status?: TimelineStatus
  /** 节点色（覆盖默认） */
  color?: string
  /** 节点尺寸 px（缺省 24，与竖式 Steps 节点对齐） */
  size?: number
  /** 内容描述 */
  content?: string
}

withDefaults(
  defineProps<{
    /** 活动列表 */
    items?: TimelineItem[]
    /** 时间戳位置：top 置于标题上方（默认）/ side 与标题同行 */
    timestampPosition?: 'side' | 'top'
    /** 是否倒序展示（调用方也可自行 reverse） */
    reverse?: boolean
  }>(),
  {
    items: () => [],
    timestampPosition: 'top',
    reverse: false,
  },
)

function statusLabel(item: TimelineItem) {
  if (item.statusText) return item.statusText
  if (item.status === 'completed') return '已完成'
  if (item.status === 'active') return '进行中'
  return '待处理'
}
</script>

<template>
  <div
    class="senro-timeline"
    :class="[`senro-timeline--ts-${timestampPosition}`]"
    role="list"
  >
    <div
      v-for="(item, index) in reverse ? [...items].reverse() : items"
      :key="index"
      class="senro-timeline__item"
      :class="[`is-${item.status || 'pending'}`]"
      role="listitem"
      :style="{
        '--senro-tl-node': `${item.size || 24}px`,
        ...(item.color ? { '--senro-tl-color': item.color } : {}),
      }"
    >
      <div class="senro-timeline__head">
        <div class="senro-timeline__node">
          <slot :name="`node-${index}`" :item="item">
            <svg
              v-if="item.status === 'completed'"
              class="senro-timeline__check"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              aria-hidden="true"
            >
              <path d="m4.5 12.75 6 6 9-13.5" stroke-linejoin="round" stroke-linecap="round" />
            </svg>
            <span v-else>{{ index + 1 }}</span>
          </slot>
        </div>
        <div
          v-if="index < items.length - 1"
          class="senro-timeline__line"
          aria-hidden="true"
        />
      </div>

      <div class="senro-timeline__body">
        <!-- 置顶：时间独占一行；下方仍为「标题 · 描述 | 状态」与竖式 Steps 同构 -->
        <div
          v-if="timestampPosition === 'top' && item.timestamp"
          class="senro-timeline__time senro-timeline__time--top"
        >
          {{ item.timestamp }}
        </div>
        <div class="senro-timeline__row">
          <div class="senro-timeline__main">
            <div class="senro-timeline__title">{{ item.title }}</div>
            <div
              v-if="timestampPosition === 'side' && item.timestamp"
              class="senro-timeline__time"
            >
              {{ item.timestamp }}
            </div>
            <div v-if="item.content" class="senro-timeline__content">{{ item.content }}</div>
          </div>
          <div class="senro-timeline__status">{{ statusLabel(item) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-timeline {
  --senro-tl-node: 24px;
  --senro-tl-gap: var(--size-32, 32px);
  background: var(--surface, #fff);
  border-radius: var(--radius-md, 12px);
  padding: var(--size-24, 24px);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--title) 5%, transparent);
  width: 100%;

  &__item {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    position: relative;
    margin-bottom: var(--senro-tl-gap);

    &:last-child {
      margin-bottom: 0;

      .senro-timeline__line {
        display: none;
      }
    }
  }

  /* 时间置顶：节点与「标题 | 状态」行垂直居中，而非整块（含置顶时间）居中 */
  &--ts-top &__item {
    align-items: flex-start;
  }

  &__head {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    align-self: stretch;
  }

  &--ts-top &__head {
    /* 跳过置顶时间行高，使节点对齐下方标题行 */
    margin-top: calc(var(--lh-20, 20px) + 4px);
    align-self: flex-start;
    justify-content: flex-start;
  }

  &__node {
    width: var(--senro-tl-node);
    height: var(--senro-tl-node);
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    z-index: 2;
    font-size: var(--fs-12, 12px);
    font-weight: 600;
    box-sizing: border-box;
  }

  &__check {
    width: 0.85em;
    height: 0.85em;
  }

  &__line {
    position: absolute;
    top: calc(50% + var(--senro-tl-node) / 2 + 2px);
    bottom: calc(-1 * var(--senro-tl-gap));
    left: 50%;
    width: 2px;
    transform: translateX(-50%);
    background: var(--border, #e2e8f0);
    z-index: 1;
  }

  &--ts-top &__line {
    top: calc(var(--senro-tl-node) + 2px);
    bottom: calc(-1 * var(--senro-tl-gap) - var(--lh-20, 20px) - 4px);
  }

  &__body {
    flex: 1;
    min-width: 0;
    margin-left: var(--size-12, 12px);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
  }

  /* 与竖式 Steps 一致：标题/时间在左，状态徽标在右 */
  &__row {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--size-8, 8px) var(--size-12, 12px);
  }

  &__main {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--size-8, 8px);
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-weight: 600;
    color: var(--muted);
    font-size: var(--fs-14, 14px);
    line-height: var(--lh-22, 22px);
  }

  &__status {
    flex-shrink: 0;
    font-size: 12px;
    line-height: 18px;
    display: inline-block;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--surface-muted, #f1f5f9);
    color: var(--muted);
  }

  &__content {
    font-size: var(--fs-12, 12px);
    color: var(--muted);
    line-height: 1.5;
  }

  &__time {
    font-size: 12px;
    color: var(--muted);
    line-height: var(--lh-20, 20px);
  }

  &__time--top {
    margin: 0;
  }

  .is-completed &__node {
    background: var(--senro-tl-color, var(--success, #00cd00));
    color: #fff;
    border: none;
  }

  .is-active &__node {
    border: 2px solid var(--senro-tl-color, var(--primary));
    color: var(--senro-tl-color, var(--primary));
    background: var(--surface);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 25%, transparent);
  }

  .is-pending &__node {
    border: none;
    background: var(--muted, #535353);
    color: #fff;
    transform: scale(0.85);
  }

  .is-completed &__title,
  .is-active &__title {
    color: var(--title);
  }

  .is-completed &__status {
    background: color-mix(in srgb, var(--success) 18%, transparent);
    color: var(--success);
  }

  .is-active &__status {
    background: color-mix(in srgb, var(--primary) 16%, transparent);
    color: var(--primary);
  }

  .is-completed &__line {
    background: var(--success, #00cd00);
  }
}
</style>
