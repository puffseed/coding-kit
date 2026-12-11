<!--
  业务说明：coding-ui · 【Image 图片】
  - 能力：object-fit（fill/contain/cover/none/scale-down）· 占位 · 失败态 · 懒加载 · 大图预览
  - 约定：preview 开启后点击打开灯箱；懒加载用原生 loading="lazy"

  ========== 使用示例 ==========
  <Image src="/a.jpg" fit="cover" preview />
  <Image src="bad.png"><template #error>加载失败</template></Image>
-->
<script setup lang="ts">
defineOptions({ name: 'Image' })

import { computed, onBeforeUnmount, ref, watch } from 'vue'

/** 图片适应方式 */
export type ImageFit = 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'

const props = withDefaults(
  defineProps<{
    /** 图片地址 */
    src?: string
    /** 适应方式 */
    fit?: ImageFit
    /** alt */
    alt?: string
    /** 宽度（css） */
    width?: string | number
    /** 高度（css） */
    height?: string | number
    /** 懒加载 */
    lazy?: boolean
    /** 点击预览大图 */
    preview?: boolean
    /** 预览图列表（多图时可左右切换；默认仅当前 src） */
    previewSrcList?: string[]
  }>(),
  {
    src: '',
    fit: 'cover',
    alt: '',
    width: '100%',
    height: '160px',
    lazy: false,
    preview: false,
    previewSrcList: undefined,
  },
)

const emit = defineEmits<{
  load: [event: Event]
  error: [event: Event]
}>()

const loading = ref(true)
const errored = ref(false)
const previewOpen = ref(false)
const previewIndex = ref(0)

watch(
  () => props.src,
  () => {
    loading.value = true
    errored.value = false
  },
)

const boxStyle = computed(() => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height,
}))

const list = computed(() => {
  if (props.previewSrcList?.length) return props.previewSrcList
  return props.src ? [props.src] : []
})

function onLoad(e: Event) {
  loading.value = false
  errored.value = false
  emit('load', e)
}

function onError(e: Event) {
  loading.value = false
  errored.value = true
  emit('error', e)
}

function openPreview() {
  if (!props.preview || errored.value || !props.src) return
  previewIndex.value = Math.max(0, list.value.indexOf(props.src))
  previewOpen.value = true
  document.addEventListener('keydown', onKey)
}

function closePreview() {
  previewOpen.value = false
  document.removeEventListener('keydown', onKey)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') closePreview()
  if (e.key === 'ArrowRight') previewIndex.value = (previewIndex.value + 1) % list.value.length
  if (e.key === 'ArrowLeft') previewIndex.value = (previewIndex.value - 1 + list.value.length) % list.value.length
}

onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div
    class="senro-image"
    :class="{ 'is-previewable': preview && !errored }"
    :style="boxStyle"
    @click="openPreview"
  >
    <div v-if="loading && !errored" class="senro-image__placeholder">
      <slot name="placeholder">加载中…</slot>
    </div>
    <div v-if="errored" class="senro-image__error">
      <slot name="error">加载失败</slot>
    </div>
    <img
      v-show="!errored"
      class="senro-image__img"
      :src="src"
      :alt="alt"
      :loading="lazy ? 'lazy' : 'eager'"
      :style="{ objectFit: fit, opacity: loading ? 0 : 1 }"
      @load="onLoad"
      @error="onError"
    />

    <Teleport to="body">
      <div v-if="previewOpen" class="senro-image__viewer" role="dialog" aria-modal="true" @click.self="closePreview">
        <button type="button" class="senro-image__close" aria-label="关闭预览" @click="closePreview">×</button>
        <button
          v-if="list.length > 1"
          type="button"
          class="senro-image__nav senro-image__nav--prev"
          aria-label="上一张"
          @click="previewIndex = (previewIndex - 1 + list.length) % list.length"
        >
          ‹
        </button>
        <img class="senro-image__viewer-img" :src="list[previewIndex]" :alt="alt" />
        <button
          v-if="list.length > 1"
          type="button"
          class="senro-image__nav senro-image__nav--next"
          aria-label="下一张"
          @click="previewIndex = (previewIndex + 1) % list.length"
        >
          ›
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
.senro-image {
  position: relative;
  display: inline-block;
  overflow: hidden;
  background: var(--surface-muted, #f5f5f5);
  border-radius: var(--radius-sm, 8px);
  vertical-align: top;

  &.is-previewable {
    cursor: zoom-in;
  }

  &__img {
    width: 100%;
    height: 100%;
    display: block;
    transition: opacity var(--dur-fast, 0.2s) var(--ease-apple, ease);
  }

  &__placeholder,
  &__error {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
    font-size: var(--fs-12, 12px);
    z-index: 1;
  }

  &__error {
    background: color-mix(in srgb, var(--error) 8%, var(--surface));
    color: var(--error);
  }

  &__viewer {
    position: fixed;
    inset: 0;
    z-index: 4000;
    background: color-mix(in srgb, #000 72%, transparent);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  &__viewer-img {
    max-width: min(96vw, 1200px);
    max-height: 90vh;
    object-fit: contain;
    border-radius: 4px;
  }

  &__close,
  &__nav {
    position: absolute;
    border: 0;
    background: color-mix(in srgb, #000 45%, transparent);
    color: #fff;
    cursor: pointer;
    border-radius: 999px;
    width: 40px;
    height: 40px;
    font-size: 22px;
    line-height: 1;
  }

  &__close {
    top: 20px;
    right: 20px;
  }

  &__nav--prev {
    left: 20px;
  }

  &__nav--next {
    right: 20px;
  }
}
</style>
