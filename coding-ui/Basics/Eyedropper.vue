<!--
  业务说明：coding-ui · 全局【吸管】小图标组件
  - 用途：屏幕取色入口（EyeDropper API）；不支持时点击无色值回抛
  - 尺寸两档：default 30×30（默认）/ small 24×24
  - 交互：默认边框线 + 主要文字色；悬停边框与文字接入外观色（--primary）
  - 能力：Tooltip 提示、禁用态；取色成功派发 pick(hex)
  - 约定：具体写回色板由业务侧 @pick 接管；样式走站点 Token

  ========== 使用示例 ==========
  <Eyedropper @pick="applyHex" />
  <Eyedropper size="small" label="屏幕取色" :disabled="locked" @pick="onPick" />
-->
<script setup lang="ts">
defineOptions({ name: 'Eyedropper' })

/** 尺寸：default 30×30 / small 24×24 */
export type EyedropperSize = 'default' | 'small'

const props = withDefaults(
  defineProps<{
    /** 尺寸：default 30×30 / small 24×24 */
    size?: EyedropperSize
    /** 无障碍 / 悬停提示 */
    label?: string
    /** 禁用 */
    disabled?: boolean
  }>(),
  {
    size: 'default',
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
    :class="[`senro-eyedropper--${size}`, { 'senro-eyedropper--disabled': disabled }]"
    :aria-label="label"
    :disabled="disabled"
    @click="onClick"
  >
    <!-- Tooltip 置于按钮内包裹图形：根元素保持为按钮，attrs 透传行为不变 -->
    <Tooltip :content="label" placement="top">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M15.75 3.75 20.25 8.25 8.25 20.25H3.75v-4.5l12-12zM12.75 6.75l4.5 4.5"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </Tooltip>
  </button>
</template>

<style lang="scss" scoped>
.senro-eyedropper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
  width: var(--size-30);
  height: var(--size-30);
  padding: 0;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--main-text);
  cursor: pointer;
  transition: color var(--dur-fast) ease, border-color var(--dur-fast) ease;

  :deep(.senro-tooltip__wrapper) {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  svg {
    display: block;
    width: var(--size-16);
    height: var(--size-16);
  }

  &:hover:not(:disabled) {
    color: var(--primary);
    border-color: var(--primary);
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

.senro-eyedropper--small {
  width: var(--size-24);
  height: var(--size-24);

  svg {
    width: var(--size-14);
    height: var(--size-14);
  }
}
</style>
