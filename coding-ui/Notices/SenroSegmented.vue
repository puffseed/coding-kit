<!--
  业务说明：全局【分段导航】组件（coding-ui，分类 / 导航胶囊组）
  - Apple 同款胶囊分段控件：浅灰轨道 + 选中项白色胶囊浮起（投影 + 加粗）
  - 选项支持副文案（sub，如容错率的「7%」，随主文案同色缩排展示）
  - role="radiogroup" / radio + aria-checked，键盘与读卡器友好

  ========== 使用示例 ==========
  <SenroSegmented
    v-model="moduleStyle"
    :options="[
      { value: 'square', label: '矩形' },
      { value: 'random', label: '随机' },
    ]"
    aria-label="信息点样式"
  />
  <SenroSegmented v-model="level" :options="[{ value: 'L', label: 'L', sub: '7%' }]" aria-label="容错率" />
-->
<script setup lang="ts" generic="T extends string">
import { computed } from 'vue'

defineOptions({ name: 'SenroSegmented' })

const props = withDefaults(
  defineProps<{
    /** 绑定值（当前选中项的 value） */
    modelValue: T
    /** 选项列表：value 唯一标识 / label 主文案 / sub 副文案（可选）/ dot 主文案右侧 6×6 小圆点标记（可选） */
    options: { value: T; label: string; sub?: string; dot?: boolean }[]
    /** 无障碍标签 */
    ariaLabel?: string
    /** 整组禁用 */
    disabled?: boolean
  }>(),
  {
    ariaLabel: '分段选择',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: T): void
  (e: 'change', value: T): void
}>()

const current = computed(() => props.modelValue)

/** 切换选中项（禁用时拦截） */
function select(value: T) {
  if (props.disabled || value === current.value) return
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<template>
  <div class="senro-segmented" role="radiogroup" :aria-label="ariaLabel" :aria-disabled="disabled || undefined">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="senro-segmented__item"
      :class="{ 'senro-segmented__item--active': opt.value === current }"
      role="radio"
      :aria-checked="opt.value === current"
      :disabled="disabled"
      @click="select(opt.value)"
    >
      {{ opt.label }}
      <i v-if="opt.dot" class="senro-segmented__dot" aria-hidden="true" />
      <em v-if="opt.sub" class="senro-segmented__sub">{{ opt.sub }}</em>
    </button>
  </div>
</template>

<style lang="scss" scoped>
/* 浅灰轨道（宽度自适应内容：在纵向 flex 字段容器中不被 stretch 拉伸为通栏） */
.senro-segmented {
  display: inline-flex;
  align-self: flex-start;
  width: fit-content;
  gap: var(--size-4);
  padding: var(--size-4);
  border-radius: var(--radius-md);
  background: var(--fill);
}

/* 选项 */
.senro-segmented__item {
  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  padding: 0 var(--size-12);
  height: var(--size-30);
  border: none;
  border-radius: calc(var(--radius-md) - 2px);
  background: transparent;
  color: var(--secondary-text);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease, box-shadow var(--dur-fast) ease;

  /* 副文案（随主文案展示，如百分比） */
  .senro-segmented__sub {
    font-style: normal;
    font-size: var(--fs-12);
  }

  /* 主文案右侧小圆点标记（6×6）：默认灰色，仅选中项显示主题色 */
  .senro-segmented__dot {
    width: var(--size-6);
    height: var(--size-6);
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--border);
    transition: background var(--dur-fast) ease;
  }

  &--active .senro-segmented__dot {
    background: var(--primary);
  }

  &:hover:not(:disabled) {
    color: var(--main-text);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  /* 选中：白色胶囊浮起 */
  &--active {
    background: var(--surface);
    color: var(--title);
    font-weight: 600;
    box-shadow: var(--shadow-sm);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--border-1);
  }
}
</style>
