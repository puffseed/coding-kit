<!--
  业务说明：coding-ui · 【Cards 卡片】目录入口
  - 类型 type：text 文字 · media 图文并茂（模板分目录 Text / Teletext，便于新增变体）
  - 文字变体：article / go → Cards/Text/*
  - 图文变体：flip → Cards/Teletext/*
  - 约定：样式走 Token；跳转 / 弹窗由 @action 接管

  ========== 使用示例 ==========
  <Cards type="text" variant="article" title="标题" description="摘要" date="2026-12-14" @action="go" />
  <Cards type="media" variant="flip" title="翻转卡片" description="简介" cover-image="..." action-label="查看" @action="open" />
-->
<script lang="ts">
/** 卡片大类 */
export type CardsType = 'text' | 'media'

/** 文字卡片变体 */
export type CardsTextVariant = 'article' | 'go'

/** 图文并茂变体 */
export type CardsMediaVariant = 'flip'

export type CardsVariant = CardsTextVariant | CardsMediaVariant
</script>

<script setup lang="ts">
defineOptions({ name: 'Cards' })

import { computed, type Component } from 'vue'
import CardsTextArticle from './Text/Article.vue'
import CardsTextGo from './Text/Go.vue'
import CardsTeletextFlip from './Teletext/Flip.vue'

const props = withDefaults(
  defineProps<{
    /** 大类：文字 / 图文并茂 */
    type?: CardsType
    /**
     * 变体：
     * · text：article / go
     * · media：flip
     */
    variant?: CardsVariant
    /** 标题 */
    title?: string
    /** 描述 / 正文 */
    description?: string
    /** 日期文案（article） */
    date?: string
    /** 封面（teletext · flip） */
    coverImage?: string
    /** 封面兜底图 */
    fallbackCoverImage?: string
    /** 操作按钮文案 */
    actionLabel?: string
  }>(),
  {
    type: 'media',
    variant: 'flip',
    title: '',
    description: '',
    date: '',
    coverImage: '',
    fallbackCoverImage: '',
    actionLabel: '查看详情',
  },
)

const emit = defineEmits<{
  /** 主操作（箭头 / 按钮 / 翻转点击等，业务接管） */
  action: []
}>()

const TEXT_MAP: Record<CardsTextVariant, Component> = {
  article: CardsTextArticle,
  go: CardsTextGo,
}

const TELETEXT_MAP: Record<CardsMediaVariant, Component> = {
  flip: CardsTeletextFlip,
}

const textVariant = computed<CardsTextVariant>(() => {
  const v = props.variant
  if (v === 'article' || v === 'go') return v
  return 'article'
})

const mediaVariant = computed<CardsMediaVariant>(() => 'flip')

const activeComp = computed(() =>
  props.type === 'text' ? TEXT_MAP[textVariant.value] : TELETEXT_MAP[mediaVariant.value],
)

const displayDesc = computed(() => props.description?.trim() ?? '')

const rootClass = computed(() => [
  'senro-cards',
  `senro-cards--${props.type}`,
  props.type === 'text'
    ? `senro-cards--text-${textVariant.value}`
    : `senro-cards--teletext-${mediaVariant.value}`,
])

function handleAction() {
  emit('action')
}
</script>

<template>
  <article :class="rootClass">
    <component
      :is="activeComp"
      :title="title"
      :description="displayDesc"
      :date="date"
      :cover-image="coverImage"
      :fallback-cover-image="fallbackCoverImage"
      :action-label="actionLabel"
      @action="handleAction"
    >
      <slot />
      <template v-if="$slots.title" #title><slot name="title" /></template>
      <template v-if="$slots.date" #date><slot name="date" /></template>
      <template v-if="$slots.arrow" #arrow><slot name="arrow" /></template>
      <template v-if="$slots.media" #media><slot name="media" /></template>
    </component>
  </article>
</template>

<style lang="scss" scoped src="./index.scss"></style>
