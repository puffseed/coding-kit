<!--
  业务说明：全局【消息提示】组件（coding-ui，页内静态 Alert 条）
  - 用途：表单校验 / 操作结果 / 状态说明等就地消息提示，四类语义：成功 / 信息 / 警告 / 错误
  - 样式：左侧 4px 语义色描边 + 语义色浅底 + 语义色图标与文字，
    颜色全部走 WebVariable 功能色 Token（--primary / --success / --warning / --error
    及其 -bg / -border / -active 档位），浅 / 深色外观自动适配
  - 交互：悬浮时底色加深一档并轻微放大（对应参考样式 hover:bg-*-200 / hover:scale-105）；
    closable 开启右侧关闭区域——缺省渲染关闭 X 图标，传 close-label 渲染文字关闭按钮，
    关闭后组件淡出隐藏并派发 close（组件内部自持显隐，需要重新显示请外层 v-if 控制）

  ========== 使用示例 ==========
  （全局已注册，nuxt.config components · coding-ui pathPrefix: false，无需 import；
    示例与说明仅以文字呈现——HTML 注释不可嵌套，禁止在注释内再写注释标记）
  基础用法：
  <SenroMessageAlert type="success" message="保存成功，everything went smoothly!" />
  <SenroMessageAlert type="info" message="这是一条信息提示" />
  <SenroMessageAlert type="warning" message="下一步操作请谨慎确认" />
  <SenroMessageAlert type="error" message="操作失败，请稍后重试" />
  （自定义内容：默认插槽优先于 message）
  <SenroMessageAlert type="error">
    提交失败：<a href="#">查看详情</a>
  </SenroMessageAlert>
  （自定义关闭按钮——文字按钮替代 X 图标）
  <SenroMessageAlert type="warning" message="库存不足，请及时补货" closable close-label="知道了" @close="onAlertClose" />
  （带关闭图标（X）+ 富文本内容）
  <SenroMessageAlert type="info" closable>
    回收站内容保留 <strong>{{ retentionDays }}</strong> 天，到期自动彻底删除
  </SenroMessageAlert>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroMessageAlert' })

import { computed, ref } from 'vue'

export type MessageAlertType = 'success' | 'info' | 'warning' | 'error'

const props = withDefaults(
  defineProps<{
    /** 语义类型：success 成功 / info 信息 / warning 警告 / error 错误 */
    type?: MessageAlertType
    /** 提示文案（默认插槽存在时忽略） */
    message?: string
    /** 是否可关闭（显示右侧关闭区域） */
    closable?: boolean
    /** 自定义关闭按钮文案（传入后以文字按钮替代关闭 X 图标） */
    closeLabel?: string
    /** 无障碍标签（缺省回退文案） */
    ariaLabel?: string
  }>(),
  {
    type: 'info',
    message: '',
    closable: false,
    closeLabel: '',
    ariaLabel: '',
  },
)

const emit = defineEmits<{
  /** 点击关闭（组件自行隐藏） */
  close: []
}>()

defineSlots<{
  /** 自定义提示内容（覆盖 message） */
  default?: () => unknown
}>()

/** 内部自持显隐：关闭后淡出隐藏，需重新显示请外层 v-if 重建 */
const visible = ref(true)

function onClose() {
  visible.value = false
  emit('close')
}

