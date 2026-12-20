<!--
  业务说明：coding-ui · 问答输入框（AI 提问输入条，WorkMate 创作空间 · im 对话框形态）
  - 大圆角容器：上方多行输入（自动增高），下方动作行——左侧生效模型徽章（桌面端展开当前模式对应的模型列表：
    密钥模式列密钥模型、离线模式列本机离线模型，模式经输入条旁开关切换；模型管理入口仅右上角设置；
    网页端点击徽章直达模型管理）、
    右侧接入SKILL（可选）+ 联网搜索（可选）+ 附件（Button secondary + category=circle）+ 发送（Button primary + category=rounded + variant=pearl）
  - 模型徽章由当前模式 + 本机数据源同步推导（密钥=激活密钥模型名；离线=激活离线模型名），切换模式即时更新（未接入时展示引导态）
  - 监听 AI_ACTIVE_CHANGED_EVENT：密钥保存 / 清除后即时刷新徽章（避免仍显示旧厂商）
  - 图片附件：仅登记 File 由业务上传（组件不持有云存储逻辑）；Enter 发送 / Shift+Enter 换行
  - 接入SKILL：v-model:skill 开关；开启时图标主色高亮，由业务决定是否携带技能上下文；
    回显卡片经 #skill-card 插槽由业务自绘（对齐 #attach-card）
  - 联网搜索：v-model:webSearch 开关；开启时图标主色高亮；离线模式下检索经已配置的 API Key 服务商完成（正文仍由本机模型生成）
  - 悬停提示统一 Tooltip（禁原生 title）
-->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Button from '../../Basics/Button/index.vue'
import Slider from '../../Forms/Slider/index.vue'
import Switch from '../../Forms/Switch/index.vue'
import Dropdown from '../../Navigations/Dropdown/index.vue'
import Tooltip from '../../Notices/Tooltip/index.vue'
import Dialog from '../../Others/Dialog/index.vue'
import { useLocalApiKey } from '~/composables/useLocalApiKey'
import {
  OFFLINE_MODELS,
  getActiveOfflineModelId,
  filterCachedOfflineModelIds,
  isLocalModelActive,
  readOfflineModelPath,
  readOfflineModelParams,
  writeOfflineModelParams,
  setActiveOfflineModel,
  type OfflineModelParams,
} from '~/config/offlineModels'
import { findVendor } from '~/config/vendors'
import { AI_ACTIVE_CHANGED_EVENT } from '~/utils/aiProviders'

defineOptions({ name: 'SeedPromptBar' })

const isDesktop = Boolean(window.desktop)

