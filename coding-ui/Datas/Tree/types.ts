/** 树节点 */
export interface TreeNode {
  key: string | number
  label: string
  children?: TreeNode[]
  /** 单节点禁用 */
  disabled?: boolean
  isLeaf?: boolean
  /** 节点图标（可选；与 #icon 插槽二选一，插槽优先）：阿里 iconfont 类名 或 内联 SVG 字符串（`<svg` 开头自动按 SVG 渲染并锁定 1:1 命中方盒） */
  icon?: string
  /** 节点右侧标签名称（可选；与 #tag 插槽二选一，插槽优先） */
  tag?: string
}
