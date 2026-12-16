<!--
  业务说明：coding-ui · 概念元素【背景纹】（可选装饰）
  - 细密方格网格 + 可选顶部椭圆径向渐隐（首页同款）
  - 绝对铺满父级（父级需 position: relative）；pointer-events: none
  - 不承载业务语义；跨项目可按需引入

  ========== 使用示例 ==========
  <div class="page" style="position: relative">
    <SeedBackground />
    <main>…</main>
  </div>
  <SeedBackground :opacity="0.4" :masked="false" />
-->
<script setup lang="ts">
defineOptions({ name: 'SeedBackground' })

withDefaults(
  defineProps<{
    /** 网格不透明度（0–1） */
    opacity?: number
    /** 顶部径向渐隐遮罩（首页默认开） */
    masked?: boolean
  }>(),
  {
    opacity: 0.5,
    masked: true,
  },
)
</script>

<template>
  <div
    class="senro-background"
    :class="{ 'senro-background--masked': masked }"
    :style="{ opacity }"
    aria-hidden="true"
  />
</template>

<style lang="scss" scoped src="./index.scss"></style>
