<!--
  业务说明：Cards · Teletext · flip（悬停翻转内容；可配封面）
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

defineOptions({ name: 'CardsTeletextFlip' })


const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    coverImage?: string
    fallbackCoverImage?: string
    actionLabel?: string
  }>(),
  {
    title: '',
    description: '',
    coverImage: '',
    fallbackCoverImage: '',
    actionLabel: '查看',
  },
)

const emit = defineEmits<{ action: [] }>()

const PLACEHOLDER_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#eaf3ff"/>
          <stop offset="100%" stop-color="#f5f5f7"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#g)"/>
      <g fill="#8ab4ea" font-family="-apple-system,BlinkMacSystemFont,'PingFang SC','Helvetica Neue',sans-serif">
        <text x="160" y="92" text-anchor="middle" font-size="14" font-weight="600">封面加载失败</text>
        <text x="160" y="112" text-anchor="middle" font-size="11" opacity="0.7">${props.title || 'Cards'}</text>
      </g>
    </svg>`,
  )

const currentSrc = ref(props.coverImage || PLACEHOLDER_DATA_URL)
const triedFallback = ref(false)
const triedPlaceholder = ref(false)

function pickFallback(): string | null {
  if (!triedFallback.value) {
    triedFallback.value = true
    return props.fallbackCoverImage || PLACEHOLDER_DATA_URL
  }
  if (!triedPlaceholder.value) {
    triedPlaceholder.value = true
    return PLACEHOLDER_DATA_URL
  }
  return null
}

function handleImageError() {
  const next = pickFallback()
  if (next && next !== currentSrc.value) currentSrc.value = next
}

watch(
  () => props.coverImage,
  (v) => {
    currentSrc.value = v || PLACEHOLDER_DATA_URL
    triedFallback.value = false
    triedPlaceholder.value = false
  },
)

const coverAlt = computed(() => (props.title ? `${props.title}封面` : '卡片封面'))
</script>

<template>
  <div
    class="senro-cards-teletext-flip"
    :class="{ 'senro-cards-teletext-flip--has-cover': !!coverImage }"
    @click="emit('action')"
  >
    <div class="senro-cards-teletext-flip__face">
      <slot name="media">
        <img
          v-if="coverImage"
          :src="currentSrc"
          :alt="coverAlt"
          class="senro-cards-teletext-flip__img"
          referrerpolicy="no-referrer"
          @error="handleImageError"
        />
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          class="senro-cards-teletext-flip__svg"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M20 5H4V19L13.2923 9.70649C13.6828 9.31595 14.3159 9.31591 14.7065 9.70641L20 15.0104V5ZM2 3.9934C2 3.44476 2.45531 3 2.9918 3H21.0082C21.556 3 22 3.44495 22 3.9934V20.0066C22 20.5552 21.5447 21 21.0082 21H2.9918C2.44405 21 2 20.5551 2 20.0066V3.9934ZM8 11C6.89543 11 6 10.1046 6 9C6 7.89543 6.89543 7 8 7C9.10457 7 10 7.89543 10 9C10 10.1046 9.10457 11 8 11Z"
          />
        </svg>
      </slot>
    </div>
    <div class="senro-cards-teletext-flip__content">
      <div class="senro-cards-teletext-flip__body">
        <p class="senro-cards-teletext-flip__title">
          <slot name="title">{{ title }}</slot>
        </p>
        <p class="senro-cards-teletext-flip__desc">
          <slot>{{ description }}</slot>
        </p>
      </div>
      <div class="senro-cards-teletext-flip__footer">
        <SeedButton type="primary" size="small" @click.stop="emit('action')">{{ actionLabel }}</SeedButton>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./Flip.scss"></style>
