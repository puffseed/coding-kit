/** 业务说明：Basics 基础元素组件测试（Button / Logo / Scrollbar / Checkbox） */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Button from '../coding-ui/Basics/Button/index.vue'
import Checkbox from '../coding-ui/Forms/Checkbox/index.vue'
import Logo from '../coding-ui/Basics/Logo/index.vue'
import Scrollbar from '../coding-ui/Basics/Scrollbar/index.vue'

describe('Button-按钮', () => {
  it('渲染文案并触发 click', async () => {
    const wrapper = mount(Button, { slots: { default: '主要按钮' } })
    expect(wrapper.text()).toBe('主要按钮')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('disabled 时不触发 click', async () => {
    const wrapper = mount(Button, { props: { disabled: true }, slots: { default: '禁用' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })
})

describe('Logo-品牌标识', () => {
  it('渲染品牌文字', () => {
    const wrapper = mount(Logo, { props: { text: 'CODING-KIT' } })
    expect(wrapper.text()).toContain('CODING-KIT')
  })

  it('fancy 模式挂载精美动效类', () => {
    const wrapper = mount(Logo, { props: { mode: 'fancy', text: '普菲森德' } })
    expect(wrapper.classes()).toContain('senro-logo--fancy')
  })
})

describe('Scrollbar-浏览器滚动条', () => {
  it('渲染插槽内容并应用高度与滑块粗细变量', () => {
    const wrapper = mount(Scrollbar, {
      props: { height: '160px', size: '6px' },
      slots: { default: '<p class="inner">内容</p>' },
    })
    expect(wrapper.find('.inner').exists()).toBe(true)
    const style = wrapper.attributes('style') || ''
    expect(style).toContain('160px')
    expect(style).toContain('--senro-scrollbar-size: 6px')
  })
})

describe('Checkbox-多选框', () => {
  it('点击切换并派发 update:modelValue', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false, label: '同意协议' } })
    expect(wrapper.text()).toContain('同意协议')
    await wrapper.find('input[type="checkbox"]').setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
  })
})
