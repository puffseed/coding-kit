<!--
  业务说明：coding-ui · 全局【统计卡片】组件（Datas · 数据看板统计指标卡）
  - 用途：后台看板 / 数据汇总区的指标卡（横向「图标 + 指标」布局：label / value / hint 三行，
    左侧指标色染色矢量图标底座），如存储管理汇总看板、运营大盘
  - 风格：顶部指标色描边 + 指标色渐染底（与权益等级卡片同源风格语言，
    但为统计语义——数值为信息主体，不染色保持可读性）
  - 外观业务接入：默认直驱主题主色族语义 Token（--primary / --primary-bg / --primary-border，
    随五特色外观自动换肤）——不使用 color-mix 派生（嵌套求值在部分引擎不可靠）；
    业务可经 accent / tint props 注入任意「CSS 色值或 Token 链」覆盖（如语义色
    var(--warning) / var(--warning-bg)）
  - 全局适用性：无业务依赖；图标 / 数值 / 提示均为插槽拔插（插槽存在时覆盖对应 prop）

  ========== 使用示例 ==========
  <SenroStatCard label="总用户" :value="3" hint="付费 1 人">                 默认主题主色
  <SenroStatCard label="总用量" :value="'313MB'" accent="var(--warning)" tint="var(--warning-bg)">   语义色覆盖
    <template #icon><svg …/></template>
  </SenroStatCard>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroStatCard' })

import { computed, useSlots } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 指标名（如「总用户」） */
    label?: string
    /** 指标值（字符串 / 数字；复杂内容用 #value 插槽） */
    value?: string | number
    /** 补充提示（如「付费 1 人」；复杂内容用 #hint 插槽） */
    hint?: string
    /** 指标色（CSS 色值或 Token 链；驱动顶部描边 / 图标色；缺省主题主色 --primary） */
    accent?: string
    /** 染色底（CSS 色值或 Token 链；驱动渐染底 / 图标底座；缺省主题主色底 --primary-bg） */
    tint?: string
    /** 无障碍标签（缺省读 label） */
    ariaLabel?: string
  }>(),
  {
    label: '',
    value: '',
    hint: '',
    accent: '',
    tint: '',
    ariaLabel: '',
  },
)

const slots = useSlots()

/** 指标色 / 染色底注入（值为普通 Token 链，属性处 var 引用单层求值——全引擎可靠） */
const cardStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.accent) style['--stat-accent'] = props.accent
  if (props.tint) style['--stat-tint'] = props.tint
  return style
})

const resolvedAriaLabel = computed(() => props.ariaLabel || props.label || '统计指标')
</script>

<template>
  <div class="senro-stat-card" :style="cardStyle" :aria-label="resolvedAriaLabel">
    <span v-if="slots.icon" class="senro-stat-card__icon" aria-hidden="true">
      <slot name="icon" />
    </span>
    <div class="senro-stat-card__main">
      <p v-if="label || slots.label" class="senro-stat-card__label">
        <slot name="label">{{ label }}</slot>
      </p>
      <p class="senro-stat-card__value">
        <slot name="value">{{ value }}</slot>
      </p>
      <p v-if="hint || slots.hint" class="senro-stat-card__hint">
        <slot name="hint">{{ hint }}</slot>
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-stat-card {
  /* 指标色族：默认直驱主题主色 Token（外观换肤联动）；业务经 accent / tint props 注入覆盖 */
  --stat-accent: var(--primary);
  --stat-tint: var(--primary-bg, var(--fill));

  display: flex;
  align-items: flex-start;
  gap: var(--size-10);
  padding: var(--size-14);
  border: var(--border-1) solid var(--primary-border, var(--border));
  border-top: 2px solid var(--stat-accent);
  border-radius: var(--radius-lg);
  /* 渐染底对齐权益卡片：染色底 0% 处最浓 → 55% 处回落表面色 */
  background: linear-gradient(180deg, var(--stat-tint) 0%, var(--surface) 55%);

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: var(--radius-md);
    background: var(--stat-tint);
    color: var(--stat-accent);

    :deep(svg),
    svg {
      display: block;
      width: var(--size-20);
      height: var(--size-20);
    }

    :deep(.iconfont) {
      font-size: var(--size-18, 18px);
      line-height: 1;
    }
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__label {
    margin: 0 0 var(--size-4);
    color: var(--secondary-text);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }

  &__value {
    margin: 0;
    color: var(--title);
    font-size: var(--fs-20, var(--fs-20));
    line-height: var(--lh-28);
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__hint {
    margin: var(--size-2) 0 0;
    color: var(--secondary-text);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }
}
</style>
