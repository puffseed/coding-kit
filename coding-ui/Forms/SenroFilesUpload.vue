<!--
  业务说明：FilesUpload 文件上传（涂鸦文件袋风格）
  - 录入方式：点击 / 拖拽；文件回显（类型徽标 + 名称 + 体积 + 移除）
  - 支持类型：音频 / 字体 / 图片 / 文档 / 视频（常用格式，见 FILE_TYPES）
  - 限制：一次最多 maxCount 个文件（默认 10）、单文件不超过 maxSizeMB（默认 500MB）
  - 校验失败经 error 事件抛出文案（业务侧自行提示）；通过校验的文件合并入 v-model
  - 上传动作由业务侧执行（本组件仅负责选择 / 校验 / 回显，不做网络上传）
  - 登记目录：Forms/（表单录入）
-->
<script setup lang="ts">
import { computed, ref } from 'vue'

defineOptions({ name: 'SenroFilesUpload' })

const model = defineModel<File[]>({ default: () => [] })

const props = withDefaults(
  defineProps<{
    /** 一次最多上传的文件数（含已选累计） */
    maxCount?: number
    /** 单文件大小上限（MB） */
    maxSizeMB?: number
    /** 禁用状态 */
    disabled?: boolean
    /** 按钮文案 */
    buttonText?: string
  }>(),
  {
    maxCount: 10,
    maxSizeMB: 500,
    disabled: false,
    buttonText: '选择文件',
  },
)

const emit = defineEmits<{
  /** 校验失败（文案） */
  error: [string]
}>()

/** 支持的文件类型（常用格式） */
const FILE_TYPES: Record<string, readonly string[]> = {
  音频: ['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg', 'wma'],
  字体: ['ttf', 'otf', 'woff', 'woff2', 'eot'],
  图片: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico', 'avif'],
  文档: ['doc', 'docx', 'pdf', 'ppt', 'pptx', 'xls', 'xlsx', 'md', 'html', 'htm', 'txt', 'csv', 'rtf'],
  视频: ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm', 'm4v'],
  压缩包: ['zip'],
}

const ALLOWED_EXTS = new Set(Object.values(FILE_TYPES).flat())

const acceptAttr = [...ALLOWED_EXTS].map((ext) => `.${ext}`).join(',')

const dragOver = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function openPicker() {
  if (!props.disabled) fileInput.value?.click()
}

function extOf(name: string): string {
  return (name.split('.').pop() || '').toLowerCase()
}

function addFiles(list: FileList | File[] | null) {
  if (!list || props.disabled) return
  const incoming = Array.from(list)
  const errors: string[] = []
  const accepted: File[] = []
  for (const file of incoming) {
    const ext = extOf(file.name)
    if (!ALLOWED_EXTS.has(ext)) {
      errors.push(`「${file.name}」类型不支持`)
      continue
    }
    if (file.size > props.maxSizeMB * 1024 * 1024) {
      errors.push(`「${file.name}」超过 ${props.maxSizeMB}MB`)
      continue
    }
    accepted.push(file)
  }
  const merged = [...model.value]
  const duplicated: string[] = []
  for (const file of accepted) {
    if (merged.length >= props.maxCount) {
      errors.push(`一次最多上传 ${props.maxCount} 个文件`)
      break
    }
    if (merged.some((m) => m.name === file.name && m.size === file.size)) {
      duplicated.push(file.name)
      continue
    }
    merged.push(file)
  }
  model.value = merged
  // puffseed：跳过的重复文件同步反馈，避免「选了没反应」的观感
  if (duplicated.length) errors.push(`${duplicated.length} 个文件已在列表中，已跳过`)
  if (errors.length) emit('error', errors.join('；'))
}

function onInputChange(event: Event) {
  const input = event.target as HTMLInputElement
  addFiles(input.files)
  input.value = ''
}

function onDragOver(event: DragEvent) {
  if (props.disabled) return
  event.preventDefault()
  dragOver.value = true
}

function onDragLeave() {
  dragOver.value = false
}

function onDrop(event: DragEvent) {
  dragOver.value = false
  if (props.disabled) return
  event.preventDefault()
  addFiles(event.dataTransfer?.files ?? null)
}

function removeFile(index: number) {
  if (props.disabled) return
  model.value = model.value.filter((_, i) => i !== index)
}

/** 体积展示（B / KB / MB / GB） */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

/** 文件类型徽标（按后缀归类） */
function kindLabel(name: string): string {
  const ext = extOf(name)
  for (const [kind, exts] of Object.entries(FILE_TYPES)) {
    if ((exts as readonly string[]).includes(ext)) return kind
  }
  return '文件'
}
</script>

