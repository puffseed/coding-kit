<!--
  业务说明：coding-ui · 【Form 表单】
  - 能力：典型/行内布局 · 标签右对齐/顶部对齐 · 校验（含自定义 validator）· 动态项 · 整表禁用
  - 约定：配合 FormItem；model 为响应式对象；rules 按字段名配置；disabled 经上下文下传给 Input 等控件
  - 方法：validate / validateField / clearValidate / resetFields（defineExpose）

  ========== 使用示例 ==========
  <SeedForm ref="formRef" :model="form" :rules="rules" label-position="right" @submit="onSubmit">
    <SeedFormItem label="密码" prop="password" required>
      <SeedInput v-model="form.password" type="password" />
    </SeedFormItem>
    <SeedFormItem label="确认" prop="confirm">
      <SeedInput v-model="form.confirm" type="password" />
    </SeedFormItem>
  </SeedForm>
-->
<script lang="ts">
export type {
  FormRule,
  FormRules,
  FormValidateError,
  FormItemContext,
  FormContext,
} from './types'
export { FORM_CONTEXT_KEY } from './types'
</script>

<script setup lang="ts">
import { computed, provide, ref, toRef } from 'vue'
import {
  FORM_CONTEXT_KEY,
  type FormContext,
  type FormItemContext,
  type FormRules,
  type FormValidateError,
} from './types'

defineOptions({ name: 'SeedForm' })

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
    /** 禁用整表 */
    disabled?: boolean
  }>(),
  {
    rules: () => ({}),
    labelPosition: 'right',
    labelWidth: '100px',
    inline: false,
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

<style lang="scss" scoped src="./index.scss"></style>
