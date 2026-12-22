/** 业务说明：LargeModel 大模型组件测试（LikeUnlike / HistoryRecords 含菜单·重命名·删除确认·批量） */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LikeUnlike from '../coding-ui/LargeModel/LikeUnlike/index.vue'
import HistoryRecords from '../coding-ui/LargeModel/HistoryRecords/index.vue'
import type { HistoryRecordItem } from '../coding-ui/LargeModel/HistoryRecords/types'

const items: HistoryRecordItem[] = [
  { id: 'a1', title: '[公司名称]年度颁奖晚会主持稿', time: '2026-12-22 18:36', pinned: true },
  { id: 'a2', title: '[晚会名称]文艺晚会开场白', time: '2026-12-22 18:32' },
]

describe('LikeUnlike-点赞点踩', () => {
  it('点击点赞派发 update:modelValue: like', async () => {
    const wrapper = mount(LikeUnlike, { props: { modelValue: '' } })
    const buttons = wrapper.findAll('button')
    await buttons[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['like'])
  })

  it('禁用时不派发', async () => {
    const wrapper = mount(LikeUnlike, { props: { modelValue: '', disabled: true } })
    await wrapper.findAll('button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('HistoryRecords-历史记录', () => {
  it('渲染标题 / 时间 / 置顶角标', () => {
    const wrapper = mount(HistoryRecords, { props: { items } })
    expect(wrapper.text()).toContain('[公司名称]年度颁奖晚会主持稿')
    expect(wrapper.text()).toContain('2026-12-22 18:36')
    expect(wrapper.findAll('.senro-history__pin')).toHaveLength(1)
  })

  it('current 命中项高亮描边', () => {
    const wrapper = mount(HistoryRecords, { props: { items, current: 'a1' } })
    expect(wrapper.find('.senro-history__card--active').exists()).toBe(true)
  })

  it('点击卡片派发 select', async () => {
    const wrapper = mount(HistoryRecords, { props: { items } })
    await wrapper.find('.senro-history__main').trigger('click')
    expect(wrapper.emitted('select')?.[0][0]).toMatchObject({ id: 'a1' })
  })

  it('批量态：点卡片切换勾选，确认后派发 batch-remove', async () => {
    const wrapper = mount(HistoryRecords, { props: { items } })
    await wrapper.vm.$nextTick()
    // 通过菜单进入批量态（点击任意卡片的「···」圆钮 → 批量操作）
    const more = wrapper.find('[data-history-more]')
    await more.trigger('mouseenter')
    await wrapper.vm.$nextTick()
    const batchBtn = document.querySelector('.senro-history-menu__item:last-child') as HTMLButtonElement
    batchBtn.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.senro-history__batch-bar').exists()).toBe(true)

    // 勾选两项
    await wrapper.find('.senro-history__main').trigger('click')
    await wrapper.findAll('.senro-history__main')[1].trigger('click')
    expect(wrapper.text()).toContain('已选 2 项')

    // 删除选中 → 二次确认 → 确认派发（操作条为图标按钮，按 title 定位）
    const barButtons = () => wrapper.findAll('.senro-history__batch-bar button')
    const removeSelected = barButtons().find((b) => b.attributes('aria-label') === '删除选中')!
    expect(removeSelected).toBeDefined()
    await removeSelected.trigger('click')
    expect(wrapper.text()).toContain('确认删除已选 2 项')
    const confirmBtn = barButtons()
      .find((b) => b.text() === '确认删除')!
    await confirmBtn.trigger('click')
    const emitted = wrapper.emitted('batch-remove')
    expect((emitted![0][0] as HistoryRecordItem[]).map((x) => x.id)).toEqual(['a1', 'a2'])
  })

  it('重命名：Enter 确认派发 rename', async () => {
    const wrapper = mount(HistoryRecords, { props: { items } })
    const more = wrapper.find('[data-history-more]')
    await more.trigger('mouseenter')
    await wrapper.vm.$nextTick()
    const renameBtn = Array.from(
      document.querySelectorAll('.senro-history-menu__item'),
    ).find((el) => el.textContent?.includes('重命名')) as HTMLButtonElement
    renameBtn.click()
    await wrapper.vm.$nextTick()
    const input = wrapper.find('.senro-history__rename')
    expect(input.exists()).toBe(true)
    await input.setValue('新标题')
    await input.trigger('keydown.enter')
    expect(wrapper.emitted('rename')?.[0]).toEqual(['a1', '新标题'])
  })

  it('删除：菜单内二次确认后才派发 remove', async () => {
    const wrapper = mount(HistoryRecords, { props: { items } })
    await wrapper.find('[data-history-more]').trigger('mouseenter')
    await wrapper.vm.$nextTick()
    const removeBtn = Array.from(
      document.querySelectorAll('.senro-history-menu__item'),
    ).find((el) => el.textContent?.includes('删除')) as HTMLButtonElement
    removeBtn.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('remove')).toBeUndefined()
    /* 确认面板经 Teleport 挂在 body 上，需查 document 而非 wrapper */
    expect(document.body.textContent).toContain('确认删除')
    const confirmBtn = Array.from(
      document.querySelectorAll('.senro-history-menu__btn'),
    ).find((el) => el.textContent?.includes('删除')) as HTMLButtonElement
    confirmBtn.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('remove')?.[0][0]).toMatchObject({ id: 'a1' })
  })
})
