<!--
  业务说明：coding-ui · 【Steps 步骤条】
  - 能力：基础分步（≥2）· 状态（wait/process/finish/error）· 自定义图标 · 水平/竖直
  - 交互：进度连线随 active 推进；完成节点勾选缩放（参考 check 动画）
  - 约定：v-model / active 为当前步骤下标（从 0 起）

  ========== 使用示例 ==========
  <Steps v-model="step" :items="[{ title: '提交' }, { title: '审核' }, { title: '完成' }]" />
  <Steps direction="vertical" :items="items" :active="1" />
-->
<script setup lang="ts">
defineOptions({ name: 'Steps' })

import { computed } from 'vue'

/** 步骤状态 */
export type StepStatus = 'wait' | 'process' | 'finish' | 'error'

/** 步骤项 */
export interface StepItem {
  /** 标题 */
  title: string
  /** 描述 */
  description?: string
  /** 强制状态（覆盖按 active 推导） */
  status?: StepStatus
}

const model = defineModel<number>({ default: 0 })

const props = withDefaults(
  defineProps<{
    /** 步骤列表（至少 2 项，不足时前端仍渲染但会警告） */
    items?: StepItem[]
    /** 当前步骤（与 v-model 等价；未用 v-model 时可只传 active） */
    active?: number
    /** 方向 */
    direction?: 'horizontal' | 'vertical'
    /** 简易模式：不显示描述 */
    simple?: boolean
  }>(),
  {
    items: () => [
      { title: '步骤 1' },
      { title: '步骤 2' },
    ],
    active: undefined,
    direction: 'horizontal',
    simple: false,
  },
)

const emit = defineEmits<{
  change: [index: number]
}>()

const current = computed(() => (props.active != null ? props.active : model.value))

const safeItems = computed(() => (props.items.length >= 2 ? props.items : [...props.items, { title: '步骤' }].slice(0, 2)))

function resolveStatus(index: number, item: StepItem): StepStatus {
  if (item.status) return item.status
  if (index < current.value) return 'finish'
  if (index === current.value) return 'process'
  return 'wait'
}

function select(index: number) {
  model.value = index
  emit('change', index)
}

const progressRatio = computed(() => {
  const n = safeItems.value.length
  if (n <= 1) return 0
  return Math.min(1, Math.max(0, current.value / (n - 1)))
})
</script>

