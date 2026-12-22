<!--
  业务说明：Cards · Text · icon（图标 + 文字：渐变图标芯片 + 标题 + 描述；参考应用特性矩阵）
  - 图标：#icon 插槽优先（内联 SVG / 任意节点），其次 icon（阿里 iconfont 类名）；两者皆缺省不渲染图标芯片
  - 悬停：上浮 + 主色描边 + 顶部渐变描线
-->
<script setup lang="ts">
defineOptions({ name: 'CardsTextIcon' })

withDefaults(
  defineProps<{
    title?: string
    description?: string
    /** 阿里 iconfont 类名（#icon 插槽优先） */
    icon?: string
  }>(),
  { title: '', description: '', icon: '' },
)
</script>

<template>
  <div class="senro-cards-text-icon">
    <span v-if="$slots.icon || icon" class="senro-cards-text-icon__chip" aria-hidden="true">
      <slot name="icon">
        <i class="iconfont senro-cards-text-icon__font" :class="icon" />
      </slot>
    </span>
    <h3 class="senro-cards-text-icon__title">
      <slot name="title">{{ title }}</slot>
    </h3>
    <p class="senro-cards-text-icon__desc">
      <slot>{{ description }}</slot>
    </p>
  </div>
</template>

<style lang="scss" scoped src="./Icon.scss"></style>
