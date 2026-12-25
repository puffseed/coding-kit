import type { ColorCardItem } from './types'

/** 内置预览色板（对齐参考稿 10 色） */
export const SENRO_COLOR_CARD_DEFAULTS: ColorCardItem[] = [
  { color: '#e11d48' },
  { color: '#f472b6' },
  { color: '#fb923c' },
  { color: '#facc15' },
  { color: '#84cc16' },
  { color: '#10b981' },
  { color: '#0ea5e9' },
  { color: '#3b82f6' },
  { color: '#8b5cf6' },
  { color: '#a78bfa' },
]

/** 内置渐变色板（gradient 色板项，含 gradient( 的字符串同样自动识别） */
export const SENRO_COLOR_CARD_GRADIENTS: ColorCardItem[] = [
  { gradient: 'linear-gradient(135deg, #f43f5e, #f97316)', label: 'Rose-Orange' },
  { gradient: 'linear-gradient(135deg, #f59e0b, #facc15)', label: 'Amber-Yellow' },
  { gradient: 'linear-gradient(135deg, #84cc16, #10b981)', label: 'Lime-Emerald' },
  { gradient: 'linear-gradient(135deg, #10b981, #0ea5e9)', label: 'Emerald-Sky' },
  { gradient: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', label: 'Sky-Blue' },
  { gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', label: 'Blue-Violet' },
  { gradient: 'linear-gradient(135deg, #8b5cf6, #d946ef)', label: 'Violet-Fuchsia' },
  { gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)', label: 'Pink-Rose' },
]
