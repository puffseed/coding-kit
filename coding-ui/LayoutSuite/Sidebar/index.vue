<!--
  业务说明：coding-ui · 布局套件【Sidebar】侧边栏双类型分发壳（variant）
  - model 模型应用类（缺省）：大模型问答形态（展开 234px / 收起 46px 图标栏 + 历史悬停浮层），见 ModelSidebar.vue
  - admin 后台管理类：分组树形导航（展开 234px / 收起 48px 图标列 + 悬停树形浮层），见 AdminSidebar.vue
  - 两类均支持展开 / 收起（v-model:collapsed）；属性 / 事件 / 插槽全量透传到对应子组件
  - variant="admin" 时 items 为 AdminSidebarNode 树、@node-click 回抛节点；
    variant="model"（缺省）时 items 为 HistoryRecordItem 清单、事件同旧版

  ========== 使用示例 ==========
  <SeedSidebar :items="records" :current="id" @select="onSelect" />                                  <!-- 模型应用类（缺省） -->
  <SeedSidebar variant="admin" v-model:collapsed="c" :items="navTree" :current-key="key" @node-click="onNav" />
-->
<script lang="ts">
export type { HistoryRecordItem } from '../../LargeModel/HistoryRecords/types'
export type { SidebarActionItem } from './ModelSidebar.vue'
export type { AdminSidebarNode } from './adminTypes'
</script>

<script setup lang="ts">
import { computed } from 'vue'
import ModelSidebar from './ModelSidebar.vue'
import AdminSidebar from './AdminSidebar.vue'

defineOptions({ name: 'SeedSidebar' })

const props = withDefaults(
  defineProps<{
    /** 侧边栏类型：model 模型应用类（缺省，大模型问答形态）/ admin 后台管理类（分组树形导航形态） */
    variant?: 'model' | 'admin'
  }>(),
  {
    variant: 'model',
  },
)

const comp = computed(() => (props.variant === 'admin' ? AdminSidebar : ModelSidebar))

/** 两类子组件事件全量声明并转发（声明后同名监听脱离 $attrs，避免直通+转发双触发） */
const emit = defineEmits([
  'update:collapsed',
  'update:tab',
  'tab-change',
  'create',
  'action',
  'select',
  'pin',
  'rename',
  'remove',
  'batch-remove',
  'node-click',
])

/** 事件转发表（宽签名兜底：两类子组件事件签名不同，统一透传） */
type ForwardHandler = (...args: any[]) => void
const forwardHandlers: Record<string, ForwardHandler> = {
  'onUpdate:collapsed': (v: boolean) => emit('update:collapsed', v),
  'onUpdate:tab': (v: string) => emit('update:tab', v),
  'onTabChange': (v: string) => emit('tab-change', v),
  'onCreate': () => emit('create'),
  'onAction': (key: string) => emit('action', key),
  'onSelect': (...args: any[]) => emit('select', args[0]),
  'onPin': (...args: any[]) => emit('pin', args[0], args[1]),
  'onRename': (...args: any[]) => emit('rename', args[0], args[1]),
  'onRemove': (...args: any[]) => emit('remove', args[0]),
  'onBatchRemove': (...args: any[]) => emit('batch-remove', args[0]),
  'onNodeClick': (node: any) => emit('node-click', node),
}
</script>

<template>
  <component :is="(comp as any)" v-bind="{ ...$attrs, ...forwardHandlers }">
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </component>
</template>
