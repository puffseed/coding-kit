<!-- 业务说明：视觉组件预览路由页 · 反馈提示（路由 /component/notices/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import NoticesSections from './previews/Notices.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/notices"
  >
    <NoticesSections />
  </PreviewLayout>
</template>
