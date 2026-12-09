<!--
  业务说明：全局【取色器】组件（coding-ui）
  - 类型（variant）：
    · disc / default：圆盘纯色（macOS 圆盘 + 色相弧 + HEX）· 绑定 #RRGGBB
    · square：方块纯色（SV 面板 + 色相/透明度 + HEX·RGBA）· 绑定 #RRGGBB
    · gradient：渐变色（预览块 + 节点，最多 3）· 绑定 ColorGradientValue
  - 触发器：色块按钮（纯色或渐变预览），点击弹出取色面板
  - inline：面板直出嵌入（无色块触发器；等价 live，随表单「确定」一并提交）
  - 确认业务（默认）：面板内调整为草稿，点【确认】才提交；取消 / 点外 / Esc 放弃
  - 实时业务（live）：调整即时派发

  ========== 使用示例 ==========
  <SenroColorPicker v-model="hex" aria-label="颜色" />
  <SenroColorPicker variant="square" v-model="hex" aria-label="方块取色" />
  <SenroColorPicker variant="gradient" v-model="gradient" aria-label="渐变取色" />
  <SenroColorPicker variant="disc" inline v-model="hex" aria-label="圆盘直出" />
  <SenroColorPicker variant="gradient" inline v-model="gradient" aria-label="渐变直出" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroColorPicker' })

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { ColorGradientValue, ColorGroupValue } from './colors.types'
import SenroColorGroup from '../SenroColorGroup/SenroColorGroup.vue'

type PickerVariant = 'disc' | 'square' | 'gradient' | 'default' | 'group'
type PickerValue = string | ColorGradientValue | ColorGroupValue

function isGradientValue(v: unknown): v is ColorGradientValue {
  return !!v && typeof v === 'object' && (v as ColorGradientValue).mode === 'linear'
}

function isGroupValue(v: unknown): v is ColorGroupValue {
  return !!v && typeof v === 'object' && 'mode' in (v as object)
}

function defaultGradientValue(): ColorGradientValue {
  return {
    mode: 'linear',
    angle: 0,
    stops: [
      { color: '#FFFFFF', alpha: 1, position: 0 },
      { color: '#C5C5C5', alpha: 1, position: 100 },
    ],
  }
}

function defaultSolidGroup(hex = '#C5C5C5'): ColorGroupValue {
  return { mode: 'solid', color: hex, alpha: 1 }
}

function cloneGradientValue(v: ColorGradientValue): ColorGradientValue {
  return {
    mode: 'linear',
    angle: v.angle === 90 ? 90 : 0,
    stops: v.stops.map((s) => ({ ...s })),
  }
}

function cloneGroupValue(v: ColorGroupValue): ColorGroupValue {
  if (v.mode === 'solid') return { mode: 'solid', color: v.color, alpha: v.alpha }
  return cloneGradientValue(v)
}

function resolveVariant(raw?: PickerVariant): 'disc' | 'square' | 'gradient' {
  if (raw === 'square') return 'square'
  if (raw === 'gradient' || raw === 'group') return 'gradient'
  return 'disc'
}

const props = withDefaults(
  defineProps<{
    /**
     * 绑定值
     * - disc / square：#RRGGBB
     * - gradient：ColorGradientValue
     */
    modelValue?: PickerValue
    /**
     * 取色器类型
     * - disc / default：圆盘纯色（默认）
     * - square：方块纯色
     * - gradient：渐变色（group 为兼容别名）
     */
    variant?: PickerVariant
    /** 色块尺寸（px） */
    size?: number
    /** 禁用 */
    disabled?: boolean
    /** 无障碍标签 */
    ariaLabel?: string
    /** 实时模式：面板内调整即时派发 v-model（隐藏确认 / 取消按钮） */
    live?: boolean
    /**
     * 直出模式：面板嵌入当前布局（无色块触发器）
     * - 自动按 live 派发；适合表单内「名称 + 取色器」一并点外层确定
     */
    inline?: boolean
    /**
     * 面板层级（Teleport 到 body）
     * - 默认高于后台业务弹窗遮罩（约 3100），避免在「新增色卡」等 Dialog 内被挡住
     */
    zIndex?: number
  }>(),
  {
    modelValue: '#3D7EFF',
    variant: 'disc',
    size: 28,
    disabled: false,
    ariaLabel: '选择颜色',
    live: false,
    inline: false,
    zIndex: 3600,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: PickerValue): void
  (e: 'change', value: PickerValue): void
}>()

