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
  /* Tauri CLI 接管 dev/bulid 时的环境变量前缀与输出静默 */
  clearScreen: false,
  envPrefix: ['VITE_', 'TAURI_'],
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
      /* vite 7 仅走 sass modern API（缺省），无需显式 api 选项 */
      scss: { silenceDeprecations: ['legacy-js-api'] },
    },
  },
  /* host 显式绑 IPv4：Tauri devUrl 探测的是 127.0.0.1，默认 localhost 可能只听 ::1 导致 Tauri 一直等待 */
  server: {
    host: '127.0.0.1',
    port: 8090,
    strictPort: true,
    open: false,
    /* 浏览器正在写入的临时文件（如 .crdownload 下载中）被系统锁定，fs.watch 会抛 EBUSY
       并使 dev server 整体崩溃——忽略下载临时文件与系统办公临时文件 */
    watch: {
      ignored: ['**/*.crdownload', '**/*.part', '**/*.tmp', '**/~$*'],
    },
  },
})
