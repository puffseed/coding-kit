/**
 * 业务说明：SplitPane 拖动流程单测（模拟 mousedown → mousemove → mouseup 断言列宽直写）
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SplitPane from '../coding-ui/Others/SplitPane/index.vue'

describe('SplitPane-分栏拖拽（拖动流程）', () => {
  it('mousedown + mousemove 后 grid-template-columns 直写生效；mouseup 结束拖动', async () => {
    Object.defineProperty(window, 'innerWidth', { value: 2000, configurable: true })
    const wrapper = mount(SplitPane, {
      props: { minA: 200, minB: 220, dividerWidth: 28 },
      slots: { a: '<div>左</div>', b: '<div>右</div>' },
      attachTo: document.body,
    })
    const root = wrapper.element as HTMLElement
    // 容器几何：宽 1000px、无 padding
    Object.defineProperty(root, 'clientWidth', { value: 1000, configurable: true })

    const divider = wrapper.find('.senro-split-pane__divider')
    await divider.trigger('pointerdown', { clientX: 300, button: 0, pointerId: 1 })
    expect(wrapper.vm.splitDragging).toBe(true)

    document.querySelector('.senro-split-pane__divider')?.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, pointerId: 1, bubbles: true }))
    await new Promise((r) => requestAnimationFrame(() => r(null)))
    await new Promise((r) => setTimeout(r, 0))
    expect(root.style.gridTemplateColumns).toContain('px')

    document.querySelector('.senro-split-pane__divider')?.dispatchEvent(new PointerEvent('pointerup', { clientX: 400, pointerId: 1, bubbles: true }))
    expect(wrapper.vm.splitDragging).toBe(false)
    wrapper.unmount()
  })
})
