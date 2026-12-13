<!--
  业务说明：coding-ui · 全局【多选框】组件
  - 业务参考 Element Plus Checkbox + 站点参考样式，两种形态（variant）：
    · default（默认）：手绘方框勾选样式——SVG 描边勾勒（选中主题色描边 + 对勾书写动画，未选中细描边，悬停变主题色）
    · slider（滑块）：胶囊滑块分段样式（参考 filter-switch）——容器描边胶囊，选中项主题色实底圆角高亮，
      用于 2~3 个互斥 / 多选分段切换场景（仅选项组模式生效）
  - 单选用法：v-model 绑定 boolean（label / 默认插槽提供文案）
  - 选项组用法：v-model 绑定数组，经 options 一次渲染多选（纯字符串或 { label, value, disabled }）
  - 能力：半选态（indeterminate，常配合「全选」联动）、禁用（单项 / 整组）、三档尺寸（large 16px / default 14px / small 12px 方框）
  - 约定：原生 input[type=checkbox] 隐藏承载语义与键盘操作，方框自绘统一样式；样式统一走站点 Token
-->
<script setup lang="ts">
defineOptions({ name: 'Checkbox' })

import { computed } from 'vue'

/** 选项 */
export interface CheckboxOption {
  /** 展示文本 */
  label: string
  /** 选项值 */
  value: string
  /** 禁用 */
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    /** 绑定值（单选为 boolean；传 options 时为数组） */
    modelValue?: boolean | Array<string>
    /** 选项列表：提供后进入选项组模式，v-model 为选中值数组 */
    options?: Array<CheckboxOption | string>
    /** 形态：default 方框勾选 / slider 胶囊滑块分段（仅选项组模式生效） */
    variant?: 'default' | 'slider'
    /** 单选模式文案（优先级低于默认插槽） */
    label?: string
    /** 半选态（仅单选模式，部分选中样式） */
    indeterminate?: boolean
    /** 禁用（整组件） */
    disabled?: boolean
    /** 尺寸 */
    size?: 'large' | 'default' | 'small'
    /** 表单字段名 */
    name?: string
    /** 元素 id（仅单选模式） */
    id?: string
  }>(),
  {
    modelValue: false,
    options: () => [],
    variant: 'default',
    label: '',
    indeterminate: false,
    disabled: false,
    size: 'default',
    name: undefined,
    id: undefined,
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: boolean | Array<string>]
  /** 选中变化（单选为 boolean，选项组为当前选中值数组） */
  change: [value: boolean | Array<string>]
}>()

/** 是否选项组模式 */
const isGroup = computed(() => (props.options?.length ?? 0) > 0)

/** 是否滑块形态 */
const isSlider = computed(() => props.variant === 'slider' && isGroup.value)

/** 归一化选项 */
const normalizedOptions = computed<CheckboxOption[]>(() =>
  (props.options ?? []).map((item) => (typeof item === 'string' ? { label: item, value: item } : item)),
)

/** 单选当前选中态 */
const isChecked = computed(() => props.modelValue === true)

/** 选项组选中集合 */
const groupValue = computed(() =>
  Array.isArray(props.modelValue) ? props.modelValue : [],
)

/** 选项组全选态（供「全选」多选框联动半选样式） */
const groupAllChecked = computed(
  () =>
    normalizedOptions.value.length > 0 &&
    normalizedOptions.value.every((item) => groupValue.value.includes(item.value)),
)

/** 选项组部分选中态 */
const groupIndeterminate = computed(
  () => !groupAllChecked.value && normalizedOptions.value.some((item) => groupValue.value.includes(item.value)),
)

/** 单选切换 */
function toggleSingle() {
  if (props.disabled) return
  emit('update:modelValue', !isChecked.value)
  emit('change', !isChecked.value)
}

/** 选项组切换某一项 */
function toggleOption(option: CheckboxOption) {
  if (props.disabled || option.disabled) return
  const next = groupValue.value.includes(option.value)
    ? groupValue.value.filter((value) => value !== option.value)
    : [...groupValue.value, option.value]
  emit('update:modelValue', next)
  emit('change', next)
}

/** 选项组单项选中态（v-model 数组驱动，不能直接绑 input checked） */
function optionChecked(option: CheckboxOption) {
  return groupValue.value.includes(option.value)
}

/** slider 形态：首个选中项下标（-1 表示当前无选中） */
const sliderIndex = computed(() => {
  if (!isSlider.value) return -1
  return normalizedOptions.value.findIndex((item) => groupValue.value.includes(item.value))
})

