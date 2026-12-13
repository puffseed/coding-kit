<!--
  业务说明：coding-ui · 【Link 文字链接】
  - 能力：语义色（default/primary/success/warning/danger/info）· 禁用 · 下划线开关 · 前后图标插槽
  - 交互：悬停下划线从左向右展开（参考 menu__link）；禁用不可点
  - 约定：默认渲染为 <a>；也可 href 空串时用 button 角色（无导航）

  ========== 使用示例 ==========
  <Link type="primary" href="https://example.com" target="_blank">官网</Link>
  <Link type="danger" :underline="false" disabled>不可用</Link>
  <Link type="success"><template #prefix>★</template>带图标</Link>
-->
<script setup lang="ts">
defineOptions({ name: 'Link' })

import { computed, useSlots } from 'vue'

/** 链接语义色 */
export type LinkType = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

const props = withDefaults(
  defineProps<{
    /** 语义色：default 正文色 / primary 主题 / success / warning / danger / info */
    type?: LinkType
    /** 链接地址；空串时不导航，仅作可点击文字 */
    href?: string
    /** 打开方式 */
    target?: '_self' | '_blank' | '_parent' | '_top'
    /** rel（target=_blank 时建议 noopener） */
    rel?: string
    /** 禁用 */
    disabled?: boolean
    /** 是否显示下划线轨道（悬停展开）；false = 无下划线 */
    underline?: boolean
  }>(),
  {
    type: 'default',
    href: '',
    target: '_self',
    rel: undefined,
    disabled: false,
    underline: true,
  },
)

const emit = defineEmits<{
  /** 点击（disabled 时不触发） */
  click: [event: MouseEvent]
}>()

const slots = useSlots()

const resolvedRel = computed(() => {
  if (props.rel) return props.rel
  return props.target === '_blank' ? 'noopener noreferrer' : undefined
})

function onClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  if (!props.href) event.preventDefault()
  emit('click', event)
}
</script>

<template>
  <a
    class="senro-link"
    :class="[
      `senro-link--${type}`,
      {
        'senro-link--disabled': disabled,
        'senro-link--underline': underline,
        'senro-link--has-icon': !!(slots.prefix || slots.suffix),
      },
    ]"
    :href="disabled ? undefined : href || '#'"
    :target="href && !disabled ? target : undefined"
    :rel="href && !disabled ? resolvedRel : undefined"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    @click="onClick"
  >
    <span v-if="slots.prefix" class="senro-link__icon senro-link__icon--prefix" aria-hidden="true">
      <slot name="prefix" />
    </span>
    <span class="senro-link__text"><slot /></span>
    <span v-if="slots.suffix" class="senro-link__icon senro-link__icon--suffix" aria-hidden="true">
      <slot name="suffix" />
    </span>
  </a>
</template>

<style lang="scss" scoped>
.senro-link {
  --senro-link-color: var(--title);
  --senro-link-underline: var(--title);

  display: inline-flex;
  align-items: center;
  gap: var(--size-4, 4px);
  color: var(--senro-link-color);
  line-height: var(--lh-22, 1.5);
  font-size: var(--fs-14, 14px);
  text-decoration: none;
  position: relative;
  cursor: pointer;
  transition: color var(--dur-fast, 0.2s) var(--ease-apple, ease);

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
    border-radius: var(--radius-xs, 4px);
  }

  &--primary {
    --senro-link-color: var(--primary);
    --senro-link-underline: var(--primary);
  }
  &--success {
    --senro-link-color: var(--success);
    --senro-link-underline: var(--success);
  }
  &--warning {
    --senro-link-color: var(--warning);
    --senro-link-underline: var(--warning);
  }
  &--danger {
    --senro-link-color: var(--error);
    --senro-link-underline: var(--error);
  }
  &--info {
    --senro-link-color: var(--info);
    --senro-link-underline: var(--info);
  }

  &--underline::before {
    content: '';
    width: 0;
    height: 2px;
    border-radius: 2px;
    background-color: var(--senro-link-underline);
    position: absolute;
    bottom: -0.25rem;
    left: 0;
    transition: width 0.4s var(--ease-apple, ease);
  }

  &--underline:hover:not(.senro-link--disabled)::before,
  &--underline:focus-visible:not(.senro-link--disabled)::before {
    width: 100%;
  }

  /* 保留指针事件，悬停才能露出 not-allowed；点击仍由 onClick 拦截 */
  &--disabled {
    color: var(--disabled-text);
    cursor: not-allowed;

    &:hover,
    &:focus-visible {
      color: var(--disabled-text);
      cursor: not-allowed;
    }
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 1em;
    line-height: 1;
  }

  &__text {
    min-width: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .senro-link--underline::before {
    transition: none;
  }
}
</style>
