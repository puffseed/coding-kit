import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

/* 依赖 npm scripts 在仓根执行（process.cwd() = 仓根），路径确定性最高 */
const ROOT = process.cwd()
const SHIMS = resolve(ROOT, 'apps/src/shims-host')

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      /* LargeModel 族宿主能力垫片（与 apps/vite.config.ts 同口径） */
      '~/config/vendors': resolve(SHIMS, 'vendors.ts'),
      '~/config/offlineModels': resolve(SHIMS, 'offlineModels.ts'),
      '~/config/pendingSignals': resolve(SHIMS, 'pendingSignals.ts'),
      '~/composables/useLocalApiKey': resolve(SHIMS, 'useLocalApiKey.ts'),
      '~/api/aiClient': resolve(SHIMS, 'aiClient.ts'),
      '~': SHIMS,
      '@coding-ui': resolve(ROOT, 'coding-ui'),
      '@coding-rules': resolve(ROOT, 'coding-rules'),
      '@/coding-ui': resolve(ROOT, 'coding-ui'),
      '@/coding-rules': resolve(ROOT, 'coding-rules'),
    },
  },
  css: {
    preprocessorOptions: {
      /* vite 7 仅走 sass modern API（缺省），无需显式 api 选项 */
      scss: { silenceDeprecations: ['legacy-js-api'] },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
})
