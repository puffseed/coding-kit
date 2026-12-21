<script setup lang="ts">
import { reactive, ref } from 'vue'
import SeedInput from '@coding-ui/Forms/Input/index.vue'
import SeedTextarea from '@coding-ui/Forms/Textarea/index.vue'
import SeedSearch from '@coding-ui/Forms/Search/index.vue'
import SeedSelect from '@coding-ui/Forms/Select/index.vue'
import SeedSlider from '@coding-ui/Forms/Slider/index.vue'
import SeedSwitch from '@coding-ui/Forms/Switch/index.vue'
import SeedCheckbox from '@coding-ui/Forms/Checkbox/index.vue'
import SeedRadio from '@coding-ui/Forms/Radio/index.vue'
import SeedRate from '@coding-ui/Forms/Rate/index.vue'
import SeedTransfer from '@coding-ui/Forms/Transfer/index.vue'
import SeedCounter from '@coding-ui/Forms/Counter/index.vue'
import SeedDatetime from '@coding-ui/Forms/Datetime/index.vue'
import SeedColorPicker from '@coding-ui/Forms/ColorPicker/ColorPicker.vue'
import SeedUpload from '@coding-ui/Forms/Upload/index.vue'
import SeedForm from '@coding-ui/Forms/Form/index.vue'
import SeedFormItem from '@coding-ui/Forms/Form/FormItem.vue'
import SeedButton from '@coding-ui/Basics/Button/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'
import type { FormRules } from '@coding-ui/Forms/Form/index.vue'
import type { ColorGradientValue } from '@coding-ui/Forms/ColorPicker/types'

const inputText = ref('可清空')
const inputPwd = ref('secret')
const inputPrepend = ref('')
const inputAppend = ref('')
const inputMixed = ref('')
const inputProto = ref('https')
const inputLimit = ref('')
const inputLimitFilled = ref('已输入示例')
const textarea = ref('可清空的文本域')
const textareaLimit = ref('')
const textareaAuto = ref('自适应高度')
const searchKw = ref('')
const selectVal = ref('a')
const selectClear = ref('a')
const slider = ref(40)
const rate = ref(3)
const rateColor = ref(4)
const rateHalf = ref(2.5)
const chosen = ref<(string | number)[]>(['b'])
const counterBasic = ref(5)
function previewNowDatetime() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

const dtDatetime = ref(previewNowDatetime())
const dtDate = ref(previewNowDatetime().slice(0, 10))
const dtMonth = ref(previewNowDatetime().slice(0, 7))
const dtClearDatetime = ref(previewNowDatetime())
const dtClearDate = ref(previewNowDatetime().slice(0, 10))
const dtClearMonth = ref(previewNowDatetime().slice(0, 7))
const colorDisc = ref('#3D7EFF')
const colorSquare = ref('#E74C3C')
const colorGradient = ref<ColorGradientValue>({
  mode: 'linear',
  angle: 0,
  stops: [
    { color: '#FFFFFF', alpha: 1, position: 0 },
    { color: '#3D7EFF', alpha: 1, position: 100 },
  ],
})
const uploadImages = ref<File[]>([])
const uploadImageBtn = ref<File[]>([])
const uploadImageBtnCircle = ref<File[]>([])
const uploadFiles = ref<File[]>([])
const uploadFilesDisabled = ref<File[]>([])
const checkOne = ref(false)
const checkInd = ref(false)
const checkGroup = ref<string[]>(['a'])
const radio = ref('1')
const swDefaultOn = ref(true)
const swDefaultOff = ref(false)
const swExOn = ref(true)
const swExOff = ref(false)

const selectOptions = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' },
  { label: '禁用项', value: 'c', disabled: true },
]

const transferData = [
  { key: 'a', label: '选项 A' },
  { key: 'b', label: '选项 B' },
  { key: 'c', label: '选项 C', disabled: true },
  { key: 'd', label: '选项 D' },
]

const form = reactive({ name: '', age: '', pass: '', confirm: '', agree: false })
const formRef = ref<InstanceType<typeof SeedForm> | null>(null)
const rules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'change' }],
  age: [{ type: 'number', min: 1, max: 120, message: '年龄需为 1～120', trigger: 'change' }],
  pass: [{ required: true, min: 6, message: '至少 6 位', trigger: 'change' }],
  confirm: [
    {
      validator: (_r, v, cb) => {
        if (v !== form.pass) cb(new Error('两次密码不一致'))
        else cb()
      },
      trigger: 'change',
    },
  ],
}

const inline = reactive({ q: '', on: true })



const autoCode_Forms_0_尺寸_size = `<seed-input v-model="inputText" placeholder="default 30px" style="width: 180px" />
      <seed-input v-model="inputText" size="small" placeholder="small 24px" style="width: 180px" />`

const autoCode_Forms_1_输入类型_type = `<seed-input v-model="inputText" placeholder="文本" style="width: 180px" />
      <seed-input v-model="inputPwd" type="password" placeholder="密码" style="width: 180px" />
      <seed-input v-model="form.age" type="number" placeholder="数字" style="width: 120px" />`

