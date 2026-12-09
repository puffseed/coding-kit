<!--
  业务说明：coding-ui · 全局【图片上传】组件
  - 三种形态：
    · dropzone — 拖拽 / 点击选择的大区域
    · button — 轻量圆形上传按钮（图标 / 局部图片）
    · inline — 预览缩略图 + 移除 + 上传按钮（技能图标 / 站点 LOGO / 二维码等同构）
  - 能力：文件类型与体积校验、多选（dropzone/button）、拖拽高亮态、禁用态
  - 体积策略：默认单文件上限 2MB（maxSize 可覆盖，0 表示不限制），超限拒绝并内置提示
  - 约定：选中文件经 change 回传；inline 移除经 remove 回传；样式统一走站点 Token
  - 交互：仅上传按钮触发选文件（file input 隐藏且不嵌在可被外层 label 连带激活的命中区）；
    业务侧勿用 label 包裹本组件，否则点空白也会弹系统文件框

  ========== 使用示例 ==========
  <SenroImageUpload accept="image/*" multiple @change="handleFiles" />
  <SenroImageUpload variant="button" accept="image/*" accept-label="上传图标" @change="handleIcon" />
  <SenroImageUpload
    variant="inline"
    :preview="iconUrl"
    accept=".svg,.png,.jpg,.jpeg,.webp"
    accept-label="上传图标"
    @change="onPick"
    @remove="onRemove"
  />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroImageUpload' })

import { computed, onBeforeUnmount, ref, watch } from 'vue'

/** 组件形态 */
export type SenroImageUploadVariant = 'dropzone' | 'button' | 'inline'

const props = withDefaults(
  defineProps<{
    /** 允许的文件类型（input accept 属性） */
    accept?: string
    /** 是否多选（inline 形态强制单选） */
    multiple?: boolean
    /** 是否支持拖拽（仅 dropzone 形态生效） */
    draggable?: boolean
    /** 单文件体积上限（MB，默认 2MB，0 表示不限制） */
    maxSize?: number
    /** 形态 */
    variant?: SenroImageUploadVariant
    /** 禁用 */
    disabled?: boolean
    /** 拖拽区主文案 */
    title?: string
    /** 拖拽区辅助文案 */
    hint?: string
    /** 按钮 / inline 形态文案 */
    acceptLabel?: string
    /** 无障碍标签 */
    ariaLabel?: string
    /** inline：当前预览地址（空则显示占位） */
    preview?: string
    /** inline：无图占位文案 */
    placeholder?: string
    /** inline：预览框边长（CSS 值，默认 --size-30） */
    previewSize?: string
  }>(),
  {
    accept: 'image/*',
    multiple: false,
    draggable: true,
    maxSize: 2,
    variant: 'dropzone',
    disabled: false,
    title: '把图片拖到这里，或点击选择文件',
    hint: '支持 JPG、PNG、GIF、BMP、WebP，可一次选择多张',
    acceptLabel: '上传图片',
    ariaLabel: '上传图片',
    preview: '',
    placeholder: '未上传',
    previewSize: '',
  },
)

const emit = defineEmits<{
  /** 选中文件（通过校验） */
  change: [files: File[]]
  /** 文件被拒绝（体积超限） */
  exceed: [files: File[]]
  /** inline：点击移除 */
  remove: []
}>()

/** 文件选择控件 */
const fileInput = ref<HTMLInputElement | null>(null)

/** 拖拽悬停态 */
const dragging = ref(false)

/** inline 预览破图时回退占位 */
const previewBroken = ref(false)

const showPreview = computed(() => Boolean(props.preview) && !previewBroken.value)

const previewBoxStyle = computed(() =>
  props.previewSize ? { width: props.previewSize, height: props.previewSize } : undefined,
)

// puffseed：预览地址变化时重置破图标记（避免旧 broken 挡住新图）
watch(
  () => props.preview,
  () => {
    previewBroken.value = false
  },
)

/* ===== 超限提示（内置，超限文件拒绝时展示，3s 自动消失） ===== */
const exceeded = ref(false)
let exceedTimer: ReturnType<typeof setTimeout> | null = null

function showExceedHint() {
  exceeded.value = true
  if (exceedTimer) clearTimeout(exceedTimer)
  exceedTimer = setTimeout(() => {
    exceeded.value = false
    exceedTimer = null
  }, 3000)
}

