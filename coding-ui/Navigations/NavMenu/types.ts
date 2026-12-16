/** 导航形态：顶部导航 · 侧边导航 */
export type NavMenuVariant = 'top' | 'side'

/** 菜单项 */
export interface NavMenuItem {
  key: string
  label: string
  disabled?: boolean
}

/** 菜单分组（label 缺省 = 未分组区，菜单项恒展开、不参与手风琴；顶部导航会拍平） */
export interface NavMenuGroup {
  key: string
  label?: string
  items: NavMenuItem[]
}
