<!--
  业务说明：文档路由页（/doc?doc=<key>）—— md 正文 / css 源码预览
  - 组件预览走独立路由页 /component/:category/:section?（views/ 下分类页）
-->
<template>
  <main ref="contentRef" class="help__body">
    <template v-if="isAssetSourcePreview">
      <div class="help__preview help__preview--asset">
        <AssetFilePreview v-if="currentDoc" :doc="currentDoc" />
        <HelpDocPager :prev="docSiblings.prev" :next="docSiblings.next" @select="selectDoc" />
      </div>
    </template>
    <template v-else>
      <HelpDocContent :doc="currentDoc" :content="renderedContent" @select-doc="selectDoc">
        <HelpDocPager :prev="docSiblings.prev" :next="docSiblings.next" @select="selectDoc" />
      </HelpDocContent>
    </template>
    <BackToTop :target="contentRef" :right="backToTopRight" />
  </main>

  <!-- 右侧「本页目录」：外壳 flex 行的独立右列（不随内容滚动） -->
  <HelpOutline
    v-if="showOutline"
    :items="outline"
    :active-id="activeAnchorId"
    @jump="scrollToAnchor"
    @wheel-passthrough="onOutlineWheelPassthrough"
  />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BackToTop from '@coding-ui/Others/BackToTop/index.vue'
import HelpDocContent from './doc/HelpDocContent.vue'
import HelpDocPager from './doc/HelpDocPager.vue'
import AssetFilePreview from './doc/AssetFilePreview.vue'
import HelpOutline from './HelpOutline.vue'
import { useHelpDoc } from '@/composables/useHelpDoc'
import { useDocOutline } from '@/composables/useDocOutline'

const { currentDoc, renderedContent, docSiblings, currentDocKey, selectDoc } = useHelpDoc()

/** css / js 等非 md 源码预览（无本页目录） */
const isAssetSourcePreview = computed(() => {
  const format = currentDoc.value?.format || 'md'
  return format !== 'md'
})

const contentRef = ref<HTMLElement | null>(null)
const isComponentPreview = ref(false)
const { outline, activeAnchorId, scrollToAnchor } = useDocOutline(currentDoc, contentRef, isComponentPreview)

/** 右侧本页目录：仅 md 正文；代码资产预览隐藏 */
const showOutline = computed(() => !isAssetSourcePreview.value && outline.value.length > 0)

/** 回到顶部按钮避让：有目录时让出右侧栏 */
const backToTopRight = computed(() => (showOutline.value ? '280px' : '40px'))

/** 目录自身无可滚内容时，把滚轮转交给中间栏 */
function onOutlineWheelPassthrough(deltaY: number) {
  contentRef.value?.scrollBy({ top: deltaY })
}

/** 切换文档回顶（大纲由 useDocOutline 内部刷新） */
watch(currentDocKey, () => {
  contentRef.value?.scrollTo({ top: 0, behavior: 'auto' })
})
</script>

<style lang="scss" scoped>
.help__body {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--surface);
}

.help__preview {
  box-sizing: border-box;
  max-width: 920px;

  &--asset {
    max-width: none;
  }

  :deep(.help-pager) {
    max-width: 920px;
    margin: 0 40px 80px;
  }
}
</style>
