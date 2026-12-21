/**
 * 业务说明：开发指南 · coding-rules 资产注册
 * - 构建期 import.meta.glob 打包 md / css 原文
 * - 按目录分组挂入帮助侧栏（开发规则）
 * - 概览页复用各库根 README；单文件附带用途说明
 */
import type { HelpCategory, HelpDocGroup, HelpDocMeta } from './types'

/** coding-rules 插槽目录（与仓库目录一一对应） */
const RULE_SLOT_ORDER = [
  'ai-integration',
  'cloudbase',
  'code-rules',
  'ui-variables',
] as const

const RULE_SLOT_LABEL: Record<(typeof RULE_SLOT_ORDER)[number], string> = {
  'ai-integration': '接入AI',
  cloudbase: '腾讯云 CloudBase',
  'code-rules': '代码规则',
  'ui-variables': '前端界面变量',
}

/** 已知 CSS 用途（ui-variables） */
const CSS_PURPOSE: Record<string, string> = {
  'SystemVariable.css': '系统尺寸 / 圆角 / 阴影 / 动效等结构 Token',
  'ThemeVariable.css': '浅色 / 深色基础主题色板',
  'AppearanceVariable.css': '特色外观主题色板（森林 / 蝉鸣等）',
  'ProjectReset.css': '项目级样式重置与基础排版',
  'Animation.css': '全局入场 / 过渡动画工具类',
}

const RULE_MODULES = import.meta.glob('../../../coding-rules/**/*.{md,css}', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

function extOf(fileName: string): 'md' | 'css' | null {
  if (fileName.endsWith('.md')) return 'md'
  if (fileName.endsWith('.css')) return 'css'
  return null
}

/** 从 md 首段引用或首段正文抽一句用途 */
function purposeFromMarkdown(raw: string): string {
  const quote = raw.match(/^>\s*\*\*[^*]+\*\*[：:]\s*(.+)$/m)?.[1]
  if (quote) return stripMd(quote).slice(0, 120)
  const quotePlain = raw.match(/^>\s*(?!\|)(.+)$/m)?.[1]
  if (quotePlain) return stripMd(quotePlain).slice(0, 120)
  const para = raw
    .split(/\n\n+/)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith('#') && !block.startsWith('|') && !block.startsWith('```'))
  return para ? stripMd(para).slice(0, 120) : '开发资产文件'
}

function stripMd(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 规则文档标题表情（md-heading-emoji 规范：侧栏标题与正文标题同风格） */
const TITLE_EMOJIS: Array<[RegExp, string]> = [
  [/Components|组件/, '🧩'],
  [/CloudBase|cloudbase/i, '☁️'],
  [/AGENTS|CodingSpec|CodeConduct|规范|守则/, '📐'],
  [/Resource|资源/, '💰'],
  [/ui-variables|Token|变量/, '🎨'],
]

function titleFromFile(fileName: string): string {
  const base = fileName.replace(/\.(md|css)$/i, '')
  const hit = TITLE_EMOJIS.find(([re]) => re.test(base))
  return hit ? `${hit[1]} ${base}` : base
}

function parseAssetPath(modulePath: string, rootSegment: 'coding-rules') {
  const marker = `/${rootSegment}/`
  const idx = modulePath.replace(/\\/g, '/').indexOf(marker)
  if (idx < 0) return null
  const rel = modulePath.replace(/\\/g, '/').slice(idx + marker.length)
  const parts = rel.split('/').filter(Boolean)
  if (parts.length === 1) {
    return { slot: '', fileName: parts[0] }
  }
  return { slot: parts[0], fileName: parts.slice(1).join('/') }
}

function buildDoc(
  key: string,
  fileName: string,
  raw: string,
  format: 'md' | 'css',
): HelpDocMeta {
  const baseName = fileName.split('/').pop() || fileName
  const purpose =
    format === 'css' ? CSS_PURPOSE[baseName] || '样式 Token / 工具类源码' : purposeFromMarkdown(raw)

  return {
    key,
    title: titleFromFile(baseName),
    content: raw,
    summary: purpose,
    format,
    purpose,
  }
}

function buildGroupedCategory(options: {
  key: string
  label: string
  rootSegment: 'coding-rules'
  modules: Record<string, string>
  slotOrder: readonly string[]
  slotLabel: Record<string, string>
  overviewSummary: string
}): HelpCategory {
  const { key, label, rootSegment, modules, slotOrder, slotLabel, overviewSummary } = options
  const bySlot = new Map<string, HelpDocMeta[]>()
  let rootReadme = ''

  for (const [modulePath, raw] of Object.entries(modules)) {
    const parsed = parseAssetPath(modulePath, rootSegment)
    if (!parsed) continue
    const format = extOf(parsed.fileName.split('/').pop() || parsed.fileName)
    if (!format) continue

    if (!parsed.slot && parsed.fileName === 'README.md') {
      rootReadme = raw
      continue
    }
    if (!parsed.slot) continue
    if (!slotOrder.includes(parsed.slot)) continue

    /* 仅收插槽目录下一层文件（跳过更深嵌套） */
    if (parsed.fileName.includes('/')) continue
    const baseName = parsed.fileName
    const stem = titleFromFile(baseName)

    const doc = buildDoc(`${key}/${parsed.slot}/${stem}`, baseName, raw, format)
    const list = bySlot.get(parsed.slot) || []
    list.push(doc)
    bySlot.set(parsed.slot, list)
  }

  const groups: HelpDocGroup[] = slotOrder
    .map((slot) => {
      const docs = (bySlot.get(slot) || []).sort((a, b) => {
        /* README 置顶，其余按文件名 */
        const aReadme = a.title === 'README' ? 0 : 1
        const bReadme = b.title === 'README' ? 0 : 1
        if (aReadme !== bReadme) return aReadme - bReadme
        return a.title.localeCompare(b.title, 'en')
      })
      return {
        key: `${key}/${slot}`,
        label: slotLabel[slot] || slot,
        docs,
      }
    })
    .filter((group) => group.docs.length > 0)

  const overview: HelpDocMeta = {
    key: `${key}/overview`,
    title: '概览',
    content: rootReadme || `# ${label}\n\n暂无概览内容。`,
    summary: overviewSummary,
    format: 'md',
  }

  const docs = [overview, ...groups.flatMap((group) => group.docs)]

  return {
    key,
    label,
    mode: 'dev',
    badge: '速查',
    docs,
    /* 概览页单独置顶渲染；groups 仅承载各插槽文件 */
    groups,
  }
}

/** 开发规则分类（coding-rules） */
export function buildCodingRulesCategory(): HelpCategory {
  return buildGroupedCategory({
    key: 'coding-rules',
    label: '📏 开发规则',
    rootSegment: 'coding-rules',
    modules: RULE_MODULES,
    slotOrder: RULE_SLOT_ORDER,
    slotLabel: RULE_SLOT_LABEL,
    overviewSummary: '普菲森德开源 AI 编码规则库：按插槽加载 Vue3 / Nuxt / CloudBase 规范',
  })
}
