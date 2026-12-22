<!-- 业务说明：视觉组件预览路由页 · 模型组件（路由 /component/large-model/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import LargeModelSections from './previews/LargeModel.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/large-model"
  >
    <LargeModelSections />
  </PreviewLayout>
</template>
