<!--
  业务说明：coding-ui · 全局【查看图片】组件
  - 用途：灯箱式大图查看（必应壁纸、作品集图片等）
  - 能力：上下张切换、比例裁剪、旋转、缩放（按钮 + Ctrl+滚轮）、按当前裁剪结果导出下载
  - 图源：resolveUrl 自定义解析；fallbackUrl 图源回退（加载失败自动切换）
  - 约定：v-model:visible 控制显隐，v-model:index 控制当前图；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroImageViewer v-model:visible="open" v-model:index="idx" :images="images" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroImageViewer' })

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/** 查看器图片项 */
export interface SenroViewerImage {
  /** 图片地址（未使用 resolveUrl 时生效） */
  url: string
  /** 标题 */
  title?: string
  /** 副标题 / 说明 */
  description?: string
  /** 来源署名 */
  source?: string
}

/** 裁剪比例项 */
export interface SenroViewerRatio {
  /** 比例 key */
  key: string
  /** 比例文案 */
  label: string
  /** 宽高比；0 表示按图片原始比例 */
  value: number
}

const props = withDefaults(
  defineProps<{
    /** 图片列表 */
    images: SenroViewerImage[]
    /** 裁剪比例组（缺省为 原始 / 1:1 / 3:2 / 4:3 / 9:16） */
    ratios?: SenroViewerRatio[]
    /** 自定义图片地址解析 */
    resolveUrl?: (image: SenroViewerImage, index: number) => string
    /** 图源回退（首次加载失败时切换） */
    fallbackUrl?: (image: SenroViewerImage, index: number) => string | undefined
    /** 下载文件名 */
    downloadName?: (image: SenroViewerImage, ratioKey: string) => string
    /** 是否支持缩放 */
    zoomable?: boolean
    /** 是否支持旋转 */
    rotatable?: boolean
    /** 是否展示下载按钮 */
    downloadable?: boolean
    /** 层级 */
    zIndex?: number
  }>(),
  {
    ratios: () => [
      { key: 'original', label: '原始', value: 0 },
      { key: '1:1', label: '1:1', value: 1 },
      { key: '3:2', label: '3:2', value: 3 / 2 },
      { key: '4:3', label: '4:3', value: 4 / 3 },
      { key: '9:16', label: '9:16', value: 9 / 16 },
    ],
    resolveUrl: undefined,
    fallbackUrl: undefined,
    downloadName: undefined,
    zoomable: true,
    rotatable: true,
    downloadable: true,
    zIndex: 100,
  },
)

const emit = defineEmits<{
  /** 显隐变化 */
  'update:visible': [value: boolean]
  /** 当前图下标变化（-1 表示关闭） */
  'update:index': [value: number]
  /** 下载完成 */
  download: [image: SenroViewerImage]
}>()

/** 是否显示 */
const visible = defineModel<boolean>('visible', { default: false })
/** 当前图下标 */
const index = defineModel<number>('index', { default: 0 })

/* ---------- 开合与导航 ---------- */

/** 是否处于打开态 */
const isOpen = computed(() => visible.value && props.images.length > 0)

/** 当前图片 */
const current = computed(() => props.images[index.value])

/** 关闭 */
function close() {
  visible.value = false
  emit('update:index', -1)
}

/** 切换上下张（循环） */
function go(delta: number) {
  if (!props.images.length) return
  index.value = (index.value + delta + props.images.length) % props.images.length
}

/** 打开期间锁定页面滚动；仅客户端注册键盘 / 缩放监听 */
watch(isOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  onResize()
  window.addEventListener('resize', onResize)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('resize', onResize)
  document.removeEventListener('keydown', onKeydown)
})

function onKeydown(event: KeyboardEvent) {
  if (!isOpen.value) return
  if (event.key === 'Escape') close()
  else if (event.key === 'ArrowLeft') go(-1)
  else if (event.key === 'ArrowRight') go(1)
}

/* ---------- 裁剪 / 旋转尺寸计算 ---------- */

const ratioKey = ref('original')
const rotation = ref(0)

/** 图片原始尺寸（每张重置） */
const natural = ref({ w: 1920, h: 1080 })

/** 视口尺寸（resize 时更新） */
const viewport = ref({ w: 1280, h: 800 })
function onResize() {
  viewport.value = { w: window.innerWidth, h: window.innerHeight }
}

