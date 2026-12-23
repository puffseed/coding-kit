/**
 * 业务说明：Notices · DeviceHint 设备适配提示单测
 * - 档位判定与显隐：桌面档（≥ desktop-min）不渲染；force-show 忽略档位强制渲染
 * - 文案随档位：force-show 时缺省归移动端档（标题「小屏设备」）
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import DeviceHint from '../coding-ui/Notices/DeviceHint/index.vue'

describe('DeviceHint-设备适配提示', () => {
  it('桌面档（缺省）不渲染遮罩', () => {
    const wrapper = mount(DeviceHint)
    expect(wrapper.find('.senro-device-hint').exists()).toBe(false)
  })

  it('force-show 强制渲染遮罩与卡片（标题 / 文案随展示档位）', () => {
    /* 测试环境视口落在平板 / 桌面档不定：以实际展示档位断言文案可渲染 */
    const wrapper = mount(DeviceHint, { props: { forceShow: true } })
    expect(wrapper.find('.senro-device-hint').exists()).toBe(true)
    const title = wrapper.find('.senro-device-hint__title').text()
    expect(['小屏设备', '平板设备']).toContain(title)
    expect(wrapper.find('.senro-device-hint__text').text()).toContain('建议在电脑端')
  })

  it('标题 / 文案可经 props 覆盖', () => {
    /* 测试环境视口档位不定：两档文案同值覆盖后断言生效 */
    const wrapper = mount(DeviceHint, {
      props: {
        forceShow: true,
        mobileTitle: '自定义标题',
        tabletTitle: '自定义标题',
        mobileText: '请在电脑端打开本页',
        tabletText: '请在电脑端打开本页',
      },
    })
    expect(wrapper.find('.senro-device-hint__title').text()).toBe('自定义标题')
    expect(wrapper.find('.senro-device-hint__text').text()).toBe('请在电脑端打开本页')
  })
})
