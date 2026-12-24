import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { globSync } from 'node:fs'
import { relative, resolve } from 'node:path'

/*
 * 业务说明：agent-coding-kit 制品构建（lib mode · ESM · 逐文件入口）
 * - 每个 coding-ui 源文件（.ts / .vue）都声明为 rollup 入口 → 产物 dist/** 与 coding-ui/ 目录
 *   1:1 镜像（.ts→.js、.vue→.vue.js），SFC 子模块（?vue&type=script 查询 id）内联回 facade，
 *   无 preserveModules 的子模块分档 / 文件名碰撞问题
 * - vue / vue-router / @tauri-apps / ~（宿主垫片别名族）全部外部化：宿主运行时自备，
 *   ~ 垫片沿用宿主 alias 约定（与源码形态接入要求一致，见 README 接入说明）
 * - 样式 cssCodeSplit=false 聚合为 dist/agent-coding-kit.css（含 ui-variables 五件套 + 组件样式）
 * - 类型由 npm run build:types（vue-tsc --project tsconfig.lib.json）产出 dist/types/coding-ui/**
 */

const ROOT = process.cwd()
const UI_ROOT = resolve(ROOT, 'coding-ui')

/** 入口清单：coding-ui 下全部 .ts（排除 .d.ts）与 .vue，键 = 相对 coding-ui 的路径（去扩展名） */
const entries: Record<string, string> = {}
for (const id of globSync('**/*.{ts,vue}', { cwd: UI_ROOT })) {
  if (id.endsWith('.d.ts')) continue
  const rel = id.replace(/\\/g, '/')
  entries[rel.replace(/\.(ts|vue)$/, '')] = resolve(UI_ROOT, id)
}

/** 产物文件名推导：.ts→.js、.vue→.vue.js（路径相对 coding-ui/，逐入口一一对应，无碰撞） */
function outputFileName(chunkFacadeId: string | undefined, fallback: string): string {
  const raw = (chunkFacadeId ?? '').replace(/\\/g, '/').split('?')[0]
  const rel = raw.startsWith(UI_ROOT.replace(/\\/g, '/') + '/')
    ? raw.slice(UI_ROOT.replace(/\\/g, '/').length + 1)
    : fallback
  if (rel.endsWith('.vue')) return rel.replace(/\.vue$/, '.vue.js')
  if (rel.endsWith('.ts')) return rel.replace(/\.ts$/, '.js')
  return `${rel}.js`
}

export default defineConfig({
  plugins: [vue()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: 'esbuild',
    sourcemap: false,
    cssMinify: true,
    cssCodeSplit: false,
    lib: {
      entry: entries,
      formats: ['es'],
    },
    rollupOptions: {
      external: ['vue', 'vue-router', '@tauri-apps/api', /^@tauri-apps\//, /^~\//],
      output: {
        entryFileNames(chunk) {
          return outputFileName(chunk.facadeModuleId, `${chunk.name}.js`)
        },
        // 非入口 chunk（SFC script/style 虚拟子模块、共享 helper）统一收纳进 _chunks/，
        // 保证 dist/ 根与 coding-ui/ 目录严格 1:1 镜像，不被中间产物污染
        chunkFileNames: '_chunks/[name]-[hash].js',
        assetFileNames: 'agent-coding-kit.[ext]',
      },
    },
  },
})
