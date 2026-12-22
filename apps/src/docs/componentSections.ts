/**
 * 业务说明：视觉组件分节注册（构建期从预览页源码静态提取）
 * - 每个分类页的 <PreviewSection title="组件名-中文名"> 即一个分节；锚点 id 取「-」前英文段
 *   （与 PreviewSection.vue 的 sectionId 规则一致）
 * - 侧栏树据此生成「分类 → 组件分节」二级树；点击分节仅渲染对应区块（Element 风格）
 */

/** 分节条目 */
export interface ComponentSection {
  /** 分节 id（= PreviewSection 渲染的 section id） */
  id: string
  /** 分节标题（组件名-中文名） */
  title: string
}

import { slugifyHeading } from '@/utils/markdown'

const SECTION_SOURCES = import.meta.glob('../views/previews/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

/** 文档键分类段 → 预览页文件名（components/<x> → <File>.vue） */
const CATEGORY_FILE: Record<string, string> = {
  animation: 'Animation',
  basics: 'Basics',
  'conceptual-ele': 'ConceptualEle',
  datas: 'Datas',
  'file-preview': 'FilePreview',
  forms: 'Forms',
  'large-model': 'LargeModel',
  'layoutsuite': 'LayoutSuite',
  navigations: 'Navigations',
  notices: 'Notices',
  others: 'Others',
}

/** 提取单个源文件内的全部分节（保持出现顺序） */
function parseSections(raw: string): ComponentSection[] {
  const sections: ComponentSection[] = []
  const tagPattern = /<PreviewSection\b([\s\S]*?)>/g
  for (const match of raw.matchAll(tagPattern)) {
    const title = match[1]?.match(/title="([^"]+)"/)?.[1]
    if (!title) continue
    const base = title.split('-')[0]?.trim() || title
    const id = slugifyHeading(base) || 'section'
    sections.push({ id, title })
  }
  return sections
}

/** 指定分类（components/<x>）的分节清单；非组件分类返回空 */
export function componentSections(docKey: string): ComponentSection[] {
  const category = docKey.replace(/^components\//, '')
  if (!category || category === 'overview') return []
  const file = CATEGORY_FILE[category]
  if (!file) return []
  const raw = SECTION_SOURCES[`../views/previews/${file}.vue`]
  return raw ? parseSections(raw) : []
}
