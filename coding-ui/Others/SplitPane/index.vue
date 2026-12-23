<!--
  业务说明：coding-ui · 组合交互【SplitPane】分栏拖拽（左右两栏 + 居中拖拽把手列，形态对齐 LocalOrator 工作台分栏）
  - 布局：三列 grid（#a 左栏 + 把手列 + #b 右栏）；拖动把手调整左栏宽度（双向最小宽约束），双击把手恢复均分
  - 性能：直写 grid 列宽（不进响应式渲染链路，拖动每帧仅一次原生样式写入）；rAF 节流；
    拖动开始一次性测量容器几何，拖动中不再读写布局
  - 锁定：v-model:locked（true 时把手隐藏、无法拖动，分栏线原位保留；storage-key 传入时持久化）
  - 持久化：storage-key 传入时组件内记忆左栏宽度（拖动结束 / 恢复默认时写入，恢复时按窗口钳制）与锁定态
  - 窄视口（≤ wide-min，缺省 1024）单列堆叠：清除列宽内联样式、隐藏把手，拖拽无意义
  - 事件：pane-resize（拖动中回抛右栏实时宽度，用于同步预览设备模式等业务）
  - 快捷键：lock-hotkey（缺省 alt+l）切换锁定态；空串关闭；输入框 / 文本域 / 可编辑区内不触发

  ========== 使用示例 ==========
  <SeedSplitPane v-model:locked="locked" storage-key="my.split" @pane-resize="onResize">
    <template #a>…左栏…</template>
    <template #b>…右栏…</template>
  </SeedSplitPane>
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SeedButton from '../../Basics/Button/index.vue'

/** 快捷键解析：'alt+l' → { key: 'l', alt: true }（大小写不敏感；ctrl / shift / meta 同理） */
function parseHotkey(hotkey: string): { key: string; alt: boolean; ctrl: boolean; shift: boolean; meta: boolean } | null {
  const parts = hotkey.trim().toLowerCase().split('+').map((part) => part.trim()).filter(Boolean)
  if (!parts.length) return null
  const key = parts.pop()
  if (!key) return null
  return {
    key,
    alt: parts.includes('alt'),
    ctrl: parts.includes('ctrl') || parts.includes('control'),
    shift: parts.includes('shift'),
    meta: parts.includes('meta') || parts.includes('cmd'),
  }
}

defineOptions({ name: 'SeedSplitPane' })

const props = withDefaults(
  defineProps<{
    /** 左栏最小宽度 px */
    minA?: number
    /** 右栏最小宽度 px */
    minB?: number
    /** 把手列总宽 px（线体居中绘制于把手列） */
    dividerWidth?: number
    /** 分栏锁定（true 时把手隐藏、无法拖动；v-model:locked） */
    locked?: boolean
    /** 持久化键（传入则组件内记忆左栏宽度与锁定态；缺省由业务自行承接） */
    storageKey?: string
    /** 宽视口下限（≤ 该宽度单列堆叠、隐藏把手） */
    wideMin?: number
    /** 锁定切换快捷键（如 'alt+l'；空串关闭快捷键。输入框 / 文本域 / 可编辑区内不触发） */
    lockHotkey?: string
  }>(),
  {
    minA: 300,
    minB: 375,
    dividerWidth: 28,
    locked: false,
    storageKey: '',
    wideMin: 1024,
    lockHotkey: 'alt+l',
  },
)

const emit = defineEmits<{
  'update:locked': [value: boolean]
  /** 拖动中回抛右栏实时宽度（同步预览设备模式等业务） */
  'pane-resize': [width: number]
}>()

const lockedModel = computed({
  get: () => props.locked,
  set: (value: boolean) => emit('update:locked', value),
})

const mainElRef = ref<HTMLElement | null>(null)

/** 左栏宽度（px）；null = 默认均分 */
const editorWidth = ref<number | null>(null)
const splitDragging = ref(false)
const isWideViewport = ref(true)

/* ===== 持久化（storage-key 传入时组件内承接） ===== */

function widthStorageKey(): string {
  return `${props.storageKey}:width`
}

function lockStorageKey(): string {
  return `${props.storageKey}:locked`
}

watch(
  lockedModel,
  (locked) => {
    if (!props.storageKey) return
    try {
      if (locked) localStorage.setItem(lockStorageKey(), '1')
      else localStorage.removeItem(lockStorageKey())
    } catch {
      // 存储不可用时保持内存态
    }
  },
  { immediate: true },
)

function persistSplit() {
  if (!props.storageKey) return
  try {
    if (editorWidth.value === null) localStorage.removeItem(widthStorageKey())
    else localStorage.setItem(widthStorageKey(), String(Math.round(editorWidth.value)))
  } catch {
    // 存储不可用时忽略
  }
}