/** 裁剪盒尺寸：按比例在视口内最大化 */
const cropBox = computed(() => {
  const option = props.ratios.find((r) => r.key === ratioKey.value)
  const r = option && option.value > 0 ? option.value : natural.value.w / natural.value.h
  const maxW = viewport.value.w * 0.88
  const maxH = viewport.value.h * 0.72
  let w = maxW
  let h = w / r
  if (h > maxH) {
    h = maxH
    w = h * r
  }
  return { w: Math.round(w), h: Math.round(h), r }
})

/** 旋转后包围盒缩放，保证不出可视区（扣除顶栏与底部工具栏占位） */
const fitScale = computed(() => {
  const swapped = ((rotation.value % 180) + 180) % 180 !== 0
  const bW = swapped ? cropBox.value.h : cropBox.value.w
  const bH = swapped ? cropBox.value.w : cropBox.value.h
  const availW = viewport.value.w - 120
  const availH = viewport.value.h - 180
  return Math.min(1, availW / bW, availH / bH)
})

const stageStyle = computed(() => ({
  width: `${cropBox.value.w}px`,
  height: `${cropBox.value.h}px`,
  transform: `rotate(${rotation.value}deg) scale(${fitScale.value * zoom.value})`,
}))

const activeRatioLabel = computed(
  () => props.ratios.find((r) => r.key === ratioKey.value)?.label ?? '原始',
)

function setRatio(key: string) {
  ratioKey.value = key
}

function rotate(delta: number) {
  rotation.value = (rotation.value + delta + 360) % 360
}

/* ---------- 缩放（Ctrl+滚轮 / 工具栏 ± 按钮） ---------- */

const ZOOM_MIN = 0.25
const ZOOM_MAX = 4
const ZOOM_STEP = 0.25

/** 相对适配尺寸的缩放倍率（1 = 适配视口） */
const zoom = ref(1)

function clampZoom(value: number) {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(value * 100) / 100))
}

function zoomIn() {
  zoom.value = clampZoom(zoom.value + ZOOM_STEP)
}

function zoomOut() {
  zoom.value = clampZoom(zoom.value - ZOOM_STEP)
}

/** Ctrl+滚轮：向上放大 / 向下缩小（preventDefault 阻止浏览器整页缩放） */
function onZoomWheel(event: WheelEvent) {
  if (!props.zoomable || !event.ctrlKey) return
  event.preventDefault()
  if (event.deltaY < 0) zoomIn()
  else if (event.deltaY > 0) zoomOut()
}

/** 切换图片时重置视图状态 */
watch(index, () => {
  rotation.value = 0
  zoom.value = 1
  imgError.value = false
  useFallbackSource.value = false
  // 不重置比例：用户翻页对比时通常希望保持同一裁剪
})

/* ---------- 图片加载 ---------- */

const imgLoaded = ref(false)
const imgError = ref(false)
const imgRef = ref<HTMLImageElement | null>(null)

/** 是否已切换到回退图源 */
const useFallbackSource = ref(false)

/** 展示图源 */
const displayUrl = computed(() => {
  const item = current.value
  if (!item) return ''
  if (props.resolveUrl) return props.resolveUrl(item, index.value)
  return item.url
})

watch(displayUrl, () => {
  imgLoaded.value = false
  imgError.value = false
})

function onImgError() {
  const item = current.value
  if (!useFallbackSource.value && props.fallbackUrl && item) {
    const fallback = props.fallbackUrl(item, index.value)
    if (fallback) {
      useFallbackSource.value = true
      return
    }
  }
  imgError.value = true
  imgLoaded.value = true
}

function onImgLoad() {
  const el = imgRef.value
  if (el && el.naturalWidth) natural.value = { w: el.naturalWidth, h: el.naturalHeight }
  imgLoaded.value = true
  preloadNeighbors()
}

/** 预加载相邻两张，翻页即时显示 */
function preloadNeighbors() {
  if (!props.images.length) return
  for (const delta of [-1, 1]) {
    const idx = (index.value + delta + props.images.length) % props.images.length
    const item = props.images[idx]
    if (!item) continue
    const url = props.resolveUrl ? props.resolveUrl(item, idx) : item.url
    if (!url) continue
    const img = new Image()
    img.src = url
  }
}

