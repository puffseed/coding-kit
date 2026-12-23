/**
 * 业务说明：轻量 Markdown 渲染器（帮助文档专用，零依赖）
 * - 供 src/views 帮助文档页渲染 src/docs 下的 .md 文档（经 ?raw 导入）
 * - 支持语法：标题（#/##/###/####）、段落、无序/有序列表（两级嵌套）、
 *   代码块（``` 围栏）、行内代码、加粗、斜体、链接、图片、引用块、表格、分隔线
 * - 图片：独立成行的 `![说明](images/.../file.png)`；路径相对 src/docs/，经 docs/images.ts 解析
 *   资源尚未放入时渲染「配图待补充」占位，不打断正文阅读
 * - 扩展语法：无序列表项首部「[新增]、[修复]、[重构]、[优化]、[移除]、[变更]」标记
 *   → 渲染为类型语义色标签行（版本日志专用，见 utils/releaseChanges.ts）
 * - 安全：先整体 HTML 转义再套语法包装，文档内不执行任何原始 HTML
 */

import { resolveDocImage } from '@/docs/images'
import { releaseTagTone, type ReleaseChangeKind } from './releaseChanges'

/** HTML 转义（& 先行，防止二次转义） */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * 保留稿件中的 `**` 标记原文（兼容旧调用方）。
 * - 历史上曾在生成结束时自动闭合未配对 `**`，会把如「校园青葱奖**，…」误闭合成加粗区间，
 *   预览吞掉可见的 `**`；现改为原样返回，已成对 / 未成对均不改写。
 * - 真正的加粗仍由渲染器识别成对的 `**…**`；待填位请用 `[姓名]` 等方括号。
 */
export function ensureClosedBoldMarkers(text: string): string {
  return text
}

/** 渲染选项：帮助页传入当前文档键，解析相对 .md / 目录链 */
export interface RenderMarkdownOptions {
  /** 当前文档键（如 coding-rules/code-rules/README） */
  docKey?: string
  /** 已知文档键判定；相对路径解析后须命中才转站内跳转 */
  isHelpDoc?: (key: string) => boolean
}

/** 行内语法：行内代码 → 加粗 → 斜体 → 链接（顺序固定，避免互相污染）；
 *  导出供 hostDocRender 舞台提示行复用（不带段落包装的行内渲染） */
