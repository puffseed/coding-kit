<!--
  业务说明：帮助文档「同类别上一篇 / 下一篇」切换条
  - 位于文档正文之后（正文宽度对齐），切换范围限定当前文档所属分类内的相邻文档
  - 左右两卡：切换图标 + 文档名称；对应位置无相邻文档时不渲染该卡
-->
<template>
  <nav v-if="prev || next" class="help-pager" aria-label="上一篇 / 下一篇文档切换">
    <button
      v-if="prev"
      type="button"
      class="help-pager__card"
      @click="emit('select', prev.key)"
    >
      <span class="help-pager__label">
        <AppIcon name="arrowLeft" :size="14" :stroke-width="2" class="help-pager__icon" />
        上一篇
      </span>
      <span class="help-pager__doc-title">{{ prev.title }}</span>
    </button>
    <span v-else class="help-pager__card help-pager__card--ghost" aria-hidden="true" />

    <button
      v-if="next"
      type="button"
      class="help-pager__card help-pager__card--next"
      @click="emit('select', next.key)"
    >
      <span class="help-pager__label">
        下一篇
        <AppIcon name="arrowRight" :size="14" :stroke-width="2" class="help-pager__icon" />
      </span>
      <span class="help-pager__doc-title">{{ next.title }}</span>
    </button>
    <span v-else class="help-pager__card help-pager__card--ghost" aria-hidden="true" />
  </nav>
</template>

<script setup lang="ts">
import AppIcon from '@/components/AppIcon.vue'

import type { HelpDocMeta } from '@/docs'

defineProps<{
  /** 上一篇（同类别内前一篇；分类首篇为空） */
  prev?: HelpDocMeta
  /** 下一篇（同类别内后一篇；分类末篇为空） */
  next?: HelpDocMeta
}>()

const emit = defineEmits<{
  /** 切换至相邻文档 */
  (e: 'select', key: string): void
}>()
</script>

<style lang="scss" scoped>
.help-pager {
  display: flex;
  gap: var(--size-16);
  margin-top: var(--size-32);
}

.help-pager__card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--size-4);
  padding: var(--size-12) var(--size-16);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: transparent;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color var(--dur-fast) ease, background var(--dur-fast) ease;

  &--next {
    text-align: right;
    align-items: flex-end;
  }

  &--ghost {
    visibility: hidden;
    pointer-events: none;
  }

  &:not(&--ghost):hover {
    border-color: var(--primary-border);
    background: var(--primary-bg);
  }
}

.help-pager__label {
  display: inline-flex;
  align-items: center;
  gap: var(--size-6);
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

.help-pager__icon {
  color: var(--primary);
}

.help-pager__doc-title {
  color: var(--primary);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