function restoreSplit() {
  if (!props.storageKey) return
  try {
    const saved = Number(localStorage.getItem(widthStorageKey()))
    if (!Number.isFinite(saved) || saved < props.minA) return
    editorWidth.value = saved
  } catch {
    // 存储不可用时保持默认均分
  }
  void nextTick(() => {
    const mainEl = mainElRef.value
    if (!mainEl || editorWidth.value === null || !isWideViewport.value) return
    const cs = getComputedStyle(mainEl)
    const available = paneAvailableWidth(cs, mainEl)
    editorWidth.value = Math.min(
      Math.max(editorWidth.value, props.minA),
      Math.max(props.minA, available - props.minB),
    )
  })
}

/* ===== 列宽直写（不经过响应式渲染链路） ===== */

function paneAvailableWidth(cs: CSSStyleDeclaration, mainEl: HTMLElement): number {
  const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
  const gap = parseFloat(cs.columnGap) || 0
  return mainEl.clientWidth - padX - gap * 2 - props.dividerWidth
}

function applySplitStyle() {
  const mainEl = mainElRef.value
  if (!mainEl) return
  if (!isWideViewport.value) {
    mainEl.style.removeProperty('grid-template-columns')
    mainEl.style.removeProperty('column-gap')
    return
  }
  if (lockedModel.value) {
    /* 锁定态：把手列隐藏（v-if 卸载），两列布局 + column-gap 提供间隔 */
    mainEl.style.gridTemplateColumns =
      editorWidth.value === null ? 'minmax(0, 1fr) minmax(0, 1fr)' : `${editorWidth.value}px minmax(${props.minB}px, 1fr)`
    mainEl.style.columnGap = '12px'
    return
  }
  /* 常态：三列（左栏 + 把手列 + 右栏），列间距归零（把手列自带呼吸边距） */
  mainEl.style.removeProperty('column-gap')
  if (editorWidth.value === null) {
    mainEl.style.removeProperty('grid-template-columns')
    return
  }
  mainEl.style.gridTemplateColumns = `${editorWidth.value}px ${props.dividerWidth}px minmax(${props.minB}px, 1fr)`
}

watch([editorWidth, isWideViewport, lockedModel], applySplitStyle)

function measureViewport() {
  isWideViewport.value = window.innerWidth > props.wideMin
}

function resetSplit() {
  if (lockedModel.value) return
  editorWidth.value = null
  persistSplit()
}

/* ===== 拖动（document 级 pointer 监听 + rAF 节流 + 一次性几何测量）：
   会话守卫防重入；pointerup / pointercancel 双保险清理，保证可无限次重复拖动 ===== */

let dragSession: number | null = null

function startSplit(event: PointerEvent) {
  if (dragSession !== null || lockedModel.value || !isWideViewport.value) return
  const mainEl = mainElRef.value
  if (!mainEl) return
  event.preventDefault()
  dragSession = event.pointerId
  splitDragging.value = true
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'

  /* 指针捕获：即使指针移出窗口 / 浏览器失焦，pointerup 仍会派发到把手列（防止会话残留） */
  const captureEl = event.currentTarget as HTMLElement
  try {
    captureEl.setPointerCapture(event.pointerId)
  } catch {
    // 捕获不可用时仅依赖 document 级监听 + 失焦兜底
  }

  const cs = getComputedStyle(mainEl)
  const rect = mainEl.getBoundingClientRect()
  const padLeft = parseFloat(cs.paddingLeft) || 0
  const baseLeft = rect.left + padLeft
  const available = paneAvailableWidth(cs, mainEl)

  let pendingX: number | null = null
  let frame = 0

  const applyWidth = (clientX: number) => {
    const editor = Math.min(
      Math.max(clientX - baseLeft - props.dividerWidth / 2, props.minA),
      available - props.minB,
    )
    if (editor === editorWidth.value) return
    editorWidth.value = editor
    emit('pane-resize', available - editor)
  }

  const flush = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    if (pendingX !== null) {
      applyWidth(pendingX)
      pendingX = null
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    if (dragSession !== e.pointerId) return
    pendingX = e.clientX
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (pendingX !== null) {
        applyWidth(pendingX)
        pendingX = null
      }
    })
  }

  const endDrag = (e: PointerEvent) => {
    if (dragSession !== e.pointerId) return
    cleanup()
  }

  /* 会话清理（幂等）：监听摘除 + 状态复位 + 捕获释放 */
  function cleanup() {
    dragSession = null
    flush()
    splitDragging.value = false
    persistSplit()
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
    document.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerup', endDrag)
    document.removeEventListener('pointercancel', endDrag)
    window.removeEventListener('blur', onWindowBlur)
    captureEl.removeEventListener('lostpointercapture', onLostCapture)
    try {
      if (captureEl.hasPointerCapture(event.pointerId)) captureEl.releasePointerCapture(event.pointerId)
    } catch {
      // 释放失败忽略
    }
  }

  /* 兜底 1：捕获丢失（元素重建 / 系统抢占）→ 立即结束会话，不留残留 */
  const onLostCapture = () => {
    if (dragSession !== null) cleanup()
  }

  /* 兜底 2：窗口失焦（拖动中按 Alt+Tab / 切窗口）→ 强制结束会话 */
  const onWindowBlur = () => {
    if (dragSession !== null) cleanup()
  }

  document.addEventListener('pointermove', onPointerMove)
  document.addEventListener('pointerup', endDrag)
  document.addEventListener('pointercancel', endDrag)
  captureEl.addEventListener('lostpointercapture', onLostCapture)
  window.addEventListener('blur', onWindowBlur)
}

