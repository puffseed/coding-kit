/** 业务说明：Datas 数据展示组件测试（Badge / ClientDownload / SocialMedia） */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Badge from '../coding-ui/Datas/Badge/index.vue'
import ClientDownload from '../coding-ui/Datas/ClientDownload/index.vue'
import type { ClientDownloadItem } from '../coding-ui/Datas/ClientDownload/types'

describe('Badge-标记', () => {
  it('数字封顶显示 max+', () => {
    const wrapper = mount(Badge, { props: { value: 120, max: 99 } })
    expect(wrapper.text()).toContain('99+')
  })

  it('hidden 不渲染', () => {
    const wrapper = mount(Badge, { props: { value: 1, hidden: true } })
    expect(wrapper.find('.senro-badge__mark').exists()).toBe(false)
  })
})

describe('ClientDownload-客户端下载', () => {
  const items: ClientDownloadItem[] = [
    { key: 'windows', title: 'Windows', version: '版本 0.4.14', requirements: ['系统要求 Windows 10+'], platform: 'windows' },
    { key: 'linux', title: 'Linux', version: '版本 0.4.14', platform: 'linux' },
  ]

  it('渲染三要素（标题 / 版本 / 要求行）与平台图标', () => {
    const wrapper = mount(ClientDownload, { props: { items } })
    const cards = wrapper.findAll('.senro-client-download__card')
    expect(cards).toHaveLength(2)
    expect(wrapper.text()).toContain('Windows')
    expect(wrapper.text()).toContain('版本 0.4.14')
    expect(wrapper.text()).toContain('系统要求 Windows 10+')
    expect(wrapper.findAll('.senro-client-download__icon-svg')).toHaveLength(2)
  })

  it('current 命中项带高亮描边与「当前系统」绶带', () => {
    const wrapper = mount(ClientDownload, { props: { items, current: 'windows' } })
    expect(wrapper.find('.senro-client-download__card--current').exists()).toBe(true)
    expect(wrapper.text()).toContain('当前系统')
  })

  it('点击按钮派发 download（无 href 时组件不触发直链）', async () => {
    const wrapper = mount(ClientDownload, { props: { items } })
    await wrapper.findAll('.senro-client-download__cta button')[0].trigger('click')
    const emitted = wrapper.emitted('download')
    expect(emitted).toHaveLength(1)
    expect((emitted![0][0] as ClientDownloadItem).key).toBe('windows')
  })

  it('disabled 单项点击不派发', async () => {
    const wrapper = mount(ClientDownload, {
      props: { items: [{ ...items[0], disabled: true }, items[1]] },
    })
    await wrapper.findAll('.senro-client-download__cta button')[0].trigger('click')
    expect(wrapper.emitted('download')).toBeUndefined()
  })
})