onBeforeUnmount(() => {
  if (exceedTimer) {
    clearTimeout(exceedTimer)
    exceedTimer = null
  }
})

/** 打开系统文件选择器 */
function openPicker() {
  if (props.disabled) return
  fileInput.value?.click()
}

/** 文件选择变化 */
function onChange(event: Event) {
  const input = event.target as HTMLInputElement
  const list = Array.from(input.files ?? [])
  if (list.length) handleFiles(list)
  input.value = ''
}

/** 拖拽进入 */
function onDragOver() {
  if (props.disabled || !props.draggable) return
  dragging.value = true
}

/** 拖拽离开 */
function onDragLeave() {
  dragging.value = false
}

/** 拖拽释放：接收文件 */
function onDrop(event: DragEvent) {
  if (props.disabled || !props.draggable) return
  dragging.value = false
  const list = Array.from(event.dataTransfer?.files ?? [])
  if (list.length) handleFiles(list)
}

/** 体积校验并派发 */
function handleFiles(list: File[]) {
  const source = props.variant === 'inline' ? list.slice(0, 1) : list
  if (props.maxSize > 0) {
    const limit = props.maxSize * 1024 * 1024
    const valid = source.filter((file) => file.size <= limit)
    const invalid = source.filter((file) => file.size > limit)
    if (invalid.length) {
      emit('exceed', invalid)
      showExceedHint()
    }
    if (valid.length) emit('change', valid)
    return
  }
  emit('change', source)
}

function handleRemove() {
  if (props.disabled) return
  emit('remove')
}

function onPreviewError() {
  previewBroken.value = true
}
</script>

<template>
  <!-- 拖拽上传区 -->
  <div
    v-if="variant === 'dropzone'"
    class="senro-image-upload"
    :class="{
      'senro-image-upload--dragging': dragging,
      'senro-image-upload--disabled': disabled,
    }"
    role="button"
    tabindex="0"
    :aria-label="ariaLabel"
    @click="openPicker"
    @keydown.enter.prevent="openPicker"
    @keydown.space.prevent="openPicker"
    @dragover.prevent="onDragOver"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
  >
    <span class="senro-image-upload__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
        <path
          d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M5 17v1.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V17"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </span>
    <span class="senro-image-upload__title">{{ title }}</span>
    <span v-if="hint" class="senro-image-upload__hint">{{ hint }}</span>
    <span v-if="exceeded" class="senro-image-upload__error" role="alert">
      图片大小不能超过 {{ maxSize }}MB
    </span>
    <Teleport to="body">
      <input
        ref="fileInput"
        type="file"
        class="senro-image-upload__input"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        tabindex="-1"
        @change="onChange"
      >
    </Teleport>
  </div>

  <!-- inline：预览 + 移除 + 上传（技能图标 / LOGO / 二维码） -->
  <div
    v-else-if="variant === 'inline'"
    class="senro-image-upload-inline"
    :class="{ 'senro-image-upload-inline--disabled': disabled }"
  >
    <span class="senro-image-upload-inline__preview" :style="previewBoxStyle">
      <img
        v-if="showPreview"
        :src="preview"
        alt=""
        @error="onPreviewError"
      />
      <span v-else class="senro-image-upload-inline__placeholder">{{ placeholder }}</span>
    </span>
    <SenroButton
      v-if="showPreview"
      type="danger"
      size="small"
      round
      :disabled="disabled"
      @click="handleRemove"
    >
      移除
    </SenroButton>
    <button
      type="button"
      class="senro-image-upload__button"
      :disabled="disabled"
      :aria-label="ariaLabel"
      @click="openPicker"
    >
      <svg class="senro-image-upload__glyph" viewBox="0 0 384 512" width="14" height="14" aria-hidden="true">
        <path
          fill="currentColor"
          d="M214.6 41.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 141.2V448c0 17.7 14.3 32 32 32s32-14.3 32-32V141.2L329.4 246.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"
        />
      </svg>
      <span class="senro-image-upload__label"><slot>{{ acceptLabel }}</slot></span>
    </button>
    <!-- puffseed：file 挂到 body，避免外层 label 点击空白连带激活 -->
    <Teleport to="body">
      <input
        ref="fileInput"
        type="file"
        class="senro-image-upload__input"
        :accept="accept"
        :disabled="disabled"
        tabindex="-1"
        @change="onChange"
      >
    </Teleport>
    <span v-if="exceeded" class="senro-image-upload__error" role="alert">
      图片大小不能超过 {{ maxSize }}MB
    </span>
  </div>

  <!-- 轻量上传按钮 -->
  <template v-else>
    <button
      type="button"
      class="senro-image-upload__button"
      :disabled="disabled"
      :aria-label="ariaLabel"
      @click="openPicker"
    >
      <svg class="senro-image-upload__glyph" viewBox="0 0 384 512" width="14" height="14" aria-hidden="true">
        <path
          fill="currentColor"
          d="M214.6 41.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 141.2V448c0 17.7 14.3 32 32 32s32-14.3 32-32V141.2L329.4 246.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"
        />
      </svg>
      <span class="senro-image-upload__label"><slot>{{ acceptLabel }}</slot></span>
    </button>
    <Teleport to="body">
      <input
        ref="fileInput"
        type="file"
        class="senro-image-upload__input"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        tabindex="-1"
        @change="onChange"
      >
    </Teleport>
    <span v-if="exceeded" class="senro-image-upload__error" role="alert">
      图片大小不能超过 {{ maxSize }}MB
    </span>
  </template>
