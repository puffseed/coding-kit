<!-- 业务说明：视觉组件预览路由页 · 表单录入（路由 /component/forms/:section?） -->
<script setup lang="ts">
import PreviewLayout from '@/layout/PreviewLayout.vue'
import FormsSections from './previews/Forms.vue'
</script>

<template>
  <PreviewLayout
    doc-key="components/forms"
  >
    <FormsSections />
  </PreviewLayout>
</template>
