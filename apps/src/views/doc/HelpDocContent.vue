<!--
  业务说明：帮助文档中间内容区
  - md 渲染正文（v-html，渲染结果由 utils/markdown.ts 产出，标题携带锚点 id）
  - 站内文档链（data-help-doc）点击拦截 → 上抛 select-doc，避免 #/help?doc= 仅改 hash 不跳转
  - md-* 排版样式集中在本组件（:deep 穿透 v-html 内容）
-->
<template>
  <main class="help-doc">
    <div class="help-doc__inner">
      <article
        v-if="doc"
        class="help-doc__article"
        v-html="content"
        @click="onArticleClick"
      />
      <SeedEmpty v-else description="未找到该文档" />
      <!-- 正文之后插槽：上一篇 / 下一篇切换条等页级业务 -->
      <slot />
    </div>
  </main>
</template>

<script setup lang="ts">
import type { HelpDocMeta } from '@/docs'

defineProps<{
  /** 当前文档元信息（空 = 未命中，渲染缺省态） */
  doc: HelpDocMeta | undefined
  /** md 渲染结果 html（编排层经 renderMarkdown 产出） */
  content: string
}>()

const emit = defineEmits<{
  /** 正文内站内文档链跳转（与侧栏 / 上下篇同一入口） */
  'select-doc': [key: string]
}>()

/** 拦截 data-help-doc 链接：走 selectDoc，兼容 history / hash 两种路由 */
function onArticleClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = event.target
  if (!(target instanceof Element)) return
  const link = target.closest('a[data-help-doc]')
  if (!(link instanceof HTMLAnchorElement)) return
  const key = link.getAttribute('data-help-doc')?.trim()
  if (!key) return
  event.preventDefault()
  emit('select-doc', key)
}
</script>

<style lang="scss" scoped>
.help-doc {
  flex: 1;
  min-width: 0;
  padding: var(--size-32) var(--size-40);
  /* 底部滚动余量（挪到容器）：保证末节标题点击锚点后也能置顶显示，且不把尾部切换条推离正文 */
  padding-bottom: 40vh;
}

/* 正文宽度容器：正文与尾部插槽（切换条）共用居中列 */
.help-doc__inner {
  max-width: 780px;
  margin-inline: auto;
}

/* ===== md 渲染排版（md-* 由 utils/markdown.ts 输出） ===== */
.help-doc__article {
  :deep(.md-h) {
    margin: 1.8em 0 0.9em;
    color: var(--title);
    font-weight: bold;
    line-height: 1.4;
    /* 锚点跳转预留顶距 */
    scroll-margin-top: 72px;
  }

  /* 文档 h1 → 页面大标题（对齐 VitePress 内容标题形态） */
  :deep(.md-h--1) {
    margin-top: 0;
    padding-bottom: var(--size-12);
    font-size: var(--fs-28, 28px);
  }

  :deep(.md-h--2) {
    font-size: var(--fs-20, 20px);
    padding-bottom: var(--size-8);
    border-bottom: var(--solid);
  }

  :deep(.md-h--3) {
    font-size: var(--fs-16);
  }

  :deep(.md-h--4) {
    font-size: var(--fs-14);
  }

  :deep(.md-p) {
    margin: 0 0 1em;
    font-size: var(--fs-14);
    line-height: 1.8;
  }

  :deep(.md-list) {
    margin: 0 0 1em;
    padding-left: 1.6em;

    li {
      margin-bottom: 0.4em;
      font-size: var(--fs-14);
      line-height: 1.8;
    }
  }

  /* 版本日志类型语义色标签行（markdown.ts 扩展语法：- [新增] 文案 → 语义标签 + 文本） */
  :deep(.md-change) {
    display: flex;
    align-items: flex-start;
    gap: var(--size-8);
  }

  :deep(.md-change__tag) {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    /* 标签行高与文本 1.8 行距对齐，避免首行错位 */
    margin-top: 0.32em;
    padding: 0 var(--size-6);
    border-radius: var(--radius-sm);
    font-size: var(--fs-12);
    line-height: 20px;
    font-weight: 500;
    white-space: nowrap;
  }

  /* 语义色调（新增=成功 / 修复=错误 / 优化=警告 / 其他=信息；:deep 选择器不可带后缀，修饰类平铺） */
  :deep(.md-change__tag--success) {
    background: var(--success-bg);
    color: var(--success);
  }

  :deep(.md-change__tag--error) {
    background: var(--error-bg);
    color: var(--error);
  }

  :deep(.md-change__tag--warning) {
    background: var(--warning-bg);
    color: var(--warning);
  }

  :deep(.md-change__tag--info) {
    background: var(--info-bg);
    color: var(--info);
  }

  :deep(.md-change__body) {
    flex: 1;
    min-width: 0;
  }

  :deep(.md-quote) {
    margin: 0 0 1em;
    padding: var(--size-10) var(--size-16);
    border-left: 3px solid var(--primary-border);
    border-radius: var(--radius-sm);
    background: var(--fill);
    color: var(--secondary-text);
    font-size: var(--fs-14);
    line-height: 1.8;
  }

  :deep(.md-code) {
    padding: 2px 6px;
    border-radius: var(--radius-sm);
    background: var(--fill);
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 0.9em;
  }

  :deep(.md-pre) {
    margin: 0 0 1em;
    padding: var(--size-12) var(--size-16);
    border-radius: var(--radius-sm);
    background: var(--fill);
    overflow-x: auto;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: var(--fs-14);
    line-height: 1.6;
  }

  :deep(.md-link) {
    color: var(--primary);
    text-decoration: none;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }

  :deep(.md-link--help) {
    border-bottom: 1px solid color-mix(in srgb, var(--primary) 35%, transparent);
  }

  :deep(.md-hr) {
    margin: 1.6em 0;
    border: none;
    border-top: var(--solid);
  }

  :deep(.md-figure) {
    margin: 0 0 1em;
  }

  :deep(.md-img) {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: var(--radius-sm);
    border: var(--solid);
  }

  :deep(.md-img-pending) {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--size-6);
    min-height: 120px;
    padding: var(--size-16);
    border: 1px dashed var(--border);
    border-radius: var(--radius-sm);
    background: var(--fill);
    color: var(--secondary-text);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    text-align: center;
  }

  :deep(.md-table-wrap) {
    margin: 0 0 1em;
    overflow-x: auto;
  }

  :deep(.md-table) {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-14);
    line-height: 1.6;

    th,
    td {
      padding: var(--size-8) var(--size-12);
      border: var(--border-1) solid var(--border);
      text-align: left;
    }

    th {
      background: var(--fill);
      color: var(--title);
      font-weight: bold;
    }
  }
}

/* 窄视口：目录栏隐藏后收回预留宽度；内容区收窄边距 */
@media (max-width: 1080px) {
  .help-doc {
    padding-right: var(--size-40);
  }
}

@media (max-width: 768px) {
  .help-doc {
    padding: var(--size-16);
    padding-bottom: 40vh;
  }
}
</style>
