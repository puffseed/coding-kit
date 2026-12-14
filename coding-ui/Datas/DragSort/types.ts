/** 落点方位（gate 模式按指针相对目标四边距离取最近侧） */
export type DragSortDropEdge = 'top' | 'bottom' | 'left' | 'right'

/** 落点可否接纳（同组校验等） */

export type DragSortCanDrop = (ctx: {
  from: number
  to: number
  fromItem: any
  toItem: any
}) => boolean