<template>
  <div class="files-upload" :class="{ 'files-upload--disabled': disabled }">
    <svg style="position: absolute; width: 0; height: 0; overflow: hidden" aria-hidden="true">
      <defs>
        <filter id="doodle-jitter" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>

    <!--
      涂鸦文件袋：点击 / 拖拽录入
      puffseed：外框按 --doodle-scale 整体等比缩放（占位同步）；内部仍按基准尺寸绘制，避免拆件改尺寸变形
      点击走 label 原生转发触发隐藏 input（勿改回 JS input.click()）
    -->
    <div class="doodle-upload-frame">
    <label
      class="doodle-upload-container"
      :class="{ 'doodle-upload-container--drag': dragOver }"
      tabindex="0"
      role="button"
      aria-label="选择或拖入文件"
      @keydown.enter.prevent="openPicker"
      @keydown.space.prevent="openPicker"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <input class="hidden-file-input" type="file" multiple :accept="acceptAttr" :disabled="disabled" @change="onInputChange" />

      <div class="doodle-folder">
        <div class="folder-back">
          <div class="folder-tab" />
        </div>

        <div class="doodle-papers">
          <div class="paper file-1">
            <div class="scribble-line" />
            <div class="scribble-line short" />
            <div class="scribble-line" />
          </div>
          <div class="paper file-2">
            <svg viewBox="0 0 24 24" class="doodle-image-icon">
              <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
              <path d="M21 15l-5-5L5 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            </svg>
          </div>
        </div>

        <div class="folder-front">
          <svg class="folder-smile" viewBox="0 0 24 24">
            <path d="M 7 14 Q 12 19 17 14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
          </svg>
        </div>
      </div>

      <div class="doodle-btn">
        <span class="btn-text">{{ buttonText }}</span>
      </div>

      <svg class="doodle-decor sparkle-1" viewBox="0 0 24 24">
        <path
          d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z"
          fill="var(--btn-hover)"
          stroke="currentColor"
          stroke-width="1.5"
        />
      </svg>
      <svg class="doodle-decor star-1" viewBox="0 0 24 24">
        <path
          d="M12 2L15 9L22 10L17 15L18.5 22L12 18.5L5.5 22L7 15L2 10L9 9L12 2Z"
          fill="var(--accent-blue)"
          stroke="currentColor"
          stroke-width="1.5"
        />
      </svg>

      <svg class="doodle-paperclip" viewBox="0 0 24 24">
        <path
          d="M 12 4 L 12 18 C 12 20 9 20 9 18 L 9 6 C 9 3 15 3 15 6 L 15 16 C 15 18 13 18 13 16 L 13 8"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>

      <!-- 拖拽提示层 -->
      <span v-if="dragOver" class="doodle-drop-hint">松开即可添加</span>
    </label>
    </div>

    <!-- 已选文件回显 -->
    <ul v-if="model.length" class="files-echo">
      <li v-for="(file, index) in model" :key="`${file.name}-${file.size}-${index}`" class="files-echo__item">
        <span class="files-echo__kind">{{ kindLabel(file.name) }}</span>
        <span class="files-echo__name" :title="file.name">{{ file.name }}</span>
        <span class="files-echo__size">{{ formatSize(file.size) }}</span>
        <button type="button" class="files-echo__remove" aria-label="移除文件" :disabled="disabled" @click="removeFile(index)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="m7 7 10 10M17 7 7 17" />
          </svg>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* --- 配色（外观接入：全部走站点 Token，随浅 / 深色与特色主题联动） --- */

/*
 * puffseed：整体等比缩放 —— 外框只占缩放后的宽高，内部按基准 280 绘制再 transform:scale，
 * 保证框选区（涂鸦纸 + 文件夹 + 按钮）等比缩放，不拆件改尺寸
 */
.doodle-upload-frame {
  --doodle-base: 280px;
  --doodle-scale: 0.85;
  width: calc(var(--doodle-base) * var(--doodle-scale));
  height: calc(var(--doodle-base) * var(--doodle-scale));
  flex-shrink: 0;
}

.doodle-upload-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: var(--doodle-base, 280px);
  height: var(--doodle-base, 280px);
  padding: var(--size-20);
  cursor: pointer;
  color: var(--ink-color);
  transform: scale(var(--doodle-scale, 0.42));
  transform-origin: top left;

  /* Lined Paper Background */
  background:
    linear-gradient(var(--zone-bg) 20px, transparent 20px) 0 0 / 100% 24px,
    linear-gradient(var(--paper-line) 2px, transparent 2px) 0 20px / 100% 24px var(--zone-bg);

  border: 3px dashed var(--ink-color);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  box-shadow: 8px 8px 0 var(--ink-shadow);

  transition:
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.4s ease;
  filter: url(#doodle-jitter);
}