/* ---------- 下载（当前裁剪 + 旋转结果导出） ---------- */

const downloading = ref(false)

async function downloadCurrent() {
  const item = current.value
  if (!item || downloading.value) return
  downloading.value = true
  try {
    const canvas = exportCanvas()
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95))
    if (!blob) throw new Error('toBlob failed')
    const ratioTag = ratioKey.value === 'original' ? 'original' : ratioKey.value.replace(':', 'x')
    const fileName = props.downloadName
      ? props.downloadName(item, ratioTag)
      : `${item.title || 'image'}_${ratioTag}.jpg`.replace(/[\\/:*?"<>|\s]+/g, '_')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
    emit('download', item)
  } catch {
    // canvas 导出失败（极少数 CORS 异常场景）回退原图直连下载
    const link = document.createElement('a')
    link.href = displayUrl.value
    link.download = (props.downloadName ? props.downloadName(item, 'original') : item.title || 'image')
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.click()
    emit('download', item)
  } finally {
    downloading.value = false
  }
}

/** 按展示效果（居中裁剪 + 旋转）导出 canvas，源分辨率下重采样 */
function exportCanvas(): HTMLCanvasElement {
  const el = imgRef.value
  if (!el) throw new Error('image not ready')
  const angle = rotation.value
  const swapped = angle % 180 !== 0
  const cropW = cropBox.value.w
  const cropH = cropBox.value.h
  const canvas = document.createElement('canvas')
  canvas.width = swapped ? cropH : cropW
  canvas.height = swapped ? cropW : cropH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no 2d context')

  // 居中 cover 裁剪源矩形（面向 cropW×cropH 裁剪盒）
  const iw = el.naturalWidth
  const ih = el.naturalHeight
  const scale = Math.max(cropW / iw, cropH / ih)
  const sw = cropW / scale
  const sh = cropH / scale
  const sx = (iw - sw) / 2
  const sy = (ih - sh) / 2

  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.rotate((angle * Math.PI) / 180)
  ctx.translate(-cropW / 2, -cropH / 2)
  ctx.drawImage(el, sx, sy, sw, sh, 0, 0, cropW, cropH)
  return canvas
}
</script>

