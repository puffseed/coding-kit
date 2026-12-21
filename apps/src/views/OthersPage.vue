<!-- 业务说明：视觉组件预览路由页 · 组合交互（路由 /component/others/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import OthersSections from './previews/Others.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/others"
  >
    <OthersSections />
  </PreviewLayout>
</template>
