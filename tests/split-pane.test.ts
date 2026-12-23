/**
 * 业务说明：Others · SplitPane 分栏拖拽单测
 * - 渲染：双栏 + 把手列；双击把手恢复均分
 * - 锁定态：把手列卸载；窄视口：单列堆叠隐藏把手
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SplitPane from '../coding-ui/Others/SplitPane/index.vue'

function stubWideViewport() {
  Object.defineProperty(window, 'innerWidth', { value: 2000, configurable: true })
}

describe('SplitPane-分栏拖拽', () => {
  it('渲染双栏与把手列；双击把手恢复均分（把手仍在）', async () => {
    stubWideViewport()
    const wrapper = mount(SplitPane, {
      props: { storageKey: '' },
      slots: { a: '<div class="pane-a">左栏</div>', b: '<div class="pane-b">右栏</div>' },
    })
    expect(wrapper.find('.pane-a').exists()).toBe(true)
    expect(wrapper.find('.pane-b').exists()).toBe(true)
    expect(wrapper.find('.senro-split-pane__divider').exists()).toBe(true)
    await wrapper.find('.senro-split-pane__divider').trigger('dblclick')
    expect(wrapper.find('.senro-split-pane__divider').exists()).toBe(true)
  })

  it('锁定态隐藏把手列；解锁恢复显示', async () => {
    stubWideViewport()
    const wrapper = mount(SplitPane, {
      props: { locked: true },
      slots: { a: '<div>左</div>', b: '<div>右</div>' },
    })
    expect(wrapper.find('.senro-split-pane__divider').exists()).toBe(false)
    await wrapper.setProps({ locked: false })
    expect(wrapper.find('.senro-split-pane__divider').exists()).toBe(true)
  })

  it('窄视口（≤ wide-min）单列堆叠并隐藏把手列', async () => {
    Object.defineProperty(window, 'innerWidth', { value: 800, configurable: true })
    const wrapper = mount(SplitPane, {
      slots: { a: '<div>左</div>', b: '<div>右</div>' },
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.senro-split-pane--narrow').exists()).toBe(true)
    expect(wrapper.find('.senro-split-pane__divider').exists()).toBe(false)
  })
})
