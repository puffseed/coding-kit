<!--
  业务说明：coding-ui · 全局【拖拽排序】组件（原生 HTML5 DnD）
  - 用途：列表项拖拽重排（技能行 / 分类行 / 作品卡片等同构场景）
  - 三种模式：
    · handle — 仅手柄可拖（整项接收 drop），避免与行内输入选文冲突
    · armed  — 按住手柄后整项才 draggable（输入框友好）
    · gate   — 项常开 draggable，仅手柄武装后 dragstart 放行
              （避免 :draggable 绑 armed 时第二次拖拽失灵）
  - 约定：默认原地 splice 重排（保持对象引用，便于业务 Map 登记）；
    autoReorder=false 时仅派发 drop，由业务接管落库 / 复杂落点
  - canDrop：可选同组校验（如仅允许相同分类落点；不通过则不 preventDefault，浏览器拒绝落点）
  - 样式：拖拽态 class 由业务按 slot 标志自行挂载；手柄样式亦由业务控制
  - 插入线：全模式暴露 drop-edge（top/bottom/left/right），业务在悬停行按 edge 渲染插入指示线
    （垂直列表：top=线上缘 before / bottom=线下缘 after）

  ========== 使用示例 ==========
  <SenroDragSort v-model="list" mode="handle" @reorder="notify('顺序已调整')">
    <template #default="{ item, index, itemAttrs, handleAttrs, dragging, dropTarget }">
      <div v-bind="itemAttrs" :class="{ 'row--dragging': dragging, 'row--drop': dropTarget }">
        <span v-bind="handleAttrs" class="row__drag">⠿</span>
        <SenroInput v-model="item.name" />
      </div>
    </template>
  </SenroDragSort>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroDragSort' })

import { ref } from 'vue'

/** 落点方位（gate 模式按指针相对目标四边距离取最近侧） */
export type DragSortDropEdge = 'top' | 'bottom' | 'left' | 'right'

/** 落点可否接纳（同组校验等） */
export type DragSortCanDrop = (ctx: {
  from: number
  to: number
  fromItem: any
  toItem: any
}) => boolean

const props = withDefaults(
  defineProps<{
    /** 可排序列表（原地 splice，保持元素引用；元素类型由业务决定） */
    modelValue: any[]
    /**
     * 拖拽触发模式
     * - handle：仅手柄 draggable
     * - armed：手柄 mousedown 后整项 draggable
     * - gate：整项常开 draggable，手柄武装后 dragstart 才放行
     */
    mode?: 'handle' | 'armed' | 'gate'
    /** 禁用拖拽（如批量操作态） */
    disabled?: boolean
    /** 是否由组件自动 splice 重排；false 时仅派发 drop */
    autoReorder?: boolean
    /** 对象项的唯一键字段（如 `_id`）；不传则用下标 */
    itemKey?: string
    /** 手柄无障碍 / title 文案 */
    handleTitle?: string
    /** 落点校验（返回 false 则不可落在该目标上） */
    canDrop?: DragSortCanDrop | null
    /**
     * 落点方位轴向：
     * - xy（默认）：四边最近侧（适合网格 / 横纵混排）
     * - y：仅按垂直中点判 top/bottom（纵向列表，避免贴左右缘时误判 left/right）
     * - x：仅按水平中点判 left/right
     */
    axis?: 'xy' | 'y' | 'x'
  }>(),
  {
    mode: 'armed',
    disabled: false,
    autoReorder: true,
    itemKey: '',
    handleTitle: '拖拽排序',
    canDrop: null,
    axis: 'xy',
  },
)

const emit = defineEmits<{
  /** v-model 同步（与 modelValue 同引用） */
  'update:modelValue': [value: any[]]
  /** 自动重排完成 */
  reorder: [payload: { from: number; to: number }]
  /** 落点（autoReorder=false 或业务需接管时） */
  drop: [payload: { from: number; to: number; edge: DragSortDropEdge | '' }]
}>()

/** 手柄已武装的下标（armed / gate） */
const armedIndex = ref(-1)
/** 拖拽源下标 */
const dragFrom = ref(-1)
/** 悬停落点下标 */
const dropOver = ref(-1)
/** 落点方位（gate 模式） */
const dropEdge = ref<DragSortDropEdge | ''>('')

function resolveKey(item: any, index: number): string | number {
  if (props.itemKey && item && typeof item === 'object' && props.itemKey in item) {
    const key = item[props.itemKey]
    if (key != null && key !== '') return String(key)
  }
  return index
}

function clearDrag() {
  armedIndex.value = -1
  dragFrom.value = -1
  dropOver.value = -1
  dropEdge.value = ''
}

function resolveDropEdge(event: DragEvent, el: HTMLElement): DragSortDropEdge {
  const rect = el.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  // 纵向列表：只按垂直中点判定，避免宽卡片贴左右缘时误判为 left/right
  if (props.axis === 'y') {
    return y < rect.height / 2 ? 'top' : 'bottom'
  }
  // 横向列表：只按水平中点判定
  if (props.axis === 'x') {
    return x < rect.width / 2 ? 'left' : 'right'
  }
  const toLeft = Math.max(0, x)
  const toRight = Math.max(0, rect.width - x)
  const toTop = Math.max(0, y)
  const toBottom = Math.max(0, rect.height - y)
  const nearest = Math.min(toLeft, toRight, toTop, toBottom)
  if (nearest === toLeft) return 'left'
  if (nearest === toRight) return 'right'
  if (nearest === toTop) return 'top'
  return 'bottom'
}

