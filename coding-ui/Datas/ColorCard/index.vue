<!--
  业务说明：coding-ui · 【ColorCard 颜色卡】预览组件
  - 形态：横向色块条；悬停放大（邻项联动缩放）；点击复制色值
  - 数据：colors 支持 string[] 或 { color?, gradient?, label? }[]；缺省内置 10 色板；字符串含 gradient( 自动识别为渐变，对象项传 gradient 字段即渐变色板（点击复制完整渐变串）
  - 约定：复制成功 tip 短暂显示成功文案（copied-tip 缺省 ✅Copy，可自定义如 ✅设置成功）；经 @copy 回传

  ========== 使用示例 ==========
  <SeedColorCard />
  <SeedColorCard :colors="['#e11d48', '#3b82f6', '#10b981']" @copy="onCopy" />
  <SeedColorCard :colors="[{ color: '#8b5cf6', label: 'Violet' }]" />
  <SeedColorCard copied-tip="✅设置成功" />
-->
<script lang="ts">
export type { ColorCardItem } from './types'
export { SENRO_COLOR_CARD_DEFAULTS, SENRO_COLOR_CARD_GRADIENTS } from './constants'
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { SENRO_COLOR_CARD_DEFAULTS } from './constants'
import type { ColorCardItem } from './types'

defineOptions({ name: 'SeedColorCard' })


const props = withDefaults(
  defineProps<{
    /** 色板：色值 / 渐变串（含 gradient( 自动识别）或 { color, gradient, label }；空则用内置默认板 */
    colors?: Array<string | ColorCardItem>
    /** 整组禁用 */
    disabled?: boolean
    /** 复制成功 tip 文案（缺省 ✅Copy；如「✅设置成功」） */
    copiedTip?: string
  }>(),
  {
    colors: () => [],
    disabled: false,
    copiedTip: '✅Copy',
  },
)

const emit = defineEmits<{
  /** 点击色块：色值 + 是否复制成功 */
  copy: [color: string, success: boolean]
  /** 选中色块（无论复制成败） */
  select: [color: string]
}>()

const copiedColor = ref('')
let copiedTimer: ReturnType<typeof setTimeout> | null = null

/** 渐变串识别（字符串 / 对象项均可） */
function isGradient(value: string) {
  return value.includes('gradient(')
}

/** 单项复制值（渐变优先） */
function itemValue(item: ColorCardItem) {
  return item.gradient || item.color || ''
}

const swatches = computed<ColorCardItem[]>(() => {
  const list = props.colors?.length ? props.colors : SENRO_COLOR_CARD_DEFAULTS
  return list.map((item) => {
    if (typeof item === 'string') {
      const value = item.trim()
      return isGradient(value)
        ? { gradient: value, label: value }
        : { color: value, label: value }
    }
    const gradient = String(item.gradient || '').trim()
    const color = String(item.color || '').trim()
    return {
      color: isGradient(color) ? '' : color,
      gradient,
      label: (item.label || gradient || color).trim() || color,
    }
  }).filter((item) => item.color || item.gradient)
})

/** 色块填充变量：纯色走 --senro-cc-color，渐变追加 --senro-cc-gradient */
function swatchStyle(item: ColorCardItem) {
  const style: Record<string, string> = {}
  if (item.gradient) style['--senro-cc-gradient'] = item.gradient
  if (item.color) style['--senro-cc-color'] = item.color
  else if (!item.gradient) style['--senro-cc-color'] = 'transparent'
  return style
}

function tipText(item: ColorCardItem) {
  return copiedColor.value === itemValue(item) ? props.copiedTip : item.label || itemValue(item)
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof document === 'undefined' || !text) return false
  try {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 降级 */
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  try {
    textarea.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    textarea.remove()
  }
}

async function onPick(item: ColorCardItem) {
  const value = itemValue(item)
  if (props.disabled || !value) return
  emit('select', value)
  const ok = await copyToClipboard(value)
  emit('copy', value, ok)
  if (!ok) return
  if (copiedTimer) clearTimeout(copiedTimer)
  copiedColor.value = value
  copiedTimer = setTimeout(() => {
    copiedColor.value = ''
    copiedTimer = null
  }, 1200)
}

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer)
})
</script>

<template>
  <div
    class="senro-color-card"
    :class="{ 'is-disabled': disabled }"
    role="list"
    aria-label="颜色卡"
  >
    <button
      v-for="(item, index) in swatches"
      :key="`${item.gradient || item.color}-${index}`"
      type="button"
      class="senro-color-card__swatch"
      :class="{ 'is-copied': copiedColor === itemValue(item), 'is-gradient': !!item.gradient }"
      role="listitem"
      :style="swatchStyle(item)"
      :data-tip="tipText(item)"
      :aria-label="`复制颜色 ${item.label || itemValue(item)}`"
      :disabled="disabled"
      @click="onPick(item)"
    />
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
