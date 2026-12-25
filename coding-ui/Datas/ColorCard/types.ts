/** 颜色卡单项（纯色或渐变，至少其一） */
export interface ColorCardItem {
  /** 纯色色值（点击复制） */
  color?: string
  /** CSS 渐变串（如 linear-gradient(135deg, #f43f5e, #f97316)）；与 color 二选一，渐变优先 */
  gradient?: string
  /** 悬停提示文案；缺省展示 color / gradient */
  label?: string
}
