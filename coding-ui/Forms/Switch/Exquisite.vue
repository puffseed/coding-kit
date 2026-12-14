<!--
  业务说明：Switch · 精美套件（exquisite）
  - 开 = success 绿实色胶囊 + 纯白圆点滑块（无图标）；关 = 中性灰胶囊
  - 左侧状态小圆点（与开关左右间距各 12px，颜色随开 / 关联动）
-->
<script setup lang="ts">
defineOptions({ name: 'SwitchExquisite' })

import type { SwitchSize } from './types'

const model = defineModel<boolean>({ default: false })

withDefaults(
  defineProps<{
    size?: SwitchSize
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    size: 'default',
    disabled: false,
    ariaLabel: '',
  },
)

function handleChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked
}
</script>

<template>
  <label
    class="switch switch--exquisite"
    :class="[size === 'small' ? 'switch--small' : '', { 'switch--disabled': disabled }]"
  >
    <input
      type="checkbox"
      class="switch__input"
      :checked="model"
      :disabled="disabled"
      :aria-label="ariaLabel || undefined"
      @change="handleChange"
    />
    <span class="switch__dot" aria-hidden="true" />
    <div class="slider">
      <div class="circle" />
    </div>
  </label>
</template>

<style scoped src="./Exquisite.css"></style>
