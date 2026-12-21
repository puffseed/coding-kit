/**
 * 业务说明：版本变更条目的类型分类与语义标签（共享层）
 * - 消费方：帮助文档「版本日志」（buildReleaseMarkdown 生成标记 → utils/markdown.ts 渲染）
 *   与版本信息弹窗（VersionDialog 直连渲染）同口径
 * - 分类规则：按条目文本关键词就近归类（先看首个冒号 / 括号前的引导段，未命中再扫全文），
 *   类型顺序即优先级：修复 → 新增 → 重构 → 优化 → 移除 → 兜底「变更」
 * - 标签：条目首部语义色标签，色调映射（新增=成功 / 修复=错误 / 优化=警告 / 其余=信息）
 */

export type ReleaseChangeKind = 'feature' | 'fix' | 'refactor' | 'optimize' | 'remove' | 'other'

/** 语义标签色调（四档语义色） */
export type ReleaseTagTone = 'success' | 'error' | 'warning' | 'info'

export interface ReleaseChangeMeta {
  /** 类型键（消费方映射语义色） */
  kind: ReleaseChangeKind
  /** 展示标签（版本日志 md 标记语法用） */
  label: string
}

/** 类型 → 展示标签 */
const KIND_LABELS: Record<ReleaseChangeKind, string> = {
  feature: '新增',
  fix: '修复',
  refactor: '重构',
  optimize: '优化',
  remove: '移除',
  other: '变更',
}

/** 类型 → 语义标签色调（新增=成功 / 修复=错误 / 优化=警告 / 其他业务=信息） */
const KIND_TONES: Record<ReleaseChangeKind, ReleaseTagTone> = {
  feature: 'success',
  fix: 'error',
  optimize: 'warning',
  refactor: 'info',
  remove: 'info',
  other: 'info',
}

/** 分类关键词（顺序 = 优先级；同条目命中多类时取靠前类型） */
const KIND_RULES: Array<{ kind: ReleaseChangeKind; words: string[] }> = [
  { kind: 'fix', words: ['修复'] },
  { kind: 'feature', words: ['新增', '支持', '上线', '接入', '收纳', '生成', '导入'] },
  { kind: 'refactor', words: ['重构', '拆分', '模块化', '整合', '并入', '迁移', '统一', '合并'] },
  { kind: 'optimize', words: ['优化', '瘦身', '协调', '调整', '升级', '聚焦', '整改', '规范'] },
  { kind: 'remove', words: ['移除', '下线', '删除'] },
]

/** 分类单段文本：返回命中的首个类型 */
function matchKind(text: string): ReleaseChangeKind | null {
  for (const rule of KIND_RULES) {
    if (rule.words.some((word) => text.includes(word))) return rule.kind
  }
  return null
}

/** 变更条目分类（引导段优先，全文兜底；未命中归「变更」） */
export function classifyReleaseChange(text: string): ReleaseChangeMeta {
  const leading = text.split(/[：（(]/)[0] ?? text
  const kind = matchKind(leading) ?? matchKind(text) ?? 'other'
  return { kind, label: KIND_LABELS[kind] }
}

/** 类型 → 语义标签色调（消费方映射标签底色 / 文字色） */
export function releaseTagTone(kind: ReleaseChangeKind): ReleaseTagTone {
  return KIND_TONES[kind]
}