/** 类型 → Token 色系名 + 语义图标（描边风格，viewBox 0 0 24 24） */
const TYPE_PRESETS: Record<MessageAlertType, { tone: string; icon: string }> = {
  success: {
    tone: 'success',
    icon: 'M13 16h-1v-4h1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9 12.5l2 2 4-4.5',
  },
  info: {
    tone: 'primary',
    icon: 'M13 16h-1v-4h1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  warning: {
    tone: 'warning',
    icon: 'M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  },
  error: {
    tone: 'error',
    icon: 'M13 16h-1v-4h1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0zM10 10l4 4m0-4-4 4',
  },
}

const preset = computed(() => TYPE_PRESETS[props.type])
</script>

<template>
  <Transition name="senro-message-alert-fade">
    <!-- 区块说明：消息提示条（role=alert 供读屏播报） -->
    <div
      v-if="visible"
      class="senro-message-alert"
      :class="`senro-message-alert--${preset.tone}`"
      role="alert"
      :aria-label="ariaLabel || message || '消息提示'"
    >
      <svg
        class="senro-message-alert__icon"
        stroke="currentColor"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          :d="preset.icon"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
      </svg>
      <p class="senro-message-alert__text">
        <slot>{{ message }}</slot>
      </p>

      <!-- 关闭区域：closeLabel 文字按钮 / 缺省 X 图标 -->
      <div v-if="closable" class="senro-message-alert__close">
        <button v-if="closeLabel" type="button" class="senro-message-alert__close-text" @click="onClose">
          {{ closeLabel }}
        </button>
        <SenroCloseIcon
          v-else
          class="senro-message-alert__close-icon"
          :size="16"
          label="关闭提示"
          :tooltip="false"
          @click="onClose"
        />
      </div>
    </div>
  </Transition>
</template>

<style lang="scss" scoped>
/* 四类语义 → Token 色系：底色 / 描边色 / 图标色由类型类承载 */
.senro-message-alert {
  --senro-msg-bg: var(--info-bg);
  --senro-msg-border: var(--info-border);
  --senro-msg-color: var(--info-active);
  /* 图标走语义主色亮档（对应参考 text-*-600） */
  --senro-msg-icon: var(--info);

  display: flex;
  align-items: center;
  padding: var(--size-8) var(--size-12);
  border-left: var(--size-4) solid var(--senro-msg-border);
  border-radius: var(--radius-sm);
  background: var(--senro-msg-bg);
  color: var(--senro-msg-color);
  transition:
    background var(--dur-base) var(--ease-apple),
    transform var(--dur-base) var(--ease-apple),
    box-shadow var(--dur-base) var(--ease-apple);

  &:hover {
    /* 悬浮：底色向语义色加深一档（对应参考 bg-*-200）+ 轻微放大 */
    background: color-mix(in srgb, var(--senro-msg-bg) 86%, var(--senro-msg-color));
    transform: scale(1.02);
  }

  &.senro-message-alert--primary {
    --senro-msg-bg: var(--primary-bg);
    --senro-msg-border: var(--primary-border);
    --senro-msg-color: var(--primary-active);
    --senro-msg-icon: var(--primary);
  }

  &.senro-message-alert--success {
    --senro-msg-bg: var(--success-bg);
    --senro-msg-border: var(--success-border);
    --senro-msg-color: var(--success-active);
    --senro-msg-icon: var(--success);
  }

  &.senro-message-alert--warning {
    --senro-msg-bg: var(--warning-bg);
    --senro-msg-border: var(--warning-border);
    --senro-msg-color: var(--warning-active);
    --senro-msg-icon: var(--warning);
  }

  &.senro-message-alert--error {
    --senro-msg-bg: var(--error-bg);
    --senro-msg-border: var(--error-border);
    --senro-msg-color: var(--error-active);
    --senro-msg-icon: var(--error);
  }
}

.senro-message-alert__icon {
  flex-shrink: 0;
  width: var(--size-20);
  height: var(--size-20);
  margin-right: var(--size-8);
  color: var(--senro-msg-icon);
}

.senro-message-alert__text {
  flex: 1;
  min-width: 0;
  margin: 0;
  /* 字号统一 12px（可经 --fs-message 注入覆盖） */
  font-size: var(--fs-message, var(--fs-12));
  line-height: var(--lh-18);
  word-break: break-word;
}

/* 关闭区域：文字按钮 / X 图标两态，均随语义色 */
.senro-message-alert__close {
  flex-shrink: 0;
  margin-left: var(--size-8);
  display: flex;
  align-items: center;
}

.senro-message-alert__close-text {
  padding: 0;
  border: none;
  background: none;
  color: var(--senro-msg-icon);
  font-size: var(--fs-12);
  font-weight: 600;
  line-height: var(--lh-20);
  cursor: pointer;
  transition: opacity var(--dur-fast) var(--ease-apple);

  &:hover {
    opacity: 0.72;
  }
}

.senro-message-alert__close-icon {
  cursor: pointer;
  color: var(--senro-msg-icon);
  transition: opacity var(--dur-fast) var(--ease-apple);

  &:hover {
    opacity: 0.72;
  }
}

/* 关闭淡出过渡 */
.senro-message-alert-fade-leave-active {
  transition: opacity var(--dur-fast) var(--ease-apple);
}

.senro-message-alert-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .senro-message-alert {
    transition: none;

    &:hover {
      transform: none;
    }
  }
}

/* 深色外观：激活档在深底上对比不足，回退语义主色亮档 */
:global([data-theme='dark']) .senro-message-alert {
  --senro-msg-color: var(--info);

  &.senro-message-alert--primary {
    --senro-msg-color: var(--primary);
  }

  &.senro-message-alert--success {
    --senro-msg-color: var(--success);
  }

  &.senro-message-alert--warning {
    --senro-msg-color: var(--warning);
  }

  &.senro-message-alert--error {
    --senro-msg-color: var(--error);
  }
}
</style>