.files-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;

  /* puffseed：涂鸦插画主题 Token 定义在根作用域——已选文件回显区（.files-echo）位于
     .doodle-upload-container 之外，Token 必须在此声明才能随主题主色联动（此前回显徽标
     取不到 --btn-default 落到了黄色回退色） */
  /* 墨色（描边 / 文字）→ 标题色 */
  --ink-color: var(--title);
  /* 横线纸背景 → 表面 + 分隔线 */
  --zone-bg: var(--surface);
  --paper-line: var(--separator);
  --paper-file: var(--surface);
  /* 文件夹 → 主色系（背板深 / 面板浅） */
  --folder-back: var(--primary-border);
  --folder-front: var(--primary-bg);
  /* 动作按钮 → 主色（hover 主色 hover 档） */
  --btn-default: var(--primary);
  --btn-hover: var(--primary-hover);
  /* 强调色 → 主色 */
  --accent-blue: var(--primary);
  /* 墨影（硬偏移阴影统一走半透明墨色，随外观联动，不再纯黑实色） */
  --ink-shadow: color-mix(in srgb, var(--title) 22%, transparent);
}

.files-upload--disabled {
  opacity: 0.6;
}

.files-upload--disabled .doodle-upload-container {
  cursor: not-allowed;
}

/* puffseed：不用 display:none——部分浏览器（Safari 等）对 display:none 的文件 input 不响应点击；
   改为视觉隐藏但保持可渲染，label 原生转发点击可稳定唤起选择器 */
.hidden-file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
}

/* --- FOLDER LAYERS --- */
.doodle-folder {
  position: relative;
  width: 130px;
  height: 100px;
  margin-bottom: 25px;
  animation: doodleFloat 3.5s infinite ease-in-out;
  z-index: 2;
}

.folder-back {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 85px;
  background: var(--folder-back);
  border: 3px solid var(--ink-color);
  border-radius: 10px 255px 15px 225px / 255px 10px 225px 15px;
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--title) 15%, transparent);
  z-index: 1;
}

.folder-tab {
  position: absolute;
  top: -15px;
  left: var(--size-10);
  width: 45px;
  height: var(--size-20);
  background: var(--folder-back);
  border: 3px solid var(--ink-color);
  border-bottom: none;
  border-radius: 10px 15px 0 0 / 255px 255px 0 0;
}

.folder-front {
  position: absolute;
  bottom: -2px;
  left: -var(--size-4);
  width: calc(100% + var(--size-8));
  height: 70px;
  background: var(--folder-front);
  border: 3px solid var(--ink-color);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  box-shadow: 4px 4px 0 color-mix(in srgb, var(--title) 15%, transparent);
  z-index: 3;
  transform-origin: bottom center;
  transition:
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
    background 0.3s ease;
}

.folder-smile {
  position: absolute;
  bottom: 15px;
  left: 50%;
  transform: translateX(-50%);
  width: var(--size-30);
  height: var(--size-30);
}

/* --- PAPERS --- */
.doodle-papers {
  position: absolute;
  bottom: var(--size-10);
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
}

.paper {
  position: absolute;
  bottom: var(--size-10);
  width: 55px;
  height: 70px;
  background: var(--paper-file);
  border: 2px solid var(--ink-color);
  border-radius: var(--size-4);
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  padding: var(--size-8);
  box-shadow: 2px 2px 0 color-mix(in srgb, var(--title) 10%, transparent);
}

.file-1 {
  left: 15px;
  transform: rotate(-5deg) translateY(0);
}
.file-2 {
  right: 15px;
  transform: rotate(5deg) translateY(0);
}

.scribble-line {
  height: var(--size-4);
  background: var(--ink-color);
  margin-bottom: var(--size-6);
  border-radius: 2px;
  width: 100%;
  opacity: 0.8;
}
.scribble-line.short {
  width: 60%;
}
.doodle-image-icon {
  width: 100%;
  height: 100%;
  opacity: 0.8;
}

/* --- THE NEW PERFECT BUTTON --- */
.doodle-btn {
  background: var(--btn-default);
  border: 3px solid var(--ink-color);
  padding: var(--size-12) 28px;
  border-radius: 15px 255px 15px 225px / 255px 15px 225px 15px;
  box-shadow: 4px 4px 0 var(--ink-shadow);
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  z-index: 3;
}

.btn-text {
  font-size: var(--fs-16);
  color: var(--ink-color);
  letter-spacing: var(--border-1);
  text-shadow: 2px 2px 0 var(--surface);
  transition: all 0.3s ease;
}

/* --- DECORATIONS --- */
.doodle-decor {
  position: absolute;
  z-index: 5;
  pointer-events: none;
  opacity: 0;
  transition:
    transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275),
    opacity 0.3s ease;
}