const autoCode_Forms_2_输入长度限制 = `<seed-input
        v-model="inputLimit"
        :maxlength="20"
        show-word-limit
        placeholder="最多 20 字"
        style="width: 220px"
      />
      <seed-input
        v-model="inputLimitFilled"
        :maxlength="10"
        show-word-limit
        placeholder="最多 10 字"
        style="width: 220px"
      />`

const autoCode_Forms_3_复合型 = `<seed-input v-model="inputPrepend" placeholder="请输入内容" style="width: 100%; max-width: 360px">
        <template #prepend>Http://</template>
      </seed-input>
      <seed-input v-model="inputAppend" placeholder="请输入内容" style="width: 100%; max-width: 360px">
        <template #append>.com</template>
      </seed-input>
      <seed-input v-model="inputMixed" placeholder="请输入内容" style="width: 100%; max-width: 420px">
        <template #prepend>
          <seed-select
            v-model="inputProto"
            :options="[
              { label: 'https', value: 'https' },
              { label: 'http', value: 'http' },
            ]"
            :clearable="false"
            style="width: 108px"
          />
        </template>
        <template #append>
          <button type="button" aria-label="搜索" style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 100%; padding: 0; border: none; background: transparent; color: inherit; cursor: pointer">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" />
              <path d="M16.2 16.2 20 20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          </button>
        </template>
      </seed-input>`

const autoCode_Forms_4_状态 = `<seed-input model-value="只读" readonly style="width: 120px" />
      <seed-input model-value="禁用" disabled style="width: 120px" />`

const autoCode_Forms_5_基础 = `<seed-textarea
        v-model="textarea"
        :rows="3"
        placeholder="请输入内容"
        style="width: 100%; max-width: 360px"
      />`

const autoCode_Forms_6_字数与自适应 = `<seed-textarea
        v-model="textareaLimit"
        :maxlength="80"
        show-word-limit
        :rows="3"
        placeholder="最多 80 字"
        style="width: 100%; max-width: 360px"
      />
      <seed-textarea
        v-model="textareaAuto"
        autosize
        :max-rows="8"
        show-word-limit
        :maxlength="120"
        placeholder="自适应高度"
        style="width: 100%; max-width: 360px"
      />`

const autoCode_Forms_7_禁用状态 = `<seed-textarea model-value="禁用文本域" disabled :rows="2" style="width: 100%; max-width: 280px" />
      <seed-textarea model-value="只读文本域" readonly :rows="2" style="width: 100%; max-width: 280px" />`

const autoCode_Forms_8_尺寸_size = `<seed-search v-model="searchKw" placeholder="default 30px" />
      <seed-search v-model="searchKw" size="small" placeholder="small 24px" />`

const autoCode_Forms_8_基础 = `<seed-search v-model="searchKw" placeholder="搜索关键词" />`

const autoCode_Forms_9_状态 = `<seed-search model-value="禁用" disabled />`

const autoCode_Forms_10_尺寸_size = `<seed-select v-model="selectVal" :options="selectOptions" style="width: 180px" />
      <seed-select v-model="selectVal" size="small" :options="selectOptions" style="width: 180px" />`

const autoCode_Forms_11_基础 = `<seed-select v-model="selectVal" :options="selectOptions" style="width: 180px" />`

const autoCode_Forms_12_可清空_clearable = `<seed-select
        v-model="selectClear"
        clearable
        :options="selectOptions"
        placeholder="可清空"
        style="width: 180px"
      />`

const autoCode_Forms_13_状态 = `<seed-select model-value="a" disabled :options="selectOptions" style="width: 160px" />`

const autoCode_Forms_14_基础 = `<seed-slider v-model="slider" label="压缩质量" :min="0" :max="100" show-value unit="%" style="width: 280px" />`

const autoCode_Forms_15_状态 = `<seed-slider :model-value="50" disabled label="禁用" style="width: 240px" />`

const autoCode_Forms_16_尺寸_size = `<seed-switch v-model="swDefaultOn" />
      <seed-switch v-model="swDefaultOff" size="small" />`

const autoCode_Forms_17_default = `<seed-switch v-model="swDefaultOn" />
      <seed-switch v-model="swDefaultOff" />
      <seed-switch :model-value="true" disabled />`

const autoCode_Forms_18_exquisite = `<seed-switch v-model="swExOn" type="exquisite" />
      <seed-switch v-model="swExOff" type="exquisite" />
      <seed-switch :model-value="false" type="exquisite" disabled />`

const autoCode_Forms_19_单选与半选 = `<seed-checkbox v-model="checkOne">同意协议</seed-checkbox>
      <seed-checkbox v-model="checkInd" indeterminate>半选</seed-checkbox>
      <seed-checkbox :model-value="true" disabled>禁用</seed-checkbox>`

const autoCode_Forms_20_选项组_options = `<seed-checkbox
        v-model="checkGroup"
        :options="[
          { label: '选项 A', value: 'a' },
          { label: '选项 B', value: 'b' },
          { label: '禁用', value: 'c', disabled: true },
        ]"
      />`

