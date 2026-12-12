<!--
  业务说明：coding-ui · 区块标题
  - 形态仅三态（variant）：
    · bar（默认）：左侧竖线 · 16px
    · ears：双耳居中 · 16px
    · underline：居中横线 + 副标题在线下 · 20px
  - spacing：默认 true 带块级底边距；行内场景传 false

  ========== 使用示例 ==========
  <SectionTitle title="基本信息" />
  <SectionTitle title="软件技能" variant="ears" />
  <SectionTitle title="应用特性" variant="underline" subtitle="开箱即用…" />
-->
<script setup lang="ts">
defineOptions({ name: 'SectionTitle' })

/** 形态：bar 竖线（默认）/ ears 双耳 / underline 居中横线 */
export type SectionTitleVariant = 'bar' | 'ears' | 'underline'

withDefaults(
  defineProps<{
    /** 标题文案 */
    title: string
    /** 形态：缺省 bar */
    variant?: SectionTitleVariant
    /** 副标题（underline 展示在横线下方；其余形态展示在标题旁） */
    subtitle?: string
    /** 是否启用块级底边距（行内使用时传 false） */
    spacing?: boolean
  }>(),
  {
    variant: 'bar',
    spacing: true,
  },
)
</script>

<template>
  <div
    class="senro-section-title"
    :class="[`senro-section-title--${variant}`, { 'senro-section-title--spaced': spacing }]"
  >
    <template v-if="variant === 'ears'">
      <span class="senro-section-title__ear senro-section-title__ear--left" aria-hidden="true">
        <span class="senro-section-title__ear-line" />
        <span class="senro-section-title__ear-jewel" />
      </span>
      <span class="senro-section-title__text">{{ title }}</span>
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
      <span class="senro-section-title__ear senro-section-title__ear--right" aria-hidden="true">
        <span class="senro-section-title__ear-jewel" />
        <span class="senro-section-title__ear-line" />
      </span>
    </template>

    <template v-else-if="variant === 'underline'">
      <span class="senro-section-title__text">{{ title }}</span>
      <span class="senro-section-title__rule" aria-hidden="true" />
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
    </template>

    <template v-else>
      <span class="senro-section-title__bar" aria-hidden="true" />
      <span class="senro-section-title__text">{{ title }}</span>
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.senro-section-title {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  min-width: 0;

  &--spaced {
    margin-bottom: var(--size-12);
  }

  &__text {
    font-size: var(--fs-16);
    font-weight: 600;
    line-height: var(--lh-24);
    letter-spacing: -0.01em;
    color: var(--title);
  }

  &__subtitle {
    font-size: var(--fs-12);
    font-weight: 400;
    line-height: var(--lh-20);
    color: var(--secondary-text);
  }

  /* ===== bar · 左侧竖线 · 16px ===== */
  &__bar {
    flex-shrink: 0;
    width: 3px;
    height: var(--size-16);
    border-radius: 2px 0 0 2px;
    background: var(--primary);
  }

  /* ===== ears · 双耳居中 · 16px ===== */
  &--ears {
    justify-content: center;
    gap: var(--size-12);
  }

  &__ear {
    display: inline-flex;
    align-items: center;
    gap: var(--size-6);
    flex-shrink: 0;
  }

  &__ear-line {
    display: block;
    width: 28px;
    height: 2px;
    border-radius: var(--radius-pill);
    background: linear-gradient(90deg, var(--primary-border) 0%, var(--primary) 100%);

    .senro-section-title__ear--right & {
      background: linear-gradient(90deg, var(--primary) 0%, var(--primary-border) 100%);
    }
  }

  &__ear-jewel {
    display: block;
    width: var(--size-6);
    height: var(--size-6);
    background: var(--primary);
    transform: rotate(45deg);
    flex-shrink: 0;
  }

  /* ===== underline · 居中横线 · 20px ===== */
  &--underline {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--size-8);
    text-align: center;

    .senro-section-title__text {
      font-size: var(--fs-20);
      line-height: var(--lh-28);
      padding-bottom: var(--size-2);
    }

    .senro-section-title__subtitle {
      margin-top: calc(var(--size-8) * -1);
      font-size: var(--fs-14);
      line-height: var(--lh-22);
    }
  }

  &__rule {
    flex-shrink: 0;
    width: var(--size-36);
    height: 3px;
    border-radius: 2px;
    background: linear-gradient(90deg, var(--primary), var(--accent));
  }
}
</style>
