/**
 * 业务说明：CLI 通用工具（无业务语义）
 * - JSON 读取 / 文件存在性探测 / UI 标记段剥离（幂等基础）/ 包引用扫描（防双重注册）
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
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
