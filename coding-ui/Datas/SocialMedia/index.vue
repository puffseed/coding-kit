<!--
  业务说明：coding-ui · 【SocialMedia 社交媒体】
  - 默认四项：微信 · CNB · UUMit · 小红书；经 items 自定义数量与链接
  - 交互：圆形图标 + hover 品牌色升起填充 + Tooltip 标签

  ========== 使用示例 ==========
  <SeedSocialMedia />
  <SeedSocialMedia :items="customList" />
-->
<script lang="ts">
export type { SocialMediaItem } from './types'
export { DEFAULT_SOCIAL_ITEMS } from './presets'
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { DEFAULT_SOCIAL_ITEMS } from './presets'
import type { SocialMediaItem } from './types'

defineOptions({ name: 'SeedSocialMedia' })

const props = withDefaults(
  defineProps<{
    /** 社交项列表；不传则用默认四项 */
    items?: SocialMediaItem[]
  }>(),
  {
    items: undefined,
  },
)

const list = computed(() => (props.items?.length ? props.items : DEFAULT_SOCIAL_ITEMS))

function itemStyle(item: SocialMediaItem) {
  return { '--social-color': item.color || 'var(--primary)' }
}
</script>

<template>
  <ul class="senro-social" role="list">
    <li
      v-for="item in list"
      :key="item.key"
      class="senro-social__item"
      :style="itemStyle(item)"
    >
      <a
        class="senro-social__link"
        :href="item.href"
        :aria-label="item.label"
        :data-social="item.key"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span class="senro-social__filled" aria-hidden="true" />
        <svg class="senro-social__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="item.path || DEFAULT_SOCIAL_ITEMS[0].path" />
        </svg>
      </a>
      <div class="senro-social__tip">{{ item.label }}</div>
    </li>
  </ul>
</template>

<style lang="scss" scoped src="./index.scss"></style>
