<!--
  业务说明：coding-ui · 【Avatar 头像】
  - 能力：shape（circle/square）· size 三档或自定义 px · 图标/图片/字符 · 图片失败 fallback · object-fit
  - 约定：src 有值优先图片；失败后回退到字符 / 默认图标插槽

  ========== 使用示例 ==========
  <Avatar src="/a.png" />
  <Avatar shape="square" size="large">张</Avatar>
  <Avatar :src="url" fit="contain" @error="onErr" />
-->
<script setup lang="ts">
defineOptions({ name: 'Avatar' })

import { computed, ref, watch } from 'vue'

/** 头像形状 */
export type AvatarShape = 'circle' | 'square'
/** 头像尺寸档 */
export type AvatarSize = 'large' | 'default' | 'small' | number

const props = withDefaults(
  defineProps<{
    /** 图片地址 */
    src?: string
    /** 形状 */
    shape?: AvatarShape
    /** 尺寸：large 36 / default 30 / small 24，或数字 px */
    size?: AvatarSize
    /** 图片适应方式 */
    fit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
    /** 图片 alt */
    alt?: string
  }>(),
  {
    src: '',
    shape: 'circle',
    size: 'default',
    fit: 'cover',
    alt: '',
  },
)

const emit = defineEmits<{
  /** 图片加载失败 */
  error: [event: Event]
}>()

const imgError = ref(false)

watch(
  () => props.src,
  () => {
    imgError.value = false
  },
)

const sizePx = computed(() => {
  if (typeof props.size === 'number') return props.size
  if (props.size === 'large') return 36
  if (props.size === 'small') return 24
  return 30
})

const showImage = computed(() => !!props.src && !imgError.value)

function onImgError(event: Event) {
  imgError.value = true
  emit('error', event)
}
</script>

<template>
  <span
    class="senro-avatar"
    :class="[`senro-avatar--${shape}`, typeof size === 'string' ? `senro-avatar--${size}` : '']"
    :style="{
      width: `${sizePx}px`,
      height: `${sizePx}px`,
      fontSize: `${Math.max(12, Math.round(sizePx * 0.42))}px`,
    }"
    role="img"
    :aria-label="alt || undefined"
  >
    <img
      v-if="showImage"
      class="senro-avatar__img"
      :src="src"
      :alt="alt"
      :style="{ objectFit: fit }"
      @error="onImgError"
    />
    <span v-else-if="$slots.default" class="senro-avatar__text">
      <slot />
    </span>
    <span v-else class="senro-avatar__icon" aria-hidden="true">
      <slot name="icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M20 21a8 8 0 0 0-16 0" />
          <circle cx="12" cy="8" r="4" />
        </svg>
      </slot>
    </span>
  </span>
</template>

<style lang="scss" scoped>
.senro-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: color-mix(in srgb, var(--primary) 12%, var(--surface, #fff));
  color: var(--primary);
  flex-shrink: 0;
  vertical-align: middle;
  user-select: none;

  &--circle {
    border-radius: 50%;
  }

  &--square {
    border-radius: var(--radius-sm, 8px);
  }

  &__img {
    width: 100%;
    height: 100%;
    display: block;
  }

  &__text {
    font-weight: 600;
    line-height: 1;
    padding: 0 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  &__icon {
    display: inline-flex;
    width: 55%;
    height: 55%;

    :deep(svg) {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
