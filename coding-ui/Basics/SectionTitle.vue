<!--
  业务说明：coding-ui · 章节标题
  - 划分：
    · 一级章节（字号统一 20px）
      - 左侧：fade（中下遮挡渐隐，mask 自中线向下淡出）
      - 居中：ears（双耳）/ underline（居中横线 + 副标题在线下）
    · 二级章节（字号统一 16px）
      - 左侧：bar（默认，左侧竖线）
  - spacing：默认 true 带块级底边距；行内场景传 false

  ========== 使用示例 ==========
  <SectionTitle title="基本信息" />
  <SectionTitle title="B端表单设计" type="fade" />
  <SectionTitle title="软件技能" type="ears" />
  <SectionTitle title="应用特性" type="underline" subtitle="开箱即用…" />
-->
<script setup lang="ts">
defineOptions({ name: 'SectionTitle' })

/**
 * 类型：
 * - 一级：fade（左）/ ears（中）/ underline（中）
 * - 二级：bar（左，默认）
 */
export type SectionTitleType = 'bar' | 'fade' | 'ears' | 'underline'

withDefaults(
  defineProps<{
    /** 标题文案 */
    title: string
    /** 类型：缺省 bar（二级左侧） */
    type?: SectionTitleType
    /** 副标题（underline 在横线下方；其余形态在标题旁） */
    subtitle?: string
    /** 是否启用块级底边距（行内使用时传 false） */
    spacing?: boolean
  }>(),
  {
    type: 'bar',
    spacing: true,
  },
)
</script>

<template>
  <div
    class="senro-section-title"
    :class="[
      type !== 'bar' ? `senro-section-title--${type}` : '',
      { 'senro-section-title--spaced': spacing },
    ]"
  >
    <template v-if="type === 'ears'">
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

    <template v-else-if="type === 'underline'">
      <span class="senro-section-title__text">{{ title }}</span>
      <span class="senro-section-title__rule" aria-hidden="true" />
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
    </template>

    <template v-else-if="type === 'fade'">
      <span class="senro-section-title__text">{{ title }}</span>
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

  /* 二级默认字阶；一级由 --fade / --ears / --underline 覆盖为 20px */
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

  /* ===== 二级 · bar · 左侧竖线 · 16px ===== */
  &__bar {
    flex-shrink: 0;
    width: 3px;
    height: var(--size-16);
    border-radius: 2px 0 0 2px;
    background: var(--primary);
  }

  /* ===== 一级共用字阶 20px ===== */
  &--fade,
  &--ears,
  &--underline {
    .senro-section-title__text {
      font-size: var(--fs-20);
      line-height: var(--lh-28);
    }
  }

  /* ===== 一级 · fade · 左侧 · 中下渐隐 ===== */
  &--fade {
    .senro-section-title__text {
      font-weight: 700;
      mask-image: linear-gradient(to bottom, #000 48%, transparent);
      -webkit-mask-image: linear-gradient(to bottom, #000 48%, transparent);
    }
  }

  /* ===== 一级 · ears · 居中双耳 ===== */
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

  /* ===== 一级 · underline · 居中横线 ===== */
  &--underline {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--size-8);
    text-align: center;

    .senro-section-title__text {
      padding-bottom: var(--size-2);
    }

    .senro-section-title__subtitle {
      margin-top: calc(var(--size-4) * -1);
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