const resolvedVariant = computed(() => resolveVariant(props.variant))
const isDisc = computed(() => resolvedVariant.value === 'disc')
const isSquare = computed(() => resolvedVariant.value === 'square')
const isGradient = computed(() => resolvedVariant.value === 'gradient')
const usesGroupPanel = computed(() => isSquare.value || isGradient.value)
/** puffseed：inline 视为 live，调整即时写入 v-model */
const isLive = computed(() => props.live || props.inline)
const isInline = computed(() => props.inline)

/* ===== 颜色换算 ===== */

interface Hsv {
  h: number
  s: number
  v: number
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1]!, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function rgbToHex(r: number, g: number, b: number): string {
  const to2 = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0')
  return `#${to2(r)}${to2(g)}${to2(b)}`.toUpperCase()
}

function rgbToHsv(r: number, g: number, b: number): Hsv {
  const rr = r / 255
  const gg = g / 255
  const bb = b / 255
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === rr) h = ((gg - bb) / d) % 6
    else if (max === gg) h = (bb - rr) / d + 2
    else h = (rr - gg) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max === 0 ? 0 : d / max, v: max }
}

function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const c = v * s
  const hh = (h % 360) / 60
  const x = c * (1 - Math.abs((hh % 2) - 1))
  let rr = 0
  let gg = 0
  let bb = 0
  if (hh >= 0 && hh < 1) [rr, gg, bb] = [c, x, 0]
  else if (hh < 2) [rr, gg, bb] = [x, c, 0]
  else if (hh < 3) [rr, gg, bb] = [0, c, x]
  else if (hh < 4) [rr, gg, bb] = [0, x, c]
  else if (hh < 5) [rr, gg, bb] = [x, 0, c]
  else [rr, gg, bb] = [c, 0, x]
  const m = v - c
  return { r: (rr + m) * 255, g: (gg + m) * 255, b: (bb + m) * 255 }
}

/* ===== 状态 ===== */

const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({})

/** 当前 HSV（拖动过程中由此驱动输出）；angle 为取色盘圆点极角（deg） */
const hue = ref(210)
const sat = ref(1)
const val = ref(1)
const angle = ref(-90)

/** 正在面板内拖动（取色盘 / 色相条）：期间不从外部值反向同步 */
let svDragging = false
let hueDragging = false

const currentHex = computed(() => {
  const { r, g, b } = hsvToRgb(hue.value, sat.value, val.value)
  return rgbToHex(r, g, b)
})

/** 方块 / 渐变面板草稿（打开时从 modelValue 拷贝；确认后提交） */
const groupDraft = ref<ColorGroupValue>(defaultSolidGroup())

const swatchStyle = computed(() => {
  if (isGradient.value) {
    const value = isGradientValue(props.modelValue) ? props.modelValue : defaultGradientValue()
    const stops = [...value.stops]
      .sort((a, b) => a.position - b.position)
      .map((s) => {
        const rgb = hexToRgb(s.color) || { r: 197, g: 197, b: 197 }
        return `rgba(${rgb.r},${rgb.g},${rgb.b},${s.alpha}) ${s.position}%`
      })
    const dir = value.angle === 90 ? 'to bottom' : 'to right'
    return {
      background: `linear-gradient(${dir}, ${stops.join(', ')}), repeating-conic-gradient(#d0d0d0 0% 25%, #fff 0% 50%) 0 0 / 6px 6px`,
    }
  }
  const hex =
    typeof props.modelValue === 'string'
      ? props.modelValue
      : isGroupValue(props.modelValue) && props.modelValue.mode === 'solid'
        ? props.modelValue.color
        : '#3D7EFF'
  return { background: hex }
})

/**
 * 圆形取色盘背景：径向半径映射明暗 —
 * 圆心白核（s=0, v=1）→ 中带纯色（s=1, v=1）→ 圆缘深黑（s=1, v=0），渐变口径对齐 macOS 圆盘
 */
const discBackground = computed(() => {
  const h = Math.round(hue.value)
  return [
    'radial-gradient(circle, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0) 36%)',
    'radial-gradient(circle, rgba(0, 0, 0, 0) 42%, rgba(0, 0, 0, 1) 96%)',
    `hsl(${h}, 100%, 50%)`,
  ].join(', ')
})

