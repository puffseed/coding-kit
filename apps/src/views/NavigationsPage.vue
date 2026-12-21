<!-- 业务说明：视觉组件预览路由页 · 导航（路由 /component/navigations/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import NavigationsSections from './previews/Navigations.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/navigations"
  >
    <NavigationsSections />
  </PreviewLayout>
</template>
