<script setup lang="ts">
import Empty from '@coding-ui/Datas/Empty/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

const filePreviewEmptyCode = `<seed-file-pre src="https://example.com/demo.pdf" />
<!-- 预览仓仅展示空态约定；业务传入可访问 HTTPS src -->
<seed-empty description="请在业务中传入可访问的 src 预览 PDF / Office / 音视频等" />`
</script>

<template>
  <div>
    <PreviewSection
      title="FilePre-文件预览"
      desc="统一文件预览入口，覆盖 PDF / Office / 图片 / 音视频 / 字体 / 文本 / Markdown / HTML。公网附件需可访问的 HTTPS 地址；此处仅展示空态约定，真实预览请在业务中传入 src。"
    >
      <PreviewGroup
        label="空态约定"
        desc="无合法 src 时的占位提示；业务侧传入可访问地址后挂载真实预览。"
        code-title="FilePre"
        :code="filePreviewEmptyCode"
        :code-tags="['src']"
        code-desc="属性来传入可预览的文件地址。"
      >
        <seed-empty description="请在业务中传入可访问的 src 预览 PDF / Office / 音视频等" />
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>
