<!--
  业务说明：coding-ui · 全局【搜索】组件（折叠展开式搜索框）
  - 样式参考按钮组件「圆角按钮（主要）」的 Pearl 玻璃质感：
    · 折叠态：主色实色方形芯片（inset 三层玻璃高光 + 顶部椭圆光斑 + 渐变光泽），白色放大镜
    · 展开：聚焦或已有内容 → 约 0.36s 仅根节点 width 展开为完整主色胶囊（避免内部双重布局动画卡顿），
      白色文字 / 半透明白 placeholder，图标白色浮于左侧
  - 交互保留：悬停输入框 → 图标旋转 360°（0.2s）；悬停光斑上浮 / 光泽淡出（按钮悬停同构）；cursor: none
  - 能力：v-model、可清空、尺寸三档（large 36px / default 30px / small 24px）、回车搜索、禁用
  - 外观接入：主色走 --primary / --primary-hover（随浅 / 深外观与五特色主题联动）
  - 约定：展开宽度可用 CSS 变量 --senro-search-expand 覆盖（如 100% 随容器）

  ========== 使用示例 ==========
  <Search v-model="keyword" placeholder="搜索轻工具，如：计算器 / 抽奖" @enter="handleSearch" />
-->
<script setup lang="ts">
defineOptions({ name: 'Search' })

import { computed, ref } from 'vue'

/** 搜索框尺寸：large 36px / default 30px / small 24px */
export type SearchSize = 'large' | 'default' | 'small'

const props = withDefaults(
  defineProps<{
    /** 绑定值 */
    modelValue?: string
    /** 占位提示 */
    placeholder?: string
    /** 尺寸 */
    size?: SearchSize
    /** 禁用 */
    disabled?: boolean
    /** 只读 */
    readonly?: boolean
    /** 显示清空按钮 */
    clearable?: boolean
    /** 无障碍标签 */
    ariaLabel?: string
    /** 展开宽度（CSS 值），不传用尺寸档默认 */
    width?: string
  }>(),
  {
    modelValue: '',
    placeholder: '搜索',
    size: 'default',
    disabled: false,
    readonly: false,
    clearable: true,
    ariaLabel: '搜索',
    width: '',
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: string]
  /** 值变化（失焦时触发） */
  change: [value: string]
  /** 回车（触发搜索） */
  enter: [value: string]
  /** 点击清空 */
  clear: []
  /** 聚焦 */
  focus: [event: FocusEvent]
  /** 失焦 */
  blur: [event: FocusEvent]
}>()

/** 当前文本 */
const text = computed(() =>
  props.modelValue === undefined || props.modelValue === null ? '' : String(props.modelValue),
)

/** 原生输入（供外部 focus / blur） */
const inputRef = ref<HTMLInputElement | null>(null)

/** 聚焦态 */
const focused = ref(false)

/** 是否展开（聚焦或已有内容，对应参考稿 :focus / :not(:placeholder-shown)） */
const isExpanded = computed(() => focused.value || text.value.length > 0)

/** 外部聚焦（如侧栏浮层打开后夺焦） */
function focus(options?: FocusOptions) {
  inputRef.value?.focus(options)
}

/** 外部失焦 */
function blur() {
  inputRef.value?.blur()
}

defineExpose({ focus, blur, inputRef })

/** 是否展示清空按钮 */
const showClear = computed(
  () => props.clearable && !props.disabled && !props.readonly && text.value.length > 0,
)

/** 容器样式：width 即展开后的搜索框宽度（不传则用尺寸档默认值） */
const wrapStyle = computed<Record<string, string> | undefined>(() =>
  props.width ? { '--senro-search-expand': props.width } : undefined,
)

/** 同步输入 */
function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

/** 回车：触发搜索 */
function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter') return
  emit('enter', text.value)
}

/** 失焦 */
function onBlur(event: FocusEvent) {
  focused.value = false
  emit('blur', event)
  emit('change', text.value)
}

/** 聚焦 */
function onFocus(event: FocusEvent) {
  focused.value = true
  emit('focus', event)
}

