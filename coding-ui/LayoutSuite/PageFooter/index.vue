<!--
  业务说明：coding-ui · 布局套件【PageFooter】页脚（高度 48px）
  - 版权信息（默认显示）：copyright 文案；仅版权时水平垂直居中
  - 备案信息（可选显示）：show-beian 开启后版权居左、备案居右；未传 beian 时用内置模拟备案号
  - 备案项支持纯文本或 { text, href }（href 新窗口打开）；#beian 插槽可完全自定义备案区
  - 约定：宽度 100%；plain 素净态去描边底色

  ========== 使用示例 ==========
  <SeedPageFooter />
  <SeedPageFooter show-beian />
  <SeedPageFooter copyright="© 2026 普菲森德 · AGENT-CODING-KIT" show-beian :beian="['京ICP备XXXXXXXX号-X']" />
-->
<script lang="ts">
/** 备案项：纯文本或带跳转链接 */
export interface PageFooterBeianItem {
  text: string
  href?: string
}
</script>

<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'SeedPageFooter' })

const props = withDefaults(
  defineProps<{
    /** 版权文案 */
    copyright?: string
    /** 是否显示备案信息（开启后版权居左、备案居右） */
    showBeian?: boolean
    /** 备案项清单；缺省用内置模拟备案号 */
    beian?: Array<string | PageFooterBeianItem>
  }>(),
  {
    copyright: '© 2026 普菲森德 · AGENT-CODING-KIT',
    showBeian: false,
    beian: () => [],
  },
)

/** 内置模拟备案号（业务传入 beian 时覆盖） */
const MOCK_BEIAN = ['京ICP备XXXXXXXX号-X', '粤公网安备XXXXXXXXXXXX号']

const beianItems = computed<PageFooterBeianItem[]>(() => {
  const list = props.beian.length ? props.beian : MOCK_BEIAN
  return list.map((item) => (typeof item === 'string' ? { text: item } : item))
})
</script>

<template>
  <footer class="senro-page-footer" :class="{ 'senro-page-footer--split': showBeian }">
    <p class="senro-page-footer__copyright">{{ copyright }}</p>

    <div v-if="showBeian" class="senro-page-footer__beian">
      <slot name="beian">
        <a
          v-for="item in beianItems"
          :key="item.text"
          class="senro-page-footer__beian-item"
          :href="item.href || 'javascript:void(0)'"
          :target="item.href ? '_blank' : undefined"
          :rel="item.href ? 'noopener noreferrer' : undefined"
        >
          {{ item.text }}
        </a>
      </slot>
    </div>
  </footer>
</template>

<style lang="scss" scoped src="./index.scss"></style>
