<!--
  业务说明：coding-ui · 全局【标签】组件
  - 业务参考 Element Plus Tag：type（primary/success/info/warning/danger）+ effect（light/dark/plain）
  - 能力：尺寸三档、圆角、可关闭（关闭时派发 close 事件）、自定义色值
  - 两种常用形态（对应参考样式）：
    · plain 描边淡底：语义色淡底 + 语义色描边（标题旁属性小标签，如「计算」「效率」）
    · light 软底：语义色淡底、无描边（分类徽标，如「效率工具」）
  - 约定：v-model 不适用；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroTag type="primary" effect="plain" round closable @close="handleClose">计算器</SenroTag>
  <SenroTag type="primary" effect="light" size="small">效率工具</SenroTag>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroTag' })

import { computed } from 'vue'

/** 标签语义色 */
export type SenroTagType = 'primary' | 'success' | 'info' | 'warning' | 'danger'
/** 标签尺寸 */
export type SenroTagSize = 'large' | 'default' | 'small'
/** 标签效果 */
export type SenroTagEffect = 'light' | 'dark' | 'plain'

const props = withDefaults(
  defineProps<{
    /** 语义色 */
    type?: SenroTagType
    /** 尺寸 */
    size?: SenroTagSize
    /** 圆角胶囊 */
    round?: boolean
    /** 可关闭（显示 ×） */
    closable?: boolean
    /** 效果：light 浅底 / dark 深底 / plain 描边 */
    effect?: SenroTagEffect
    /** 关闭时是否禁用过渡动画 */
    disableTransitions?: boolean
    /** 自定义主色（覆盖 type 对应色值） */
    color?: string
  }>(),
  {
    type: 'primary',
    size: 'default',
    round: false,
    closable: false,
    effect: 'light',
    disableTransitions: false,
    color: '',
  },
)

const emit = defineEmits<{
  /** 点击关闭按钮 */
  close: [event: MouseEvent]
}>()

/** 自定义色值派生样式（覆盖语义色） */
const customStyle = computed(() => {
  if (!props.color) return undefined
  const style: Record<string, string> = { '--senro-tag-color': props.color }
  if (props.effect === 'light') {
    style['--senro-tag-bg'] = `color-mix(in srgb, ${props.color} 12%, transparent)`
    style['--senro-tag-border'] = `color-mix(in srgb, ${props.color} 30%, transparent)`
  } else if (props.effect === 'dark') {
    style['--senro-tag-bg'] = props.color
    style['--senro-tag-border'] = props.color
  }
  return style
})

/** 关闭 */
function handleClose(event: MouseEvent) {
  emit('close', event)
}
</script>

<template>
  <span
    class="senro-tag"
    :class="[
      `senro-tag--${type}`,
      `senro-tag--${size}`,
      `senro-tag--${effect}`,
      {
        'senro-tag--round': round,
        'senro-tag--closable': closable,
        'senro-tag--no-transition': disableTransitions,
      },
    ]"
    :style="customStyle"
  >
    <span class="senro-tag__text">
      <slot />
    </span>
    <button
      v-if="closable"
      type="button"
      class="senro-tag__close"
      aria-label="关闭标签"
      @click="handleClose"
    >
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
        <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  </span>
</template>

<style lang="scss" scoped>
.senro-tag {
  /* 语义色默认值（由 type 修饰类覆盖） */
  --senro-tag-color: var(--primary);
  --senro-tag-bg: var(--primary-bg);
  --senro-tag-border: var(--primary-border);

  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  max-width: 100%;
  height: var(--size-24);
  padding: 0 var(--size-8);
  border: var(--border-1) solid var(--senro-tag-border);
  border-radius: var(--radius-sm);
  background: var(--senro-tag-bg);
  color: var(--senro-tag-color);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  font-weight: 500;
  white-space: nowrap;
  transition: background var(--dur-fast) ease, border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.senro-tag--no-transition {
  transition: none;
}

.senro-tag__text {
  overflow: hidden;
  text-overflow: ellipsis;
}

.senro-tag__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-12);
  height: var(--size-12);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: transparent;
  color: currentColor;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity var(--dur-fast) ease, background var(--dur-fast) ease;

  &:hover {
    opacity: 1;
    background: var(--hover);
  }

  &:focus-visible {
    outline: 2px solid var(--senro-tag-color);
    outline-offset: var(--border-1);
  }
}

/* ===== 语义色 ===== */
.senro-tag--primary {
  --senro-tag-color: var(--primary);
  --senro-tag-bg: var(--primary-bg);
  --senro-tag-border: var(--primary-border);
}

.senro-tag--success {
  --senro-tag-color: var(--success);
  --senro-tag-bg: var(--success-bg);
  --senro-tag-border: var(--success-border);
}

.senro-tag--info {
  --senro-tag-color: var(--info);
  --senro-tag-bg: var(--info-bg);
  --senro-tag-border: var(--info-border);
}

.senro-tag--warning {
  --senro-tag-color: var(--warning);
  --senro-tag-bg: var(--warning-bg);
  --senro-tag-border: var(--warning-border);
}

.senro-tag--danger {
  --senro-tag-color: var(--error);
  --senro-tag-bg: var(--error-bg);
  --senro-tag-border: var(--error-border);
}

/* ===== 效果 ===== */
.senro-tag--dark {
  --senro-tag-bg: var(--senro-tag-color);
  --senro-tag-border: var(--senro-tag-color);
  color: var(--white);
}

/* plain 描边淡底：默认形态（语义色淡底 + 语义色描边，标题旁属性小标签），无需额外规则 */

/* light 软底：语义色淡底、无描边（分类徽标） */
.senro-tag--light {
  border-color: transparent;
}

/* ===== 尺寸 ===== */
.senro-tag--large {
  height: var(--size-30);
  padding: 0 var(--size-12);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
}

.senro-tag--small {
  height: var(--size-20);
  padding: 0 var(--size-6);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

/* ===== 圆角 ===== */
.senro-tag--round {
  border-radius: var(--radius-pill);
}
</style>
