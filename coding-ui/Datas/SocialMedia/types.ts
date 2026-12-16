/** 社交媒体项 */
export interface SocialMediaItem {
  /** 唯一键（兼 data-social，驱动品牌色） */
  key: string
  /** Tooltip / aria 文案 */
  label: string
  /** 跳转地址 */
  href: string
  /** 品牌填充色（hover 升起层）；缺省用内置色板或 primary */
  color?: string
  /** 自定义图标 SVG path（viewBox 0 0 24 24）；缺省按 key 内置 */
  path?: string
}