<template>
  <div
    class="senro-steps"
    :class="[`senro-steps--${direction}`, { 'senro-steps--simple': simple }]"
    role="list"
    :aria-label="'步骤条'"
  >
    <div v-if="direction === 'horizontal'" class="senro-steps__track" aria-hidden="true">
      <div class="senro-steps__bar" :style="{ width: `${progressRatio * 100}%` }" />
    </div>
    <div
      v-for="(item, index) in safeItems"
      :key="index"
      class="senro-steps__item"
      :class="[`is-${resolveStatus(index, item)}`]"
      role="listitem"
      :aria-current="index === current ? 'step' : undefined"
      @click="select(index)"
    >
      <div class="senro-steps__head">
        <span class="senro-steps__node">
          <slot :name="`icon-${index}`" :item="item" :index="index" :status="resolveStatus(index, item)">
            <svg
              v-if="resolveStatus(index, item) === 'finish'"
              class="senro-steps__check"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              aria-hidden="true"
            >
              <path d="m4.5 12.75 6 6 9-13.5" stroke-linejoin="round" stroke-linecap="round" />
            </svg>
            <span v-else-if="resolveStatus(index, item) === 'error'" aria-hidden="true">!</span>
            <span v-else>{{ index + 1 }}</span>
          </slot>
        </span>
        <span v-if="direction === 'vertical' && index < safeItems.length - 1" class="senro-steps__vline" aria-hidden="true" />
      </div>
      <div class="senro-steps__main">
        <div class="senro-steps__title">{{ item.title }}</div>
        <div v-if="!simple && item.description" class="senro-steps__desc">{{ item.description }}</div>
        <div v-if="!simple" class="senro-steps__status">
          {{
            resolveStatus(index, item) === 'finish'
              ? '已完成'
              : resolveStatus(index, item) === 'process'
                ? '进行中'
                : resolveStatus(index, item) === 'error'
                  ? '异常'
                  : '待处理'
          }}
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-steps {
  position: relative;
  width: 100%;

  /* 节点直径：与 &__node 宽高一致，供轨道垂直居中 */
  --senro-steps-node: 1.5em;
  --senro-steps-track-h: 8px;

  &--horizontal {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--size-8, 8px);
    padding-top: 0;
  }

  &--vertical {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  &__track {
    position: absolute;
    left: 12px;
    right: 12px;
    /* 与节点垂直居中：节点中心 − 轨道半高 */
    top: calc(var(--senro-steps-node) / 2 - var(--senro-steps-track-h) / 2);
    height: var(--senro-steps-track-h);
    border-radius: 999px;
    background: var(--border, #535353);
    z-index: 0;
    overflow: hidden;
  }

  &__bar {
    height: 100%;
    border-radius: inherit;
    background: var(--success, #00cd00);
    transition: width var(--dur-base, 0.3s) var(--ease-apple, ease);
  }

  &__item {
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    text-align: center;
    cursor: pointer;
    min-width: 0;
  }

  &--vertical &__item {
    flex-direction: row;
    /* 图2：左侧节点列拉满行高，节点在列内垂直居中对齐右侧内容 */
    align-items: stretch;
    text-align: left;
    margin-bottom: var(--size-32, 32px);

    &:last-child {
      margin-bottom: 0;

      .senro-steps__vline {
        display: none;
      }
    }
  }

  &__head {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;
  }

  &--vertical &__head {
    justify-content: center;
    align-self: stretch;
  }

  &__node {
    width: var(--senro-steps-node);
    height: var(--senro-steps-node);
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: var(--fs-12, 12px);
    font-weight: 600;
    background: var(--muted, #535353);
    color: #fff;
    transform: scale(0.85);
    transition:
      transform var(--dur-base, 0.25s) var(--ease-apple, ease),
      background var(--dur-base, 0.25s) var(--ease-apple, ease);
  }

  &__check {
    width: 0.85em;
    height: 0.85em;
  }

  &__vline {
    position: absolute;
    /* 从居中节点下沿接到下一步间距 */
    top: calc(50% + var(--senro-steps-node) / 2 + 2px);
    bottom: calc(-1 * var(--size-32, 32px));
    left: 50%;
    width: 2px;
    transform: translateX(-50%);
    background: var(--border, #e2e8f0);
  }

  &__main {
    /* 图1：节点/轨道下方与文案拉开合适间距 */
    margin-top: var(--size-16, 16px);
    min-width: 0;
  }

  &--vertical &__main {
    margin-top: 0;
    margin-left: var(--size-12, 12px);
    /* 节点居中后，文案块底部再留一点呼吸间距 */
    padding-bottom: var(--size-4, 4px);
    flex: 1;
  }

  &__title {
    font-size: var(--fs-14, 14px);
    font-weight: 600;
    color: var(--muted);
    line-height: var(--lh-22, 22px);
  }

  &__desc {
    margin-top: 2px;
    font-size: var(--fs-12, 12px);
    color: var(--muted);
  }

  &__status {
    display: inline-block;
    margin-top: 4px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 12px;
    background: var(--surface-muted, #f1f5f9);
    color: var(--muted);
  }

  .is-finish &__node,
  .is-process &__node {
    transform: scale(1);
    background: var(--success, #00cd00);
  }

  .is-process &__node {
    background: var(--primary);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 25%, transparent);
  }

  .is-error &__node {
    transform: scale(1);
    background: var(--error);
  }

  .is-finish &__title,
  .is-process &__title {
    color: var(--title);
  }

  .is-finish &__status {
    background: color-mix(in srgb, var(--success) 18%, transparent);
    color: var(--success);
  }

  .is-process &__status {
    background: color-mix(in srgb, var(--primary) 16%, transparent);
    color: var(--primary);
  }

  .is-error &__status {
    background: color-mix(in srgb, var(--error) 16%, transparent);
    color: var(--error);
  }

  &--vertical .is-finish &__vline {
    background: var(--success);
  }
}

@media (prefers-reduced-motion: reduce) {
  .senro-steps__bar,
  .senro-steps__node {
    transition: none;
  }
}
</style>
