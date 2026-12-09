<!--
  业务说明：coding-ui · 全局【侧栏菜单】组件（Navigations · 可收起侧栏外壳）
  - 用途：个人中心 / 后台管理等二级侧栏容器（标题 + 收起切换 + 菜单内容插槽）
  - 状态：默认展开；v-model:collapsed 切换收起态（56px 图标栏语义）——
    外壳负责头部（标题隐藏）与布局收敛，菜单项经默认插槽接入
    （推荐搭配 SenroNavMenu：其 collapsed 属性承接图标栏形态与 1:1 图标命中盒）
  - 全局适用性：宽度由业务容器决定（组件 width:100%），无业务依赖；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroSidebarMenu v-model:collapsed="collapsed" title="个人中心">
    <SenroNavMenu :groups="groups" :active="active" :collapsed="collapsed" @select="onSelect" />
  </SenroSidebarMenu>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroSidebarMenu' })

import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 侧栏标题（展开态显示于头部左侧；收起态隐藏） */
    title?: string
    /** 是否提供内置收起切换（false 时由业务经 #footer / #header-actions 插槽自控） */
    collapsible?: boolean
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    title: '',
    collapsible: true,
    ariaLabel: '',
  },
)

/** 收起态（v-model:collapsed；默认展开）——模型须显式命名 collapsed，
 *  与父组件 v-model:collapsed 绑定对接（缺省名会落到 modelValue 导致父子状态脱钩） */
const collapsed = defineModel<boolean>('collapsed', { default: false })

function toggle() {
  collapsed.value = !collapsed.value
}

const resolvedAriaLabel = computed(() => props.ariaLabel || props.title || '侧栏菜单')
</script>

<template>
  <aside
    class="senro-sidebar-menu"
    :class="{ 'senro-sidebar-menu--collapsed': collapsed }"
    :aria-label="resolvedAriaLabel"
  >
    <header class="senro-sidebar-menu__head">
      <span v-if="title && !collapsed" class="senro-sidebar-menu__title">{{ title }}</span>
      <span v-else class="senro-sidebar-menu__title-spacer" aria-hidden="true" />
      <!-- 收起切换（内置叉形/折叠箭头；collapsed 时箭头指向展开方向） -->
      <button
        v-if="collapsible"
        type="button"
        class="senro-sidebar-menu__toggle"
        :aria-label="collapsed ? '展开侧栏' : '收起侧栏'"
        :aria-expanded="!collapsed"
        @click="toggle"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <!-- 侧栏竖线 + 方向箭头：收起态箭头朝右（点击展开）/ 展开态箭头朝左（点击收起） -->
          <template v-if="collapsed">
            <path d="M4 5v14" />
            <path d="m12 8 4 4-4 4" />
          </template>
          <template v-else>
            <path d="M4 5v14" />
            <path d="m16 8-4 4 4 4" />
          </template>
        </svg>
      </button>
      <slot name="header-actions" />
    </header>
    <div class="senro-sidebar-menu__body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="senro-sidebar-menu__foot">
      <slot name="footer" />
    </footer>
  </aside>
</template>

<style lang="scss" scoped>
.senro-sidebar-menu {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  padding: var(--size-8);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);

  /* 收起态：56px 图标栏（与后台侧栏同口径）——左右内边距精确收敛为 12px − 1px，
     内容宽 = 56 − 2(边框) − 22 = 32px：切换钮 / 菜单项（32×32 命中块）天然占满即严格 1:1 居中，
     不依赖 align / justify 对齐推导 */
  &--collapsed {
    align-items: center;
    padding: var(--size-8) calc(var(--size-12) - 1px);
  }
}

.senro-sidebar-menu__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--size-8);
  width: 100%;
  min-height: var(--size-32);
  padding: 0 var(--size-4) var(--size-8);
}

.senro-sidebar-menu__title {
  flex: 1;
  min-width: 0;
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.senro-sidebar-menu__title-spacer {
  flex: 1;
}

/* 收起切换（32×32 命中方盒，与菜单项激活块同口径；collapsed 态整行居中） */
.senro-sidebar-menu__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-32);
  height: var(--size-32);
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--secondary-text);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  svg {
    display: block;
    width: var(--size-16);
    height: var(--size-16);
  }

  &:hover {
    background: var(--fill);
    color: var(--title);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--border-1);
  }
}

.senro-sidebar-menu--collapsed .senro-sidebar-menu__head {
  justify-content: center;
  padding: 0 0 var(--size-8);
}

/* 收起态标题隐藏，其弹性占位符一并隐藏——否则把切换钮推向右缘，图标列无法水平居中 */
.senro-sidebar-menu--collapsed .senro-sidebar-menu__title-spacer {
  display: none;
}

.senro-sidebar-menu__body {
  flex: 1;
  min-width: 0;
  width: 100%;
}

.senro-sidebar-menu__foot {
  flex-shrink: 0;
  width: 100%;
  margin-top: var(--size-8);
  padding-top: var(--size-8);
  border-top: var(--border-1) solid var(--separator);
}

.senro-sidebar-menu--collapsed .senro-sidebar-menu__foot {
  display: flex;
  justify-content: center;
}
</style>
