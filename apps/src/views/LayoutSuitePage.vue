<!-- 业务说明：视觉组件预览路由页 · 布局套件（路由 /component/layoutsuite/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import LayoutSuiteSections from './previews/LayoutSuite.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/layoutsuite"
  >
    <LayoutSuiteSections />
  </PreviewLayout>
</template>