export function renderInline(text: string, options?: RenderMarkdownOptions): string {
  let out = escapeHtml(text)
  out = out.replace(/`([^`]+)`/g, '<code class="md-code">$1</code>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  // 链接：?doc= 与相对 .md/目录 → data-help-doc；页内锚点原样；外链另开窗口
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
    const helpDoc = resolveHelpDocLink(href, options)
    if (helpDoc) {
      return `<a class="md-link md-link--help" href="?doc=${encodeURIComponent(helpDoc)}" data-help-doc="${escapeHtml(helpDoc)}">${label}</a>`
    }
    const attrs = href.startsWith('#') || href.startsWith('/') ? '' : ' target="_blank" rel="noopener noreferrer"'
    return `<a class="md-link" href="${href}"${attrs}>${label}</a>`
  })
  return out
}

/** 解析帮助文档站内链接，返回 doc key；非站内文档链返回 null */
function matchHelpDocHref(href: string): string | null {
  // #/help?doc=features/import  |  /help?doc=...  |  ?doc=...
  const matched = href.match(/^(?:#?\/help\?|\?)doc=([^&#]+)$/i)
  if (!matched) return null
  try {
    return decodeURIComponent(matched[1])
  } catch {
    return matched[1]
  }
}

/** 当前文档键 → 虚拟目录（用于相对路径拼接） */
function virtualDirOfDocKey(docKey: string): string {
  const parts = docKey.split('/').filter(Boolean)
  if (!parts.length) return ''
  /* 说明页对应库根 README，目录即库根 */
  if (parts[parts.length - 1] === 'overview') {
    return parts.length === 1 ? '' : `${parts.slice(0, -1).join('/')}/`
  }
  /* 文件 / 插槽 README：去掉末段即所在目录 */
  if (parts.length === 1) return ''
  return `${parts.slice(0, -1).join('/')}/`
}

/** 规范化相对路径（处理 . / ..，统一 /） */
function normalizeVirtualPath(path: string): string {
  const parts: string[] = []
  for (const seg of path.replace(/\\/g, '/').split('/')) {
    if (!seg || seg === '.') continue
    if (seg === '..') {
      parts.pop()
      continue
    }
    parts.push(seg)
  }
  const joined = parts.join('/')
  return path.endsWith('/') && joined ? `${joined}/` : joined
}

/** 相对 / 同库路径是否可作为帮助文档链解析 */
function isRelativeAssetHref(href: string): boolean {
  if (!href || href.startsWith('#') || href.startsWith('?')) return false
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return false
  if (href.startsWith('/help') || href.startsWith('#/help')) return false
  /* ./ ../ 裸相对路径，或同库 md/css/目录 */
  if (href.startsWith('./') || href.startsWith('../')) return true
  if (/\.(md|css|html?)$/i.test(href)) return true
  if (href.endsWith('/')) return true
  /* animation/vue-transition.md 这类无前缀相对路径 */
  return !href.startsWith('/')
}

/**
 * 将相对资源路径映射为帮助文档键候选
 * - foo.md → stem；README.md → …/README 与父级 overview
 * - 目录 → …/README
 */
function docKeyCandidatesFromPath(resolved: string): string[] {
  let path = resolved.replace(/\\/g, '/').replace(/^\.\//, '')
  if (!path) return []

  const candidates: string[] = []
  const push = (key: string) => {
    if (key && !candidates.includes(key)) candidates.push(key)
  }

  if (path.endsWith('/')) {
    const dir = path.replace(/\/+$/, '')
    push(`${dir}/README`)
    return candidates
  }

  const mdMatch = path.match(/^(.*)\.(md|css|html?)$/i)
  if (mdMatch) {
    const withoutExt = mdMatch[1]
    const base = withoutExt.split('/').pop() || ''
    if (/^readme$/i.test(base)) {
      const parent = withoutExt.includes('/') ? withoutExt.replace(/\/[^/]+$/, '') : ''
      if (!parent) {
        push('overview')
      } else if (!parent.includes('/')) {
        /* 库根 README.md → 说明页键（coding-rules/overview） */
        push(`${parent}/overview`)
        push(`${parent}/README`)
      } else {
        /* 插槽 README.md → coding-rules/code-rules/README */
        push(`${parent}/README`)
      }
    } else {
      push(withoutExt)
    }
    return candidates
  }

  /* 无扩展名：当作目录或已是 doc key */
  push(path)
  push(`${path}/README`)
  return candidates
}

/** 相对链接 → 站内 doc key（须命中 isHelpDoc） */
function matchRelativeHelpDocHref(href: string, options?: RenderMarkdownOptions): string | null {
  const docKey = options?.docKey?.trim()
  const isHelpDoc = options?.isHelpDoc
  if (!docKey || !isHelpDoc || !isRelativeAssetHref(href)) return null

  const pathOnly = href.split(/[?#]/)[0] || ''
  if (!pathOnly) return null

  const baseDir = virtualDirOfDocKey(docKey)
  const joined = pathOnly.startsWith('/')
    ? pathOnly.replace(/^\/+/, '')
    : `${baseDir}${pathOnly}`
  const resolved = normalizeVirtualPath(joined)
  if (!resolved) return null

  for (const candidate of docKeyCandidatesFromPath(resolved)) {
    if (isHelpDoc(candidate)) return candidate
  }
  return null
}

/** 统一解析站内帮助链：?doc= 优先，其次相对资源路径 */
export function resolveHelpDocLink(href: string, options?: RenderMarkdownOptions): string | null {
  return matchHelpDocHref(href) || matchRelativeHelpDocHref(href, options)
}

/**
 * 待填占位后处理（预览文档专用）：行内渲染结果中剩余的裸 `[标签]` → 红色虚线占位；
 * 标签内以 | ｜ 分隔的多段（如 [姓名|公司名称]）拆为多段独立占位。
 * 仅限 hostDocRender（Markdown / PDF 预览版式）使用，不影响通用 renderMarkdown（帮助文档等）语义。
 */
export function applyBlankPlaceholders(html: string): string {
  return html.replace(/\[([^[\]]+)\]/g, (_, t: string) =>
    t.split(/[|｜]/).map((seg) => `<span class="blank">${seg.trim()}</span>`).join(''))
}

/** 表格单元格切分（容忍首尾空列与单元格内转义竖线） */
function splitTableRow(line: string): string[] {
  return line
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim())
}

/** 标题锚点 slug（保留中文 / 字母 / 数字 / 连接符，供大纲跳转定位） */
export function slugifyHeading(text: string): string {
  return text
    .replace(/[*`[\]()#]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