.sparkle-1 {
  width: var(--size-24);
  top: var(--size-30);
  right: var(--size-40);
  transform: scale(0) rotate(0deg);
}
.star-1 {
  width: var(--size-30);
  top: 50px;
  left: var(--size-30);
  transform: scale(0) rotate(0deg);
}
.doodle-paperclip {
  position: absolute;
  top: -15px;
  left: var(--size-20);
  width: var(--size-40);
  height: var(--size-40);
  z-index: 10;
  transform: rotate(-15deg);
}

/* --- HOVER ANIMATIONS --- */
@keyframes doodleFloat {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-6px) rotate(2deg);
  }
}

@keyframes paperWiggle {
  0%,
  100% {
    transform: rotate(-15deg) translateY(-40px);
  }
  50% {
    transform: rotate(-10deg) translateY(-45px);
  }
}
@keyframes paperWiggle2 {
  0%,
  100% {
    transform: rotate(18deg) translateY(-35px);
  }
  50% {
    transform: rotate(22deg) translateY(-30px);
  }
}

.doodle-upload-container:hover {
  transform: scale(var(--doodle-scale, 0.42)) translateY(-4px);
  box-shadow: 10px 10px 0 var(--ink-shadow);
  border-radius: 15px 225px 15px 255px / 255px 15px 225px 15px;
}

.doodle-upload-container:hover .folder-front {
  transform: scaleY(0.85) skewX(-5deg);
  background: color-mix(in srgb, var(--primary) 25%, var(--surface));
}

.doodle-upload-container:hover .file-1 {
  animation: paperWiggle 1.5s infinite ease-in-out;
}
.doodle-upload-container:hover .file-2 {
  animation: paperWiggle2 1.5s infinite ease-in-out 0.2s;
}

/* THE BUTTON UPGRADE ON HOVER */
.doodle-upload-container:hover .doodle-btn {
  background: var(--btn-hover);
  transform: scale(1.08) rotate(-3deg) translateY(-4px);
  box-shadow: 6px 6px 0 var(--ink-shadow);
}
.doodle-upload-container:hover .btn-text {
  color: var(--white);
  text-shadow: 2px 2px 0 var(--ink-shadow);
}

.doodle-upload-container:hover .doodle-decor {
  opacity: 1;
}
.doodle-upload-container:hover .sparkle-1 {
  transform: scale(1.2) rotate(15deg);
}
.doodle-upload-container:hover .star-1 {
  transform: scale(1.3) rotate(-20deg);
}

.doodle-upload-container:active {
  transform: scale(var(--doodle-scale, 0.42)) translate(6px, 6px);
  box-shadow: 2px 2px 0 var(--ink-shadow);
}
.doodle-upload-container:active .doodle-btn {
  transform: scale(0.95);
  box-shadow: 2px 2px 0 var(--ink-shadow);
}

/* 拖拽悬停高亮 */
.doodle-upload-container--drag {
  transform: scale(calc(var(--doodle-scale, 0.42) * 1.02)) translateY(-4px);
  box-shadow: 10px 10px 0 var(--ink-shadow);
}

.doodle-drop-hint {
  position: absolute;
  inset: 0;
  z-index: 12;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: inherit;
  background: color-mix(in srgb, var(--surface) 78%, transparent);
  color: var(--accent-blue);
  font-size: var(--fs-16);
  font-weight: 700;
  letter-spacing: 2px;
}

/* --- 已选文件回显 --- */
.files-echo {
  list-style: none;
  margin: var(--size-12, var(--size-12)) 0 0;
  padding: 0;
  width: 100%;
  max-width: 280px;
  display: flex;
  flex-direction: column;
  gap: var(--size-6, var(--size-6));
}

.files-echo__item {
  display: flex;
  align-items: center;
  gap: var(--size-8, var(--size-8));
  padding: var(--size-6, var(--size-6)) var(--size-10, var(--size-10));
  /* puffseed：边框走边框线变量（随主题分隔线联动），不用墨色标题线 */
  border: 2px solid var(--separator);
  border-radius: var(--size-10) var(--size-4) var(--size-10) var(--size-4);
  background: var(--surface);
  box-shadow: 2px 2px 0 var(--ink-shadow);
}

.files-echo__kind {
  flex-shrink: 0;
  padding: 1px var(--size-8);
  border: 2px solid var(--primary);
  border-radius: var(--radius-pill);
  background: var(--primary-bg);
  color: var(--primary);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

.files-echo__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink-color, #1e1e24);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

.files-echo__size {
  flex-shrink: 0;
  color: var(--accent-blue, #118ab2);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  font-variant-numeric: tabular-nums;
}

.files-echo__remove {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: var(--radius-xs);
  background: none;
  color: var(--ink-color, #1e1e24);
  cursor: pointer;
}

.files-echo__remove svg {
  width: var(--size-14);
  height: var(--size-14);
}

.files-echo__remove:hover:not(:disabled) {
  color: #e5484d;
  background: rgba(229, 72, 77, 0.12);
}
</style>