const props = withDefaults(
  defineProps<{
    /** 输入内容 */
    modelValue?: string
    /** 占位文案 */
    placeholder?: string
    /** 发送中（禁用发送与附件） */
    loading?: boolean
    /** 附件按钮悬停提示（按业务语义定制，如上传文档时展示支持格式） */
    attachTip?: string
    /** 附件按钮悬停提示标题行（加粗大字，与正文构成两段式气泡；缺省仅正文） */
    attachTitle?: string
    /** 附件文件选择器 accept 过滤（图片识图 / 文档上传等业务自定） */
    attachAccept?: string
    /** 单次最多选择的附件数 */
    attachMax?: number
    /** 业务侧已登记附件（参与发送可用性判定：有附件时允许空文本发送） */
    hasAttachment?: boolean
    /** 是否显示附件按钮（业务自建参考文档入口时可关闭，回显卡片经插槽自绘） */
    showAttach?: boolean
    /** 是否显示接入SKILL按钮 */
    showSkill?: boolean
    /** 接入SKILL是否开启 */
    skill?: boolean
    /** 接入SKILL悬停提示 */
    skillTip?: string
    /** 是否显示联网搜索按钮 */
    showWebSearch?: boolean
    /** 联网搜索是否开启 */
    webSearch?: boolean
    /** 联网搜索悬停提示 */
    webSearchTip?: string
    /** 业务侧发送前置未就绪（如必选字段未选择）：发送按钮禁用置灰，悬停/Enter 均不触发 send */
    sendDisabled?: boolean
    /** 空输入也视为可发送（业务必选校验在组件外完成、输入域本身可选的场景，如专家模式其他补充） */
    sendOnEmpty?: boolean
  }>(),
  {
    modelValue: '',
    placeholder: '输入问题，AI 为你创作…',
    loading: false,
    attachTip: '附加图片（AI 识图）',
    attachTitle: '',
    attachAccept: '.png,.jpg,.jpeg,.webp',
    attachMax: 3,
    hasAttachment: false,
    showAttach: true,
    showSkill: true,
    skill: false,
    skillTip: '接入SKILL',
    showWebSearch: true,
    webSearch: false,
    webSearchTip: '联网搜索',
    sendDisabled: false,
    sendOnEmpty: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:skill': [value: boolean]
  'update:webSearch': [value: boolean]
  /** 发送（Enter 或点击发送按钮） */
  send: []
  /** 停止回答（生成中点击发送位按钮） */
  stop: []
  /** 追加图片附件（业务负责上传与清空登记） */
  attach: [files: File[]]
  /** 前往模型管理（模型徽章点击） */
  'manage-key': []
}>()

const { items: keyItems, activeId: activeKeyId, select: selectKey } = useLocalApiKey()
const modelMenuItems = ref<Array<{ key: string; label: string }>>([])

function availableOfflineIds() {
  /* 桌面端按已登记的本机路径过滤；网页端模型存于浏览器缓存（按 URL 命中），全量列出 */
  if (isDesktop) {
    return OFFLINE_MODELS.filter((item) => readOfflineModelPath(item.id)).map((item) => item.id)
  }
  return OFFLINE_MODELS.map((item) => item.id)
}

/** 菜单刷新世代：网页端离线清单是异步缓存查询，快速连续切换（selectKey / setActiveOfflineModel 各触发一次事件）
 *  时旧查询会晚于新状态返回——不加世代守卫会把「密钥清单」覆盖回「本机离线清单」 */
let menuRefreshToken = 0

async function refreshModelMenu() {
  const token = ++menuRefreshToken
  /* 列表按当前模式过滤：离线模式只列已下载可用的本机离线模型（桌面端按本机路径、网页端按浏览器缓存），
     密钥模式只列密钥模型（模式切换经输入条旁开关） */
  if (isLocalModelActive()) {
    const activeOfflineId = getActiveOfflineModelId()
    const ids = isDesktop ? availableOfflineIds() : await filterCachedOfflineModelIds(availableOfflineIds())
    if (token !== menuRefreshToken) return
    modelMenuItems.value = ids.map((id) => ({
      key: `offline:${id}`,
      label: `本机离线 · ${id}${id === activeOfflineId ? '（当前）' : ''}`,
    }))
    return
  }
  modelMenuItems.value = keyItems.value.map((item) => ({
    key: `key:${item.id}`,
    label: `${findVendor(item.vendorId)?.name || '自定义'} · ${item.model}${item.id === activeKeyId.value ? '（当前）' : ''}`,
  }))
}

function handleModelCommand(key: string) {
  if (key.startsWith('key:')) {
    selectKey(key.slice(4))
    setActiveOfflineModel('')
  } else if (key.startsWith('offline:')) {
    setActiveOfflineModel(key.slice(8))
  }
  window.dispatchEvent(new CustomEvent(AI_ACTIVE_CHANGED_EVENT))
}

/* ===== 输入（自动增高） ===== */
const textareaRef = ref<HTMLTextAreaElement | null>(null)

/** 聚焦输入域（外部快捷入口用，如「去 AI 生成」跳转首页后自动聚焦进入输入态） */
function focus() {
  textareaRef.value?.focus()
}

defineExpose({ focus })

const value = computed({
  get: () => props.modelValue,
  set: (next: string) => emit('update:modelValue', next),
})

/** 输入框自动增高（随行数，上限 3 行后内部滚动） */
const INPUT_MAX_LINES = 3
const INPUT_LINE_HEIGHT = 22

function resizeTextarea() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, INPUT_MAX_LINES * INPUT_LINE_HEIGHT)}px`
}

watch(
  () => props.modelValue,
  () => {
    resizeTextarea()
  },
  { immediate: true },
)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    trySend()
  }
}

/** 发送可用性：（有内容或附件，或业务声明空输入可发送）+ 非生成中 + 业务前置就绪（sendDisabled=false） */
const canSend = computed(
  () => (props.sendOnEmpty || !!props.modelValue.trim() || props.hasAttachment) && !props.loading && !props.sendDisabled,
)

function trySend() {
  if (!canSend.value) return
  emit('send')
}

/** 发送位按钮点击：生成中 = 停止回答；否则发送 */
function onSendClick() {
  if (props.loading) {
    emit('stop')
    return
  }
  trySend()
}

/* ===== 生效模型探测（徽章展示；同步计算，切换模式即时更新） ===== */
const localModelActive = ref(isLocalModelActive())
/* 生效离线模型 ID：响应式镜像（localStorage 非响应式，直接读会导致徽章切换后不刷新）；桌面端与网页端同源 */
const activeOfflineId = ref(getActiveOfflineModelId())

function syncActiveState() {
  localModelActive.value = isLocalModelActive()
  activeOfflineId.value = getActiveOfflineModelId()
}
const showWebSearchButton = computed(() => props.showWebSearch)
const offlineSwitch = computed({
  get: () => localModelActive.value,
  set: async (enabled: boolean) => {
    if (enabled) {
      const ids = availableOfflineIds()
      if (!ids.length) {
        emit('manage-key')
        return
      }
      /* 网页端：模型存于浏览器缓存，仅已下载的可启用（无缓存模型时引导至模型管理离线页） */
      if (isDesktop) {
        setActiveOfflineModel(ids[0])
      } else {
        const cachedIds = await filterCachedOfflineModelIds(ids)
        if (!cachedIds.length) {
          emit('manage-key')
          return
        }
        setActiveOfflineModel(cachedIds[0])
      }
    } else {
      if (!keyItems.value.length) {
        emit('manage-key')
        return
      }
      selectKey(keyItems.value[0].id)
      setActiveOfflineModel('')
    }
    /* 同步更新模式态：徽章 / 标签 / 列表随切换即时刷新，不等待异步探测 */
    syncActiveState()
    window.dispatchEvent(new CustomEvent(AI_ACTIVE_CHANGED_EVENT))
  },
})

/** 模型名展示：过长截短（对齐 im「DS 快速」紧凑形态） */
function shortModelName(raw: string): string {
  const name = (raw.split('/').pop() || raw).trim()
  return name.length > 14 ? `${name.slice(0, 14)}…` : name
}

/** 徽章文案：由当前模式 + 本机数据源同步推导（离线=激活离线模型名；密钥=激活密钥的模型名；未配置展示「未接入模型」） */
const modelBadge = computed(() => {
  if (localModelActive.value) {
    return activeOfflineId.value ? shortModelName(activeOfflineId.value) : '未接入模型'
  }
  const item = keyItems.value.find((i) => i.id === activeKeyId.value)
  return item ? shortModelName(item.model) : '未接入模型'
})
const aiReady = computed(() => modelBadge.value !== '未接入模型')

function onAiActiveChanged() {
  syncActiveState()
  refreshModelMenu()
}

/* ===== 模型参数弹窗（桌面端离线推理：思考强度 / 上下文窗口 / 上下文用量；SeedDialog 承载） ===== */
const paramsVisible = ref(false)
const params = ref<OfflineModelParams>(readOfflineModelParams())
const TEMP_LEVELS = [0.3, 0.7, 1.0]
const CTX_LEVELS = [4096, 8192, 16384, 307200]
const tempIndex = computed({
  get: () => Math.max(0, TEMP_LEVELS.indexOf(params.value.temperature)),
  set: (next: number) => {
    params.value = { ...params.value, temperature: TEMP_LEVELS[next] ?? 0.7 }
    writeOfflineModelParams(params.value)
  },
})
const ctxIndex = computed({
  get: () => Math.max(0, CTX_LEVELS.indexOf(params.value.contextSize)),
  set: (next: number) => {
    params.value = { ...params.value, contextSize: CTX_LEVELS[next] ?? 16384 }
    writeOfflineModelParams(params.value)
  },
})

/* ===== 上下文用量统计（主进程生成中 / 结束时上报：已用 token / 上下文窗口） ===== */
const usage = ref<LocalModelUsage | null>(null)
const usagePercent = computed(() => {
  if (!usage.value || !usage.value.contextSize) return '0.00'
  return ((usage.value.usedTokens / usage.value.contextSize) * 100).toFixed(2)
})
/** 用量条数值（0–100；SeedProgressBar 填充占比） */
const usagePercentNum = computed(() => Number(usagePercent.value) || 0)
/** 填充段四色（绿 → 橙 → 紫 → 青）：随填充宽度整体着色 */
const USAGE_BAR_COLOR =
  'linear-gradient(90deg, var(--usage-seg-green) 0 25%, var(--usage-seg-orange) 25% 50%, var(--usage-seg-purple) 50% 75%, var(--usage-seg-cyan) 75% 100%)'
/** token 数展示：≥1K 以 K 计（对齐 300.0K 形态） */
function formatTokens(raw: number): string {
  if (raw >= 1024) return `${(raw / 1024).toFixed(1)}K`
  return String(raw)
}

function onLocalModelUsage(payload: LocalModelUsage) {
  usage.value = payload
}

onMounted(() => {
  refreshModelMenu()
  if (typeof window !== 'undefined') {
    window.addEventListener(AI_ACTIVE_CHANGED_EVENT, onAiActiveChanged)
    window.desktop?.onLocalModelUsage?.(onLocalModelUsage)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener(AI_ACTIVE_CHANGED_EVENT, onAiActiveChanged)
  }
})

/* ===== 图片附件 ===== */
const imageInput = ref<HTMLInputElement | null>(null)

function pickImage() {
  if (props.loading) return
  imageInput.value?.click()
}

function onImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || []).slice(0, props.attachMax)
  input.value = ''
  if (files.length) emit('attach', files)
}

/** 切换接入SKILL */
function toggleSkill() {
  if (props.loading) return
  emit('update:skill', !props.skill)
}

/** 切换联网搜索（离线模式下检索经已配置的 API Key 服务商完成，正文仍由本机模型生成） */
function toggleWebSearch() {
  if (props.loading) return
  emit('update:webSearch', !props.webSearch)
}
</script>

<template>
  <div class="ai-prompt-bar">
    <textarea
      ref="textareaRef"
      v-model="value"
      class="ai-prompt-bar__input"
      rows="1"
      :placeholder="placeholder"
      :aria-label="`问题输入`"
      @keydown="onKeydown"
    />
    <div class="ai-prompt-bar__actions">
      <!-- 左侧：生效模型徽章（展开当前模式的模型列表：密钥 / 离线；网页端 / 客户端均可用，无可用模型时点击直达模型管理） -->
      <SeedDropdown
        trigger="click"
        placement="top-start"
        :items="modelMenuItems"
        aria-label="模型接入方式"
        @command="handleModelCommand"
      >
        <button
          type="button"
          class="ai-prompt-bar__model"
          :class="{ 'ai-prompt-bar__model--empty': !aiReady }"
          :aria-label="`当前生效模型 ${modelBadge}`"
          @click="!modelMenuItems.length && emit('manage-key')"
        >
          <span class="ai-prompt-bar__model-text">{{ modelBadge }}</span>
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </SeedDropdown>

      <div class="ai-prompt-bar__mode">
        <SeedTooltip
          :content="localModelActive ? '当前离线模型，点击切换密钥模型' : '当前密钥模型，点击切换离线模型'"
          placement="top"
        >
          <SeedSwitch v-model="offlineSwitch" size="small" aria-label="切换密钥模型与离线模型" />
        </SeedTooltip>
        <span class="ai-prompt-bar__mode-label">{{ localModelActive ? '离线' : '密钥' }}</span>
      </div>

      <!-- 模型参数（思考强度 / 上下文窗口 / 上下文用量；SeedDialog 弹窗承载，z-index 高于宿主弹窗） -->
      <SeedTooltip content="模型参数" placement="top">
        <SeedButton
          type="secondary"
          variant="basic"
          category="circle"
          size="small"
          aria-label="模型参数"
          @click="paramsVisible = true"
        >
          <template #icon>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" /><circle cx="9" cy="7" r="2.2" fill="currentColor" stroke="none" />
              <line x1="4" y1="17" x2="20" y2="17" /><circle cx="15" cy="17" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </template>
        </SeedButton>
      </SeedTooltip>

      <!-- 回复风格入口插槽（业务自绘：图标按钮 + 选择弹窗；位于模型参数之后） -->
      <slot name="style-entry" />

      <span class="ai-prompt-bar__flex" aria-hidden="true" />

      <!-- 附件回显卡片插槽（业务自绘：文件名 / 大小 / 删除等） -->
      <slot name="attach-card" />

      <!-- 接入SKILL 回显卡片插槽（业务自绘：名称 / 来源类型 / 更改 / 清除） -->
      <slot name="skill-card" />

      <!-- 右侧：接入SKILL + 联网搜索 + 附件 + 发送 -->
      <SeedTooltip v-if="showSkill" :content="skillTip" placement="top">
        <SeedButton
          :type="skill ? 'primary' : 'secondary'"
          :variant="skill ? 'plain' : 'basic'"
          category="circle"
          size="small"
          :aria-label="skillTip"
          :aria-pressed="skill"
          :disabled="loading"
          @click="toggleSkill"
        >
          <template #icon>
            <svg viewBox="0 0 1024 1024" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M476.736 51.2a152 152 0 0 1 137.408 133.952l0.832 13.184h107.392c23.68 0 46.592 7.296 65.728 20.672l7.936 6.08 7.488 6.784c18.816 18.816 30.4 43.392 33.024 69.632l0.576 11.264-0.064 107.008 9.6 0.512a152.128 152.128 0 0 1 93.952 43.328l8.192 8.768 6.912 8.64a151.232 151.232 0 0 1 0 180.48c-24.128 32.448-59.456 53.12-97.536 59.264l-11.52 1.472-9.6 0.448v106.88c0.128 23.68-7.168 46.592-20.48 65.728l-6.144 7.936-6.848 7.488c-18.816 18.816-43.52 30.4-69.824 33.024l-11.392 0.576H555.904a32 32 0 0 1-30.144-42.752l4.096-11.52a70.144 70.144 0 0 0-24.448-79.872 70.528 70.528 0 0 0-83.84 0 70.144 70.144 0 0 0-26.752 71.872l2.304 8.064 4.096 11.52a32 32 0 0 1-30.08 42.688H204.288a114.88 114.88 0 0 1-114.24-103.36l-0.512-11.264v-165.568a32 32 0 0 1 42.56-30.208l11.648 4.096c29.056 10.176 61.376 0.192 79.616-24.512a69.824 69.824 0 0 0 0-83.136c-16.64-22.4-44.8-32.64-71.616-26.752l-8 2.304-11.648 4.032a32 32 0 0 1-42.56-30.208V313.6a114.56 114.56 0 0 1 105.344-114.048l9.408-0.384H311.68l0.704-11.648a151.04 151.04 0 0 1 14.528-50.816l6.4-11.84 6.208-9.408a151.68 151.68 0 0 1 62.336-50.88L412.608 60.16l3.2-1.024c10.752-3.2 19.968-5.312 27.712-6.4C451.2 51.712 462.336 51.2 476.736 51.2z m-1.6 96.64l-4.352-0.64-12.032 0.512a36.608 36.608 0 0 0-2.048 0.192l-7.04 1.472-4.992 1.344a58.496 58.496 0 0 0-21.504 13.44l-3.328 3.84-4.288 6.4a60.8 60.8 0 0 0-6.592 15.36l-0.768 3.968-4.672 71.424a32 32 0 0 1-31.936 29.888H204.352a18.688 18.688 0 0 0-18.24 14.272l-0.512 4.224V407.04l7.872 1.024c38.08 6.144 73.6 25.472 99.648 55.808l7.488 9.408a165.824 165.824 0 0 1-107.136 262.528l-7.872 1.024v93.056c0 3.2 0.832 6.336 2.432 9.088l2.944 3.84a18.816 18.816 0 0 0 9.6 5.12l3.776 0.384 93.76-0.064 1.024-7.68a166.144 166.144 0 0 1 55.936-100.096l9.536-7.552a166.528 166.528 0 0 1 263.232 107.712l0.96 7.616 93.568 0.064a26.24 26.24 0 0 0 9.28-1.92l1.152-0.512 4.032-4.288a18.176 18.176 0 0 0 3.776-7.616l0.512-4.352-0.064-167.808a32 32 0 0 1 30.4-32l67.008-3.2a55.936 55.936 0 0 0 40.192-22.4 55.616 55.616 0 0 0 5.824-57.216l-3.648-5.952-4.736-5.952a57.472 57.472 0 0 0-27.392-17.664l-7.04-1.28-70.272-3.648a32 32 0 0 1-30.336-32v-167.68a25.472 25.472 0 0 0-1.792-8.96l-0.512-1.088-4.288-4.032a18.816 18.816 0 0 0-7.68-3.84l-4.48-0.576H545.6a32 32 0 0 1-31.872-34.56l4.992-62.528-0.448-4.8a55.168 55.168 0 0 0-5.12-15.296l-4.224-7.04a55.936 55.936 0 0 0-33.792-22.208z" />
            </svg>
          </template>
        </SeedButton>
      </SeedTooltip>
      <SeedTooltip v-if="showWebSearchButton" :content="webSearchTip" placement="top">
        <SeedButton
          :type="webSearch ? 'primary' : 'secondary'"
          :variant="webSearch ? 'plain' : 'basic'"
          category="circle"
          size="small"
          :aria-label="webSearchTip"
          :aria-pressed="webSearch"
          :disabled="loading"
          @click="toggleWebSearch"
        >
          <template #icon>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18" />
              <path d="M12 3a14 14 0 0 1 0 18" />
              <path d="M12 3a14 14 0 0 0 0 18" />
            </svg>
          </template>
        </SeedButton>
      </SeedTooltip>
      <SeedTooltip v-if="showAttach" :title="attachTitle" :content="attachTip" placement="top">
        <!-- 附件：Button 圆形按钮（category=circle） -->
        <SeedButton
          type="secondary"
          category="circle"
          size="small"
          :aria-label="attachTitle || '添加附件'"
          :disabled="loading"
          @click="pickImage"
        >
          <template #icon>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
          </template>
        </SeedButton>
      </SeedTooltip>
      <SeedTooltip :content="loading ? '停止问答' : '发送'" placement="top">
        <!-- 发送：Button 圆角 + pearl；生成中切停止符，不走 loading 转圈 -->
        <SeedButton
          type="primary"
          category="rounded"
          variant="pearl"
          size="small"
          :disabled="!canSend && !loading"
          :aria-label="loading ? '停止问答' : '发送'"
          @click="onSendClick"
        >
          <template #icon>
            <svg v-if="!loading" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></svg>
            <svg v-else viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" /></svg>
          </template>
        </SeedButton>
      </SeedTooltip>
    </div>

    <input ref="imageInput" type="file" :accept="attachAccept" multiple class="ai-prompt-bar__file" @change="onImageChange" />

    <!-- 模型参数弹窗：思考强度 / 上下文窗口 / 上下文用量（z-index 3400 高于宿主弹窗 3200 与子弹层 3300） -->
    <SeedDialog v-model="paramsVisible" title="模型参数" :width="'min(360px, 100%)'" :z-index="3400">
      <div class="ai-prompt-bar__params-panel">
        <div class="ai-prompt-bar__params-row">
          <span class="ai-prompt-bar__params-label">思考强度</span>
          <SeedSlider v-model="tempIndex" :min="0" :max="2" :step="1" :show-value="false" aria-label="思考强度" />
          <div class="ai-prompt-bar__params-ticks" aria-hidden="true">
            <span>Low</span><span>High</span><span>Max</span>
          </div>
        </div>
        <div class="ai-prompt-bar__params-row">
          <span class="ai-prompt-bar__params-label">上下文</span>
          <SeedSlider v-model="ctxIndex" :min="0" :max="3" :step="1" :show-value="false" aria-label="上下文窗口" />
          <div class="ai-prompt-bar__params-ticks" aria-hidden="true">
            <span>4K</span><span>8K</span><span>16K</span><span>300K</span>
          </div>
        </div>
        <div class="ai-prompt-bar__params-row">
          <span class="ai-prompt-bar__params-label">上下文用量</span>
          <div class="ai-prompt-bar__usage">
            <span class="ai-prompt-bar__usage-percent">{{ usagePercent }}%</span>
            <span class="ai-prompt-bar__usage-detail">已使用 {{ formatTokens(usage?.usedTokens ?? 0) }}/ {{ formatTokens(usage?.contextSize ?? params.contextSize) }}</span>
          </div>
          <SeedProgressBar
            class="ai-prompt-bar__usage-bar"
            :model-value="usagePercentNum"
            :color="USAGE_BAR_COLOR"
            :show-text="false"
            :stroke-width="8"
            aria-label="上下文用量"
          />
        </div>
      </div>
    </SeedDialog>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