const autoCode_Forms_21_基础选项组 = `<seed-radio
        v-model="radio"
        :options="[
          { label: '选项1', value: '1' },
          { label: '选项2', value: '2' },
          { label: '禁用', value: '3', disabled: true },
        ]"
      />`

const autoCode_Forms_22_整组禁用 = `<seed-radio
        model-value="1"
        disabled
        :options="[
          { label: '禁用组', value: '1' },
          { label: '项二', value: '2' },
        ]"
      />`

const autoCode_Forms_23_基础与分色 = `<seed-rate v-model="rate" />
      <seed-rate v-model="rateColor" colors show-text />`

const autoCode_Forms_24_半星与交互约束 = `<seed-rate v-model="rateHalf" allow-half />
      <seed-rate :model-value="4" readonly />
      <seed-rate :model-value="2.5" allow-half disabled />
      <seed-rate :model-value="3" :clearable="false" />`

const autoCode_Forms_25_基础 = `<seed-transfer v-model="chosen" :data="transferData" />`

const autoCode_Forms_26_可搜索 = `<seed-transfer
        v-model="chosen"
        :data="transferData"
        filterable
        left-title="源"
        right-title="目标"
        filter-placeholder="搜索选项"
      />`

const autoCode_Forms_27_尺寸_size = `<seed-counter v-model="counterBasic" :min="0" :max="99" :step="1" unit="%" aria-label="概率百分比" />
      <seed-counter v-model="counterBasic" size="small" :min="0" :max="99" :step="1" unit="%" aria-label="概率百分比" />`

const autoCode_Forms_28_基础 = `<seed-counter v-model="counterBasic" :min="0" :max="99" :step="1" unit="%" aria-label="概率百分比" />`

const autoCode_Forms_29_状态 = `<seed-counter :model-value="8" :min="0" :max="99" disabled aria-label="禁用计数器" />`

const autoCode_Forms_30_类型_type = `<seed-datetime v-model="dtDatetime" aria-label="日期时间" style="width: 220px" />
      <seed-datetime v-model="dtDate" type="date" aria-label="纯日期" style="width: 200px" />
      <seed-datetime v-model="dtMonth" type="month" aria-label="年月" style="width: 180px" />`

const autoCode_Forms_31_可清空_clearable = `<seed-datetime v-model="dtClearDatetime" clearable aria-label="可清空日期时间" style="width: 220px" />
      <seed-datetime v-model="dtClearDate" type="date" clearable aria-label="可清空日期" style="width: 200px" />
      <seed-datetime v-model="dtClearMonth" type="month" clearable aria-label="可清空年月" style="width: 180px" />`

const autoCode_Forms_32_状态 = `<seed-datetime model-value="2025-01-01T12:00" disabled style="width: 220px" />`

const autoCode_Forms_33_disc = `<seed-color-picker v-model="colorDisc" variant="disc" aria-label="圆盘取色" />`

const autoCode_Forms_34_square = `<seed-color-picker v-model="colorSquare" variant="square" aria-label="方块取色" />`

const autoCode_Forms_35_gradient = `<seed-color-picker v-model="colorGradient" variant="gradient" aria-label="渐变取色" />`

const autoCode_Forms_36_状态 = `<seed-color-picker model-value="#94A3B8" disabled aria-label="禁用取色" />`

const autoCode_Forms_37_图片_拖拽_dropzone = `<seed-upload
        type="image"
        v-model="uploadImages"
        multiple
        style="width: 100%; max-width: 360px"
      />`

const autoCode_Forms_38_图片_轻量按钮_button = `<seed-upload
        type="image"
        variant="button"
        preview-shape="rounded"
        v-model="uploadImageBtn"
        accept-label="上传图标"
        placeholder="未上传"
      />
      <seed-upload
        type="image"
        variant="button"
        preview-shape="circle"
        v-model="uploadImageBtnCircle"
        accept-label="上传图标"
        placeholder="未上传"
      />`

const autoCode_Forms_39_通用_涂鸦文件袋 = `<seed-upload v-model="uploadFiles" style="width: 100%; max-width: 420px" />`

const autoCode_Forms_40_状态 = `<seed-upload v-model="uploadFilesDisabled" disabled style="width: 100%; max-width: 420px" />`

const autoCode_Forms_41_校验表单 = `<seed-form ref="formRef" :model="form" :rules="rules" label-width="88px" style="width: 100%; max-width: 420px">
        <seed-form-item label="姓名" prop="name" required>
          <seed-input v-model="form.name" />
        </seed-form-item>
        <seed-form-item label="年龄" prop="age">
          <seed-input v-model="form.age" type="number" />
        </seed-form-item>
        <seed-form-item label="密码" prop="pass" required>
          <seed-input v-model="form.pass" type="password" />
        </seed-form-item>
        <seed-form-item label="确认" prop="confirm">
          <seed-input v-model="form.confirm" type="password" />
        </seed-form-item>
        <seed-form-item>
          <seed-button type="primary" size="small" @click="formRef?.validate()">校验提交</seed-button>
          <seed-button type="secondary" size="small" @click="formRef?.clearValidate()">清空校验</seed-button>
        </seed-form-item>
      </seed-form>`

