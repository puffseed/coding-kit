/**
 * 业务说明：Sidebar 后台管理类（variant="admin"）· 导航节点类型
 * 形态对齐 coding-kit 文档预览侧栏：展开态 SeedTree 分组树形，收起态图标列 + 悬停树形浮层
 */
export interface AdminSidebarNode {
  /** 节点唯一 key（node-click 回抛；currentKey 匹配高亮） */
  key: string
  /** 节点文案 */
  label: string
  /** 节点图标（内联 SVG 字符串，viewBox 24 · stroke 2；仅一级节点在收起态图标列展示，缺省回退文件夹图标） */
  icon?: string
  /** 节点旁徽标（如「速查」） */
  tag?: string
  /** 子节点（空数组 / 缺省 = 叶子） */
  children?: AdminSidebarNode[]
}
