<!--
  业务说明：coding-ui · 全局【单选框】组件
  - 业务参考 Element Plus Radio + 手绘内凹质感圆环（参考 hand-drawn radio）：
    圆环 = 浅底 + 多层内阴影塑形（内凹 3D 感）；悬停 = 描边变主题色 + 主题色浅晕内衬；
    选中 = 圆环内主题色实心圆点（点身带内阴影立体感，圆环与文案保持基线态）；禁用 = 灰度化半透明
  - 用法：v-model 绑定字符串，经 options 一次渲染整组（纯字符串或 { label, value, disabled }）
  - 能力：禁用（整组 / 单项）、三档尺寸（large 24px / default 20px / small 16px 圆环）
  - 约定：原生 input[type=radio] 隐藏承载语义与键盘操作，圆环自绘统一样式；样式统一走站点 Token
-->
<script setup lang="ts">
defineOptions({ name: 'SenroRadio' })

import { computed } from 'vue'

/** 选项 */
export interface SenroRadioOption {
  /** 展示文本 */
  label: string
  /** 选项值 */
  value: string
  /** 禁用 */
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    /** 绑定值（当前选中的选项值） */
    modelValue?: string
    /** 选项列表（纯字符串或对象） */
    options?: Array<SenroRadioOption | string>
    /** 禁用（整组） */
    disabled?: boolean
    /** 尺寸 */
    size?: 'large' | 'default' | 'small'
    /** 表单字段名（同组 radio 需一致） */
    name?: string
  }>(),
  {
    modelValue: '',
    options: () => [],
    disabled: false,
    size: 'default',
    name: 'senro-radio',
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: string]
  /** 选中变化 */
  change: [value: string]
}>()

/** 归一化选项 */
const normalizedOptions = computed<SenroRadioOption[]>(() =>
  (props.options ?? []).map((item) => (typeof item === 'string' ? { label: item, value: item } : item)),
)

/** 切换选中项 */
function selectOption(option: SenroRadioOption) {
  if (props.disabled || option.disabled || option.value === props.modelValue) return
  emit('update:modelValue', option.value)
  emit('change', option.value)
}
</script>

<template>
  <div class="senro-radio-group" :class="[`senro-radio-group--${size}`]" role="radiogroup">
    <label
      v-for="option in normalizedOptions"
      :key="option.value"
      class="senro-radio"
      :class="[
        `senro-radio--${size}`,
        {
          'senro-radio--checked': option.value === modelValue,
          'senro-radio--disabled': disabled || option.disabled,
        },
      ]"
    >
      <input
        type="radio"
        class="senro-radio__native"
        :checked="option.value === modelValue"
        :disabled="disabled || option.disabled"
        :name="name"
        :value="option.value"
        :aria-label="option.label"
        @change="selectOption(option)"
      >
      <span class="senro-radio__dot" aria-hidden="true" />
      <span class="senro-radio__label">{{ option.label }}</span>
    </label>
  </div>
</template>

<style lang="scss" scoped>
.senro-radio-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--size-8) var(--size-24);
}

.senro-radio {
  /* 相对定位：约束内部绝对隐藏的 native input，避免聚焦时相对弹窗祖先定位并撑大滚动区底部空白 */
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--size-10);
  cursor: pointer;
  user-select: none;
  font-family: inherit;
  color: var(--main-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  transition: color 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}

/* 原生 input：仅承载语义 / 键盘焦点，视觉隐藏（裁剪在选项盒内，不参与外层滚动高度） */
.senro-radio__native {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}

/* 自绘圆环：手绘内凹质感——浅底 + 多层内阴影塑形（参考 hand-drawn radio 内凹 3D 感） */
.senro-radio__dot {
  position: relative;
  flex-shrink: 0;
  box-sizing: border-box;
  width: var(--size-20);
  height: var(--size-20);
  background: var(--fill);
  border: var(--border-1) solid var(--border-strong, var(--border));
  border-radius: 50%;
  box-shadow:
    inset 0 0 0 1.5px var(--surface),
    inset 1px 1px 0 1.5px var(--separator),
    inset -1px 0 0 1.5px var(--separator),
    inset 3px 3px 6px var(--separator);
  transition: 0.4s;
}

/* 悬停：描边变主题色 + 主题色浅晕内衬（与参考实现同构：浅晕 → 中晕 → 浅晕 → 立体内影） */
.senro-radio:hover:not(.senro-radio--disabled) .senro-radio__dot {
  border-color: var(--primary);
  box-shadow:
    inset 0 0 0 1.5px var(--primary-bg),
    inset 1px 1px 0 1.5px var(--primary-border),
    inset -1px -1px 0 1.5px var(--primary-bg),
    inset 3px 3px 6px var(--primary-border);
}

/* 选中：圆环内主题色实心圆点（圆环保持基线描边不变、文案不变色——与参考实现一致） */
.senro-radio--checked .senro-radio__dot::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 57%;
  height: 57%;
  transform: translate(-50%, -50%);
  background: var(--primary);
  border: 1.5px solid var(--primary-active);
  border-radius: 50%;
  box-sizing: border-box;
  box-shadow:
    inset -1px -1px 0 0.5px var(--primary-active),
    inset -1px -1px 0 1px var(--primary);
}

/* 键盘焦点：点线轮廓落在选项文字上（与参考实现一致） */
.senro-radio__native:focus-visible ~ .senro-radio__label {
  outline: var(--border-1) dotted var(--title);
}

.senro-radio--disabled {
  cursor: not-allowed;
  filter: grayscale(1);
  opacity: 0.6;
}

/* ===== 尺寸：large 24px / default 20px（基线）/ small 16px 圆环 ===== */
.senro-radio--large {
  font-size: var(--fs-14);
  line-height: var(--lh-22);

  .senro-radio__dot {
    width: var(--size-24);
    height: var(--size-24);
  }
}

.senro-radio--small {
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  gap: var(--size-6);

  .senro-radio__dot {
    width: var(--size-16);
    height: var(--size-16);
  }
}
</style>
