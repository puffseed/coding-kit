<!--
  业务说明：coding-ui · 布局套件【SettingsShell】设置壳（聚合设置弹窗统一基座，形态对齐 LocalOrator SettingsDialog）
  - 结构：SeedDialog 宽幅弹窗（缺省 min(860px, 100%) / z-index 3200）+ 左侧设置项导航（分组标题：基础 / 状态 / 功能…）
    + 右侧内容区（超出最大高度内部滚动）
  - 导航：panes 缺省内置五项——基础：系统外观；状态：资源监控 / 存储监控；功能：接入密钥 / 离线模型；
    业务传 panes 全量覆盖（含 icon 内联 SVG）；危险操作「清空缓存」恒显贴底（show-clear-cache 可关，点击派发 clear-cache 由业务接管二次确认）
  - 内容：右侧 #pane-<key> 插槽优先承接业务面板（如 #pane-appearance）；
    缺省内置面板——resource 资源监控（resource-sample 桌面采样回调 / JS 堆降级）· storage 存储监控（localStorage 统计 + 分组柱状图 + 7 日趋势）·
    api-key 接入密钥（内嵌 SeedModelManager）· offline 离线模型（桌面能力引导，业务经插槽注入面板）；均以当前页签为 active 口径
    未提供插槽的页签渲染空态提示
  - 页签：v-model:pane 双向绑定当前页签（pane prop 同时承担「打开时直落指定页签」）；
    切换派发 pane-change（回抛 key）
  - 用法：
    <SeedSettingsShell v-model="visible" v-model:pane="pane" @clear-cache="onClear">
      <template #pane-appearance>…外观面板…</template>
      <template #pane-resource>…资源监控面板…</template>
    </SeedSettingsShell>
-->
<script lang="ts">
import type { SettingsShellPane } from './types'

export type { SettingsShellPane } from './types'

/** 缺省设置项（形态对齐 LocalOrator 设置弹窗；icon 内联 SVG 与全站 AppIcon 同形 14px / stroke 2） */
export const DEFAULT_PANES: SettingsShellPane[] = [
  {
    key: 'appearance',
    label: '系统外观',
    group: '基础',
    icon: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 1.5-2-.8-1.6.3-3 2-3H18a3.5 3.5 0 0 0 3-3.5C21 8 16.9 3 12 3Z" /><circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none" /><circle cx="12" cy="7.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="16" cy="10" r="1.2" fill="currentColor" stroke="none" /></svg>',
  },
  {
    key: 'resource',
    label: '资源监控',
    group: '状态',
    icon: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20a8 8 0 1 1 8-8" /><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" /><path d="m14.5 9.5 4-4" /><path d="M3 20h9" /></svg>',
  },
  {
    key: 'storage',
    label: '存储监控',
    group: '状态',
    icon: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5.5" rx="8" ry="2.5" /><path d="M4 5.5V12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5.5" /><path d="M4 12v6.5C4 19.9 7.6 21 12 21s8-1.1 8-2.5V12" /></svg>',
  },
  {
    key: 'api-key',
    label: '接入密钥',
    group: '功能',
    icon: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3z" /></svg>',
  },
  {
    key: 'offline',
    label: '离线模型',
    group: '功能',
    icon: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>',
  },
]
</script>

<script setup lang="ts">
import { computed } from 'vue'
import SeedDialog from '../../Others/Dialog/index.vue'
import SeedModelManager from '../../LargeModel/ModelManager/index.vue'
import ResourcePane from './ResourcePane.vue'
import StoragePane from './StoragePane.vue'
import type { SettingsResourceSample } from './types'

defineOptions({ name: 'SeedSettingsShell' })

const props = withDefaults(
  defineProps<{
    /** 弹窗标题 */
    title?: string
    /** 弹窗宽度（CSS 宽度值） */
    width?: string
    /** 遮罩层级（叠层弹窗档位，缺省 3200） */
    zIndex?: number
    /** 设置项清单（缺省内置：系统外观 / 资源监控 / 存储监控 / 接入密钥 / 离线模型） */
    panes?: SettingsShellPane[]
    /** 当前激活页签 key（打开时直落该页签） */
    pane?: string
    /** 是否显示危险操作「清空缓存」 */
    showClearCache?: boolean
    /**
     * 资源监控采样回调（桌面端宿主经 preload 桥采样系统内存 / CPU / 模块分组，返回 SettingsResourceSample）；
     * 缺省降级网页 JS 堆内存采样（performance.memory）
     */
    resourceSample?: () => SettingsResourceSample | null | Promise<SettingsResourceSample | null>
    /** 资源监控采样间隔毫秒（缺省 2000） */
    resourceInterval?: number
    /** 存储监控键前缀（分组与每日快照日志键前缀，如 'my-app:'） */
    storagePrefix?: string
    /** 存储监控自定义分组（localStorage key → 分组名）；缺省 prefix 前缀 → 「应用数据」/ 其余 → 「其他来源」 */
    storageGroupOf?: (key: string) => string
  }>(),
  {
    title: '设置',
    width: 'min(860px, 100%)',
    zIndex: 3200,
    panes: () => DEFAULT_PANES,
    pane: '',
    showClearCache: true,
    resourceSample: undefined,
    resourceInterval: 2000,
    storagePrefix: '',
    storageGroupOf: undefined,
  },
)

