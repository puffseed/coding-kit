/** 业务说明：LayoutSuite 布局套件组件测试（PageHeader / PageFooter / Sidebar） */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Tooltip from '../coding-ui/Notices/Tooltip/index.vue'
import PageHeader from '../coding-ui/LayoutSuite/PageHeader/index.vue'
import PageFooter from '../coding-ui/LayoutSuite/PageFooter/index.vue'
import Sidebar from '../coding-ui/LayoutSuite/Sidebar/index.vue'
import type { HistoryRecordItem } from '../coding-ui/LargeModel/HistoryRecords/types'

const navItems = [
  { key: 'home', label: '首页' },
  { key: 'guide', label: '使用指南' },
]

const records: HistoryRecordItem[] = [
  { id: 'a1', title: '[公司名称]年度颁奖晚会主持稿', time: '2026-12-22 18:36' },
  { id: 'a2', title: '[晚会名称]文艺晚会开场白', time: '2026-12-22 18:32' },
]

describe('PageHeader-页眉', () => {
  it('渲染品牌 / 版本徽标 / 导航 / CTA', () => {
    const wrapper = mount(PageHeader, {
      props: { brand: 'CODING-KIT', version: '0.4.14', navItems, actionLabel: '开始体验' },
      global: { components: { SeedTooltip: Tooltip } },
    })
    expect(wrapper.text()).toContain('CODING-KIT')
    expect(wrapper.text()).toContain('v0.4.14')
    expect(wrapper.text()).toContain('首页')
    expect(wrapper.text()).toContain('开始体验')
  })

  it('点击导航派发 nav-select（回抛 key）', async () => {
    const wrapper = mount(PageHeader, {
      props: { navItems },
      global: { components: { SeedTooltip: Tooltip } },
    })
    await wrapper.findAll('.senro-nav-menu__pill')[1].trigger('click')
    expect(wrapper.emitted('nav-select')?.[0]).toEqual(['guide'])
  })

  it('点击 CTA 派发 action；无 actionLabel 不渲染', async () => {
    const withCta = mount(PageHeader, { props: { actionLabel: '开始体验' } })
    await withCta.find('.senro-page-header__actions button').trigger('click')
    expect(withCta.emitted('action')).toHaveLength(1)

    const withoutCta = mount(PageHeader, { props: {} })
    expect(withoutCta.text()).not.toContain('开始体验')
  })

  it('navItems 为空时不渲染导航（无导航形态）', () => {
    const wrapper = mount(PageHeader, { props: { brand: 'CODING-KIT' } })
    expect(wrapper.find('.senro-page-header__nav').exists()).toBe(false)
  })
})

describe('PageFooter-页脚', () => {
  it('仅版权：水平垂直居中（无备案区）', () => {
    const wrapper = mount(PageFooter, { props: { copyright: '© 2026 普菲森德 · CODING-KIT' } })
    expect(wrapper.classes()).not.toContain('senro-page-footer--split')
    expect(wrapper.text()).toContain('© 2026 普菲森德 · CODING-KIT')
    expect(wrapper.find('.senro-page-footer__beian').exists()).toBe(false)
  })

  it('开启备案：版权居左、备案居右（缺省内置模拟备案号）', () => {
    const wrapper = mount(PageFooter, { props: { showBeian: true } })
    expect(wrapper.classes()).toContain('senro-page-footer--split')
    expect(wrapper.text()).toContain('京ICP备XXXXXXXX号-X')
    expect(wrapper.text()).toContain('粤公网安备XXXXXXXXXXXX号')
  })

  it('beian 传入覆盖内置模拟项', () => {
    const wrapper = mount(PageFooter, { props: { showBeian: true, beian: ['测试备案号'] } })
    expect(wrapper.text()).toContain('测试备案号')
    expect(wrapper.text()).not.toContain('京ICP备')
  })
})

describe('Sidebar-侧边栏', () => {
  it('展开态渲染页签 / 新建 / 自定义功能行 / 历史记录 / 底栏', () => {
    const wrapper = mount(Sidebar, {
      props: {
        items: records,
        tabs: ['经典', '演说'],
        tab: '经典',
        createLabel: '新建稿件',
        actions: [{ key: 'browser', label: '浏览器' }],
      },
      slots: { bottom: '<button class="upload-slot">上传</button>' },
    })
    expect(wrapper.text()).toContain('经典')
    expect(wrapper.text()).toContain('新建稿件')
    expect(wrapper.text()).toContain('浏览器')
    expect(wrapper.text()).toContain('历史记录')
    expect(wrapper.text()).toContain('[公司名称]年度颁奖晚会主持稿')
    expect(wrapper.find('.upload-slot').exists()).toBe(true)
  })

  it('点击新建 / 自定义功能行派发对应事件', async () => {
    const wrapper = mount(Sidebar, {
      props: { items: records, createLabel: '新建', actions: [{ key: 'browser', label: '浏览器' }] },
    })
    const rows = wrapper.findAll('.senro-sidebar__row')
    await rows[0].trigger('click')
    expect(wrapper.emitted('create')).toHaveLength(1)
    await rows[1].trigger('click')
    expect(wrapper.emitted('action')?.[0]).toEqual(['browser'])
  })

  it('收起态渲染 46px 图标栏并经点击展开', async () => {
    const wrapper = mount(Sidebar, { props: { items: records, collapsed: true } })
    expect(wrapper.classes()).toContain('senro-sidebar--collapsed')
    expect(wrapper.text()).not.toContain('[公司名称]年度颁奖晚会主持稿')
    await wrapper.find('.senro-sidebar__rail-bottom .senro-sidebar__icon-btn').trigger('click')
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([false])
  })

  it('搜索过滤历史记录标题（SeedSearch 折叠展开式）', async () => {
    const wrapper = mount(Sidebar, { props: { items: records } })
    await wrapper.find('.senro-sidebar__search input').setValue('晚会开场白')
    expect(wrapper.text()).toContain('[晚会名称]文艺晚会开场白')
    expect(wrapper.text()).not.toContain('年度颁奖晚会主持稿')
  })

  it('置顶稿件固定列表顶部（组内保持原顺序）', () => {
    const wrapper = mount(Sidebar, {
      props: {
        items: [
          { id: 'a1', title: '普通一' },
          { id: 'a2', title: '置顶稿', pinned: true },
          { id: 'a3', title: '普通二' },
          { id: 'a4', title: '置顶稿二', pinned: true },
        ],
      },
    })
    const titles = wrapper.findAll('.senro-history__title').map((n) => n.text())
    expect(titles).toEqual(['置顶稿', '置顶稿二', '普通一', '普通二'])
  })

  it('收起态悬停「历史」弹出浮层（搜索 + 卡片列表），移入浮层保持', async () => {
    const wrapper = mount(Sidebar, { props: { items: records, collapsed: true } })
    const railBtns = wrapper.findAll('.senro-sidebar__rail-top .senro-sidebar__icon-btn')
    const historyBtn = railBtns[railBtns.length - 1]
    await historyBtn.trigger('mouseenter')
    /* 浮层非 Teleport，随组件渲染在 wrapper 内 */
    const popper = wrapper.find('.senro-sidebar__popper')
    expect(popper.exists()).toBe(true)
    expect(popper.text()).toContain('历史记录')
    expect(popper.text()).toContain('[公司名称]年度颁奖晚会主持稿')

    await popper.trigger('mouseenter')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.senro-sidebar__popper').exists()).toBe(true)

    await popper.trigger('mouseleave')
    await new Promise((resolve) => setTimeout(resolve, 200))
    expect(wrapper.find('.senro-sidebar__popper').exists()).toBe(false)
  })
})
