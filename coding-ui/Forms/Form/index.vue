<!--
  业务说明：coding-ui · 【Form 表单】
  - 能力：典型/行内布局 · 标签右对齐/顶部对齐 · 校验（含自定义 validator）· 动态项 · 尺寸 · 整表禁用
  - 约定：配合 FormItem；model 为响应式对象；rules 按字段名配置；disabled 经上下文下传给 Input 等控件
  - 方法：validate / validateField / clearValidate / resetFields（defineExpose）

  ========== 使用示例 ==========
  <Form ref="formRef" :model="form" :rules="rules" label-position="right" @submit="onSubmit">
    <FormItem label="密码" prop="password" required>
      <Input v-model="form.password" type="password" />
    </FormItem>
    <FormItem label="确认" prop="confirm">
      <Input v-model="form.confirm" type="password" />
    </FormItem>
  </Form>
-->
<script lang="ts">
import type { InjectionKey, Ref } from 'vue'

/** 单条校验规则 */
export interface FormRule {
  /** 必填 */
  required?: boolean
  /** 错误文案 */
  message?: string
  /** 触发时机 */
  trigger?: 'blur' | 'change'
  /** 字符串最小长度 / 数字最小值 */
  min?: number
  /** 字符串最大长度 / 数字最大值 */
  max?: number
  /** 类型校验 */
  type?: 'string' | 'number' | 'integer' | 'array' | 'boolean'
  /** 正则 */
  pattern?: RegExp
  /** 自定义校验（callback 或返回 Promise） */
  validator?: (
    rule: FormRule,
    value: unknown,
    callback: (error?: string | Error) => void,
  ) => void | Promise<void>
}

/** 字段规则表 */
export type FormRules = Record<string, FormRule | FormRule[]>

/** 校验失败项 */
export interface FormValidateError {
  prop: string
  message: string
}

/** FormItem 注册到 Form 的上下文 */
export interface FormItemContext {
  prop: string
  validate: (trigger?: FormRule['trigger']) => Promise<FormValidateError | null>
  clearValidate: () => void
}

/** Form → FormItem / 表单控件 注入 */
export interface FormContext {
  model: Ref<Record<string, unknown>>
  rules: Ref<FormRules>
  labelPosition: Ref<'right' | 'top'>
  labelWidth: Ref<string>
  size: Ref<'large' | 'default' | 'small'>
  /** 整表禁用（子控件应合并自身 disabled） */
  disabled: Ref<boolean>
  addField: (field: FormItemContext) => void
  removeField: (field: FormItemContext) => void
}

export const FORM_CONTEXT_KEY: InjectionKey<FormContext> = Symbol('senro-form')
</script>

<script setup lang="ts">
import { computed, provide, ref, toRef } from 'vue'

defineOptions({ name: 'Form' })

const props = withDefaults(
  defineProps<{
    /** 表单数据对象 */
    model: Record<string, unknown>
    /** 校验规则 */
    rules?: FormRules
    /** 标签对齐：right 右对齐 / top 顶部对齐 */
    labelPosition?: 'right' | 'top'
    /** 标签宽度（右对齐时生效） */
    labelWidth?: string
    /** 行内表单（水平排列表单项） */
    inline?: boolean
    /** 统一控件尺寸 */
    size?: 'large' | 'default' | 'small'
    /** 禁用整表 */
    disabled?: boolean
  }>(),
  {
    rules: () => ({}),
    labelPosition: 'right',
    labelWidth: '100px',
    inline: false,
    size: 'default',
    disabled: false,
  },
)

const emit = defineEmits<{
  /** 原生 submit（已 preventDefault）；校验通过后触发 */
  submit: [model: Record<string, unknown>]
  /** 校验失败 */
  validateError: [errors: FormValidateError[]]
}>()

const fields = ref<FormItemContext[]>([])

function addField(field: FormItemContext) {
  fields.value.push(field)
}

function removeField(field: FormItemContext) {
  fields.value = fields.value.filter((f) => f !== field)
}

provide(FORM_CONTEXT_KEY, {
  model: toRef(props, 'model') as FormContext['model'],
  rules: toRef(props, 'rules') as FormContext['rules'],
  labelPosition: toRef(props, 'labelPosition') as FormContext['labelPosition'],
  labelWidth: toRef(props, 'labelWidth') as FormContext['labelWidth'],
  size: toRef(props, 'size') as FormContext['size'],
  disabled: toRef(props, 'disabled') as FormContext['disabled'],
  addField,
  removeField,
})

async function validate(): Promise<boolean> {
  const results = await Promise.all(fields.value.map((f) => f.validate()))
  const errors = results.filter(Boolean) as FormValidateError[]
  if (errors.length) {
    emit('validateError', errors)
    return false
  }
  return true
}

async function validateField(prop: string): Promise<boolean> {
  const field = fields.value.find((f) => f.prop === prop)
  if (!field) return true
  const err = await field.validate()
  return !err
}

function clearValidate(propsList?: string | string[]) {
  const set = propsList
    ? new Set(Array.isArray(propsList) ? propsList : [propsList])
    : null
  for (const f of fields.value) {
    if (!set || set.has(f.prop)) f.clearValidate()
  }
}

function resetFields() {
  clearValidate()
}

async function onSubmit(event: Event) {
  event.preventDefault()
  if (props.disabled) return
  const ok = await validate()
  if (ok) emit('submit', props.model)
}

const formClass = computed(() => ({
  'senro-form--inline': props.inline,
  'senro-form--disabled': props.disabled,
}))

defineExpose({ validate, validateField, clearValidate, resetFields })
</script>

<template>
  <form
    class="senro-form"
    :class="formClass"
    :aria-disabled="disabled || undefined"
    @submit="onSubmit"
  >
    <fieldset :disabled="disabled" class="senro-form__fieldset">
      <slot />
    </fieldset>
  </form>
</template>

<style lang="scss" scoped>
.senro-form {
  &__fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }

  &--inline {
    .senro-form__fieldset {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: var(--size-8, 8px) var(--size-16, 16px);
    }

    :deep(.senro-form-item) {
      margin-bottom: 0;
      margin-right: 0;
    }
  }

  &--disabled {
    opacity: 0.72;
    cursor: not-allowed;

    /* 悬停标签 / 控件文案时仍显示禁用光标 */
    :deep(.senro-form-item),
    :deep(.senro-form-item *) {
      cursor: not-allowed;
    }
  }
}
</style>
