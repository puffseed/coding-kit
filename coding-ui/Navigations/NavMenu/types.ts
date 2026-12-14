/** 菜单项 */
export interface NavMenuItem {
  key: string
  label: string
  disabled?: boolean
}

/** 菜单分组（label 缺省 = 未分组区，菜单项恒展开、不参与手风琴） */
export interface NavMenuGroup {
  key: string
  label?: string
  items: NavMenuItem[]
}
