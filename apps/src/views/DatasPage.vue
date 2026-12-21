<!-- 业务说明：视觉组件预览路由页 · 数据展示（路由 /component/datas/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import DatasSections from './previews/Datas.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/datas"
  >
    <DatasSections />
  </PreviewLayout>
</template>