/** 取色盘旋钮位置：由极角 + 半径比例换算为百分比坐标（旋钮本体为白色圆钮，色芯内嵌） */
const discThumbStyle = computed(() => {
  const rp = sat.value < 1 ? sat.value / 2 : 0.5 + (1 - val.value) / 2
  const rad = (angle.value * Math.PI) / 180
  const x = 50 + rp * 50 * Math.cos(rad)
  const y = 50 + rp * 50 * Math.sin(rad)
  return { left: `${x}%`, top: `${y}%` }
})

/* ===== 色相彩虹弧（沿取色盘右缘） ===== */

// puffseed：参考 macOS 圆盘取色器 —— 完整 0°~360° 色相环压缩进右缘弧段，
// conic-gradient 按弧段扫角比例布点，radial + conic 双遮罩裁出带描边的环形色带
/** 弧段几何：自 12 点钟方向顺时针的起始角与扫角（deg），尾端延伸至正下方（10° + 170° = 180°） */
const HUE_ARC_START = 10
const HUE_ARC_SWEEP = 170
/** 弧容器边长（px）与色相滑轨中径（px，相对容器中心） */
const HUE_ARC_SIZE = 216
const HUE_ARC_RADIUS = 94

/** 彩虹弧背景：色相环压缩进弧段扫角（0% ~ SWEEP/360 区间布满色相点，其余角度由遮罩裁掉） */
const arcBackground = computed(() => {
  const ratio = HUE_ARC_SWEEP / 360
  const stops: string[] = []
  for (let h = 0; h <= 360; h += 30) {
    stops.push(`hsl(${h}, 100%, 50%) ${((h / 360) * ratio * 100).toFixed(2)}%`)
  }
  return `conic-gradient(from ${HUE_ARC_START}deg, ${stops.join(', ')})`
})

/** 色相拨片位置与姿态：由当前色相换算弧上极坐标，拨片随弧段切向旋转（参考图拨动样式） */
const hueThumbStyle = computed(() => {
  const deg = HUE_ARC_START + (hue.value / 360) * HUE_ARC_SWEEP
  const a = (deg * Math.PI) / 180
  const x = HUE_ARC_SIZE / 2 + HUE_ARC_RADIUS * Math.sin(a)
  const y = HUE_ARC_SIZE / 2 - HUE_ARC_RADIUS * Math.cos(a)
  return {
    left: `${((x / HUE_ARC_SIZE) * 100).toFixed(2)}%`,
    top: `${((y / HUE_ARC_SIZE) * 100).toFixed(2)}%`,
    transform: `translate(-50%, -50%) rotate(${deg.toFixed(2)}deg)`,
  }
})

/* 实时 / 直出：草稿色变化即对外派发（面板打开期间生效；拖动中由 dragging 守卫阻断反向同步） */
watch(currentHex, (hex) => {
  if (!isLive.value || !open.value || !isDisc.value) return
  const current = typeof props.modelValue === 'string' ? props.modelValue : ''
  if (hex.toUpperCase() !== current.toUpperCase()) {
    emit('update:modelValue', hex)
    emit('change', hex)
  }
})

function syncFromModel() {
  if (isGradient.value) {
    groupDraft.value = cloneGradientValue(
      isGradientValue(props.modelValue) ? props.modelValue : defaultGradientValue(),
    )
    return
  }
  if (isSquare.value) {
    const hex = typeof props.modelValue === 'string' ? props.modelValue : '#3D7EFF'
    groupDraft.value = defaultSolidGroup(hex)
    return
  }
  if (svDragging || hueDragging) return
  const hex = typeof props.modelValue === 'string' ? props.modelValue : '#3D7EFF'
  const rgb = hexToRgb(hex)
  if (!rgb) return
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b)
  hue.value = hsv.h
  sat.value = hsv.s
  val.value = hsv.v
  // 极角保持不变：外部值同步只影响圆点半径，避免圆点跳位
}

watch(() => props.modelValue, syncFromModel, { immediate: true, deep: true })

function emitPickerValue(next: PickerValue) {
  emit('update:modelValue', next)
  emit('change', next)
}

function onGroupDraftUpdate(next: ColorGroupValue) {
  groupDraft.value = cloneGroupValue(next)
  if (!isLive.value) return
  if (isSquare.value && next.mode === 'solid') {
    emitPickerValue(next.color)
    return
  }
  if (isGradient.value && next.mode === 'linear') {
    emitPickerValue(cloneGradientValue(next))
  }
}

