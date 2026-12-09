<!-- 业务说明：面包屑（模块名称 / 菜单名称）——页头 Logo 后的层级指示
     - 基本形态：「模块名称 / 菜单名称」（菜单名加粗强调）；无 current 时仅显示模块名
     - divided（前置竖线）：品牌名（site_logo_name）有值时由调用方传入 true，
       在面包屑与 Logo 区之间渲染竖线分隔；无值不显示竖线
     - 默认插槽：menu 名之后追加内容（如面板说明 ⓘ 图标、扩展控件） -->
<script setup lang="ts">
defineOptions({ name: 'SenroBreadcrumb' })

const props = defineProps<{
  /** 模块名称（如「后台管理」） */
  module: string
  /** 菜单名称（如「概览」）；缺省仅显示模块名 */
  current?: string
  /** 前置竖线分隔（品牌名有值时传入） */
  divided?: boolean
}>()
</script>

<template>
  <span class="senro-breadcrumb" :class="{ 'senro-breadcrumb--divided': props.divided }">
    <span class="senro-breadcrumb__module">{{ props.module }}</span>
    <template v-if="props.current">
      <span class="senro-breadcrumb__divider" aria-hidden="true">/</span>
      <strong class="senro-breadcrumb__current">{{ props.current }}</strong>
    </template>
    <slot />
  </span>
</template>

<style lang="scss" scoped>
.senro-breadcrumb {
  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  min-width: 0;
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  letter-spacing: 0.04em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &--divided {
    padding-left: var(--size-12);
    border-left: var(--border-1) solid var(--separator);
  }

  &__current {
    color: var(--main-text);
    font-weight: 700;
  }
}
</style>
