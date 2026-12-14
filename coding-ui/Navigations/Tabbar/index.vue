<!--
  业务说明：coding-ui · 全局【底部标签栏】组件（Tabbar）
  - 形态：贴底导航条（参考常见移动端 Tab：图标上 / 文案下；选中主色）
  - 突出项 featured：中间凸起圆形主操作（参考扫码 / 二维码中心钮）
  - 受控：选中经 change 交业务；桌面端（≥1025px）默认隐藏
  - 图标：item.icon 或 #icon 作用域插槽

  ========== 使用示例 ==========
  <Tabbar :items="items" :active-key="activeKey" @change="handleChange" />
  <Tabbar :items="[
    { key: 'home', label: '首页' },
    { key: 'scan', label: '二维码', featured: true },
    { key: 'me', label: '我的' },
  ]" />
-->
<script setup lang="ts">
defineOptions({ name: 'Tabbar' })

export interface TabbarItem {
  /** 唯一标识（同时用于选中态匹配） */
  key: string
  /** 标签文字（可空：仅图标） */
  label?: string
  /** iconfont 图标类名（可选；与 #icon 插槽二选一） */
  icon?: string
  /** 中心凸起主操作（圆形主色钮） */
  featured?: boolean
}

const props = withDefaults(
  defineProps<{
    /** 标签项列表 */
    items: TabbarItem[]
    /** 当前选中项 key（为空则无选中高亮） */
    activeKey?: string
    /** 浮层 z-index（默认 95：高于封面幕布 90，低于页头 100 与弹窗 1000） */
    zIndex?: number
  }>(),
  {
    activeKey: '',
    zIndex: 95,
  },
)

const emit = defineEmits<{
  /** 点击标签项（含当前选中项，业务据此决定跳转或回顶） */
  change: [item: TabbarItem]
}>()

function handleSelect(item: TabbarItem) {
  emit('change', item)
}

/** 选中态匹配 */
function isActive(item: TabbarItem) {
  return item.key === props.activeKey
}
</script>

<template>
  <nav
    class="senro-tabbar"
    :class="{ 'senro-tabbar--has-featured': items.some((i) => i.featured) }"
    :style="{ zIndex }"
    aria-label="底部导航"
  >
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="senro-tabbar__item"
      :class="{
        'senro-tabbar__item--active': isActive(item) && !item.featured,
        'senro-tabbar__item--featured': item.featured,
      }"
      :aria-current="isActive(item) ? 'page' : undefined"
      :aria-label="item.label || item.key"
      @click="handleSelect(item)"
    >
      <span class="senro-tabbar__icon" aria-hidden="true">
        <slot name="icon" :item="item">
          <i v-if="item.icon" class="iconfont" :class="item.icon" />
        </slot>
      </span>
      <span v-if="item.label" class="senro-tabbar__label">{{ item.label }}</span>
    </button>
  </nav>
</template>

<style lang="scss" scoped src="./index.scss"></style>