</template>

<style lang="scss" scoped>
.senro-image-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--size-6);
  width: 100%;
  min-height: 120px;
  padding: var(--size-24);
  border: var(--border-1) dashed var(--border);
  border-radius: var(--radius-md);
  background: var(--fill);
  color: var(--main-text);
  text-align: center;
  cursor: pointer;
  transition: border-color var(--dur-fast) ease, background var(--dur-fast) ease;

  &:hover:not(.senro-image-upload--disabled) {
    border-color: var(--primary-border);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-image-upload--dragging {
  border-color: var(--primary);
  background: var(--primary-bg);
}

.senro-image-upload--disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.senro-image-upload__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-40);
  height: var(--size-40);
  border-radius: 50%;
  background: var(--primary-bg);
  color: var(--primary);
}

.senro-image-upload__title {
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  font-weight: 600;
  color: var(--title);
}

.senro-image-upload__hint {
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  color: var(--secondary-text);
}

.senro-image-upload__error {
  color: var(--error);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

/* Teleport 到 body：移出可视命中区，仅由 openPicker 脚本触发 */
.senro-image-upload__input {
  position: fixed;
  left: 0;
  top: 0;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
  opacity: 0;
  pointer-events: none;
}

/* ===== inline：预览 + 移除 + 上传 ===== */
.senro-image-upload-inline {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--size-8);

  &--disabled {
    opacity: 0.55;
  }
}

.senro-image-upload-inline__preview {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-30);
  height: var(--size-30);
  flex-shrink: 0;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--fill);
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.senro-image-upload-inline__placeholder {
  color: var(--secondary-text);
  font-size: var(--fs-10);
  line-height: 1;
  white-space: nowrap;
  letter-spacing: -0.02em;
}

/* ===== 按钮形态 ===== */
.senro-image-upload__button {
  --senro-upload-size: var(--size-32);

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
  min-width: var(--senro-upload-size);
  height: var(--senro-upload-size);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--primary);
  color: var(--white);
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 0 0 4px var(--primary-bg);
  transition:
    padding 0.3s ease,
    background-color 0.3s ease,
    box-shadow 0.3s ease;

  &:hover:not(:disabled) {
    padding: 0 var(--size-12);
    background: var(--primary-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--size-4);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.senro-image-upload__glyph {
  flex-shrink: 0;
  max-width: var(--size-14);
  transition: transform 0.3s ease, opacity 0.3s ease, max-width 0.3s ease;
}

.senro-image-upload__button:hover:not(:disabled) .senro-image-upload__glyph {
  max-width: 0;
  transform: translateY(-200%);
  opacity: 0;
}

.senro-image-upload__label {
  display: inline-flex;
  align-items: center;
  font-size: 0;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.3s ease, font-size 0.3s ease;
}

.senro-image-upload__button:hover:not(:disabled) .senro-image-upload__label {
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  opacity: 1;
}
</style>
