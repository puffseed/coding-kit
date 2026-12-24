/**
 * 业务说明：CLI 通用工具（无业务语义）
 * - JSON 读取 / 文件存在性探测 / UI 标记段剥离（幂等基础）/ 包引用扫描（防双重注册）
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { PKG_NAME, UI_MARK_BEGIN, UI_MARK_END } from './constants.mjs'

export function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return null
  }
}

export function findFirstExisting(rootDir, relPaths) {
  for (const rel of relPaths) {
    const abs = resolve(rootDir, rel)
    if (existsSync(abs)) return abs
  }
  return null
}

/**
 * 移除内容中已有的标记段（UI_MARK_BEGIN..UI_MARK_END 整段，含标记行）。
 * 返回 { lines, found }；标记不配对（有 BEGIN 无 END）时返回 { broken: true } 不做任何改动。
 */
export function stripUiMarked(lines) {
  const beginIdx = lines.indexOf(UI_MARK_BEGIN)
  if (beginIdx === -1) return { lines, found: false }
  const endIdx = lines.indexOf(UI_MARK_END)
  if (endIdx === -1 || endIdx < beginIdx) return { lines, found: true, broken: true }
  return { lines: [...lines.slice(0, beginIdx), ...lines.slice(endIdx + 1)], found: true }
}

/** 业务是否已引用 agent-coding-kit（防双重注册扫描） */
export function hasKitReference(code) {
  return code.includes(PKG_NAME)
}

/**
 * 标记小节幂等落盘（通用）：目标文件不存在 → 创建（含父目录）；存在且无标记 → 文末追加（原正文不动）；
 * 已有标记 → 默认跳过，force=true 仅重刷本工具标记段。标记不配对时保错不写。
 * 返回 { touched, created }。
 */
export function upsertMarkedSection(filePath, sectionText, { begin, end, force = false, quiet = true, label = '' } = {}) {
  const say = (msg) => { if (!quiet) console.log(msg) }
  mkdirSync(dirname(filePath), { recursive: true })
  if (!existsSync(filePath)) {
    writeFileSync(filePath, `${sectionText}\n`, 'utf8')
    say(`[agent-coding-kit] 已生成${label}：${filePath}`)
    return { touched: true, created: true }
  }
  const content = readFileSync(filePath, 'utf8')
  const has = content.includes(begin)
  if (!has) {
    const sep = content.endsWith('\n') ? '\n---\n\n' : '\n\n---\n\n'
    writeFileSync(filePath, `${content}${sep}${sectionText}\n`, 'utf8')
    say(`[agent-coding-kit] ${filePath} 已存在：已在文末追加${label}（原正文未改动）`)
    return { touched: true, created: false }
  }
  if (!force) {
    say(`[agent-coding-kit] ${filePath} 已含${label}，跳过`)
    return { touched: false, created: false }
  }
  const beginIdx = content.indexOf(begin)
  const endIdx = content.indexOf(end)
  if (endIdx === -1 || endIdx < beginIdx) {
    console.error(`[agent-coding-kit] ${filePath} 存在 BEGIN 标记但缺少/错位 END 标记，请人工检查该文件`)
    process.exitCode = 1
    return { touched: false, created: false }
  }
  writeFileSync(filePath, content.slice(0, beginIdx) + sectionText + content.slice(endIdx + end.length), 'utf8')
  say(`[agent-coding-kit] 已重刷 ${filePath} 中的${label}（force，其余正文未改动）`)
  return { touched: true, created: false }
}
