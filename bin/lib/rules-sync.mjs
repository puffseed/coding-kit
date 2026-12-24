/**
 * 业务说明：AI 工具规则入口同步层（init / auto-init 的「多入口硬规则下发」）
 * - 根因：包内 AGENTS.md 位于 node_modules 两跳之外，各 AI 工具自动加载的是自己的规则入口，
 *   不会主动追读业务仓 AGENTS.md 指针 → 规则链路断裂（AI 自绘组件 / 自定义主题变量）。
 * - 对策：init / postinstall 时把「自足硬规则摘要」幂等写入各工具入口：
 *   ① Cursor        → .cursor/rules/senro-kit.mdc（alwaysApply，工具管辖全托管）
 *   ② Claude Code   → CLAUDE.md 文末标记小节
 *   ③ GitHub Copilot→ .github/copilot-instructions.md 文末标记小节
 *   ④ 通用（CodeBuddy 等）→ 业务仓根 AGENTS.md（agents-stub 层负责，此处不重复）
 * - 幂等可重跑；已有内容只追加 / 重刷标记段，绝不覆盖开发者正文。
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { CURSOR_RULE_BODY, MARK_BEGIN, MARK_END, PKG_NAME } from './constants.mjs'
import { upsertMarkedSection } from './utils.mjs'

/** 同步结果（供 doctor 与 CLI 输出） */
export function collectRuleEntryPaths(rootDir) {
  return {
    cursor: resolve(rootDir, '.cursor', 'rules', 'senro-kit.mdc'),
    claude: resolve(rootDir, 'CLAUDE.md'),
    copilot: resolve(rootDir, '.github', 'copilot-instructions.md'),
  }
}

function writeCursorRule(rootDir, say) {
  const target = collectRuleEntryPaths(rootDir).cursor
  const body = `${MARK_BEGIN}\n${CURSOR_RULE_BODY(PKG_NAME)}\n${MARK_END}\n`
  mkdirSync(dirname(target), { recursive: true })

  if (!existsSync(target)) {
    const frontmatter = '---\ndescription: agent-coding-kit（senro coding-ui 组件库 + 编码规则）硬规则\nalwaysApply: true\n---\n\n'
    writeFileSync(target, `${frontmatter}${body}`, 'utf8')
    say('[agent-coding-kit] 已生成 Cursor 规则：.cursor/rules/senro-kit.mdc（alwaysApply）')
    return true
  }
  const raw = readFileSync(target, 'utf8')
  if (!raw.includes(MARK_BEGIN)) {
    // 文件存在但非本工具生成（同名冲突保护）：不覆盖，提示人工确认
    say('[agent-coding-kit] .cursor/rules/senro-kit.mdc 已存在且非工具生成——为防覆盖未改动，请人工确认后删除重跑 init')
    return false
  }
  if (raw.includes(MARK_END) && raw.includes('## 🔒 agent-coding-kit 编码硬规则')) {
    // 幂等重刷：保留 frontmatter（--- 之前），重刷标记段正文
    const bodyStart = raw.indexOf(MARK_BEGIN)
    writeFileSync(target, raw.slice(0, bodyStart) + body, 'utf8')
    say('[agent-coding-kit] 已重刷 .cursor/rules/senro-kit.mdc 规则正文')
    return true
  }
  say('[agent-coding-kit] .cursor/rules/senro-kit.mdc 标记不完整，请人工检查该文件')
  return false
}

/** 同步全部 AI 工具规则入口（init 与 auto-init 共用）；返回成功写入的工具数 */
export function syncAgentRuleEntries(rootDir, { force = false, quiet = false } = {}) {
  const say = (msg) => { if (!quiet) console.log(msg) }
  let ok = 0
  if (writeCursorRule(rootDir, say)) ok += 1

  const paths = collectRuleEntryPaths(rootDir)
  const section = `${MARK_BEGIN}\n${CURSOR_RULE_BODY(PKG_NAME)}\n${MARK_END}`
  if (upsertMarkedSection(paths.claude, section, { begin: MARK_BEGIN, end: MARK_END, force, quiet: true, label: 'Claude 规则小节' }).touched) ok += 1
  if (upsertMarkedSection(paths.copilot, section, { begin: MARK_BEGIN, end: MARK_END, force, quiet: true, label: 'Copilot 规则小节' }).touched) ok += 1
  say(`[agent-coding-kit] AI 规则入口同步完成（本轮落盘 ${ok} 处：Cursor .mdc / CLAUDE.md / copilot-instructions.md，已有内容不覆盖）`)
  return ok
}