/** 确认：提交当前草稿颜色（对外派发 v-model / change）并关闭面板 */
function confirmColor() {
  if (isSquare.value) {
    const hex = groupDraft.value.mode === 'solid' ? groupDraft.value.color : currentHex.value
    emitPickerValue(hex)
    open.value = false
    return
  }
  if (isGradient.value) {
    const next =
      groupDraft.value.mode === 'linear'
        ? cloneGradientValue(groupDraft.value)
        : defaultGradientValue()
    emitPickerValue(next)
    open.value = false
    return
  }
  const hex = currentHex.value
  const current = typeof props.modelValue === 'string' ? props.modelValue : ''
  if (hex.toUpperCase() !== current.toUpperCase()) {
    emitPickerValue(hex)
  }
  open.value = false
}

/** 取消：放弃草稿并关闭面板（草稿本就不对外派发，重开时从 v-model 重新同步） */
function cancelColor() {
  open.value = false
}

/* ===== 面板定位 ===== */

const PANEL_W = 264

function placePanel() {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const left = Math.min(rect.left, window.innerWidth - PANEL_W - 12)
  const below = rect.bottom + 8
  const estimatedH = usesGroupPanel.value ? 420 : 296
  const top = below + estimatedH > window.innerHeight - 8 ? Math.max(8, rect.top - estimatedH - 8) : below
  panelStyle.value = {
    left: `${Math.max(8, left)}px`,
    top: `${top}px`,
    zIndex: String(props.zIndex),
  }
}

async function toggle() {
  if (props.disabled) return
  open.value = !open.value
  if (open.value) {
    syncFromModel()
    await nextTick()
    placePanel()
  }
}

/* ===== 圆形取色盘拖动 ===== */

const svRef = ref<HTMLElement | null>(null)

/** 圆点：极角跟随指针方向，半径映射 明暗/饱和（中点前调饱和、中点后调明度） */
function applySvFromPointer(event: PointerEvent) {
  const el = svRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const dx = event.clientX - (rect.left + rect.width / 2)
  const dy = event.clientY - (rect.top + rect.height / 2)
  const rp = Math.min(1, Math.hypot(dx, dy) / (rect.width / 2))
  angle.value = (Math.atan2(dy, dx) * 180) / Math.PI
  if (rp <= 0.5) {
    sat.value = rp * 2
    val.value = 1
  } else {
    sat.value = 1
    val.value = 1 - (rp - 0.5) * 2
  }
}

function onSvDown(event: PointerEvent) {
  if (props.disabled) return
  svDragging = true
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  applySvFromPointer(event)
}

function onSvMove(event: PointerEvent) {
  if (!svDragging) return
  applySvFromPointer(event)
}

function onSvUp() {
  svDragging = false
}

/* ===== 色相弧拖动 ===== */

const hueRef = ref<HTMLElement | null>(null)

/** 色相：指针相对盘心的极角反解弧上位置，钳制在弧段内映射 0°~360° 色相 */
function applyHueFromPointer(event: PointerEvent) {
  const el = hueRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const dx = event.clientX - (rect.left + rect.width / 2)
  const dy = event.clientY - (rect.top + rect.height / 2)
  const ang = (Math.atan2(dx, -dy) * 180) / Math.PI
  const t = Math.min(HUE_ARC_SWEEP, Math.max(0, (ang - HUE_ARC_START + 360) % 360))
  hue.value = (t / HUE_ARC_SWEEP) * 360
}

function onHueDown(event: PointerEvent) {
  if (props.disabled) return
  hueDragging = true
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  applyHueFromPointer(event)
}

function onHueMove(event: PointerEvent) {
  if (!hueDragging) return
  applyHueFromPointer(event)
}

function onHueUp() {
  hueDragging = false
}

/* ===== HEX 输入 ===== */

const hexDraft = ref('')
const hexFocused = ref(false)

const hexDisplay = computed(() => (hexFocused.value ? hexDraft.value : currentHex.value))

function onHexFocus() {
  hexFocused.value = true
  hexDraft.value = currentHex.value
}

function onHexInput(event: Event) {
  hexDraft.value = (event.target as HTMLInputElement).value
}