const formLeftAlignCode = `<seed-form :model="form" layout="horizontal" label-align="left" label-width="88px">…</seed-form>`

const autoCode_Forms_42_布局_禁用 = `<seed-form :model="inline" inline layout="vertical">
        <seed-form-item label="关键词">
          <seed-input v-model="inline.q" placeholder="搜索" style="width: 160px" />
        </seed-form-item>
        <seed-form-item label="开关">
          <seed-switch v-model="inline.on" />
        </seed-form-item>
      </seed-form>
      <seed-form :model="inline" disabled label-width="72px" style="width: 100%; max-width: 320px">
        <seed-form-item label="禁用表">
          <seed-input model-value="不可编辑" />
        </seed-form-item>
      </seed-form>`

</script>

<template>
  <div>
    <PreviewSection
      title="Input-输入框"
      desc="通用输入框。尺寸 default 30px / small 24px · 输入类型 · 输入长度限制 · 复合型（#prepend / #append）· 状态。"
    >
      <PreviewGroup label="尺寸 size" desc="default 高 30px；small 高 24px（字号强制 12px）。"
        code-title="Input · 尺寸 size"
        :code="autoCode_Forms_0_尺寸_size"
        :code-tags='["placeholder","size","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-input v-model="inputText" placeholder="default 30px" style="width: 180px" />
        <seed-input v-model="inputText" size="small" placeholder="small 24px" style="width: 180px" />
      </PreviewGroup>
      <PreviewGroup label="输入类型 type" desc="text / password / number（多行请用 Textarea）。"
        code-title="Form · 输入类型 type"
        :code="autoCode_Forms_1_输入类型_type"
        :code-tags='["placeholder","type","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-input v-model="inputText" placeholder="文本" style="width: 180px" />
        <seed-input v-model="inputPwd" type="password" placeholder="密码" style="width: 180px" />
        <seed-input v-model="form.age" type="number" placeholder="数字" style="width: 120px" />
      </PreviewGroup>
      <PreviewGroup
        label="输入长度限制"
        desc="maxlength 限制可输入字数；show-word-limit 展示字数统计。"
      
        code-title="Form · 输入长度限制"
        :code="autoCode_Forms_2_输入长度限制"
        :code-tags='["placeholder","model","maxlength","show-word-limit","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-input
          v-model="inputLimit"
          :maxlength="20"
          show-word-limit
          placeholder="最多 20 字"
          style="width: 220px"
        />
        <seed-input
          v-model="inputLimitFilled"
          :maxlength="10"
          show-word-limit
          placeholder="最多 10 字"
          style="width: 220px"
        />
      </PreviewGroup>
      <PreviewGroup
        label="复合型"
        desc="#prepend 前置 · #append 后置；可嵌 Select / 按钮。"
      
        code-title="Form · 复合型"
        :code="autoCode_Forms_3_复合型"
        :code-tags='["placeholder","max-width","label","alue","type"]'
        code-desc="属性来配置该示例能力。">
        <seed-input v-model="inputPrepend" placeholder="请输入内容" style="width: 100%; max-width: 360px">
          <template #prepend>Http://</template>
        </seed-input>
        <seed-input v-model="inputAppend" placeholder="请输入内容" style="width: 100%; max-width: 360px">
          <template #append>.com</template>
        </seed-input>
        <seed-input v-model="inputMixed" placeholder="请输入内容" style="width: 100%; max-width: 420px">
          <template #prepend>
            <seed-select
              v-model="inputProto"
              :options="[
                { label: 'https', value: 'https' },
                { label: 'http', value: 'http' },
              ]"
              :clearable="false"
              style="width: 108px"
            />
          </template>
          <template #append>
            <button type="button" aria-label="搜索" style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 100%; padding: 0; border: none; background: transparent; color: inherit; cursor: pointer">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" />
                <path d="M16.2 16.2 20 20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </button>
          </template>
        </seed-input>
      </PreviewGroup>
      <PreviewGroup label="状态" desc="readonly 只读；disabled 禁用；默认开启 clearable。"
        code-title="Form · 状态"
        :code="autoCode_Forms_4_状态"
        :code-tags='["model-value","disabled","readonly"]'
        code-desc="属性来配置该示例能力。">
        <seed-input model-value="只读" readonly style="width: 120px" />
        <seed-input model-value="禁用" disabled style="width: 120px" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Textarea-文本域"
      desc="多行文本域（承接原 Input 文本域样式）。类型：基础 · 字数与自适应 · 禁用。"
    >
      <PreviewGroup label="基础" desc="默认带清空（底栏左侧）；字数与拖拽调高在右侧。"
        code-title="Textarea · 基础"
        :code="autoCode_Forms_5_基础"
        :code-tags='["placeholder","max-width","model","rows","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-textarea
          v-model="textarea"
          :rows="3"
          placeholder="请输入内容"
          style="width: 100%; max-width: 360px"
        />
      </PreviewGroup>
      <PreviewGroup label="字数与自适应" desc="show-word-limit + maxlength；autosize + maxRows。"
        code-title="Textarea · 字数与自适应"
        :code="autoCode_Forms_6_字数与自适应"
        :code-tags='["placeholder","max-width","model","size","maxlength"]'
        code-desc="属性来配置该示例能力。">
        <seed-textarea
          v-model="textareaLimit"
          :maxlength="80"
          show-word-limit
          :rows="3"
          placeholder="最多 80 字"
          style="width: 100%; max-width: 360px"
        />
        <seed-textarea
          v-model="textareaAuto"
          autosize
          :max-rows="8"
          show-word-limit
          :maxlength="120"
          placeholder="自适应高度"
          style="width: 100%; max-width: 360px"
        />
      </PreviewGroup>
      <PreviewGroup label="禁用状态" desc="disabled；只读可用 readonly。"
        code-title="Form · 禁用状态"
        :code="autoCode_Forms_7_禁用状态"
        :code-tags='["model-value","max-width","disabled","readonly","rows"]'
        code-desc="属性来配置该示例能力。">
        <seed-textarea model-value="禁用文本域" disabled :rows="2" style="width: 100%; max-width: 280px" />
        <seed-textarea model-value="只读文本域" readonly :rows="2" style="width: 100%; max-width: 280px" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Search-搜索框"
      desc="折叠展开式搜索。尺寸 default 30px / small 24px；聚焦或有内容时展开为胶囊。"
    >
      <PreviewGroup label="尺寸 size" desc="default 高 30px；small 高 24px（字号强制 12px）。"
        code-title="Search · 尺寸 size"
        :code="autoCode_Forms_8_尺寸_size"
        :code-tags='["size","v-model","placeholder"]'
        code-desc="属性来定义搜索框尺寸。">
        <seed-search v-model="searchKw" placeholder="default 30px" />
        <seed-search v-model="searchKw" size="small" placeholder="small 24px" />
      </PreviewGroup>
      <PreviewGroup label="基础" desc="折叠态点击 / 聚焦展开。"
        code-title="Search · 基础"
        :code="autoCode_Forms_8_基础"
        :code-tags='["placeholder","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-search v-model="searchKw" placeholder="搜索关键词" />
      </PreviewGroup>
      <PreviewGroup label="状态" desc="disabled。"
        code-title="Search · 状态"
        :code="autoCode_Forms_9_状态"
        :code-tags='["model-value","disabled"]'
        code-desc="属性来配置该示例能力。">
        <seed-search model-value="禁用" disabled />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Select-选择器"
      desc="自绘下拉选择。尺寸 default 30px / small 24px · 禁用项 · 清空 · placement。"
    >
      <PreviewGroup label="尺寸 size" desc="default 高 30px；small 高 24px。"
        code-title="Select · 尺寸 size"
        :code="autoCode_Forms_10_尺寸_size"
        :code-tags='["size","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-select v-model="selectVal" :options="selectOptions" style="width: 180px" />
        <seed-select v-model="selectVal" size="small" :options="selectOptions" style="width: 180px" />
      </PreviewGroup>
      <PreviewGroup label="基础" desc="options；单项可 disabled。"
        code-title="Select · 基础"
        :code="autoCode_Forms_11_基础"
        :code-tags='["model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-select v-model="selectVal" :options="selectOptions" style="width: 180px" />
      </PreviewGroup>
      <PreviewGroup label="可清空 clearable" desc="有值时展示清除按钮。"
        code-title="Form · 可清空 clearable"
        :code="autoCode_Forms_12_可清空_clearable"
        :code-tags='["placeholder","model","clearable","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-select
          v-model="selectClear"
          clearable
          :options="selectOptions"
          placeholder="可清空"
          style="width: 180px"
        />
      </PreviewGroup>
      <PreviewGroup label="状态" desc="disabled。"
        code-title="Form · 状态"
        :code="autoCode_Forms_13_状态"
        :code-tags='["model-value","disabled"]'
        code-desc="属性来配置该示例能力。">
        <seed-select model-value="a" disabled :options="selectOptions" style="width: 160px" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Slider-滑块"
      desc="数值滑块。支持说明文案、当前值与区间。"
    >
      <PreviewGroup label="基础" desc="label + show-value；min / max / step。"
        code-title="Slider · 基础"
        :code="autoCode_Forms_14_基础"
        :code-tags='["label","unit","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-slider v-model="slider" label="压缩质量" :min="0" :max="100" show-value unit="%" style="width: 280px" />
      </PreviewGroup>
      <PreviewGroup label="状态" desc="disabled。"
        code-title="Slider · 状态"
        :code="autoCode_Forms_15_状态"
        :code-tags='["label","disabled"]'
        code-desc="属性来配置该示例能力。">
        <seed-slider :model-value="50" disabled label="禁用" style="width: 240px" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Switch-开关" desc="开关。尺寸 default 20px / small 16px；type=default Pearl / exquisite 精美。">
      <PreviewGroup label="尺寸 size" desc="default 高 20px；small 高 16px。"
        code-title="Switch · 尺寸 size"
        :code="autoCode_Forms_16_尺寸_size"
        :code-tags='["size","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-switch v-model="swDefaultOn" />
        <seed-switch v-model="swDefaultOff" size="small" />
      </PreviewGroup>
      <PreviewGroup label="default" desc="默认 Pearl 质感。"
        code-title="Switch · default"
        :code="autoCode_Forms_17_default"
        :code-tags='["model","disabled","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-switch v-model="swDefaultOn" />
        <seed-switch v-model="swDefaultOff" />
        <seed-switch :model-value="true" disabled />
      </PreviewGroup>
      <PreviewGroup label="exquisite" desc="实色胶囊 + 左侧状态圆点（开=success 绿 / 关=中性灰）。"
        code-title="Switch · exquisite"
        :code="autoCode_Forms_18_exquisite"
        :code-tags='["type","v-model","disabled"]'
        code-desc="属性 type=exquisite 启用精美套件。">
        <seed-switch v-model="swExOn" type="exquisite" aria-label="精美开" />
        <seed-switch v-model="swExOff" type="exquisite" aria-label="精美关" />
        <seed-switch :model-value="false" type="exquisite" disabled aria-label="精美禁用" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Checkbox-多选框"
      desc="勾选控件。支持单选布尔、半选、选项组；可单项 / 整组禁用。"
    >
      <PreviewGroup label="单选与半选" desc="布尔 v-model；indeterminate 半选样式。"
        code-title="Checkbox · 单选与半选"
        :code="autoCode_Forms_19_单选与半选"
        :code-tags='["model","disabled","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-checkbox v-model="checkOne">同意协议</seed-checkbox>
        <seed-checkbox v-model="checkInd" indeterminate>半选</seed-checkbox>
        <seed-checkbox :model-value="true" disabled>禁用</seed-checkbox>
      </PreviewGroup>
      <PreviewGroup label="选项组 options" desc="v-model 为选中值数组；单项可 disabled。"
        code-title="Checkbox · 选项组 options"
        :code="autoCode_Forms_20_选项组_options"
        :code-tags='["label","alue","disabled","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-checkbox
          v-model="checkGroup"
          :options="[
            { label: '选项 A', value: 'a' },
            { label: '选项 B', value: 'b' },
            { label: '禁用', value: 'c', disabled: true },
          ]"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Radio-单选框" desc="单选组。通过 options 一次渲染整组，支持整组禁用。">
      <PreviewGroup label="基础选项组" desc="含单项禁用。"
        code-title="Radio · 基础选项组"
        :code="autoCode_Forms_21_基础选项组"
        :code-tags='["label","alue","disabled","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-radio
          v-model="radio"
          :options="[
            { label: '选项1', value: '1' },
            { label: '选项2', value: '2' },
            { label: '禁用', value: '3', disabled: true },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup label="整组禁用" desc="disabled 整组不可切换。"
        code-title="Radio · 整组禁用"
        :code="autoCode_Forms_22_整组禁用"
        :code-tags='["model-value","label","alue","disabled"]'
        code-desc="属性来配置该示例能力。">
        <seed-radio
          model-value="1"
          disabled
          :options="[
            { label: '禁用组', value: '1' },
            { label: '项二', value: '2' },
          ]"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Rate-评分" desc="评分。支持分色、辅助文字、半星、只读与禁用。">
      <PreviewGroup label="基础与分色" desc="默认评分；colors + showText 按分值换色并展示文案。"
        code-title="Rate · 基础与分色"
        :code="autoCode_Forms_23_基础与分色"
        :code-tags='["model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-rate v-model="rate" />
        <seed-rate v-model="rateColor" colors show-text />
      </PreviewGroup>
      <PreviewGroup label="半星与交互约束" desc="allowHalf；readonly / disabled；clearable=false 不可清空。"
        code-title="Rate · 半星与交互约束"
        :code="autoCode_Forms_24_半星与交互约束"
        :code-tags='["model","disabled","readonly","clearable","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-rate v-model="rateHalf" allow-half />
        <seed-rate :model-value="4" readonly />
        <seed-rate :model-value="2.5" allow-half disabled />
        <seed-rate :model-value="3" :clearable="false" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Transfer-穿梭框" desc="穿梭框。支持基础迁移与可搜索列表，可自定义两侧标题。">
      <PreviewGroup label="基础" desc="左右列表迁移；支持禁用项。"
        code-title="Transfer · 基础"
        :code="autoCode_Forms_25_基础"
        :code-tags='["model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-transfer v-model="chosen" :data="transferData" />
      </PreviewGroup>
      <PreviewGroup label="可搜索" desc="filterable；可配置 leftTitle / rightTitle / filterPlaceholder。"
        code-title="Transfer · 可搜索"
        :code="autoCode_Forms_26_可搜索"
        :code-tags='["left-title","right-title","filter-placeholder","model","placeholder"]'
        code-desc="属性来配置该示例能力。">
        <seed-transfer
          v-model="chosen"
          :data="transferData"
          filterable
          left-title="源"
          right-title="目标"
          filter-placeholder="搜索选项"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Counter-计数器"
      desc="数值步进器。尺寸 default 30px / small 24px；[-] 输入 [+]；min / max / step / unit。"
    >
      <PreviewGroup label="尺寸 size" desc="default 高 30px；small 高 24px。"
        code-title="Counter · 尺寸 size"
        :code="autoCode_Forms_27_尺寸_size"
        :code-tags='["unit","size","model","label","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-counter v-model="counterBasic" :min="0" :max="99" :step="1" unit="%" aria-label="概率百分比" />
        <seed-counter v-model="counterBasic" size="small" :min="0" :max="99" :step="1" unit="%" aria-label="概率百分比" />
      </PreviewGroup>
      <PreviewGroup label="基础" desc="v-model；min / max / step；可选 unit。"
        code-title="Form · 基础"
        :code="autoCode_Forms_28_基础"
        :code-tags='["unit","model","label","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-counter v-model="counterBasic" :min="0" :max="99" :step="1" unit="%" aria-label="概率百分比" />
      </PreviewGroup>
      <PreviewGroup label="状态" desc="disabled 禁用步进与输入。"
        code-title="Form · 状态"
        :code="autoCode_Forms_29_状态"
        :code-tags='["disabled","label"]'
        code-desc="属性来配置该示例能力。">
        <seed-counter :model-value="8" :min="0" :max="99" disabled aria-label="禁用计数器" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Datetime-日期时间"
      desc="自绘日历选择。type：datetime / date / month；值格式分别为 YYYY-MM-DDTHH:mm、YYYY-MM-DD、YYYY-MM。"
    >
      <PreviewGroup label="类型 type" desc="datetime 含底部时间行；date / month 无时间行。"
        code-title="Datetime · 类型 type"
        :code="autoCode_Forms_30_类型_type"
        :code-tags='["type","model","label","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-datetime v-model="dtDatetime" aria-label="日期时间" style="width: 220px" />
        <seed-datetime v-model="dtDate" type="date" aria-label="纯日期" style="width: 200px" />
        <seed-datetime v-model="dtMonth" type="month" aria-label="年月" style="width: 180px" />
      </PreviewGroup>
      <PreviewGroup label="可清空 clearable" desc="有值时展示清除按钮。"
        code-title="Form · 可清空 clearable"
        :code="autoCode_Forms_31_可清空_clearable"
        :code-tags='["type","model","label","clearable","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-datetime v-model="dtClearDatetime" clearable aria-label="可清空日期时间" style="width: 220px" />
        <seed-datetime v-model="dtClearDate" type="date" clearable aria-label="可清空日期" style="width: 200px" />
        <seed-datetime v-model="dtClearMonth" type="month" clearable aria-label="可清空年月" style="width: 180px" />
      </PreviewGroup>
      <PreviewGroup label="状态" desc="disabled。"
        code-title="Form · 状态"
        :code="autoCode_Forms_32_状态"
        :code-tags='["model-value","disabled"]'
        code-desc="属性来配置该示例能力。">
        <seed-datetime model-value="2025-01-01T12:00" disabled style="width: 220px" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ColorPicker-颜色选择"
      desc="取色器。variant：disc 圆盘纯色 / square 方块纯色 / gradient 线性渐变；点击色块弹出面板。"
    >
      <PreviewGroup label="disc" desc="圆盘 + 色相弧；绑定 #RRGGBB。"
        code-title="ColorPicker · disc"
        :code="autoCode_Forms_33_disc"
        :code-tags='["ariant","model","variant","label","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-color-picker v-model="colorDisc" variant="disc" aria-label="圆盘取色" />
      </PreviewGroup>
      <PreviewGroup label="square" desc="SV 面板 + 色相/透明度；绑定 #RRGGBB。"
        code-title="ColorPicker · square"
        :code="autoCode_Forms_34_square"
        :code-tags='["ariant","model","variant","label","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-color-picker v-model="colorSquare" variant="square" aria-label="方块取色" />
      </PreviewGroup>
      <PreviewGroup label="gradient" desc="渐变预览与色标；绑定 ColorGradientValue。"
        code-title="Form · gradient"
        :code="autoCode_Forms_35_gradient"
        :code-tags='["ariant","model","variant","label","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-color-picker v-model="colorGradient" variant="gradient" aria-label="渐变取色" />
      </PreviewGroup>
      <PreviewGroup label="状态" desc="disabled。"
        code-title="Form · 状态"
        :code="autoCode_Forms_36_状态"
        :code-tags='["model-value","disabled","label"]'
        code-desc="属性来配置该示例能力。">
        <seed-color-picker model-value="#94A3B8" disabled aria-label="禁用取色" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Upload-文件上传"
      desc="上传整合。type：image 图片 / file 通用；图片 variant：dropzone 拖拽+回显 / button 轻量按钮（preview-shape 圆角/圆形）；通用为涂鸦文件袋。"
    >
      <PreviewGroup label="图片 · 拖拽 dropzone" desc="拖拽区 + 下方图片回显列表；multiple 可多选。"
        code-title="Upload · 图片 · 拖拽 dropzone"
        :code="autoCode_Forms_37_图片_拖拽_dropzone"
        :code-tags='["type","max-width","model","multiple","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-upload
          type="image"
          v-model="uploadImages"
          multiple
          style="width: 100%; max-width: 360px"
        />
      </PreviewGroup>
      <PreviewGroup label="图片 · 轻量按钮 button" desc="预览框 preview-shape：rounded 圆角 / circle 圆形；单文件替换。"
        code-title="Upload · 图片 · 轻量按钮 button"
        :code="autoCode_Forms_38_图片_轻量按钮_button"
        :code-tags='["type","variant","preview-shape","accept-label","placeholder","model"]'
        code-desc="属性来配置该示例能力。">
        <seed-upload
          type="image"
          variant="button"
          preview-shape="rounded"
          v-model="uploadImageBtn"
          accept-label="上传图标"
          placeholder="未上传"
        />
        <seed-upload
          type="image"
          variant="button"
          preview-shape="circle"
          v-model="uploadImageBtnCircle"
          accept-label="上传图标"
          placeholder="未上传"
        />
      </PreviewGroup>
      <PreviewGroup label="通用 · 涂鸦文件袋" desc="v-model 回显列表；默认最多 10 个、单文件 500MB。"
        code-title="Form · 通用 · 涂鸦文件袋"
        :code="autoCode_Forms_39_通用_涂鸦文件袋"
        :code-tags='["max-width","model","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-upload v-model="uploadFiles" style="width: 100%; max-width: 420px" />
      </PreviewGroup>
      <PreviewGroup label="状态" desc="disabled。"
        code-title="Form · 状态"
        :code="autoCode_Forms_40_状态"
        :code-tags='["max-width","model","disabled","v-model"]'
        code-desc="属性来配置该示例能力。">
        <seed-upload v-model="uploadFilesDisabled" disabled style="width: 100%; max-width: 420px" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Form-表单"
      desc="布局 horizontal 左右 / vertical 上下；左右可用 labelAlign 居左或居右；与 SeedFormItem / Input 等联动。"
    >
      <PreviewGroup label="左右 · 标题居右" desc="layout=horizontal · labelAlign=right（默认）。"
        code-title="Form · 左右居右"
        :code="autoCode_Forms_41_校验表单"
        :code-tags='["layout","label-align","label-width"]'
        code-desc="属性来配置该示例能力。">
        <seed-form ref="formRef" :model="form" :rules="rules" layout="horizontal" label-align="right" label-width="88px" style="width: 100%; max-width: 420px">
          <seed-form-item label="姓名" prop="name" required>
            <seed-input v-model="form.name" />
          </seed-form-item>
          <seed-form-item label="年龄" prop="age">
            <seed-input v-model="form.age" type="number" />
          </seed-form-item>
          <seed-form-item label="密码" prop="pass" required>
            <seed-input v-model="form.pass" type="password" />
          </seed-form-item>
          <seed-form-item label="确认" prop="confirm">
            <seed-input v-model="form.confirm" type="password" />
          </seed-form-item>
          <seed-form-item>
            <seed-button type="primary" size="small" @click="formRef?.validate()">校验提交</seed-button>
            <seed-button type="secondary" size="small" @click="formRef?.clearValidate()">清空校验</seed-button>
          </seed-form-item>
        </seed-form>
      </PreviewGroup>
      <PreviewGroup label="左右 · 标题居左" desc="layout=horizontal · labelAlign=left。"
        code-title="Form · 左右居左"
        :code="formLeftAlignCode"
        :code-tags='["layout","label-align"]'
        code-desc="属性来配置左右标题居左。">
        <seed-form :model="form" layout="horizontal" label-align="left" label-width="88px" style="width: 100%; max-width: 420px">
          <seed-form-item label="姓名" prop="name">
            <seed-input v-model="form.name" />
          </seed-form-item>
        </seed-form>
      </PreviewGroup>
      <PreviewGroup label="上下 / 禁用" desc="layout=vertical（标题居左）；整表 disabled。"
        code-title="Form · 上下 / 禁用"
        :code="autoCode_Forms_42_布局_禁用"
        :code-tags='["layout","label","placeholder","label-width"]'
        code-desc="属性来配置该示例能力。">
        <seed-form :model="inline" inline layout="vertical">
          <seed-form-item label="关键词">
            <seed-input v-model="inline.q" placeholder="搜索" style="width: 160px" />
          </seed-form-item>
          <seed-form-item label="开关">
            <seed-switch v-model="inline.on" />
          </seed-form-item>
        </seed-form>
        <seed-form :model="inline" disabled label-width="72px" style="width: 100%; max-width: 320px">
          <seed-form-item label="禁用表">
            <seed-input model-value="不可编辑" />
          </seed-form-item>
        </seed-form>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>
