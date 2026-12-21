import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// 依赖 npm scripts 在 coding-kit 仓根执行（process.cwd() = 仓根），路径确定性最高
const ROOT = process.cwd()
const src = resolve(ROOT, 'apps/src')

export default defineConfig({
  root: resolve(ROOT, 'apps'),
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      // 顺序敏感：宿主内相对前缀须排在 '@' 之前（UsedFun 等资产按宿主习惯引 '@/coding-ui/...'）
      '@coding-ui': resolve(ROOT, 'coding-ui'),
      '@coding-rules': resolve(ROOT, 'coding-rules'),
      '@/coding-ui': resolve(ROOT, 'coding-ui'),
      '@/coding-rules': resolve(ROOT, 'coding-rules'),
      '@': src,
      // LargeModel 族宿主能力垫片（~ 别名 → 空实现）
      '~/config/vendors': resolve(src, 'shims-host/vendors.ts'),
      '~/config/offlineModels': resolve(src, 'shims-host/offlineModels.ts'),
      '~/config/pendingSignals': resolve(src, 'shims-host/pendingSignals.ts'),
      '~/composables/useLocalApiKey': resolve(src, 'shims-host/useLocalApiKey.ts'),
      '~/api/aiClient': resolve(src, 'shims-host/aiClient.ts'),
      '~': resolve(src, 'shims-host'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: { api: 'modern', silenceDeprecations: ['legacy-js-api'] },
    },
  },
  server: { port: 5181, open: false },
})
