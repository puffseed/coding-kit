<!--
  业务说明：coding-ui · 【Timeline 时间线】
  - 能力：按时间戳排列的活动流 · 自定义节点（颜色/尺寸/图标）· 时间戳位置（侧旁/顶上）
  - 约定：与 Steps 不同——Timeline 强调时间戳叙事，非任务进度

  ========== 使用示例 ==========
  <Timeline :items="[{ timestamp: '10:24', title: '下单', status: 'completed' }]" />
  <Timeline timestamp-position="top" :items="items" />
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
  /** 节点尺寸 px */
  size?: number
  /** 内容描述 */
  content?: string
}

withDefaults(
  defineProps<{
    /** 活动列表 */
    items?: TimelineItem[]
    /** 时间戳位置：side 侧旁（默认）/ top 置于内容上方 */
    timestampPosition?: 'side' | 'top'
    /** 是否倒序展示（调用方也可自行 reverse） */
    reverse?: boolean
  }>(),
  {
    items: () => [],
    timestampPosition: 'side',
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
    >
      <div
        class="senro-timeline__node"
        :style="{
          width: `${item.size || 40}px`,
          height: `${item.size || 40}px`,
          ...(item.color ? { '--senro-tl-color': item.color } : {}),
        }"
      >
        <slot :name="`node-${index}`" :item="item">
          <svg
            v-if="item.status === 'completed'"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z"
            />
          </svg>
          <span v-else>{{ index + 1 }}</span>
        </slot>
      </div>
      <div v-if="index < items.length - 1" class="senro-timeline__line" aria-hidden="true" />
      <div class="senro-timeline__body">
        <div v-if="timestampPosition === 'top' && item.timestamp" class="senro-timeline__time">
          {{ item.timestamp }}
        </div>
        <div class="senro-timeline__title">{{ item.title }}</div>
        <div class="senro-timeline__status">{{ statusLabel(item) }}</div>
        <div v-if="item.content" class="senro-timeline__content">{{ item.content }}</div>
        <div v-if="timestampPosition === 'side' && item.timestamp" class="senro-timeline__time">
          {{ item.timestamp }}
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-timeline {
  --senro-tl-color: var(--title);
  background: var(--surface, #fff);
  border-radius: var(--radius-md, 12px);
  padding: var(--size-24, 24px);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--title) 5%, transparent);
  width: 100%;

  &__item {
    display: flex;
    position: relative;
    margin-bottom: var(--size-24, 24px);

    &:last-child {
      margin-bottom: 0;
    }
  }

  &__node {
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-right: var(--size-16, 16px);
    z-index: 2;
    flex-shrink: 0;
    font-size: var(--fs-14, 14px);
    font-weight: 600;
    box-sizing: border-box;
  }

  &__line {
    position: absolute;
    left: 19px;
    top: 40px;
    bottom: calc(-1 * var(--size-24, 24px));
    width: 2px;
    background: var(--border, #e2e8f0);
    z-index: 1;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-weight: 600;
    margin-bottom: 4px;
    color: var(--muted);
    font-size: var(--fs-14, 14px);
  }

  &__status {
    font-size: 13px;
    display: inline-block;
    padding: 2px 8px;
    border-radius: 12px;
    margin-top: 4px;
    background: var(--surface-muted, #f1f5f9);
    color: var(--muted);
  }

  &__content {
    margin-top: 6px;
    font-size: var(--fs-12, 12px);
    color: var(--muted);
    line-height: 1.5;
  }

  &__time {
    font-size: 12px;
    color: var(--muted);
    margin-top: 4px;
  }

  &--ts-top &__time {
    margin-top: 0;
    margin-bottom: 4px;
  }

  .is-completed &__node {
    background: var(--senro-tl-color, var(--title));
    color: #fff;
  }

  .is-active &__node {
    border: 2px solid var(--senro-tl-color, var(--title));
    color: var(--senro-tl-color, var(--title));
    background: var(--surface);
  }

  .is-pending &__node {
    border: 2px solid var(--border, #e2e8f0);
    color: var(--muted);
    background: var(--surface);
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
}
</style>
