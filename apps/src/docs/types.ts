/**
 * 业务说明：帮助文档类型定义（注册表 / 资产库共用）
 */

/** 文档所属大区：使用指南 | 开发指南（顶栏 Tabs） */
export type HelpDocMode = 'help' | 'dev'

/** 单篇帮助文档元信息 */
export interface HelpDocMeta {
  /** 文档键（路由 ?doc= 参数值与侧边栏选中态共用） */
  key: string
  /** 侧边栏 / 内容区标题 */
  title: string
  /** 正文原文（md / css） */
  content: string
  /** 全文目录用一句话简介 */
  summary?: string
  /** 资产格式：默认 md；css 走源码预览 */
  format?: 'md' | 'css'
  /** 用途说明（开发规则 / 工具资产） */
  purpose?: string
}

/** 分类内二级分组（版本日志按年月；开发规则/工具按插槽） */
export interface HelpDocGroup {
  key: string
  label: string
  docs: HelpDocMeta[]
}

/** 帮助文档分类（侧边栏分区） */
export interface HelpCategory {
  key: string
  label: string
  /** 所属大区（缺省视为 help，兼容旧数据） */
  mode?: HelpDocMode
  /** 侧栏分类旁徽标（如「速查」） */
  badge?: string
  /** 平铺文档（翻页 / 索引用；有 groups 时为各组 docs 的合并） */
  docs: HelpDocMeta[]
  /** 可选二级分组 */
  groups?: HelpDocGroup[]
}
