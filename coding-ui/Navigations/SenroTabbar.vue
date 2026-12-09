<!--
  业务说明：coding-ui · 全局【底部标签栏】组件（Tabbar）
  - 移动端 / 平板端底部导航条：胶囊形玻璃 Dock（高斯模糊 + 高饱和 + 内透高光），
    图标在上、文字在下，均分撑满条宽，桌面端（≥1025px）自动隐藏
  - 受控组件：不内置路由跳转，选中项经 change 事件交由业务接管（已在当前页时业务可自行回顶）
  - 定位 fixed 底部居中，zIndex 可调（需高于封面幕布 90 时业务自行传入）
  - 图标：默认渲染 item.icon（iconfont 类名），可用 #icon 作用域插槽自定义（内联 SVG 等）

  ========== 使用示例 ==========
  <SenroTabbar :items="items" :active-key="activeKey" :z-index="95" @change="handleChange">
    <template #icon="{ item }">
      <ModuleIcon :module="item.key" />
    </template>
  </SenroTabbar>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroTabbar' })

export interface SenroTabbarItem {
  /** 唯一标识（同时用于选中态匹配） */
  key: string
  /** 标签文字 */
  label: string
  /** iconfont 图标类名（可选；与 #icon 插槽二选一） */
  icon?: string
}

const props = withDefaults(
  defineProps<{
    /** 标签项列表 */
    items: SenroTabbarItem[]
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
  change: [item: SenroTabbarItem]
}>()

function handleSelect(item: SenroTabbarItem) {
  emit('change', item)
}

/** 选中态匹配 */
function isActive(item: SenroTabbarItem) {
  return item.key === props.activeKey
}
</script>

<template>
  <nav class="senro-tabbar" :style="{ zIndex }" aria-label="底部导航">
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="senro-tabbar__item"
      :class="{ 'senro-tabbar__item--active': isActive(item) }"
      :aria-current="isActive(item) ? 'page' : undefined"
      @click="handleSelect(item)"
    >
      <span class="senro-tabbar__icon">
        <slot name="icon" :item="item">
          <i v-if="item.icon" class="iconfont" :class="item.icon" aria-hidden="true" />
        </slot>
      </span>
      <span class="senro-tabbar__label">{{ item.label }}</span>
    </button>
  </nav>
</template>

<style lang="scss" scoped>
/* 玻璃胶囊 Dock：全宽贴边（留 20px 边距）+ 上限 520px，圆胶囊 + 高斯模糊高饱和 */
.senro-tabbar {
  position: fixed;
  left: 50%;
  bottom: calc(var(--size-12) + env(safe-area-inset-bottom, var(--size-0)));
  transform: translateX(-50%);
  display: flex;
  justify-content: center;
  gap: var(--size-8);
  width: calc(100% - var(--size-20));
  max-width: var(--layout-tabbar);
  padding: var(--size-8);
  border: var(--border-1) solid var(--glass-border);
  border-radius: var(--radius-pill);
  background: var(--glass-bg-strong);
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)) contrast(1.6);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)) contrast(1.6);
  box-shadow: var(--shadow-md);

  /* 内透高光层：双侧内阴影模拟玻璃厚度，不拦截点击 */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow:
      inset 2px 2px 5px -2px rgba(255, 255, 255, 0.4),
      inset -2px -2px 5px 2px rgba(255, 255, 255, 0.4),
      inset 0 -2px 0 rgba(255, 255, 255, 0.2);
    pointer-events: none;
  }
}

/* 标签项：均分撑满（flex:1），胶囊态，弹性悬停 + 按压回弹 */
.senro-tabbar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-4);
  flex: 1 1 0;
  min-width: 0;
  padding: var(--size-10) var(--size-6);
  border: none;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--secondary-text);
  font-family: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 0.18s var(--ease-apple),
    color 0.18s var(--ease-apple),
    transform 0.18s var(--ease-apple),
    box-shadow 0.3s ease-in-out;

  &:hover {
    background: var(--hover);
    color: var(--primary);
    box-shadow:
      inset 2px 2px 5px -2px rgba(255, 255, 255, 0.4),
      inset -2px -1px 5px 0 rgba(255, 255, 255, 0.4),
      inset 0 -2px 0 rgba(255, 255, 255, 0.2);
  }

  &--active {
    background: var(--primary-bg);
    color: var(--primary);
  }

  /* 按压反馈：轻微回缩，与玻璃 Dock 的弹性手感呼应 */
  &:active {
    transform: scale(0.96);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-tabbar__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--wh-20);
  height: var(--wh-20);
  font-size: var(--wh-20);
  line-height: 1;

  svg {
    width: 100%;
    height: 100%;
  }
}

.senro-tabbar__label {
  font-size: var(--fs-12);
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

/* 桌面端隐藏：板块导航由页头「快捷切换」承担 */
@media (min-width: 1025px) {
  .senro-tabbar {
    display: none;
  }
}
</style>