/** slider 滑块定位样式：宽度按选项数均分，位移跟随选中下标（参考 filter-switch 滑动背景块） */
const thumbStyle = computed(() => {
  const count = normalizedOptions.value.length || 1
  return {
    width: `calc((100% - 2 * var(--size-4)) / ${count})`,
    left: 'var(--size-4)',
    transform: `translateX(${Math.max(sliderIndex.value, 0) * 100}%)`,
  }
})
</script>

<template>
  <!-- 选项组模式 -->
  <div
    v-if="isGroup"
    class="senro-checkbox-group"
    :class="{
      'senro-checkbox-group--large': size === 'large',
      'senro-checkbox-group--small': size === 'small',
      'senro-checkbox-group--slider': isSlider,
    }"
    role="group"
  >
    <label
      v-for="option in normalizedOptions"
      :key="option.value"
      class="senro-checkbox"
      :class="{
        'senro-checkbox--large': size === 'large',
        'senro-checkbox--small': size === 'small',
        'senro-checkbox--checked': optionChecked(option),
        'senro-checkbox--disabled': disabled || option.disabled,
        'senro-checkbox--slider-item': isSlider,
      }"
    >
      <input
        type="checkbox"
        class="senro-checkbox__native"
        :checked="optionChecked(option)"
        :disabled="disabled || option.disabled"
        :name="name"
        :aria-label="option.label"
        @change="toggleOption(option)"
      >
      <span v-if="!isSlider" class="senro-checkbox__box" aria-hidden="true">
        <svg class="senro-checkbox__mark" viewBox="0 0 24 24" fill="none">
          <rect class="senro-checkbox__mark-rect" x="1.5" y="1.5" width="21" height="21" rx="5" ry="5" stroke="currentColor" stroke-width="3" />
          <polyline
            class="senro-checkbox__mark-check"
            points="7 10 12 16 22 2"
            stroke="currentColor"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path class="senro-checkbox__mark-dash" d="M6 12h12" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        </svg>
      </span>
      <span class="senro-checkbox__label">{{ option.label }}</span>
    </label>

    <!-- slider 滑动背景块：跟随选中项平移（参考 filter-switch .background） -->
    <span
      v-if="isSlider && sliderIndex >= 0"
      class="senro-checkbox__thumb"
      :style="thumbStyle"
      aria-hidden="true"
    />
  </div>

  <!-- 单选模式（default 形态） -->
  <label
    v-else
    class="senro-checkbox"
    :class="{
      'senro-checkbox--large': size === 'large',
      'senro-checkbox--small': size === 'small',
      'senro-checkbox--checked': isChecked,
      'senro-checkbox--indeterminate': !isChecked && indeterminate,
      'senro-checkbox--disabled': disabled,
    }"
  >
    <input
      type="checkbox"
      class="senro-checkbox__native"
      :checked="isChecked"
      :disabled="disabled"
      :indeterminate="indeterminate"
      :name="name"
      :id="id"
      :aria-label="label"
      @change="toggleSingle"
    >
    <span class="senro-checkbox__box" aria-hidden="true">
      <svg class="senro-checkbox__mark" viewBox="0 0 24 24" fill="none">
        <rect class="senro-checkbox__mark-rect" x="1.5" y="1.5" width="21" height="21" rx="5" ry="5" stroke="currentColor" stroke-width="3" />
        <polyline
          class="senro-checkbox__mark-check"
          points="7 10 12 16 22 2"
          stroke="currentColor"
          stroke-width="4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path class="senro-checkbox__mark-dash" d="M6 12h12" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
      </svg>
    </span>
    <span v-if="$slots.default || label" class="senro-checkbox__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style lang="scss" scoped>
.senro-checkbox {
  display: inline-flex;
  align-items: center;
  gap: var(--size-8);
  cursor: pointer;
  user-select: none;
  font-family: inherit;
  color: var(--main-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  transition: color var(--dur-fast) ease;

  &:hover:not(.senro-checkbox--disabled) {
    color: var(--title);
  }
}

/* 原生 input：仅承载语义 / 键盘焦点，视觉隐藏（focus-visible 外环由 :focus-visible 透出） */
.senro-checkbox__native {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;

  &:focus-visible ~ .senro-checkbox__box {
    box-shadow: 0 0 0 3px var(--primary-bg);
  }
}

/* 自绘方框：视觉全部由 SVG 描边承载（rect 方框 + polyline 对勾），box 仅作布局与焦点环容器 */
.senro-checkbox__box {
  position: relative;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-14);
  height: var(--size-14);
  transition: box-shadow var(--dur-fast) ease;
}

