<!-- 业务说明：视觉组件预览路由页 · 概念元素（路由 /component/conceptual-ele/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import ConceptualEleSections from './previews/ConceptualEle.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/conceptual-ele"
  >
    <ConceptualEleSections />
  </PreviewLayout>
</template>