<template>
  <Teleport to="body">
    <Transition name="senro-viewer-fade">
      <div
        v-if="isOpen && current"
        class="senro-viewer"
        :style="{ zIndex: String(zIndex) }"
        role="dialog"
        aria-modal="true"
        :aria-label="`查看图片 ${current.title || ''}`"
        @wheel="onZoomWheel"
      >
        <!-- 顶栏：信息 + 关闭 -->
        <header class="senro-viewer__header">
          <div class="senro-viewer__meta">
            <span class="senro-viewer__title">{{ current.title }}</span>
            <span v-if="current.description || current.source" class="senro-viewer__sub">
              {{ current.description || current.source }}
            </span>
          </div>
          <SenroCloseIcon
            class="senro-viewer__close"
            variant="dark"
            :size="26"
            label="关闭"
            :tooltip-z-index="zIndex + 100"
            @click="close"
          />
        </header>

        <!-- 舞台 -->
        <div class="senro-viewer__stage">
          <button
            type="button"
            class="senro-viewer__nav senro-viewer__nav--prev"
            aria-label="上一张"
            @click="go(-1)"
          >
            <!-- Tooltip 置于按钮内包裹图标：导航按钮为舞台边缘绝对定位，外包会破坏定位 -->
            <SenroTooltip content="上一张 (←)" placement="top">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                <path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </SenroTooltip>
          </button>

          <div class="senro-viewer__crop" :style="stageStyle">
            <div v-if="!imgLoaded" class="senro-viewer__loading" aria-hidden="true">
              <span class="senro-viewer__spinner" />
            </div>
            <img
              ref="imgRef"
              class="senro-viewer__img"
              :class="{ 'senro-viewer__img--loaded': imgLoaded && !imgError }"
              :src="displayUrl"
              :alt="current.title || '图片'"
              crossorigin="anonymous"
              @load="onImgLoad"
              @error="onImgError"
            >
            <div v-if="imgError" class="senro-viewer__error">图片加载失败，请检查网络后重试</div>
          </div>

          <button
            type="button"
            class="senro-viewer__nav senro-viewer__nav--next"
            aria-label="下一张"
            @click="go(1)"
          >
            <SenroTooltip content="下一张 (→)" placement="top">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                <path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </SenroTooltip>
          </button>
        </div>

        <!-- 底部工具舱：缩放 + 比例裁剪 + 旋转 + 下载 -->
        <footer class="senro-viewer__toolbar">
          <div v-if="zoomable" class="senro-viewer__zoom" role="group" aria-label="缩放">
            <SenroTooltip content="缩小 (Ctrl+滚轮向下)" placement="top">
              <button
                type="button"
                class="senro-viewer__icon-btn"
                aria-label="缩小"
                :disabled="zoom <= ZOOM_MIN"
                @click="zoomOut"
              >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7" />
                <path d="m20.5 20.5-4.2-4.2M8 11h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
              </svg>
              </button>
            </SenroTooltip>
            <span class="senro-viewer__zoom-value" aria-hidden="true">{{ Math.round(zoom * 100) }}%</span>
            <SenroTooltip content="放大 (Ctrl+滚轮向上)" placement="top">
              <button
                type="button"
                class="senro-viewer__icon-btn"
                aria-label="放大"
                :disabled="zoom >= ZOOM_MAX"
                @click="zoomIn"
              >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7" />
                <path d="m20.5 20.5-4.2-4.2M8 11h6M11 8v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
              </svg>
              </button>
            </SenroTooltip>
          </div>

          <span v-if="zoomable" class="senro-viewer__divider" aria-hidden="true" />

          <div class="senro-viewer__ratios" role="radiogroup" aria-label="裁剪比例">
            <button
              v-for="r in ratios"
              :key="r.key"
              type="button"
              class="senro-viewer__ratio"
              :class="{ 'senro-viewer__ratio--active': ratioKey === r.key }"
              role="radio"
              :aria-checked="ratioKey === r.key"
              @click="setRatio(r.key)"
            >
              {{ r.label }}
            </button>
          </div>

          <span v-if="rotatable || downloadable" class="senro-viewer__divider" aria-hidden="true" />

          <div class="senro-viewer__ops">
            <SenroTooltip v-if="rotatable" content="向左旋转" placement="top">
              <button
                type="button"
                class="senro-viewer__icon-btn"
                aria-label="向左旋转"
                @click="rotate(-90)"
              >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                <path d="M4.5 9.5A8 8 0 1 1 4 13.7M4.5 4.5v5h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              </button>
            </SenroTooltip>
            <SenroTooltip v-if="rotatable" content="向右旋转" placement="top">
              <button
                type="button"
                class="senro-viewer__icon-btn"
                aria-label="向右旋转"
                @click="rotate(90)"
              >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                <path d="M19.5 9.5A8 8 0 1 0 20 13.7M19.5 4.5v5h-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              </button>
            </SenroTooltip>
            <button
              v-if="downloadable"
              type="button"
              class="senro-viewer__download"
              :disabled="downloading || imgError"
              @click="downloadCurrent"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
                <path d="M12 4v10m0 0 4-4m-4 4-4-4M5 19h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              {{ downloading ? '导出中…' : `下载 ${activeRatioLabel}` }}
            </button>
          </div>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
.senro-viewer {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  background: rgba(12, 12, 14, 0.92);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

/* 顶栏 */
.senro-viewer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--size-16);
  padding: var(--size-16) var(--size-20);
}

.senro-viewer__meta {
  display: flex;
  flex-direction: column;
  gap: var(--size-4);
  min-width: 0;
}

/* 关闭按钮：深色模式类型（26px 命中区，图形内缩比例由组件内建） */
.senro-viewer__close {
  /* 顶栏为深色遮罩，按钮底色由 CloseIcon 深色类型自带 */
}

.senro-viewer__title {
  color: #ffffff;
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.senro-viewer__sub {
  color: rgba(255, 255, 255, 0.66);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 舞台：左右箭头 + 居中裁剪盒 */
.senro-viewer__stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--size-16);
  min-height: 0;
  padding: 0 var(--size-12);
  /* 放大超出适配尺寸时在舞台范围内裁剪，避免盖住顶栏与工具舱 */
  overflow: hidden;
}

.senro-viewer__crop {
  position: relative;
  flex-shrink: 1;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.06);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
  transition:
    width var(--dur-base) var(--ease-apple),
    height var(--dur-base) var(--ease-apple),
    transform 0.2s var(--ease-apple);
}

