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

<style lang="scss" scoped>
/* 贴底导航条：全宽底栏 + 顶部分割；有 featured 时预留上凸空间 */
.senro-tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  gap: var(--size-4);
  width: 100%;
  max-width: none;
  padding: var(--size-6) var(--size-8) calc(var(--size-6) + env(safe-area-inset-bottom, var(--size-0)));
  border: none;
  border-top: var(--border-1) solid var(--border);
  border-radius: 0;
  background: var(--surface);
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.06);
  box-sizing: border-box;

  &--has-featured {
    padding-top: var(--size-20);
  }
}

.senro-tabbar__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: var(--size-4);
  flex: 1 1 0;
  min-width: 0;
  min-height: var(--size-48);
  padding: var(--size-4) var(--size-6);
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--secondary-text);
  font-family: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color var(--dur-fast) ease, transform var(--dur-fast) ease;

  &:hover {
    color: var(--primary);
  }

  &--active {
    color: var(--primary);

    .senro-tabbar__icon {
      filter: drop-shadow(0 2px 4px color-mix(in srgb, var(--primary) 35%, transparent));
    }
  }

  &:active {
    transform: scale(0.96);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

/* 中心凸起主操作：圆形渐变钮上浮 */
.senro-tabbar__item--featured {
  color: var(--secondary-text);

  .senro-tabbar__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--size-48);
    height: var(--size-48);
    margin-top: calc(var(--size-24) * -1);
    border-radius: 50%;
    background: linear-gradient(
      145deg,
      var(--primary-hover, var(--primary)) 0%,
      var(--primary) 55%,
      color-mix(in srgb, var(--primary) 70%, #00d4ff) 100%
    );
    color: #fff;
    box-shadow:
      0 6px 16px color-mix(in srgb, var(--primary) 40%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.35);
    filter: none;
  }

  &:hover {
    color: var(--main-text);

    .senro-tabbar__icon {
      filter: brightness(1.05);
    }
  }

  &:active .senro-tabbar__icon {
    transform: scale(0.96);
  }
}

.senro-tabbar__icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--wh-20);
  height: var(--wh-20);
  font-size: var(--wh-20);
  line-height: 1;
  /* 轻微投影层次（参考图示图标叠影） */
  filter: drop-shadow(1px 2px 0 color-mix(in srgb, currentColor 18%, transparent));

  svg,
  :deep(svg) {
    width: 100%;
    height: 100%;
  }
}

.senro-tabbar__item--featured .senro-tabbar__icon {
  svg,
  :deep(svg) {
    width: var(--size-24);
    height: var(--size-24);
  }
}

.senro-tabbar__label {
  font-size: var(--fs-12);
  font-weight: 500;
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