/** @deprecated 使用 slugifyHeading；保留内部别名避免大范围改动 */
const slugify = slugifyHeading

/** 本页大纲条目（h2 / h3 两级） */
export interface MarkdownOutlineItem {
  /** 锚点 id（与渲染输出的标题 id 一致） */
  id: string
  /** 标题纯文本（剥离行内语法标记） */
  text: string
  /** 源文档标题层级（2 = ##，3 = ###） */
  level: 2 | 3
}

/** 从 md 源文解析 h2 / h3 大纲（跳过围栏代码块内的行） */
export function parseMarkdownOutline(source: string): MarkdownOutlineItem[] {
  const items: MarkdownOutlineItem[] = []
  const seen = new Map<string, number>()
  let inFence = false
  for (const line of source.replace(/\r\n/g, '\n').split('\n')) {
    const trimmed = line.trim()
    if (/^```/.test(trimmed)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const match = trimmed.match(/^(#{2,3})\s+(.+)$/)
    if (!match) continue
    const level = match[1].length as 2 | 3
    const text = match[2].replace(/[*`]/g, '').trim()
    const base = slugify(text)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    items.push({ id: count ? `${base}-${count}` : base, text, level })
  }
  return items
}

export function renderMarkdown(source: string, options?: RenderMarkdownOptions): string {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const html: string[] = []
  const inline = (text: string) => renderInline(text, options)

  let paragraph: string[] = []
  let list: { ordered: boolean; items: string[] } | null = null
  let quote: string[] = []
  let code: { lang: string; lines: string[] } | null = null
  let table: { header: string[]; rows: string[][] } | null = null

  /* 标题锚点：与 parseMarkdownOutline 同规则（slug + 同名去重序号） */
  const seenSlugs = new Map<string, number>()
  const nextHeadingId = (text: string): string => {
    const base = slugify(text)
    const count = seenSlugs.get(base) ?? 0
    seenSlugs.set(base, count + 1)
    return count ? `${base}-${count}` : base
  }

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p class="md-p">${paragraph.map(inline).join('<br>')}</p>`)
      paragraph = []
    }
  }
  const flushList = () => {
    if (!list) return
    const tag = list.ordered ? 'ol' : 'ul'
    const ordered = list.ordered
    const items = list.items
      .map((item) => {
        // 首个 \u0000 之后的部分为缩进子级，渲染为嵌套列表
        const [text, ...children] = item.split('\u0000')
        const sub = children.length
          ? `<ul class="md-list md-list--ul">${children.map((child) => `<li>${inline(child)}</li>`).join('')}</ul>`
          : ''
        // 版本日志标记语法：`- [新增] 文案` → 类型语义小图标行（仅无序列表生效，其余文档零影响）
        const tagMatch = ordered ? null : text.match(/^\[(新增|修复|重构|优化|移除|变更)\]\s*(.*)$/)
        if (tagMatch) {
          const kindMap: Record<string, ReleaseChangeKind> = {
            新增: 'feature',
            修复: 'fix',
            重构: 'refactor',
            优化: 'optimize',
            移除: 'remove',
            变更: 'other',
          }
          const kind: ReleaseChangeKind = kindMap[tagMatch[1]!] ?? 'other'
          return `<li class="md-change md-change--${kind}"><span class="md-change__tag md-change__tag--${releaseTagTone(kind)}">${tagMatch[1]}</span><span class="md-change__body">${inline(tagMatch[2]!)}${sub}</span></li>`
        }
        return `<li>${inline(text)}${sub}</li>`
      })
      .join('')
    html.push(`<${tag} class="md-list md-list--${ordered ? 'ol' : 'ul'}">${items}</${tag}>`)
    list = null
  }
  const flushQuote = () => {
    if (quote.length) {
      html.push(`<blockquote class="md-quote">${quote.map(inline).join('<br>')}</blockquote>`)
      quote = []
    }
  }
  const flushTable = () => {
    if (!table) return
    html.push(
      '<div class="md-table-wrap"><table class="md-table">' +
        `<thead><tr>${table.header.map((cell) => `<th>${inline(cell)}</th>`).join('')}</tr></thead>` +
        `<tbody>${table.rows
          .map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`)
          .join('')}</tbody>` +
        '</table></div>',
    )
    table = null
  }
  const flushAll = () => {
    flushParagraph()
    flushList()
    flushQuote()
    flushTable()
  }

  for (const line of lines) {
    // 代码块围栏内原样保留
    if (code) {
      if (/^```/.test(line.trim())) {
        html.push(
          `<pre class="md-pre">${code.lines.map(escapeHtml).join('\n')}</pre>`,
        )
        code = null
      } else {
        code.lines.push(line)
      }
      continue
    }

    const trimmed = line.trim()

    // 空行：收口所有块级上下文
    if (!trimmed) {
      flushAll()
      continue
    }

    // 围栏代码块开始
    const fence = trimmed.match(/^```(\S*)$/)
    if (fence) {
      flushAll()
      code = { lang: fence[1] ?? '', lines: [] }
      continue
    }

    // 分隔线
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushAll()
      html.push('<hr class="md-hr">')
      continue
    }

    // 独立成行的图片：![alt](images/.../file.png)
    const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
    if (imageMatch) {
      flushAll()
      const alt = imageMatch[1]
      const src = imageMatch[2]
      const url = resolveDocImage(src)
      if (url) {
        html.push(
          `<figure class="md-figure"><img class="md-img" src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy"></figure>`,
        )
      } else {
        const label = alt.trim() || '配图待补充'
        html.push(
          `<figure class="md-figure md-figure--pending"><div class="md-img-pending" role="img" aria-label="${escapeHtml(label)}"><span class="md-img-pending__mark">配图待补充</span><span class="md-img-pending__alt">${escapeHtml(label)}</span></div></figure>`,
        )
      }
      continue
    }

    // 标题（携带锚点 id，供右侧大纲跳转 / 滚动高亮）
    const heading = trimmed.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      flushAll()
      const level = heading[1].length
      const tag = `h${level + 1}` // 文档 h1 → 页面 h2（页面级标题由帮助页自己承担）
      const text = heading[2]
      const id = nextHeadingId(text)
      html.push(`<${tag} id="${id}" class="md-h md-h--${level}">${inline(text)}</${tag}>`)
      continue
    }

    // 表格：当前行含 | 且下一行为分隔行（|---|---|）
    if (trimmed.includes('|')) {
      const rows = table ? table.rows : null
      const isSeparator = /^ *\|? *:?-{2,}[-:| ]*$/.test(trimmed)
      if (isSeparator) continue
      const cells = splitTableRow(trimmed)
      if (!table && cells.length >= 2) {
        flushAll()
        table = { header: cells, rows: [] }
        continue
      }
      if (table) {
        rows!.push(cells)
        continue
      }
    }

    // 引用块
    const quoteMatch = trimmed.match(/^>\s?(.*)$/)
    if (quoteMatch) {
      flushParagraph()
      flushList()
      flushTable()
      quote.push(quoteMatch[1])
      continue
    }

    // 列表项（两级嵌套：两空格缩进为子级）
    const parentIndent = line.match(/^ {2,}/)
    const ulMatch = trimmed.match(/^[-*]\s+(.*)$/)
    const olMatch = trimmed.match(/^\d+[.、]\s+(.*)$/)
    if (ulMatch || olMatch) {
      flushParagraph()
      flushQuote()
      flushTable()
      const ordered = Boolean(olMatch)
      const text = (olMatch ?? ulMatch)![1]
      if (!list || list.ordered !== ordered) {
        flushList()
        list = { ordered, items: [] }
      }
      if (parentIndent && list.items.length) {
        // 缩进项挂到上一条目下的子列表
        const last = list.items.length - 1
        list.items[last] += `\u0000${text}`
        continue
      }
      list.items.push(text)
      continue
    }

    // 普通文本：并入段落
    flushList()
    flushQuote()
    flushTable()
    paragraph.push(trimmed)
  }

  // 围栏未闭合：兜底输出
  if (code) html.push(`<pre class="md-pre">${code.lines.map(escapeHtml).join('\n')}</pre>`)
  flushAll()

  return html.join('\n')
}