.senro-viewer__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity var(--dur-base) ease;

  &--loaded {
    opacity: 1;
  }
}

.senro-viewer__loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.senro-viewer__spinner {
  width: var(--size-30);
  height: var(--size-30);
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: #ffffff;
  border-radius: var(--radius-pill);
  animation: senro-viewer-spin 0.8s linear infinite;
}

@keyframes senro-viewer-spin {
  to {
    transform: rotate(360deg);
  }
}

.senro-viewer__error {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--size-16);
  color: rgba(255, 255, 255, 0.8);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  text-align: center;
}

.senro-viewer__nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-40);
  height: var(--size-40);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  cursor: pointer;
  transition: background var(--dur-fast) ease, transform var(--dur-fast) ease;

  &:hover {
    background: rgba(255, 255, 255, 0.26);
    transform: scale(1.05);
  }

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }
}

/* 底部工具舱：单行悬浮玻璃舱，比例 / 旋转 / 下载 一体化 */
.senro-viewer__toolbar {
  position: absolute;
  bottom: var(--size-24);
  left: 50%;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: var(--size-12);
  max-width: calc(100vw - var(--size-32));
  padding: var(--size-8) var(--size-16);
  border: var(--border-1) solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-pill);
  background: rgba(24, 24, 28, 0.72);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.4);
  transform: translateX(-50%);
}

.senro-viewer__ratios {
  display: flex;
  align-items: center;
  gap: var(--size-4);
}

/* 缩放组：− / 百分比 / + */
.senro-viewer__zoom {
  display: flex;
  align-items: center;
  gap: var(--size-4);
}

.senro-viewer__zoom-value {
  min-width: 38px;
  color: rgba(255, 255, 255, 0.78);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: center;
  font-variant-numeric: tabular-nums;
  user-select: none;
  -webkit-user-select: none;
}

.senro-viewer__ratio {
  height: var(--size-30);
  padding: 0 var(--size-12);
  border: none;
  border-radius: var(--radius-pill);
  background: transparent;
  color: rgba(255, 255, 255, 0.78);
  font-size: var(--fs-12);
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #ffffff;
  }

  &--active {
    background: #ffffff;
    color: #1a1a1c;
    font-weight: 600;

    &:hover {
      background: #ffffff;
      color: #1a1a1c;
    }
  }

  &:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.9);
    outline-offset: var(--border-1);
  }
}

.senro-viewer__ops {
  display: flex;
  align-items: center;
  gap: var(--size-4);
}

.senro-viewer__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-30);
  height: var(--size-30);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: transparent;
  color: rgba(255, 255, 255, 0.78);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease, transform var(--dur-fast) ease;

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.12);
    color: #ffffff;
  }

  &:active:not(:disabled) {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.9);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

.senro-viewer__divider {
  width: var(--border-1);
  height: var(--size-16);
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.18);
}

.senro-viewer__download {
  display: inline-flex;
  align-items: center;
  gap: var(--size-6);
  height: var(--size-30);
  margin-inline: var(--size-10) var(--size-4);
  padding: 0 var(--size-16);
  border: none;
  border-radius: var(--radius-pill);
  background: #ffffff;
  color: #1a1a1c;
  font-size: var(--fs-12);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: transform var(--dur-fast) ease, opacity var(--dur-fast) ease;

  &:hover:not(:disabled) {
    transform: scale(1.04);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.9);
    outline-offset: 2px;
  }
}

/* 开合过渡 */
.senro-viewer-fade-enter-active,
.senro-viewer-fade-leave-active {
  transition: opacity var(--dur-base) ease;
}

.senro-viewer-fade-enter-from,
.senro-viewer-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .senro-viewer__nav {
    position: absolute;
    top: 50%;
    z-index: 2;

    &--prev {
      left: var(--size-10);
      transform: translateY(-50%);
    }

    &--next {
      right: var(--size-10);
      transform: translateY(-50%);
    }
  }

  .senro-viewer__stage {
    gap: 0;
  }

  .senro-viewer__toolbar {
    bottom: var(--size-12);
    gap: var(--size-8);
    padding: var(--size-6) var(--size-10);
  }

  .senro-viewer__ratio {
    padding: 0 var(--size-8);
  }
}
</style>
