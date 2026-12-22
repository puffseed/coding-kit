/**
 * 业务说明：组件 API 参数表数据（Attributes / Events）
 * - 数据源：apps/src/json/<分类>.json（key = 分节 id，与 componentSections 提取规则一致）
 * - 每个分节条目：{ title, attributes: [{ name, desc, type, options, default }], events: [{ name, desc, callback }] }
 * - 预览分节（PreviewSection）按当前分类文档键查表，经 SeedTable 渲染「参数 / 说明 / 类型 / 可选值 / 默认值」
 */
export interface ComponentApiAttribute {
  /** 参数名 */
  name: string
  /** 说明 */
  desc: string
  /** 类型 */
  type: string
  /** 可选值（— 表示无） */
  options?: string
  /** 默认值（— 表示无） */
  default?: string
}

export interface ComponentApiEvent {
  /** 事件名称 */
  name: string
  /** 说明 */
  desc: string
  /** 回调参数 */
  callback?: string
}

export interface ComponentApiEntry {
  /** 分节标题（组件名-中文名） */
  title?: string
  /** 属性表 */
  attributes?: ComponentApiAttribute[]
  /** 事件表 */
  events?: ComponentApiEvent[]
}

/** 分类文档键 → 分节 API 表 */
type CategoryApiMap = Record<string, ComponentApiEntry>

const modules = import.meta.glob('../json/*.json', { eager: true, import: 'default' }) as Record<
  string,
  CategoryApiMap
>

/** 按分类文档键（components/<x>）取该分类的分节 API 表；非组件分类返回 undefined */
export function getComponentApi(docKey: string): CategoryApiMap | undefined {
  const category = docKey.replace(/^components\//, '')
  if (!category || category === 'overview') return undefined
  /* JSON 文件名为大写驼峰（如 Datas.json），分类键为小写——大小写与连字符均不敏感匹配
     （分类键 large-model ↔ 文件名 LargeModel.json） */
  const target = category.toLowerCase().replace(/-/g, '')
  const key = Object.keys(modules).find((k) => {
    const base = k.replace(/\.json$/i, '').split('/').pop() || ''
    return base.toLowerCase().replace(/-/g, '') === target
  })
  return key ? modules[key] : undefined
}
