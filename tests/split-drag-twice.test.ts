/** SplitPane 二次拖动回归测试 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SplitPane from '../coding-ui/Others/SplitPane/index.vue'

function stubWideViewport() {
  Object.defineProperty(window, 'innerWidth', { value: 2000, configurable: true })
}

describe('SplitPane 二次拖动', () => {
  it('两次拖动均能更新列宽', async () => {
    stubWideViewport()
    const wrapper = mount(SplitPane, {
      props: { minA: 200, minB: 220, dividerWidth: 28 },
      slots: { a: '<div>左</div>', b: '<div>右</div>' },
      attachTo: document.body,
    })
    const root = wrapper.element as HTMLElement
    Object.defineProperty(root, 'clientWidth', { value: 1000, configurable: true })
    Object.defineProperty(root, 'getBoundingClientRect', {
      value: () => ({ left: 0, width: 1000, height: 400, top: 0 }),
      configurable: true,
    })

    async function drag(clientX: number) {
      await wrapper.find('.senro-split-pane__divider').trigger('pointerdown', { clientX, button: 0, pointerId: 1 })
      const cap = document.querySelector('.senro-split-pane__divider')
cap.dispatchEvent(new PointerEvent('pointermove', { clientX, pointerId: 1, bubbles: true }))
      await new Promise((r) => requestAnimationFrame(() => r(null)))
      cap.dispatchEvent(new PointerEvent('pointerup', { clientX, pointerId: 1, bubbles: true }))
      await wrapper.vm.$nextTick()
    }

    await drag(500)
    const first = root.style.gridTemplateColumns
    expect(first).not.toBe('')

    await drag(700)
    const second = root.style.gridTemplateColumns
    expect(second).not.toBe(first)
    wrapper.unmount()
  })
})
