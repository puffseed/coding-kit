/**
 * 业务说明：桌面客户端打包编排（先构建预览静态产物，再调 electron-builder）
 * - 用法：node scripts/build-desktop.cjs --win setup|nsis|zip（缺省 setup）
 * - 产物输出 release/（electron-builder.yml directories.output）
 */
const { spawnSync } = require('child_process')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const arg = process.argv.slice(2)
const platformArg = arg.includes('--win') ? 'win' : arg.includes('--mac') ? 'mac' : 'win'
const target = arg.includes('nsis') ? 'nsis' : arg.includes('zip') ? 'zip' : 'nsis'

function run(cmd, args) {
  const result = spawnSync(cmd, args, { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' })
  if (result.status !== 0) {
    process.exit(result.status || 1)
  }
}

console.log(`[build-desktop] 1/2 构建预览静态产物（vite build）`)
run('npx', ['vite', 'build', '--config', 'apps/vite.config.ts'])

console.log(`[build-desktop] 2/2 electron-builder 打包（${platformArg} ${target}）`)
const builderArgs = [ 'electron-builder' ]
if (platformArg === 'win') builderArgs.push('--win', target)
if (platformArg === 'mac') builderArgs.push('--mac')
builderArgs.push('--config', 'electron-builder.yml')
run('npx', builderArgs)

console.log('[build-desktop] 完成，产物见 release/')
