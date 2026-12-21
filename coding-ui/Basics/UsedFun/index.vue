<!--
  业务说明：coding-ui · 【UsedFun】常用功能图标（六合一业务整合组件）
  - 业务类型 type（各类型支持对应业务逻辑）：
    · filter：漏斗 + 下拉单选（v-model 绑定选中值；选中非空时图标保持激活态；列表过滤由业务接管）
    · close：关闭入口，派发 click（默认无 Tooltip，语义自明；tooltip=true 开启气泡）
    · copy：点击复制 text 到剪贴板（clipboard 优先 / execCommand 兜底），成功切换对勾、可选 Toast
    · help：帮助入口，派发 click（悬停警告色）
    · refresh：刷新入口，派发 click
    · delete：删除入口，派发 click（悬停错误色）
  - 尺寸两档：default 30×30（默认）/ small 24×24；交互配色按类型口径（copy/filter/close/refresh 主色、
    help 警告色、delete 错误色）
  - 下拉浮层（filter）：Teleport 至 body 并 fixed 定位（按触发钮矩形实时计算，滚动 / 缩放跟随重算），
    规避玻璃卡片等层叠上下文遮挡；点击外部 / Esc 收起
  - 约定：点击类仅派发事件，确认 / 数据变更由业务接管；样式统一走站点 Token

  ========== 使用示例 ==========
  <SeedUsedFun type="copy" text="复制内容" />
  <SeedUsedFun type="filter" v-model="filterValue" :options="[{ value: '', label: '全部' }]" />
  <SeedUsedFun type="delete" label="删除该项" @click="remove(id)" />
  <SeedUsedFun type="close" size="small" label="关闭对话框" @click="handleClose" />
-->
<script lang="ts">
export type { UsedFunType, UsedFunSize, UsedFunOption } from './types'
</script>

<script setup lang="ts">
import type { UsedFunOption, UsedFunSize, UsedFunType } from './types'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useToast } from '../../Notices/Toast/index.vue'

defineOptions({ name: 'SeedUsedFun' })

const props = withDefaults(
  defineProps<{
    /** 业务类型 */
    type: UsedFunType
    /** 尺寸：default 30×30 / small 24×24 */
    size?: UsedFunSize
    /** 无障碍 / 悬停提示文案（缺省按类型取默认文案） */
    label?: string
    /** 禁用 */
    disabled?: boolean
    /** type=filter：筛选项 */
    options?: UsedFunOption[]
    /** type=copy：待复制的文本（为空时不执行复制） */
    text?: string
    /** type=copy：默认态提示文案 */
    copyLabel?: string
    /** type=copy：成功态提示文案 */
    successLabel?: string
    /** type=copy：成功态持续时长（ms） */
    duration?: number
    /** type=copy：指示器模式——只展示图标状态、不自行复制，配合 copied 受控属性使用 */
    indicator?: boolean
    /** type=copy：受控复制态（指示器模式使用） */
    copied?: boolean
    /** type=copy：复制成功是否触发全局 Toast（需根节点已挂载 Toast） */
    notify?: boolean
    /** 提示浮层与图标的间距（px，默认 8） */
    tooltipGap?: number
    /** 提示浮层层级（宿主浮层层级高于默认 1500 时须显式传更高值，避免气泡被压在宿主下面） */
    tooltipZIndex?: number
    /** type=close：是否启用悬停 Tooltip 气泡（默认关闭——关闭叉号语义自明；label 始终作 aria-label） */
    tooltip?: boolean
  }>(),
  {
    size: 'default',
    label: '',
    disabled: false,
    options: () => [],
    text: '',
    copyLabel: '复制',
    successLabel: '已复制',
    duration: 1600,
    indicator: false,
    copied: false,
    notify: true,
    tooltipGap: 8,
    tooltipZIndex: 1500,
    tooltip: false,
  },
)

const model = defineModel<string>({ default: '' })

const emit = defineEmits<{
  /** type=close / help / refresh / delete：点击 */
  click: [event: MouseEvent]
  /** type=copy：复制结果（success） */
  copied: [success: boolean]
  /** type=filter：选中变化（与 v-model 同步后再派发） */
  change: [value: string]
}>()

/** 各类型缺省文案（业务未传 label 时兜底） */
const DEFAULT_LABELS: Record<UsedFunType, string> = {
  filter: '筛选',
  close: '关闭',
  copy: '复制',
  help: '帮助',
  refresh: '刷新',
  delete: '删除',
}

/** 当前生效文案 */
const labelText = computed(() => props.label || DEFAULT_LABELS[props.type])

/* ===== type=close / help / refresh / delete：点击派发 ===== */

/** 点击派发（禁用时拦截并阻止冒泡，避免误触外层可点击容器） */
function onClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}

/* ===== type=copy：剪贴板复制 ===== */

/** 组件内部复制态（非指示器模式） */
const innerCopied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | null = null

