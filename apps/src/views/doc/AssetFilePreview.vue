<!--
  业务说明：开发规则 / 开发工具 · 非 md 资产预览
  - css：用途说明 + CodeBlock 只读源码
-->
<script setup lang="ts">
import { computed } from 'vue'
import CodeBlock from '@coding-ui/Datas/CodeBlock/index.vue'
import type { HelpDocMeta } from '@/docs'

const props = defineProps<{
  doc: HelpDocMeta
}>()

const format = computed(() => props.doc.format || 'css')
const purpose = computed(() => props.doc.purpose || props.doc.summary || '')
const codeTitle = computed(() => `${props.doc.title}.${format.value}`)
</script>

<template>
  <article class="asset-preview">
    <header class="asset-preview__hero">
      <h1 class="asset-preview__title">{{ doc.title }}</h1>
      <p v-if="purpose" class="asset-preview__purpose">{{ purpose }}</p>
      <p class="asset-preview__meta">
        <span class="asset-preview__badge">{{ format.toUpperCase() }}</span>
        <span>{{ doc.key }}</span>
      </p>
    </header>

    <SeedCodeBlock
      class="asset-preview__code"
      :model-value="doc.content"
      :title="codeTitle"
      language="css"
      mode="preview"
      readonly
      :min-rows="8"
      :max-rows="0"
    />
  </article>
</template>

<style lang="scss" scoped>
.asset-preview {
  flex: 1;
  min-width: 0;
  /* 无右侧目录时加宽，避免代码块被空栏挤压 */
  max-width: min(1100px, 100%);
  margin: 0;
  padding: var(--size-32) var(--size-40) var(--size-48);
  box-sizing: border-box;
}

.asset-preview__hero {
  margin-bottom: var(--size-24);
}

.asset-preview__title {
  margin: 0 0 var(--size-8);
  color: var(--title);
  font-size: 28px;
  line-height: 1.3;
}

.asset-preview__purpose {
  margin: 0 0 var(--size-10);
  color: var(--main-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
}

.asset-preview__meta {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  margin: 0;
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

.asset-preview__badge {
  display: inline-flex;
  align-items: center;
  height: var(--size-20);
  padding: 0 var(--size-8);
  border-radius: var(--radius-pill);
  background: var(--primary-bg);
  color: var(--primary);
  font-weight: 600;
}

.asset-preview__code {
  width: 100%;
}
</style>
