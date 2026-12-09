<!--
  业务说明：coding-ui · 全局【吸管】小图标组件
  - 用途：屏幕取色入口（EyeDropper API）；不支持时点击无色值回抛
  - 尺寸口径对齐 CloseIcon：size = 按钮命中区边长；图形按命中区比例内缩，不单独传「线稿 px」
  - 能力：Tooltip 提示、禁用态；取色成功派发 pick(hex)
  - 约定：具体写回色板由业务侧 @pick 接管；样式走站点 Token

  ========== 使用示例 ==========
  <SenroEyedropper @pick="applyHex" />
  <SenroEyedropper :size="28" label="屏幕取色" :disabled="locked" @pick="onPick" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroEyedropper' })

import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 按钮命中区边长（px），与 CloseIcon 同口径 */
    size?: number
    /** 无障碍 / 悬停提示 */
    label?: string
    /** 禁用 */
    disabled?: boolean
  }>(),
  {
    size: 20,
    label: '屏幕取色',
    disabled: false,
  },
)

const emit = defineEmits<{
  /** 取色成功：sRGB 十六进制（如 #FF5959） */
  pick: [hex: string]
  /** 用户取消取色 */
  cancel: []
  /** 当前环境不支持 EyeDropper */
  unsupported: []
}>()

/** 按钮尺寸样式（以 CSS 变量承载，便于业务侧媒体查询覆盖） */
const iconStyle = computed(() => ({ '--senro-eyedropper-size': `${props.size}px` }))

/** 打开系统吸管；成功回抛 hex，取消 / 不支持走对应事件 */
async function onClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  event.stopPropagation()
  const EyeDropperCtor = (
    window as unknown as {
      EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> }
    }
  ).EyeDropper
  if (!EyeDropperCtor) {
    emit('unsupported')
    return
  }
  try {
    const result = await new EyeDropperCtor().open()
    emit('pick', result.sRGBHex)
  } catch {
    emit('cancel')
  }
}
</script>

<template>
  <button
    type="button"
    class="senro-eyedropper"
    :class="{ 'senro-eyedropper--disabled': disabled }"
    :style="iconStyle"
    :aria-label="label"
    :disabled="disabled"
    @click="onClick"
  >
    <!-- Tooltip 置于按钮内包裹图形：根元素保持为按钮，attrs 透传行为不变 -->
    <SenroTooltip :content="label" placement="top">
      <!-- puffseed：viewBox 24 对齐 CloseIcon；路径由 16 格等比放大 -->
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M15.75 3.75 20.25 8.25 8.25 20.25H3.75v-4.5l12-12zM12.75 6.75l4.5 4.5"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </SenroTooltip>
  </button>
</template>

<style lang="scss" scoped>
.senro-eyedropper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--senro-eyedropper-size, var(--size-20));
  height: var(--senro-eyedropper-size, var(--size-20));
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--secondary-text);
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-apple), color var(--dur-fast) var(--ease-apple);

  /* Tooltip 触发容器撑满按钮并居中：图形百分比尺寸以按钮为基准不变形 */
  :deep(.senro-tooltip__wrapper) {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  /* puffseed：与 CloseIcon 深色档「54% 内缩」同比例，保证命中区 / 线稿视觉一致 */
  svg {
    display: block;
    width: 54%;
    height: 54%;
  }

  &:hover:not(:disabled) {
    background: var(--hover);
    color: var(--title);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  &--disabled,
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>