/* 描边图标：颜色随状态切换（未选中描边色 → 悬停 / 选中 / 半选主题色） */
.senro-checkbox__mark {
  width: 100%;
  height: 100%;
  color: var(--border-strong, var(--border));
  opacity: 0.75;
  transition: color var(--dur-fast) ease, opacity var(--dur-fast) ease;
}

.senro-checkbox:hover:not(.senro-checkbox--disabled) .senro-checkbox__mark {
  color: var(--primary);
}

.senro-checkbox--checked .senro-checkbox__mark,
.senro-checkbox--indeterminate .senro-checkbox__mark {
  color: var(--primary);
  opacity: 1;
}

/* 手绘方框描边动画：周长约 76，未选中 88 0 / offset 73 实底描边，选中 80 18 保留缺口笔触 */
.senro-checkbox__mark-rect {
  stroke-dasharray: 88 0;
  stroke-dashoffset: 73;
  transition: stroke-dasharray 0.35s ease, stroke-dashoffset 0.35s ease;
}

.senro-checkbox--checked .senro-checkbox__mark-rect,
.senro-checkbox--indeterminate .senro-checkbox__mark-rect {
  stroke-dasharray: 80 18;
  stroke-dashoffset: 0;
}

/* 对勾书写动画：0 30 隐藏 → 30 30 画出（延后起笔，跟随方框勾勒完成） */
.senro-checkbox__mark-check {
  stroke-dasharray: 0 30;
  stroke-dashoffset: 1;
  transition: stroke-dasharray 0.35s ease 0.15s, stroke-dashoffset 0.35s ease 0.15s;
}

.senro-checkbox--checked .senro-checkbox__mark-check {
  stroke-dasharray: 30 30;
  stroke-dashoffset: 0;
}

/* 半选态：横线（仅 --indeterminate 类态切换显隐，选中态不显示） */
.senro-checkbox__mark-dash {
  opacity: 0;
  transition: opacity var(--dur-fast) ease;
}

.senro-checkbox--indeterminate .senro-checkbox__mark-dash {
  opacity: 1;
}

/* 文案：选中跟随主题色 */
.senro-checkbox--checked {
  color: var(--primary);
}

/* 禁用 */
.senro-checkbox--disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* 选项组排布（default 形态） */
.senro-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--size-8) var(--size-20);
}

/* ===== slider 滑块形态：描边胶囊容器 + 滑动背景块（参考 filter-switch 动画） ===== */
.senro-checkbox-group--slider {
  position: relative;
  display: flex;
  flex-wrap: nowrap;
  gap: 0;
  padding: var(--size-4);
  border: 2px solid var(--primary);
  border-radius: var(--radius-pill);
  background: var(--surface);
  overflow: hidden;
}

/* 滑动背景块：宽高与选项段对齐，位移按选中下标过渡 */
.senro-checkbox__thumb {
  position: absolute;
  top: var(--size-4);
  bottom: var(--size-4);
  border-radius: var(--radius-pill);
  background: var(--primary);
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.senro-checkbox--slider-item {
  position: relative;
  z-index: 1;
  flex: 1;
  justify-content: center;
  text-align: center;
  border-radius: var(--radius-pill);
  font-weight: 500;
  transition: color 0.3s ease;

  &:hover:not(.senro-checkbox--disabled):not(.senro-checkbox--checked) {
    color: var(--primary);
  }

  &.senro-checkbox--checked {
    color: #fff;
  }

  &:not(.senro-checkbox--checked) {
    color: var(--secondary-text);
  }
}

/* ===== 尺寸：large 16px / default 14px（基线）/ small 12px 方框 ===== */
.senro-checkbox--large {
  font-size: var(--fs-14);
  line-height: var(--lh-22);

  .senro-checkbox__box {
    width: var(--size-16);
    height: var(--size-16);
  }
}

.senro-checkbox--small {
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  gap: var(--size-6);

  .senro-checkbox__box {
    width: var(--size-12);
    height: var(--size-12);
  }
}

.senro-checkbox-group--small {
  gap: var(--size-6) var(--size-16);
}

.senro-checkbox-group--large {
  gap: var(--size-8) var(--size-24);
}
</style>