/** 清空 */
function clear() {
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<template>
  <div
    class="senro-search"
    :class="{
      'senro-search--large': size === 'large',
      'senro-search--small': size === 'small',
      'senro-search--expanded': isExpanded,
      'senro-search--disabled': disabled,
    }"
    :style="wrapStyle"
  >
    <!-- 输入框在前：折叠态覆盖图标芯片，悬停/聚焦生效于兄弟图标（参考稿兄弟选择器） -->
    <input
      ref="inputRef"
      class="senro-search__input"
      type="text"
      :value="text"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-label="ariaLabel"
      autocomplete="off"
      @input="onInput"
      @keydown="onKeydown"
      @focus="onFocus"
      @blur="onBlur"
    >

    <!-- 图标芯片：折叠态垫在透明输入之下，展开态转透明浮于左侧 -->
    <span class="senro-search__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M7.25007 2.38782C8.54878 2.0992 10.1243 2 12 2C13.8757 2 15.4512 2.0992 16.7499 2.38782C18.06 2.67897 19.1488 3.176 19.9864 4.01358C20.824 4.85116 21.321 5.94002 21.6122 7.25007C21.9008 8.54878 22 10.1243 22 12C22 13.8757 21.9008 15.4512 21.6122 16.7499C21.321 18.06 20.824 19.1488 19.9864 19.9864C19.1488 20.824 18.06 21.321 16.7499 21.6122C15.4512 21.9008 13.8757 22 12 22C10.1243 22 8.54878 21.9008 7.25007 21.6122C5.94002 21.321 4.85116 20.824 4.01358 19.9864C3.176 19.1488 2.67897 18.06 2.38782 16.7499C2.0992 15.4512 2 13.8757 2 12C2 10.1243 2.0992 8.54878 2.38782 7.25007C2.67897 5.94002 3.176 4.85116 4.01358 4.01358C4.85116 3.176 5.94002 2.67897 7.25007 2.38782ZM9 11.5C9 10.1193 10.1193 9 11.5 9C12.8807 9 14 10.1193 14 11.5C14 12.8807 12.8807 14 11.5 14C10.1193 14 9 12.8807 9 11.5ZM11.5 7C9.01472 7 7 9.01472 7 11.5C7 13.9853 9.01472 16 11.5 16C12.3805 16 13.202 15.7471 13.8957 15.31L15.2929 16.7071C15.6834 17.0976 16.3166 17.0976 16.7071 16.7071C17.0976 16.3166 17.0976 15.6834 16.7071 15.2929L15.31 13.8957C15.7471 13.202 16 12.3805 16 11.5C16 9.01472 13.9853 7 11.5 7Z"
          clip-rule="evenodd"
          fill-rule="evenodd"
        />
      </svg>
    </span>

    <button
      v-if="showClear"
      type="button"
      class="senro-search__clear"
      aria-label="清空搜索"
      @click="clear"
    >
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
        <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
      </svg>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.senro-search {
  /* 尺寸变量（default：30px） */
  --senro-box: var(--size-30);
  --senro-expand: 290px;
  --senro-radius: var(--radius-sm);
  --senro-fs: var(--fs-14);
  --senro-lh: var(--lh-22);
  /* Pearl 玻璃质感（同主要按钮色体系；随外观主题联动） */
  --senro-search-bg: var(--primary);
  --senro-search-bg-hover: var(--primary-hover);
  --senro-search-text: rgba(255, 255, 255, 0.88);

  /* 根节点即视觉胶囊（Pearl 主要按钮质感）：折叠为方块宽，展开过渡到完整宽度；
     仅根节点做 width 动画（避免与内部 input 双重布局回流导致卡顿） */
  position: relative;
  display: inline-flex;
  align-items: center;
  width: var(--senro-box);
  min-width: var(--senro-box);
  max-width: 100%;
  height: var(--senro-box);
  overflow: hidden;
  border-radius: var(--senro-radius);
  background-color: var(--senro-search-bg);
  box-shadow:
    inset 0 1.5px 4px rgba(255, 255, 255, 0.3),
    inset 0 -0.5px 1.5px rgba(0, 0, 0, 0.7),
    inset 0 -2px 4px rgba(255, 255, 255, 0.5),
    0 2px 8px rgba(0, 0, 0, 0.22);
  transition:
    width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.24s ease;

  /* 顶部大椭圆光斑（按钮 ::before 同构） */
  &::before {
    content: '';
    position: absolute;
    pointer-events: none;
    left: -15%;
    right: -15%;
    top: -100%;
    bottom: 25%;
    border-radius: 50%;
    background-color: rgba(255, 255, 255, 0.14);
    transition: transform 0.24s ease;
  }

  /* 顶部渐变光泽（按钮 ::after 同构） */
  &::after {
    content: '';
    position: absolute;
    pointer-events: none;
    left: 6%;
    right: 6%;
    top: 12%;
    bottom: 40%;
    border-radius: var(--senro-radius);
    box-shadow: inset 0 4px 4px -4px rgba(255, 255, 255, 0.8);
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0) 100%);
    transition: opacity 0.24s ease, transform 0.24s ease;
  }

  &:hover {
    background-color: var(--senro-search-bg-hover);

    &::before {
      transform: translateY(-5%);
    }

    &::after {
      opacity: 0.4;
      transform: translateY(5%);
    }
  }

  &:focus-within {
    box-shadow:
      inset 0 1.5px 4px rgba(255, 255, 255, 0.3),
      inset 0 -0.5px 1.5px rgba(0, 0, 0, 0.7),
      inset 0 -2px 4px rgba(255, 255, 255, 0.5),
      0 2px 8px rgba(0, 0, 0, 0.22),
      0 0 0 3px color-mix(in srgb, var(--primary) 28%, transparent);
  }
}

