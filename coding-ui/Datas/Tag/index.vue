<!--
  业务说明：coding-ui · 全局【标签】组件
  - 业务参考 Element Plus Tag：type（primary/success/info/warning/danger）+ effect（light/dark/plain）
  - 能力：高度统一 24px · 圆角 · 自定义色值
  - 增删改：
    · 删除：closable + @close
    · 编辑：editable + v-model，点击文案进入行内编辑（Enter / blur 确认，Esc 取消）
    · 新增：addable 虚线入口，确认后派发 @add
  - 效果：light 软底无描边（默认）/ dark 实心 / plain 描边淡底（基座样式，无额外修饰类）
  - 约定：样式统一走站点 Token

  ========== 使用示例 ==========
  <SeedTag type="primary" effect="plain" round closable @close="handleClose">计算器</SeedTag>
  <SeedTag v-model="name" editable closable @close="remove" />
  <SeedTag addable @add="(v) => tags.push(v)" />
-->
<script lang="ts">
export type { TagType, TagEffect } from './types'
</script>

<script setup lang="ts">
import type { TagType, TagEffect } from './types'
import { computed, nextTick, ref } from 'vue'

defineOptions({ name: 'SeedTag' })




const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 语义色 */
    type?: TagType
    /** 圆角胶囊 */
    round?: boolean
    /** 可关闭（删除） */
    closable?: boolean
    /** 可编辑（需 v-model） */
    editable?: boolean
    /** 新增入口（虚线 + 号；与展示态互斥） */
    addable?: boolean
    /** 编辑 / 新增输入占位；addable 未编辑时按钮文案 */
    placeholder?: string
    /** 效果：light 浅底 / dark 深底 / plain 描边 */
    effect?: TagEffect
    /** 关闭时是否禁用过渡动画 */
    disableTransitions?: boolean
    /** 自定义主色（覆盖 type 对应色值） */
    color?: string
  }>(),
  {
    type: 'primary',
    round: false,
    closable: false,
    editable: false,
    addable: false,
    placeholder: '',
    effect: 'light',
    disableTransitions: false,
    color: '',
  },
)

const emit = defineEmits<{
  /** 点击关闭（删除） */
  close: [event: MouseEvent]
  /** 新增确认（trim 后非空） */
  add: [value: string]
}>()

const editing = ref(false)
const draft = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

/** 新增入口默认文案 */
const addLabel = computed(() => props.placeholder || '新增')

/** 编辑 / 新增输入占位 */
const inputPlaceholder = computed(() => {
  if (props.placeholder) return props.placeholder
  return props.addable ? '请输入标签' : '请输入'
})

/** 自定义色值派生样式（覆盖语义色） */
const customStyle = computed(() => {
  if (!props.color) return undefined
  const style: Record<string, string> = { '--senro-tag-color': props.color }
  if (props.effect === 'light') {
    style['--senro-tag-bg'] = `color-mix(in srgb, ${props.color} 12%, transparent)`
    style['--senro-tag-border'] = `color-mix(in srgb, ${props.color} 30%, transparent)`
  } else if (props.effect === 'dark') {
    style['--senro-tag-bg'] = props.color
    style['--senro-tag-border'] = props.color
  }
  return style
})

/** 进入行内编辑 */
async function startEdit() {
  if (!props.editable && !props.addable) return
  draft.value = props.addable ? '' : model.value
  editing.value = true
  await nextTick()
  inputRef.value?.focus()
  inputRef.value?.select()
}

/** 确认编辑 / 新增 */
function confirmEdit() {
  if (!editing.value) return
  const value = draft.value.trim()
  editing.value = false
  if (props.addable) {
    draft.value = ''
    if (value) emit('add', value)
    return
  }
  if (props.editable) model.value = value
}

/** 取消编辑 */
function cancelEdit() {
  editing.value = false
  draft.value = ''
}

/** 输入键盘 */
function onInputKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    confirmEdit()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    cancelEdit()
  }
}

/** 关闭（删除） */
function handleClose(event: MouseEvent) {
  event.stopPropagation()
  emit('close', event)
}
</script>

<template>
  <span
    class="senro-tag"
    :class="[
      `senro-tag--${type}`,
      {
        'senro-tag--light': effect === 'light',
        'senro-tag--dark': effect === 'dark',
        'senro-tag--round': round,
        'senro-tag--addable': addable,
        'senro-tag--editing': editing,
        'senro-tag--no-transition': disableTransitions,
      },
    ]"
    :style="customStyle"
  >
    <input
      v-if="editing"
      ref="inputRef"
      v-model="draft"
      class="senro-tag__input"
      type="text"
      :placeholder="inputPlaceholder"
      :aria-label="addable ? '新增标签' : '编辑标签'"
      @keydown="onInputKeydown"
      @blur="confirmEdit"
    />

    <template v-else-if="addable">
      <button type="button" class="senro-tag__add" @click="startEdit">
        <svg class="senro-tag__add-icon" viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true">
          <path d="M6 2.5v7M2.5 6h7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
        <span class="senro-tag__add-label">{{ addLabel }}</span>
      </button>
    </template>

    <template v-else>
      <span
        class="senro-tag__text"
        :class="{ 'senro-tag__text--editable': editable }"
        :tabindex="editable ? 0 : undefined"
        :role="editable ? 'button' : undefined"
        :aria-label="editable ? '编辑标签' : undefined"
        @click="editable ? startEdit() : undefined"
        @keydown.enter.prevent="editable ? startEdit() : undefined"
      >
        <slot>{{ model }}</slot>
      </span>
      <button
        v-if="closable"
        type="button"
        class="senro-tag__close"
        aria-label="删除标签"
        @click="handleClose"
      >
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
          <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
    </template>
  </span>
</template>

<style lang="scss" scoped src="./index.scss"></style>
