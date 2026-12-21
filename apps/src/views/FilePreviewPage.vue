<!-- 业务说明：视觉组件预览路由页 · 文件预览（路由 /component/file-preview/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import FilePreviewSections from './previews/FilePreview.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/file-preview"
  >
    <FilePreviewSections />
  </PreviewLayout>
</template>
