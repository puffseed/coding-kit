<!--
  业务说明：coding-ui · AI 提问输入条（WorkMate 创作空间 · im 对话框形态）
  - 大圆角容器：上方多行输入（自动增高），下方动作行——左侧生效模型徽章（点击前往密钥管理）、
    右侧联网搜索（可选）+ 附件（Button secondary + category=circle）+ 发送（Button primary + category=rounded + variant=pearl）
  - 模型徽章经 fetchAiActive('text') 探测生效厂商（未接入时展示引导态）
  - 监听 AI_ACTIVE_CHANGED_EVENT：密钥保存 / 清除后即时刷新徽章（避免仍显示旧厂商）
  - 图片附件：仅登记 File 由业务上传（组件不持有云存储逻辑）；Enter 发送 / Shift+Enter 换行
  - 联网搜索：v-model:webSearch 开关；开启时图标主色高亮，由业务决定是否带检索上下文
  - 悬停提示统一 Tooltip（禁原生 title）
-->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Button from '../../Basics/Button/index.vue'
import Tooltip from '../../Notices/Tooltip/index.vue'
import { AI_ACTIVE_CHANGED_EVENT, fetchAiActive } from '~/utils/aiProviders'

defineOptions({ name: 'SeedPromptBar' })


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
    showWebSearch: true,
    webSearch: false,
    webSearchTip: '联网搜索',
    sendDisabled: false,
    sendOnEmpty: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:webSearch': [value: boolean]
  /** 发送（Enter 或点击发送按钮） */
  send: []
  /** 停止回答（生成中点击发送位按钮） */
  stop: []
  /** 追加图片附件（业务负责上传与清空登记） */
  attach: [files: File[]]
  /** 前往密钥管理（模型徽章点击） */
  'manage-key': []
}>()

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

/* ===== 生效模型探测（徽章展示） ===== */
const providerName = ref('')
const model = ref('')
const aiReady = ref(false)

async function refreshActive() {
  const active = await fetchAiActive('text')
  providerName.value = active.providerName
  model.value = active.model
  aiReady.value = active.ready
}

function onAiActiveChanged() {
  void refreshActive()
}

onMounted(() => {
  void refreshActive()
  if (typeof window !== 'undefined') {
    window.addEventListener(AI_ACTIVE_CHANGED_EVENT, onAiActiveChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener(AI_ACTIVE_CHANGED_EVENT, onAiActiveChanged)
  }
})

/** 徽章文案：生效厂商 + 模型名（模型名过长截短，对齐 im「DS 快速」紧凑形态） */
const modelBadge = computed(() => {
  if (!aiReady.value) return '未接入模型'
  const short = model.value.split('/').pop() || model.value
  const name = short.length > 14 ? `${short.slice(0, 14)}…` : short
  return `${providerName.value} · ${name}`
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

/** 切换联网搜索 */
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
      <!-- 左侧：生效模型徽章（点击前往密钥管理接入 / 更换模型） -->
      <button
        type="button"
        class="ai-prompt-bar__model"
        :class="{ 'ai-prompt-bar__model--empty': !aiReady }"
        :aria-label="`当前生效模型 ${modelBadge}`"
        @click="emit('manage-key')"
      >
        <span class="ai-prompt-bar__model-text">{{ modelBadge }}</span>
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>

      <span class="ai-prompt-bar__flex" aria-hidden="true" />

      <!-- 附件回显卡片插槽（业务自绘：文件名 / 大小 / 删除等） -->
      <slot name="attach-card" />

      <!-- 右侧：联网搜索 + 附件 + 发送 -->
      <SeedTooltip v-if="showWebSearch" :content="webSearchTip" placement="top">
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
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