/** 按 edge 将 to 折算为插入下标（左/上=目标前，右/下=目标后） */
function resolveInsertIndex(from: number, to: number, edge: DragSortDropEdge | ''): number {
  let dest = to
  if (edge === 'right' || edge === 'bottom') dest = to + 1
  if (from < dest) dest -= 1
  return Math.max(0, Math.min(props.modelValue.length, dest))
}

function onDragStart(index: number, event: DragEvent) {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  // gate：未武装则取消，避免误拖整项
  if (props.mode === 'gate' && armedIndex.value !== index) {
    event.preventDefault()
    return
  }
  dragFrom.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

/** 目标下标是否允许作为落点（同组 canDrop 等） */
function acceptsDrop(toIndex: number): boolean {
  const from = dragFrom.value
  if (from < 0 || from === toIndex) return false
  if (!props.canDrop) return true
  return props.canDrop({
    from,
    to: toIndex,
    fromItem: props.modelValue[from],
    toItem: props.modelValue[toIndex],
  })
}

function onDragOver(index: number, event: DragEvent) {
  if (props.disabled || dragFrom.value < 0 || dragFrom.value === index) return
  if (!acceptsDrop(index)) {
    dropOver.value = -1
    dropEdge.value = ''
    return
  }
  dropOver.value = index
  // puffseed：全模式计算落点方位（top/bottom → 插入线显示在目标行上缘 / 下缘）
  const el = event.currentTarget
  if (el instanceof HTMLElement) dropEdge.value = resolveDropEdge(event, el)
}

function onDrop(index: number) {
  const from = dragFrom.value
  const edge = dropEdge.value
  const allowed = acceptsDrop(index)
  clearDrag()
  if (props.disabled || from < 0 || from === index || !allowed) return

  // puffseed：全模式统一按落点方位折算插入下标（上/左=目标前，下/右=目标后）
  const to = resolveInsertIndex(from, index, edge)
  if (from === to) return

  if (!props.autoReorder) {
    emit('drop', { from, to, edge })
    return
  }

  // puffseed：原地 splice，保持元素引用（业务侧 Map 登记按引用映射）
  const list = props.modelValue
  const [moved] = list.splice(from, 1)
  list.splice(to, 0, moved)
  emit('update:modelValue', list)
  emit('reorder', { from, to })
}

function arm(index: number) {
  if (props.disabled) return
  armedIndex.value = index
}

function disarmIfIdle() {
  if (dragFrom.value < 0) armedIndex.value = -1
}

function getItemAttrs(index: number) {
  const base = {
    onDragover: (event: DragEvent) => {
      // puffseed：仅同组可落点时才 preventDefault，否则浏览器拒绝 drop
      if (props.disabled || dragFrom.value < 0) return
      if (dragFrom.value !== index && !acceptsDrop(index)) {
        onDragOver(index, event)
        return
      }
      event.preventDefault()
      onDragOver(index, event)
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      onDrop(index)
    },
    onDragend: clearDrag,
  }

  if (props.mode === 'handle') {
    return base
  }

  if (props.mode === 'armed') {
    return {
      ...base,
      draggable: !props.disabled && armedIndex.value === index,
      onDragstart: (event: DragEvent) => onDragStart(index, event),
    }
  }

  // gate：draggable 常开，武装闸门在 dragstart
  return {
    ...base,
    draggable: !props.disabled,
    onDragstart: (event: DragEvent) => onDragStart(index, event),
  }
}

function getHandleAttrs(index: number) {
  const label = { title: props.handleTitle, 'aria-label': props.handleTitle }

  if (props.mode === 'handle') {
    return {
      ...label,
      draggable: !props.disabled,
      onDragstart: (event: DragEvent) => onDragStart(index, event),
      onDragend: clearDrag,
    }
  }

  // armed / gate：手柄只负责武装
  return {
    ...label,
    onMousedown: () => arm(index),
    onMouseup: disarmIfIdle,
    onClick: (event: MouseEvent) => event.stopPropagation(),
  }
}
</script>

<template>
  <!--
    display: contents：外壳不生成盒模型，子项直接参与父级布局
    （如 Grid 多列），业务仍通过作用域插槽决定行 / 卡片结构
  -->
  <div class="senro-drag-sort">
    <slot
      v-for="(item, index) in modelValue"
      :key="resolveKey(item, index)"
      :item="item"
      :index="index"
      :item-attrs="getItemAttrs(index)"
      :handle-attrs="getHandleAttrs(index)"
      :dragging="dragFrom === index"
      :drop-target="dropOver === index && dragFrom !== index"
      :drop-edge="dropOver === index ? dropEdge : ''"
    />
  </div>
</template>

<style lang="scss" scoped>
.senro-drag-sort {
  display: contents;
}
</style>
