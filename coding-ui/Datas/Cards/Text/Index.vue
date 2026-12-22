<!--
  业务说明：Cards · Text · index（序号 + 文字：渐变描边序号 + 标题 + 描述；参考使用流程三步卡）
  - 序号：#index 插槽优先，缺省 index 文案（如「01」）
  - 悬停：上浮 + 主色描边
-->
<script setup lang="ts">
defineOptions({ name: 'CardsTextIndex' })

withDefaults(
  defineProps<{
    title?: string
    description?: string
    /** 序号文案（如「01」；#index 插槽优先） */
    index?: string
  }>(),
  { title: '', description: '', index: '' },
)
</script>

<template>
  <div class="senro-cards-text-index">
    <span class="senro-cards-text-index__num" aria-hidden="true">
      <slot name="index">{{ index }}</slot>
    </span>
    <h3 class="senro-cards-text-index__title">
      <slot name="title">{{ title }}</slot>
    </h3>
    <p class="senro-cards-text-index__desc">
      <slot>{{ description }}</slot>
    </p>
  </div>
</template>

<style lang="scss" scoped src="./Index.scss"></style>