onMounted(() => {
  if (props.storageKey) {
    try {
      lockedModel.value = localStorage.getItem(lockStorageKey()) === '1'
    } catch {
      // 存储不可用时保持 prop 态
    }
  }
  measureViewport()
  applySplitStyle()
  restoreSplit()
  window.addEventListener('resize', measureViewport)
  if (hotkey.value) window.addEventListener('keydown', onHotkeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measureViewport)
  if (hotkey.value) window.removeEventListener('keydown', onHotkeyDown)
})

/* ===== 锁定切换快捷键（输入框 / 文本域 / contenteditable 内不触发） ===== */
const hotkey = computed(() => parseHotkey(props.lockHotkey))

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

function onHotkeyDown(event: KeyboardEvent) {
  const parsed = hotkey.value
  if (!parsed) return
  if (event.altKey !== parsed.alt || event.ctrlKey !== parsed.ctrl || event.shiftKey !== parsed.shift || event.metaKey !== parsed.meta) return
  if (event.key.toLowerCase() !== parsed.key) return
  if (isEditableTarget(event.target)) return
  event.preventDefault()
  lockedModel.value = !lockedModel.value
}
</script>

<template>
  <div ref="mainElRef" class="senro-split-pane" :class="{ 'senro-split-pane--narrow': !isWideViewport }">
    <div class="senro-split-pane__pane"><slot name="a" /></div>

    <!-- 把手列：线体 + 拖拽把手（锁定态 v-if 卸载整列） -->
    <div
      v-if="!lockedModel && isWideViewport"
      class="senro-split-pane__divider"
      :class="{ 'senro-split-pane__divider--active': splitDragging }"
      role="separator"
      aria-orientation="vertical"
      aria-label="拖动调整左右分栏宽度"
      @pointerdown="startSplit"
      @dblclick="resetSplit"
    >
      <span class="senro-split-pane__line" aria-hidden="true" />
      <SeedButton
        type="secondary"
        size="small"
        category="circle"
        class="senro-split-pane__grip"
        tabindex="-1"
        aria-hidden="true"
        @pointerdown.stop="startSplit"
      >
        <template #icon>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 4H5v16h4" />
            <path d="M15 4h4v16h-4" />
            <path d="M10.5 12h3" />
          </svg>
        </template>
      </SeedButton>
    </div>

    <div class="senro-split-pane__pane"><slot name="b" /></div>

  </div>
</template>

<style lang="scss" scoped>
/* ===== 分栏容器：缺省三列均分（列宽由组件直写 grid-template-columns 接管） ===== */
.senro-split-pane {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr);
  /* 行充满容器高度：左右栏与把手列（含线体）随容器等高（容器无定高时 1fr 回落内容高度） */
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
}

/* 窄视口：单列堆叠（把手列卸载），拖拽无意义 */
.senro-split-pane--narrow {
  grid-template-columns: minmax(0, 1fr);
}

.senro-split-pane__pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

/* ===== 把手列：4px 线体 + 两侧呼吸边距；锁定态整列卸载 ===== */
.senro-split-pane__divider {
  position: relative;
  /* 触屏拖动：阻止触摸滚动吞掉指针序列 */
  touch-action: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  cursor: col-resize;
}

/* 轨道胶囊包裹层：绝对定位铺满，恒透明（层反馈落在可视线体上） */
/* 可视分栏线：绝对定位居中（与把手同一锚点），恒在列中线上；悬停加深主题色；拖动中主色实底 */
.senro-split-pane__line {
  position: absolute;
  left: 50%;
  top: 0;
  width: 2px;
  height: 100%;
  transform: translateX(-50%);
  border-radius: var(--radius-pill, 999px);
  background: var(--border);
  transition: background var(--dur-fast, 0.15s) ease;

  .senro-split-pane__divider:hover & {
    background: var(--primary-border, var(--primary));
  }

  .senro-split-pane__divider--active & {
    background: var(--primary);
  }
}

.senro-split-pane__grip {
  /* 绝对定位强制垂直水平居中（不随 flex 上下文变化），线体在其背后连续贯穿 */
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  transform: translate(-50%, -50%);
  cursor: col-resize;

  /* 按压态修正：Button :active 的 translateY(1px) 与此处同特异性且加载顺序靠后，需 !important 压制——
     按压保持默认位置（无按下位移效果） */
  &:active {
    transform: translate(-50%, -50%) !important;
  }
}
</style>
