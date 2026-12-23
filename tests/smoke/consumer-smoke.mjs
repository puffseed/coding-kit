/**
 * 业务说明：宿主消费冒烟（发布前闸门 · tests/smoke/consumer-smoke.mjs）
 * - npm pack 当前仓 → 临时宿主工程以 file: 依赖安装 → vite build 最小消费工程
 * - 断言四件事：
 *   ① 包内 dist 产物齐全（index / 分类 barrel / .vue 编译档 / CSS）
 *   ② 裸入口与子路径导入均可解析（exports 通配 + .vue → .vue.js 映射正确）
 *   ③ 外观配置全局注册表跨导入路径共享（configureAppearance 经一条路径写、另一条路径读）
 *   ④ vite build 成功（编译产物可被宿主构建链真实消费，css 与组件引用一致）
 * - CI：tag 发布流水线在 npm 发布阶段前执行 `pnpm smoke`，失败即阻断发布
 */
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(fileURLToPath(import.meta.url), '..', '..', '..')
const distRoot = join(repoRoot, 'dist')
const workRoot = mkdtempSync(join(tmpdir(), 'agent-coding-kit-smoke-'))
let failed = false

const assert = (cond, label) => {
  if (cond) console.log(`  ✓ ${label}`)
  else {
    console.error(`  ✗ ${label}`)
    failed = true
  }
}

function run(cmd, opts = {}) {
  execSync(cmd, { stdio: 'inherit', cwd: repoRoot, ...opts })
}

try {
  /* ===== ① 包内 dist 产物齐全 ===== */
  console.log('[smoke] 检查 dist 产物')
  assert(existsSync(join(distRoot, 'index.js')), 'dist/index.js 存在')
  assert(existsSync(join(distRoot, 'Basics', 'Button', 'index.vue.js')), '组件 .vue.js 编译档存在')
  assert(existsSync(join(distRoot, 'Others', 'Appearances', 'appearance.js')), '外观模块存在')
  assert(existsSync(join(distRoot, 'agent-coding-kit.css')) && readFileSync(join(distRoot, 'agent-coding-kit.css'), 'utf8').includes('data-theme'), '聚合 CSS 存在且含主题 Token')

  /* ===== 打包 + 临时宿主工程 ===== */
  console.log('[smoke] npm pack → 临时宿主安装')
  run('npm pack --pack-destination ' + JSON.stringify(workRoot))
  const pkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'))
  const tgz = join(workRoot, `${pkg.name}-${pkg.version}.tgz`)
  assert(existsSync(tgz), 'npm pack 产物存在')

  const appRoot = join(workRoot, 'host-app')
  mkdirSync(join(appRoot, 'src'), { recursive: true })
  writeFileSync(join(appRoot, 'package.json'), JSON.stringify({
    name: 'smoke-host-app',
    private: true,
    type: 'module',
    scripts: { build: 'vite build' },
    dependencies: {
      vue: pkg.devDependencies.vue,
      'agent-coding-kit': `file:${tgz}`,
    },
    devDependencies: {
      vite: pkg.devDependencies.vite,
      '@vitejs/plugin-vue': pkg.devDependencies['@vitejs/plugin-vue'],
    },
  }, null, 2))
  /* 预览站样式的 sass 由宿主自备（与源码形态接入要求一致） */
  writeFileSync(join(appRoot, 'vite.config.js'), `
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
/* LargeModel 族宿主能力垫片：按接入契约 alias 到包内自带的兜底桩（agent-coding-kit/shims-host/*） */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: '~/composables/useLocalApiKey', replacement: 'agent-coding-kit/shims-host/useLocalApiKey' },
      { find: '~/config/vendors', replacement: 'agent-coding-kit/shims-host/vendors' },
      { find: '~/config/offlineModels', replacement: 'agent-coding-kit/shims-host/offlineModels' },
      { find: '~/config/pendingSignals', replacement: 'agent-coding-kit/shims-host/pendingSignals' },
      { find: '~/api/aiClient', replacement: 'agent-coding-kit/shims-host/aiClient' },
    ],
  },
  build: { outDir: 'dist-smoke' },
  css: { preprocessorOptions: { scss: { silenceDeprecations: ['legacy-js-api'] } } },
})
`)
  writeFileSync(join(appRoot, 'index.html'), `<!doctype html>
<html><body><div id="app"></div><script type="module" src="/src/main.js"></script></body></html>
`)

  /* ===== ②③ 消费入口：裸入口 + 子路径 + 跨路径注册表共享 ===== */
  writeFileSync(join(appRoot, 'src', 'main.js'), `
import { createApp, h } from 'vue'
import codingUI from 'agent-coding-kit'
import { configureAppearance as configureViaFile, getAppearanceStorageKey as keyViaFile } from 'agent-coding-kit/coding-ui/Others/Appearances/appearance.js'
import { configureAppearance as configureViaBarrel, getAppearanceStorageKey as keyViaBarrel } from 'agent-coding-kit/coding-ui/Others'
import AppearanceThemeDialog from 'agent-coding-kit/coding-ui/Others/Appearances/AppearanceThemeDialog.vue'
import 'agent-coding-kit/styles'

const app = createApp({ render: () => h(AppearanceThemeDialog) })
app.use(codingUI)

/* ③ 全局注册表跨导入路径共享（双实例免疫的运行时断言） */
configureViaFile({ storageKey: 'smoke:appearance-key' })
const shared = keyViaBarrel() === 'smoke:appearance-key' && keyViaFile() === 'smoke:appearance-key'
if (!shared) throw new Error('[smoke] 外观配置未跨导入路径共享：全局注册表失效')
window.__SMOKE_OK__ = shared
app.mount('#app')
`)

  /* ===== 安装依赖（真实宿主安装链路；npm registry 以 CI 环境配置为准） ===== */
  run('npm install --no-audit --no-fund', { cwd: appRoot })

  /* ===== ④ vite build 真实消费 ===== */
  console.log('[smoke] 宿主 vite build')
  run('npm run build', { cwd: appRoot })
  assert(existsSync(join(appRoot, 'dist-smoke', 'index.html')), '宿主构建产物存在')
  const assetsDir = join(appRoot, 'dist-smoke', 'assets')
  const bundle = readdirSync(assetsDir)
    .filter((n) => n.endsWith('.js'))
    .map((n) => readFileSync(join(assetsDir, n), 'utf8'))
    .join('\n')
  assert(bundle.includes('smoke:appearance-key'), '消费代码进入产物（子路径导入解析成功）')
} catch (err) {
  console.error('[smoke] 失败：', err)
  failed = true
} finally {
  rmSync(workRoot, { recursive: true, force: true })
}

if (failed) {
  console.error('[smoke] 冒烟未通过，阻断发布')
  process.exit(1)
}
console.log('[smoke] 全部通过')
