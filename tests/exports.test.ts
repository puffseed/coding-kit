/**
 * 业务说明：组件制品出口完整性测试
 * - 逐分类桶 + 根入口：全部导出必须可解析（不为 undefined），防止目录改名 / 文件缺失 / 桶导出漏登记
 * - 组件导出须为合法 Vue 组件形态（对象 / 函数，带 render 或 setup 编译产物）
 */
import { describe, expect, it } from 'vitest'

const CATEGORY_BUCKETS = [
  'coding-ui/Animation/index.ts',
  'coding-ui/Basics/index.ts',
  'coding-ui/ConceptualEle/index.ts',
  'coding-ui/Datas/index.ts',
  'coding-ui/FilePreview/index.ts',
  'coding-ui/Forms/index.ts',
  'coding-ui/LargeModel/index.ts',
  'coding-ui/LayoutSuite/index.ts',
  'coding-ui/Navigations/index.ts',
  'coding-ui/Notices/index.ts',
  'coding-ui/Others/index.ts',
] as const

function isVueComponent(value: unknown): boolean {
  if (!value) return false
  if (typeof value === 'function') return true
  if (typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return 'render' in record || 'setup' in record || '__vccOpts' in record
}

describe('分类桶出口完整性', () => {
  for (const bucket of CATEGORY_BUCKETS) {
    describe(bucket, () => {
      it('全部导出可解析且为合法组件 / API', async () => {
        const mod = (await import(/* @vite-ignore */ `/${bucket}`)) as Record<string, unknown>
        const entries = Object.entries(mod).filter(([key]) => key !== 'default')
        expect(entries.length, `${bucket} 至少导出一个成员`).toBeGreaterThan(0)
        for (const [name, value] of entries) {
          expect(value, `${bucket} 的导出 "${name}" 不可为 undefined`).toBeDefined()
        }
      })

      it('Seed* 组件导出为合法 Vue 组件', async () => {
        const mod = (await import(/* @vite-ignore */ `/${bucket}`)) as Record<string, unknown>
        const components = Object.entries(mod).filter(
          ([name, value]) => name.startsWith('Seed') && name !== 'SeedDetailHeader',
        )
        expect(components.length, `${bucket} 应导出 Seed* 组件`).toBeGreaterThan(0)
        for (const [name, value] of components) {
          expect(
            isVueComponent(value),
            `${bucket} 的组件 "${name}" 不是合法 Vue 组件形态`,
          ).toBe(true)
        }
      })
    })
  }
})

describe('根入口（全量插件）', () => {
  it('全部导出可解析', async () => {
    const mod = (await import('../coding-ui/index')) as Record<string, unknown>
    for (const [name, value] of Object.entries(mod)) {
      expect(value, `根入口导出 "${name}" 不可为 undefined`).toBeDefined()
    }
  })

  it('关键组件已按 Seed* 导出', async () => {
    const mod = (await import('../coding-ui/index')) as Record<string, unknown>
    for (const name of [
      'SeedButton',
      'SeedInput',
      'SeedLogo',
      'SeedScrollbar',
      'SeedClientDownload',
      'SeedHistoryRecords',
      'SeedPromptBar',
      'SeedModelManager',
      'SeedPageHeader',
      'SeedPageFooter',
      'SeedSidebar',
      'SeedBackButton',
      'SeedBackButton',
    ]) {
      expect(mod[name], `根入口缺少导出 "${name}"`).toBeDefined()
    }
  })

  it('install 插件可安装且不抛错（jsdom 环境）', async () => {
    const { createApp } = await import('vue')
    const codingUI = (await import('../coding-ui/index')).default
    const root = document.createElement('div')
    document.body.appendChild(root)
    const app = createApp({ template: '<div />' })
    expect(() => app.use(codingUI, { appearanceStorageKey: 'test:appearance' })).not.toThrow()
    app.mount(root)
    app.unmount()
    root.remove()
  })
})