/** 当前展示的复制态 */
const isCopied = computed(() => (props.indicator ? props.copied : innerCopied.value))

/** 点击处理：指示器模式不响应 */
function onCopyClick(event: MouseEvent) {
  if (props.indicator) return
  event.stopPropagation()
  void handleCopy()
}

/** 剪贴板写入（Clipboard API 优先；失败回退 execCommand） */
async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof document === 'undefined' || !text) return false

  try {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 权限被拒或浏览器限制：走降级方案 */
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

/** 执行复制并更新成功态 / Toast */
async function handleCopy() {
  if (props.disabled) return
  const text = props.text ?? ''
  if (!text) {
    emit('copied', false)
    return
  }
  const success = await copyToClipboard(text)
  if (copiedTimer) {
    clearTimeout(copiedTimer)
    copiedTimer = null
  }
  if (success) {
    innerCopied.value = true
    if (props.notify) useToast().notify(props.successLabel)
    copiedTimer = setTimeout(() => {
      innerCopied.value = false
      copiedTimer = null
    }, props.duration)
  }
  emit('copied', success)
}

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer)
})

/* ===== type=filter：漏斗 + 下拉单选 ===== */

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
/** 下拉菜单节点（视口钳制用） */
const menuRef = ref<HTMLElement | null>(null)
/** 下拉 fixed 定位样式（Teleport 后挂 body，JS 按触发钮矩形实时计算） */
const menuStyle = ref<Record<string, string>>({})

const EDGE = 8
/** 触发钮 → 下拉的垂直间距 */
const MENU_GAP = 12

/** 依据触发钮矩形计算下拉 fixed 定位（右缘对齐触发钮，窄屏由 JS 钳制进视口） */
function updateMenuPosition() {
  const root = rootRef.value
  if (!root) return
  const rect = root.getBoundingClientRect()
  menuStyle.value = {
    position: 'fixed',
    top: `${rect.bottom + MENU_GAP}px`,
    left: `${rect.right}px`,
    transform: 'translateX(-100%)',
    zIndex: '2200',
  }
  void nextTick(() => clampMenuToViewport())
}

/** 将已渲染下拉平移进视口（窄屏贴屏右缘时不裁切） */
function clampMenuToViewport() {
  const el = menuRef.value
  if (!el) return
  const box = el.getBoundingClientRect()
  const vw = window.innerWidth
  let dx = 0
  if (box.right > vw - EDGE) dx = vw - EDGE - box.right
  if (box.left + dx < EDGE) dx = EDGE - box.left
  if (!dx) return
  const prev = menuStyle.value
  const left = Number.parseFloat(String(prev.left ?? '0')) || 0
  menuStyle.value = { ...prev, left: `${left + dx}px` }
}

/** 当前选中项文案（激活态 Tooltip） */
const activeLabel = computed(
  () => props.options.find((item) => item.value === model.value)?.label || '',
)

const tipContent = computed(() =>
  model.value ? `已筛选：${activeLabel.value || model.value}` : labelText.value,
)

function toggle() {
  if (props.disabled) return
  open.value = !open.value
}

function handleSelect(value: string) {
  open.value = false
  if (value === model.value) return
  model.value = value
  emit('change', value)
}

function onDocPointerDown(event: PointerEvent) {
  if (!open.value) return
  const target = event.target as Node | null
  if (rootRef.value?.contains(target)) return
  // 下拉已 Teleport 至 body：点击菜单内部不关闭
  if (menuRef.value?.contains(target)) return
  open.value = false
}

function onEscKeydown(event: KeyboardEvent) {
  if (open.value && event.key === 'Escape') open.value = false
}

/** 开合期间跟随滚动 / 缩放重算定位（捕获阶段监听，覆盖内部滚动容器） */
watch(open, (value) => {
  if (value) {
    updateMenuPosition()
    window.addEventListener('scroll', updateMenuPosition, true)
    window.addEventListener('resize', updateMenuPosition)
  } else {
    window.removeEventListener('scroll', updateMenuPosition, true)
    window.removeEventListener('resize', updateMenuPosition)
  }
})

onMounted(() => {
  document.addEventListener('pointerdown', onDocPointerDown)
  document.addEventListener('keydown', onEscKeydown)
})

onBeforeUnmount(() => {
  // 触发钮卸载时同步收起下拉并解除跟随监听（防孤儿浮层残留）
  open.value = false
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onEscKeydown)
  window.removeEventListener('scroll', updateMenuPosition, true)
  window.removeEventListener('resize', updateMenuPosition)
})
</script>

