<!-- 业务说明：视觉组件预览路由页 · 基础元素（路由 /component/basics/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import BasicsSections from './previews/Basics.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/basics"
  >
    <BasicsSections />
  </PreviewLayout>
</template>