function commitHex() {
  hexFocused.value = false
  const rgb = hexToRgb(hexDraft.value)
  if (!rgb) {
    hexDraft.value = currentHex.value
    return
  }
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b)
  hue.value = hsv.h
  sat.value = hsv.s
  val.value = hsv.v
}

/* ===== 外部点击 / Esc 关闭 ===== */

function onDocPointerDown(event: MouseEvent) {
  // puffseed：直出模式常驻面板，不因点外关闭
  if (!open.value || isInline.value) return
  const target = event.target as Node | null
  if (target && (triggerRef.value?.contains(target) || panelRef.value?.contains(target))) return
  // puffseed：嵌套圆盘取色器也 Teleport 到 body，点击其子面板时不关闭本层
  if (target instanceof Element && target.closest('.senro-color-picker__panel')) return
  open.value = false
}

function onDocKeydown(event: KeyboardEvent) {
  if (isInline.value) return
  if (event.key === 'Escape' && open.value) open.value = false
}

/** puffseed：直出时面板常开并同步草稿，供 live 派发与 SenroColorGroup 渲染 */
watch(
  isInline,
  (inline) => {
    if (!inline) return
    open.value = true
    syncFromModel()
  },
  { immediate: true },
)

const panelRef = ref<HTMLElement | null>(null)

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', onDocPointerDown, true)
  document.addEventListener('keydown', onDocKeydown)
}

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  document.removeEventListener('keydown', onDocKeydown)
})
</script>

<template>
  <span class="senro-color-picker" :class="{ 'senro-color-picker--inline': isInline }">
    <SenroTooltip v-if="!isInline" :content="ariaLabel" placement="top">
      <button
        ref="triggerRef"
        type="button"
        class="senro-color-picker__swatch"
        :style="{ ...swatchStyle, width: `${size}px`, height: `${size}px` }"
        :disabled="disabled"
        :aria-label="ariaLabel"
        @click="toggle"
      >
        <span v-if="disabled" class="senro-color-picker__mask" />
      </button>
    </SenroTooltip>

    <!-- puffseed：inline 时 Teleport disabled，面板嵌在表单内直出 -->
    <Teleport to="body" :disabled="isInline">
      <div
        v-if="open || isInline"
        ref="panelRef"
        class="senro-color-picker__panel"
        :class="{
          'senro-color-picker__panel--group': usesGroupPanel,
          'senro-color-picker__panel--inline': isInline,
        }"
        :style="isInline ? undefined : panelStyle"
        :role="isInline ? 'group' : 'dialog'"
        :aria-label="ariaLabel || '取色器'"
      >
        <!-- 方块纯色 / 渐变色面板 -->
        <SenroColorGroup
          v-if="usesGroupPanel"
          :model-value="groupDraft"
          :panel="isSquare ? 'square' : 'gradient'"
          :disabled="disabled"
          @update:model-value="onGroupDraftUpdate"
        />

        <template v-else>
          <!-- 取色舞台：圆盘 + 右缘色相弧同圆心叠放 -->
          <div class="senro-color-picker__body">
            <div class="senro-color-picker__stage">
              <!-- 色相彩虹弧：白色描边层 + 彩虹层 + 白色拨片 -->
              <div class="senro-color-picker__arc senro-color-picker__arc--outline" aria-hidden="true" />
              <div
                ref="hueRef"
                class="senro-color-picker__arc senro-color-picker__arc--track"
                :style="{ background: arcBackground }"
                role="slider"
                aria-label="色相"
                :aria-valuemin="0"
                :aria-valuemax="360"
                :aria-valuenow="Math.round(hue)"
                @pointerdown="onHueDown"
                @pointermove="onHueMove"
                @pointerup="onHueUp"
                @pointercancel="onHueUp"
              />
              <span class="senro-color-picker__hue-thumb" :style="hueThumbStyle">
                <span class="senro-color-picker__hue-dot" :style="{ background: currentHex }" />
              </span>

              <!-- 圆形取色盘：白色 bezel + 旋钮滑动选色 -->
              <div class="senro-color-picker__ring">
                <div
                  ref="svRef"
                  class="senro-color-picker__disc"
                  :style="{ background: discBackground }"
                  @pointerdown="onSvDown"
                  @pointermove="onSvMove"
                  @pointerup="onSvUp"
                  @pointercancel="onSvUp"
                >
                  <span class="senro-color-picker__thumb" :style="discThumbStyle">
                    <span class="senro-color-picker__thumb-dot" :style="{ background: currentHex }" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- HEX 输入 -->
          <div class="senro-color-picker__hex-row">
            <span class="senro-color-picker__hex-dot" :style="{ background: currentHex }" />
            <input
              class="senro-color-picker__hex"
              type="text"
              maxlength="7"
              spellcheck="false"
              :value="hexDisplay"
              aria-label="颜色十六进制值"
              @input="onHexInput"
              @focus="onHexFocus"
              @blur="commitHex"
              @keydown.enter="commitHex"
            >
          </div>
        </template>

        <!-- 取消 / 确认（实时 / 直出隐藏，调整即提交） -->
        <div v-if="!isLive" class="senro-color-picker__actions">
          <SenroButton type="secondary" round size="small" @click="cancelColor">取消</SenroButton>
          <SenroButton round size="small" @click="confirmColor">确认</SenroButton>
        </div>
      </div>
    </Teleport>
  </span>
