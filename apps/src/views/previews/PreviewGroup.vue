<!--
  业务说明：预览区内按能力拆分的子模块（三级标题 + 说明 + 示例行）
  - 标题形态：精美套件 exquisite · 三级 · 居左；label 文案原样保留
  - 传入 code 时：示例行包入 PreviewDemo（悬停「显示代码」· 展开 Tag 描述 + CodeBlock）
-->
<script setup lang="ts">
import { computed, inject, ref, type Ref } from 'vue'
import SectionTitle from '@coding-ui/Basics/SectionTitle/index.vue'
import PreviewDemo from './PreviewDemo.vue'
import { slugifyHeading } from '@/utils/markdown'

const props = withDefaults(
  defineProps<{
    /** 子模块标题，如「basic 基础（默认）」 */
    label: string
    /** 可选补充说明 */
    desc?: string
    /** 示例模板源码；有值则启用代码预览壳（展示时自动包 <template>） */
    code?: string
    /** 显式 script setup 正文；有值时优先于自动推断 */
    codeScript?: string
    /** CodeBlock 语言 */
    language?: string
    /** CodeBlock 标题 */
    codeTitle?: string
    /** 展开区属性 Tag */
    codeTags?: string[]
    /** 展开区描述（接在 Tag 句式后，或整段） */
    codeDesc?: string
  }>(),
  {
    codeScript: '',
    language: 'vue',
    codeTitle: '示例',
    codeTags: () => [],
    codeDesc: '',
  },
)

/** 所属分节锚点 id（PreviewSection provide；无分节上下文为空） */
const ownerSection = inject<Ref<string>>('cp-section-id', ref(''))

/** 组级锚点 id：分节 id + 组标题 slug，保证跨分节唯一 */
const groupId = computed(() => {
  const section = ownerSection.value || 'group'
  return `${section}--${slugifyHeading(props.label) || 'item'}`
})
</script>

<template>
  <div :id="groupId" class="cp-group">
    <div class="cp-group__head">
      <seed-section-title type="exquisite" :level="3" align="left" :title="label" :spacing="false" />
      <p v-if="desc" class="cp-group__desc">{{ desc }}</p>
    </div>
    <PreviewDemo
      v-if="code"
      class="cp-group__demo"
      :code="code"
      :code-script="codeScript"
      :language="language"
      :title="codeTitle"
      :code-tags="codeTags"
      :code-desc="codeDesc"
    >
      <slot />
    </PreviewDemo>
    <div v-else class="cp-group__body">
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cp-group {
  flex: 1 1 100%;
  width: 100%;
  min-width: 0;
  padding: 14px 0 6px;
  border-top: 1px dashed var(--separator, var(--border));
  /* 页内锚点滚动定位：目标组贴顶后预留 12px 顶部边距 */
  scroll-margin-top: 12px;

  &:first-child {
    border-top: 0;
    padding-top: 0;
  }

  &__head {
    margin-bottom: 12px;
  }

  &__desc {
    margin: 6px 0 0;
    font-size: var(--fs-12, 12px);
    line-height: var(--lh-20, 20px);
    color: var(--secondary-text, var(--muted));
  }

  &__demo {
    margin-top: 2px;
  }

  &__body {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
  }
}
</style>