<template>
  <!-- ===== type=filter：漏斗 + 下拉单选 ===== -->
  <div
    v-if="type === 'filter'"
    ref="rootRef"
    class="senro-usedfun"
    :class="{ 'senro-usedfun--small': size === 'small' }"
  >
    <button
      type="button"
      class="senro-usedfun__btn"
      :class="{ 'senro-usedfun__btn--active': open || Boolean(model) }"
      :aria-label="labelText"
      :aria-expanded="open"
      :aria-haspopup="true"
      :disabled="disabled"
      @click="toggle"
    >
      <SeedTooltip :content="tipContent" placement="top">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M22 3H2l8 9.5V19l4 2v-8.5Z" />
        </svg>
      </SeedTooltip>
    </button>
    <!-- 下拉浮层 Teleport 至 body：fixed 定位跟随触发钮，规避玻璃卡片层叠上下文遮挡 -->
    <Teleport to="body">
      <div
        v-if="open"
        ref="menuRef"
        class="senro-usedfun__menu"
        role="listbox"
        :aria-label="labelText"
        :style="menuStyle"
      >
        <button
          v-for="opt in options"
          :key="opt.value || '__all__'"
          type="button"
          class="senro-usedfun__item"
          :class="{ 'senro-usedfun__item--active': model === opt.value }"
          role="option"
          :aria-selected="model === opt.value"
          @click="handleSelect(opt.value)"
        >
          {{ opt.label }}
        </button>
        <p v-if="!options.length" class="senro-usedfun__empty">暂无筛选项</p>
      </div>
    </Teleport>
  </div>

  <!-- ===== type=close：关闭入口 ===== -->
  <button
    v-else-if="type === 'close'"
    type="button"
    class="senro-usedfun"
    :class="{ 'senro-usedfun--small': size === 'small' }"
    :aria-label="labelText"
    :disabled="disabled"
    @click="onClick"
  >
    <SeedTooltip v-if="tooltip" :content="labelText" placement="top" :gap="tooltipGap" :z-index="tooltipZIndex">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
      </svg>
    </SeedTooltip>
    <svg v-else viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
    </svg>
  </button>

  <!-- ===== type=copy：一键复制 ===== -->
  <component
    :is="indicator ? 'span' : 'button'"
    v-else-if="type === 'copy'"
    class="senro-usedfun"
    :class="{
      'senro-usedfun--small': size === 'small',
      'senro-usedfun--copied': isCopied,
      'senro-usedfun--indicator': indicator,
    }"
    :type="indicator ? undefined : 'button'"
    :disabled="indicator ? undefined : disabled"
    :aria-label="indicator ? undefined : isCopied ? successLabel : labelText"
    :aria-hidden="indicator ? 'true' : undefined"
    @click="onCopyClick"
  >
    <SeedTooltip
      :content="isCopied ? successLabel : labelText"
      placement="top"
      :disabled="indicator"
      :gap="tooltipGap"
      :z-index="tooltipZIndex"
    >
      <svg
        v-if="!isCopied"
        class="senro-usedfun__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect x="9" y="9" width="12" height="12" rx="2" ry="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
      <svg
        v-else
        class="senro-usedfun__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </SeedTooltip>
  </component>

  <!-- ===== type=help：帮助入口 ===== -->
  <button
    v-else-if="type === 'help'"
    type="button"
    class="senro-usedfun senro-usedfun--help"
    :class="{ 'senro-usedfun--small': size === 'small' }"
    :aria-label="labelText"
    :disabled="disabled"
    @click="onClick"
  >
    <SeedTooltip :content="labelText" placement="top" :gap="tooltipGap" :z-index="tooltipZIndex">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke-width="1.7" />
        <path
          d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.4c-.8.4-1.2 1-1.2 1.8v.3"
          stroke-width="1.7"
          stroke-linecap="round"
        />
        <circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    </SeedTooltip>
  </button>

  <!-- ===== type=refresh：刷新入口 ===== -->
  <button
    v-else-if="type === 'refresh'"
    type="button"
    class="senro-usedfun"
    :class="{ 'senro-usedfun--small': size === 'small' }"
    :aria-label="labelText"
    :disabled="disabled"
    @click="onClick"
  >
    <SeedTooltip :content="labelText" placement="top" :gap="tooltipGap" :z-index="tooltipZIndex">
      <svg
        class="senro-usedfun__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M20 12a8 8 0 1 1-2.6-5.9" />
        <path d="M20 4.6v4.2h-4.2" />
      </svg>
    </SeedTooltip>
  </button>

  <!-- ===== type=delete：删除入口 ===== -->
  <button
    v-else
    type="button"
    class="senro-usedfun senro-usedfun--delete"
    :class="{ 'senro-usedfun--small': size === 'small' }"
    :aria-label="labelText"
    :disabled="disabled"
    @click="onClick"
  >
    <SeedTooltip :content="labelText" placement="top" :gap="tooltipGap" :z-index="tooltipZIndex">
      <svg
        class="senro-usedfun__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
        <path d="M10 11v6M14 11v6" />
      </svg>
    </SeedTooltip>
  </button>
</template>

<style lang="scss" scoped src="./index.scss"></style>