</template>

<style lang="scss" scoped>
.senro-color-picker {
  position: relative;
  display: inline-flex;

  &--inline {
    display: block;
    width: 100%;
  }
}

/* 色块触发器 */
.senro-color-picker__swatch {
  position: relative;
  padding: 0;
  border: var(--border-1) solid var(--separator);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: box-shadow var(--dur-fast) ease, border-color var(--dur-fast) ease;

  &:hover:not(:disabled) {
    border-color: var(--primary-border);
    box-shadow: 0 0 0 3px var(--primary-bg);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.senro-color-picker__mask {
  position: absolute;
  inset: 0;
}

/* 取色面板 */
.senro-color-picker__panel {
  position: fixed;
  /* puffseed：默认 CSS 兜底；运行时由 panelStyle.zIndex（默认 3600）覆盖，高于后台弹窗 3100 */
  z-index: 3600;
  width: 240px;
  padding: var(--size-12);
  border: var(--border-1) solid var(--separator);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: 0 var(--size-8) var(--size-24) rgba(0, 0, 0, 0.16);

  &--group {
    width: 264px;
  }

  /* puffseed：表单内直出——相对定位、去浮层阴影，宽度跟随字段 */
  &--inline {
    position: relative;
    left: auto;
    top: auto;
    z-index: auto;
    width: 100%;
    max-width: 280px;
    box-shadow: none;
    border-color: var(--border);
  }
}

/* 取色舞台：圆盘与色相弧同圆心叠放（右留白容纳弧条外扩） */
.senro-color-picker__body {
  display: flex;
  justify-content: center;
  padding-right: var(--size-16);
}

.senro-color-picker__stage {
  position: relative;
  width: 184px;
  height: 184px;
}

/* 白色 bezel 外圈：微立体高光 + 内阴影拟物（参考图白色圆盘框） */
.senro-color-picker__ring {
  position: absolute;
  inset: 0;
  padding: 9px;
  border-radius: 50%;
  background: linear-gradient(150deg, #ffffff 0%, #f4f4f7 55%, #e9e9ee 100%);
  box-shadow:
    0 6px 18px rgba(0, 0, 0, 0.2),
    0 1px 3px rgba(0, 0, 0, 0.12),
    inset 0 1px 2px rgba(255, 255, 255, 0.9),
    inset 0 -2px 5px rgba(0, 0, 0, 0.08);
}

/* 圆形取色盘：径向渐变 白心核 → 纯色 → 深黑缘 */
.senro-color-picker__disc {
  position: relative;
  width: 164px;
  height: 164px;
  border-radius: 50%;
  cursor: crosshair;
  touch-action: none;
  box-shadow:
    inset 0 0 0 1px rgba(0, 0, 0, 0.08),
    inset 0 3px 10px rgba(0, 0, 0, 0.18);
}

/* 盘面玻璃高光（参考图顶部弧面反光） */
.senro-color-picker__disc::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(120% 90% at 50% 12%, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0) 55%);
  pointer-events: none;
}

/* 取色盘旋钮：白色圆钮（拟物旋钮），色芯内嵌 */
.senro-color-picker__thumb {
  position: absolute;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 30%, #ffffff 0%, #f3f3f6 55%, #e5e5ea 100%);
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.4),
    inset 0 1px 2px #fff,
    inset 0 -2px 4px rgba(0, 0, 0, 0.14);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.senro-color-picker__thumb-dot {
  width: var(--size-12);
  height: var(--size-12);
  border-radius: 50%;
  box-shadow:
    inset 0 0 0 1px rgba(0, 0, 0, 0.18),
    0 0 0 2px rgba(255, 255, 255, 0.85);
}

/* 色相彩虹弧层：conic 色相环 + radial/conic 双遮罩裁出环形弧段 */
.senro-color-picker__arc {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 216px;
  height: 216px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

/* 白色描边层（贴纸式外轮廓，带宽比彩虹层各多 2px / 弧段各多 2°） */
.senro-color-picker__arc--outline {
  background: #fff;
  -webkit-mask-image:
    radial-gradient(circle closest-side, transparent 0 83px, #000 83px 105px, transparent 105px),
    conic-gradient(from 8deg, #000 0 174deg, transparent 174deg);
  -webkit-mask-composite: source-in;
  mask-image:
    radial-gradient(circle closest-side, transparent 0 83px, #000 83px 105px, transparent 105px),
    conic-gradient(from 8deg, #000 0 174deg, transparent 174deg);
  mask-composite: intersect;
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.22));
}

/* 彩虹色带层：唯一可交互层（radial 裁 86~102px 环带 + conic 裁 10°~180° 弧段） */
.senro-color-picker__arc--track {
  cursor: pointer;
  touch-action: none;
  pointer-events: auto;
  -webkit-mask-image:
    radial-gradient(circle closest-side, transparent 0 86px, #000 86px 102px, transparent 102px),
    conic-gradient(from 10deg, #000 0 170deg, transparent 170deg);
  -webkit-mask-composite: source-in;
  mask-image:
    radial-gradient(circle closest-side, transparent 0 86px, #000 86px 102px, transparent 102px),
    conic-gradient(from 10deg, #000 0 170deg, transparent 170deg);
  mask-composite: intersect;
}

/* 色相拨片：白色圆角拨钮（拟物），随弧段切向旋转（rotate 由内联样式按极角注入） */
.senro-color-picker__hue-thumb {
  position: absolute;
  display: grid;
  place-items: center;
  width: var(--size-36);
  height: var(--size-36);
  /* 色芯向旋转后的外缘（上方）偏移，贴合参考图拨钮构图 */
  padding-bottom: var(--size-6);
  border-radius: 11px;
  background: linear-gradient(160deg, #ffffff 0%, #eceff3 100%);
  box-shadow:
    0 4px 10px rgba(0, 0, 0, 0.38),
    0 1px 3px rgba(0, 0, 0, 0.22),
    inset 0 1px 2px #fff,
    inset 0 -1px 3px rgba(0, 0, 0, 0.08),
    0 0 0 1px rgba(0, 0, 0, 0.06);
  pointer-events: none;
}

/* 拨钮左下侧防滑刻点（参考图细节） */
.senro-color-picker__hue-thumb::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 58%;
  width: 3px;
  height: 13px;
  transform: translateY(-50%);
  background: radial-gradient(circle, #b9bdc4 1.1px, transparent 1.4px) 0 0 / 3px 5px repeat-y;
}

.senro-color-picker__hue-dot {
  width: var(--size-14);
  height: var(--size-14);
  border-radius: 50%;
  box-shadow:
    0 0 0 2px #ffffff,
    0 0 0 3px rgba(0, 0, 0, 0.18),
    inset 0 1px 2px rgba(0, 0, 0, 0.25);
}

/* HEX 行 */
.senro-color-picker__hex-row {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  margin-top: var(--size-12);
}

.senro-color-picker__hex-dot {
  flex-shrink: 0;
  width: var(--size-16);
  height: var(--size-16);
  border-radius: var(--radius-xs);
  border: var(--border-1) solid var(--separator);
}

.senro-color-picker__hex {
  flex: 1;
  min-width: 0;
  height: var(--size-28);
  padding: 0 var(--size-10);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--main-text);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: var(--lh-22);
  outline: none;

  &:focus {
    border-color: var(--primary-border);
    background: var(--surface);
  }
}

/* 底部操作行：取消（次要）/ 确认（主要），按钮样式由全局按钮组件承接 */
.senro-color-picker__actions {
  display: flex;
  gap: var(--size-8);
  margin-top: var(--size-12);
}

.senro-color-picker__actions :deep(.senro-button) {
  flex: 1;
}
</style>
