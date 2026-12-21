<!-- 业务说明：视觉组件预览路由页 · 过渡动画（路由 /component/animation/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import AnimationSections from './previews/Animation.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/animation"
  >
    <AnimationSections />
  </PreviewLayout>
</template>