const visible = defineModel<boolean>({ default: false })
const activePane = defineModel<string>('pane', { default: '' })

const emit = defineEmits<{
  /** 页签切换（回抛 key） */
  'pane-change': [key: string]
  /** 点击「清空缓存」（业务接管二次确认与清理） */
  'clear-cache': []
}>()

/** 清空缓存图标（危险项贴底） */
const CLEAR_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>'

/** 左侧导航渲染模型：相邻同名分组只渲染一次分组标题 */
const navGroups = computed<Array<{ group: string | undefined; items: SettingsShellPane[] }>>(() => {
  const groups: Array<{ group: string | undefined; items: SettingsShellPane[] }> = []
  for (const item of props.panes) {
    const last = groups[groups.length - 1]
    if (last && last.group === item.group) {
      last.items.push(item)
    } else {
      groups.push({ group: item.group, items: [item] })
    }
  }
  return groups
})

/** 未传 pane 时缺省直落首个设置项 */
const currentPane = computed(() => activePane.value || props.panes[0]?.key || '')

function isActive(key: string) {
  return currentPane.value === key
}

function selectPane(key: string) {
  if (key === currentPane.value) return
  activePane.value = key
  emit('pane-change', key)
}
</script>

<template>
  <SeedDialog v-model="visible" :title="title" :width="width" :z-index="zIndex">
    <div class="senro-settings-shell">
      <!-- 左侧设置项导航 -->
      <nav class="senro-settings-shell__nav" aria-label="设置项">
        <template v-for="(group, index) in navGroups" :key="group.group ?? index">
          <span v-if="group.group" class="senro-settings-shell__nav-title">{{ group.group }}</span>
          <button
            v-for="item in group.items"
            :key="item.key"
            type="button"
            class="senro-settings-shell__nav-item"
            :class="{ 'senro-settings-shell__nav-item--active': isActive(item.key) }"
            :aria-current="isActive(item.key) ? 'true' : undefined"
            @click="selectPane(item.key)"
          >
            <span class="senro-settings-shell__nav-icon" aria-hidden="true" v-html="item.icon" />
            <span>{{ item.label }}</span>
          </button>
        </template>

        <!-- 危险操作：清空缓存（贴底；业务接管二次确认） -->
        <span v-if="showClearCache" class="senro-settings-shell__nav-flex" aria-hidden="true" />
        <button
          v-if="showClearCache"
          type="button"
          class="senro-settings-shell__nav-item senro-settings-shell__nav-item--danger"
          aria-label="清空缓存"
          @click="emit('clear-cache')"
        >
          <span class="senro-settings-shell__nav-icon" aria-hidden="true" v-html="CLEAR_ICON" />
          <span>清空缓存</span>
        </button>
      </nav>

      <!-- 右侧内容区：#pane-<key> 插槽优先（业务面板）；
           缺省内置面板——resource 资源监控（采样回调 / JS 堆降级）· storage 存储监控（localStorage 统计 + 图表）·
           api-key 接入密钥（内嵌 SeedModelManager）· offline 离线模型（桌面能力引导，业务经插槽注入面板） -->
      <div class="senro-settings-shell__body">
        <template v-for="item in panes" :key="item.key">
          <div v-show="isActive(item.key)" class="senro-settings-shell__pane">
            <slot v-if="$slots[`pane-${item.key}`]" :name="`pane-${item.key}`" />

            <ResourcePane
              v-else-if="item.key === 'resource'"
              :active="visible && isActive('resource')"
              :sample="resourceSample"
              :interval="resourceInterval"
            />

            <StoragePane
              v-else-if="item.key === 'storage'"
              :active="visible && isActive('storage')"
              :prefix="storagePrefix"
              :group-of="storageGroupOf"
            />

            <SeedModelManager v-else-if="item.key === 'api-key'" embedded tab="api-key" />

            <div v-else-if="item.key === 'offline'" class="senro-settings-shell__offline-guide">
              <p>本机离线模型需桌面端宿主能力支持（模型下载 / 本机推理）。</p>
              <p>桌面端业务可经 <code>#pane-offline</code> 插槽注入本机离线模型面板；网页端仅可使用接入密钥模型。</p>
            </div>

            <p v-else class="senro-settings-shell__empty">{{ item.label }}面板待接入（#pane-{{ item.key }} 插槽）</p>
          </div>
        </template>
      </div>
    </div>
  </SeedDialog>
</template>

<style lang="scss" scoped src="./index.scss"></style>
