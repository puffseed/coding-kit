<!--
  业务说明：coding-ui · 布局套件【PageHeader】页头 / 页眉（高度 56px；形态对齐 LocalOrator AppHeader）
  - 左侧品牌区（默认显示）：Logo 精美动效（mode=fancy）+ 可选版本徽标（version，点击派发 version-click 由业务接管）
  - 中部导航菜单（可选显示）：NavMenu 顶部导航（pill 胶囊 / underline）；navItems 非空才渲染
  - 右侧动作区：主 CTA 按钮（action-label，如「开始体验」，@action 业务接管）+ #actions 自定义功能小图标插槽（设置 / 使用指南等）+ 外观主题入口（Appearances 弹窗，默认显示）
  - sticky 吸顶：top:0 + 层级 100（页头导航页常见形态）；plain 素净态去底色描边阴影

  ========== 使用示例 ==========
  <SeedPageHeader sticky brand="CODING-KIT" version="0.4.14" :nav-items="nav" :nav-active="active" action-label="开始体验" @action="onAction" />
  <SeedPageHeader brand="CODING-KIT" :show-appearance="false">
    <template #actions>…自定义小图标…</template>
  </SeedPageHeader>
-->
<script lang="ts">
export type { NavMenuItem } from '../../Navigations/NavMenu/types'
</script>

<script setup lang="ts">
import { ref } from 'vue'
import SeedLogo from '../../Basics/Logo/index.vue'
import SeedNavMenu from '../../Navigations/NavMenu/index.vue'
import SeedButton from '../../Basics/Button/index.vue'
import SeedAppearanceThemeDialog from '../../Others/Appearances/AppearanceThemeDialog.vue'
import type { NavMenuItem } from '../../Navigations/NavMenu/types'

defineOptions({ name: 'SeedPageHeader' })

const props = withDefaults(
  defineProps<{
    /** 品牌文字（Logo 组件） */
    brand?: string
    /** 徽标来源：default 内置 favicon（默认）/ svg / png / icon */
    logoType?: 'default' | 'svg' | 'png' | 'icon'
    /** 徽标资源地址（logoType=svg / png） */
    src?: string
    /** 阿里图标类名（logoType=icon） */
    icon?: string
    /** 徽标边长（px） */
    size?: number
    /** 版本徽标文案（如「0.4.14」；缺省不显示） */
    version?: string
    /** 中部顶部导航项（可选显示；非空才渲染导航） */
    navItems?: NavMenuItem[]
    /** 当前激活导航 key */
    navActive?: string
    /** 顶部导航样式：pill 胶囊（默认）/ underline */
    navShape?: 'pill' | 'underline'
    /** 右侧主 CTA 按钮文案（如「开始体验」；缺省不显示） */
    actionLabel?: string
    /** 是否显示外观主题入口 */
    showAppearance?: boolean
    /** 吸顶（position: sticky; top: 0） */
    sticky?: boolean
    /** plain 素净态：去底色 / 描边 / 阴影（嵌入业务自己的容器） */
    plain?: boolean
  }>(),
  {
    brand: '普菲森德',
    logoType: 'default',
    src: '',
    icon: '',
    size: 24,
    version: '',
    navItems: () => [],
    navActive: '',
    navShape: 'pill',
    actionLabel: '',
    showAppearance: true,
    sticky: false,
    plain: false,
  },
)

/** brand-click 点击品牌区 · version-click 点击版本徽标 · nav-select 选中导航 · action 点击主 CTA */
const emit = defineEmits(['brand-click', 'version-click', 'nav-select', 'action'])

const appearanceVisible = ref(false)
</script>

<template>
  <header
    class="senro-page-header"
    :class="{
      'senro-page-header--plain': plain,
      'senro-page-header--sticky': sticky && !plain,
      'senro-page-header--no-nav': !navItems.length,
    }"
  >
    <div class="senro-page-header__brand" role="button" tabindex="0" @click="emit('brand-click')" @keydown.enter="emit('brand-click')">
      <SeedLogo mode="fancy" :text="brand" :logo-type="logoType" :src="src" :icon="icon" :size="size" />
      <button
        v-if="version"
        type="button"
        class="senro-page-header__version"
        :aria-label="`当前版本 v${version}`"
        @click.stop="emit('version-click')"
      >
        v{{ version }}
      </button>
    </div>

    <nav v-if="navItems.length" class="senro-page-header__nav" aria-label="主导航">
      <SeedNavMenu
        variant="top"
        :top-shape="navShape"
        :items="navItems"
        :active="navActive"
        @select="(item) => emit('nav-select', item.key)"
      />
    </nav>

    <div class="senro-page-header__actions">
      <!-- 主 CTA（如「开始体验」） -->
      <SeedButton
        v-if="actionLabel"
        type="primary"
        variant="pearl"
        size="small"
        @click="emit('action')"
      >
        {{ actionLabel }}
      </SeedButton>

      <!-- 自定义功能小图标（设置 / 使用指南等） -->
      <slot name="actions" />

      <!-- 外观主题入口（Appearances） -->
      <button
        v-if="showAppearance"
        type="button"
        class="senro-page-header__icon"
        aria-label="外观主题"
        @click="appearanceVisible = true"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
          <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
      </button>
    </div>

    <SeedAppearanceThemeDialog v-model="appearanceVisible" />
  </header>
</template>

<style lang="scss" scoped src="./index.scss"></style>
