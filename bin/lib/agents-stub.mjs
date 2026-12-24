/**
 * 业务说明：AGENTS.md 薄桩接入（init 的规则入口部分）
 * - 不存在则生成薄桩；已有开发者自有 AGENTS.md 则文末追加标记小节，绝不覆盖原正文；
 *   --force 仅重刷本工具自己的 SENRO-KIT 小节（标记段外一个字符不动）
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { MARK_BEGIN, MARK_END, NPMRC_HINT, STUB_SECTION, STUB_TEMPLATE } from './constants.mjs'

export function initAt(rootDir, { force = false, quiet = false } = {}) {
  const say = (msg) => { if (!quiet) console.log(msg) }
  const target = resolve(rootDir, 'AGENTS.md')
  const npmrc = resolve(rootDir, '.npmrc')
  let touched = false

  if (!existsSync(target)) {
    // 情况一：无 AGENTS.md → 生成薄桩
    writeFileSync(target, STUB_TEMPLATE, 'utf8')
    say('[agent-coding-kit] 已生成薄桩 AGENTS.md')
    touched = true
  } else {
    const content = readFileSync(target, 'utf8')
    const hasSection = content.includes(MARK_BEGIN)
    if (!hasSection) {
      // 情况二：开发者自有 AGENTS.md → 文末追加小节，不覆盖原正文
      const sep = content.endsWith('\n') ? '\n---\n\n' : '\n\n---\n\n'
      writeFileSync(target, `${content}${sep}${STUB_SECTION}\n`, 'utf8')
      say('[agent-coding-kit] 检测到已有 AGENTS.md：已在文末追加「AI 编码规则入口」小节（原正文未改动）')
      touched = true
    } else if (force) {
      // 情况三：--force → 仅重刷本工具的小节，其余正文保持原样
      const beginIdx = content.indexOf(MARK_BEGIN)
      const endIdx = content.indexOf(MARK_END)
      if (endIdx === -1) {
        console.error('[agent-coding-kit] AGENTS.md 存在 SENRO-KIT:BEGIN 标记但缺少 END 标记，请人工检查该文件')
        process.exitCode = 1
        return false
      }
      const refreshed = content.slice(0, beginIdx) + STUB_SECTION + content.slice(endIdx + MARK_END.length)
      writeFileSync(target, refreshed, 'utf8')
      say('[agent-coding-kit] 已重刷 AGENTS.md 中的 SENRO-KIT 小节（--force，其余正文未改动）')
      touched = true
    } else {
      say('[agent-coding-kit] AGENTS.md 已含 coding-kit 接入小节，跳过（重刷请加 --force）')
    }
  }

  if (!existsSync(npmrc)) {
    writeFileSync(npmrc, `${NPMRC_HINT}\n`, 'utf8')
    say('[agent-coding-kit] 已生成 .npmrc 模板（请补 <访问令牌>，且勿入库）')
  }
  return touched
}