.senro-search--expanded {
  width: var(--senro-search-expand, var(--senro-expand));
}

/* ===== 输入框：始终 width:100% 随根节点，避免与根节点双重 width 动画 ===== */
.senro-search__input {
  z-index: 1;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  outline: none;
  background-color: transparent;
  color: transparent;
  caret-color: #fff;
  font-family: inherit;
  font-size: var(--senro-fs);
  /* 与胶囊高度对齐，保证文案 / placeholder 垂直居中（尤其 small 档） */
  line-height: var(--senro-box);
  cursor: pointer;
  transition: color 0.18s ease, padding 0.36s cubic-bezier(0.22, 1, 0.36, 1);

  &::placeholder {
    color: transparent;
    font-size: var(--fs-12);
    line-height: var(--senro-box);
    transition: color 0.18s ease;
  }
}

/* 展开：白色文字 / 半透明白 placeholder + 左侧让出图标位；cursor: none 还原参考稿 */
.senro-search--expanded .senro-search__input {
  padding: 0 var(--size-24) 0 calc(var(--senro-box) + var(--size-8));
  color: var(--senro-search-text);
  font-size: var(--senro-fs);
  cursor: none;

  &::placeholder {
    color: rgba(255, 255, 255, 0.55);
    font-size: var(--fs-12);
    line-height: var(--senro-box);
  }
}

/* ===== 图标：白色放大镜，两态均浮于胶囊之上；悬停旋转 360° ===== */
.senro-search__icon {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--senro-box);
  height: var(--senro-box);
  color: #fff;
  pointer-events: none;
  transition: transform 0.2s ease-in-out;

  svg {
    width: calc(var(--senro-box) - var(--border-1) * 2);
    height: calc(var(--senro-box) - var(--border-1) * 2);
    fill: currentColor;
  }
}

/* 悬停输入框 → 图标旋转 360°（参考稿兄弟选择器交互） */
.senro-search__input:hover + .senro-search__icon {
  transform: rotate(360deg);
}

/* ===== 清空按钮：半透明白圆点（主色胶囊上使用） ===== */
.senro-search__clear {
  position: absolute;
  right: var(--size-6);
  top: 50%;
  z-index: 3;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-20);
  height: var(--size-20);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
  cursor: pointer;
  transition: background var(--dur-fast) ease;

  &:hover {
    background: rgba(255, 255, 255, 0.4);
  }

  &:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.7);
    outline-offset: 2px;
  }
}

/* ===== 禁用 ===== */
.senro-search--disabled {
  cursor: not-allowed;
  opacity: 0.6;

  .senro-search__input {
    pointer-events: none;
  }
}

/* ===== 尺寸：large 36px / default 30px（基线）/ small 24px ===== */
.senro-search--large {
  --senro-box: var(--size-36);
  --senro-expand: 320px;
  --senro-radius: var(--radius-md);
  --senro-fs: var(--fs-14);
  --senro-lh: var(--lh-22);
}

.senro-search--small {
  --senro-box: var(--size-24);
  --senro-expand: 240px;
  --senro-radius: var(--radius-xs);
  --senro-fs: var(--fs-12);
  --senro-lh: var(--lh-20);
}
</style>
