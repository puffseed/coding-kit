<!--
  业务说明：全局【标题】组件（coding-ui · 已融合原 components/Title.vue 全部形态）
  - level="1"：一级标题 24px · 默认纯文字（配合 align="center" 居中）；variant="line" 居左斜体 + 底部主题色短横线
  - level="2"：面板级标题 20px · 默认纯文字；variant="bar" 加左侧竖线
  - level="3"（默认）：区块标题 16px · variant：bar（左侧竖线，默认）/ accent（双圆角装饰横条）/ icon（图标）/ ears（双耳居中）/ plain
  - level="4"：子项标题 14px · 左侧双圆点装饰（固定形态，不适用 variant）
  - accent / icon 变体支持 titleEn / index 右侧元信息；其余变体支持 subtitle 副标题
  - spacing：默认 true（沿用原 Title 的块级间距节奏）；置于 flex 头部行内时传 false 关闭外边距
  - barColor：覆盖竖线颜色（variant="bar" 时生效）

  ========== 使用示例 ==========
  <SenroSectionTitle title="基本信息" />                                    // L3 · 左竖线（默认）
  <SenroSectionTitle title="项目介绍" level="1" align="center" />           // L1 · 居中大标题
  <SenroSectionTitle title="缘分匹配" level="1" variant="line" />           // L1 · 斜体 + 底部短线
  <SenroSectionTitle title="软件技能" variant="ears" />                     // L3 · 双耳居中
  <SenroSectionTitle title="掌握技能" variant="accent" title-en="SKILLS" :index="1" />
  <SenroSectionTitle title="基本信息" variant="icon" icon="👤" />
  <SenroSectionTitle title="亚马逊" level="4" />
  <SenroSectionTitle title="换算结果" :spacing="false" />                   // flex 头部行内：关闭外边距
-->
<script setup lang="ts">
defineOptions({ name: 'SenroSectionTitle' })

import { computed } from 'vue'

export type SectionTitleAlign = 'left' | 'center'
export type SectionTitleLevel = '1' | '2' | '3' | '4'
export type SectionTitleVariant = 'plain' | 'bar' | 'accent' | 'icon' | 'line' | 'ears'

const props = withDefaults(
  defineProps<{
    /** 标题文案 */
    title: string
    /** 标题层级：1 一级（24px）/ 2 面板级（20px）/ 3 区块级（16px，默认）/ 4 子项级（14px 双圆点） */
    level?: SectionTitleLevel
    /** 形态变体：缺省时 L1/L2 为 plain、L3 为 bar、L4 固定双圆点 */
    variant?: SectionTitleVariant
    /** 副标题（可选，展示在标题右侧） */
    subtitle?: string
    /** 对齐方式 */
    align?: SectionTitleAlign
    /** 竖线颜色（默认主题色，传入则覆盖；variant="bar" 时生效） */
    barColor?: string
    /** 左侧图标，icon 变体使用 */
    icon?: string
    /** 英文标题，accent / icon 变体展示在右侧 */
    titleEn?: string
    /** 模块序号，accent / icon 变体展示在右侧（如 1 → 01） */
    index?: number
    /** 是否启用块级外边距（flex 头部行内使用时传 false） */
    spacing?: boolean
  }>(),
  {
    level: '3' as SectionTitleLevel,
    align: 'left' as SectionTitleAlign,
    spacing: true,
  },
)

const formattedIndex = computed(() => {
  if (props.index == null) return ''
  return String(props.index).padStart(2, '0')
})

/** 实际生效的形态变体（L4 固定双圆点，不参与 variant） */
const effectiveVariant = computed<SectionTitleVariant>(() => {
  if (props.level === '4') return 'plain'
  if (props.variant) return props.variant
  return props.level === '1' || props.level === '2' ? 'plain' : 'bar'
})
</script>

<template>
  <div
    class="senro-section-title"
    :class="[
      `senro-section-title--${level}`,
      `senro-section-title--${align}`,
      `senro-section-title--${effectiveVariant}`,
      { 'senro-section-title--spaced': spacing },
    ]"
  >
    <!-- L4 · 双圆点 + 14px 文案 -->
    <template v-if="level === '4'">
      <span class="senro-section-title__dots" aria-hidden="true">
        <span class="senro-section-title__dot senro-section-title__dot--back" />
        <span class="senro-section-title__dot senro-section-title__dot--front" />
      </span>
      <span class="senro-section-title__text">{{ title }}</span>
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
    </template>

    <!-- L1 · 大标题（plain 纯文字 / line 底部短线，由 CSS 分支控制） -->
    <template v-else-if="level === '1'">
      <span class="senro-section-title__text">{{ title }}</span>
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
    </template>

    <!-- accent · 文字叠长圆角横条 + 右侧短横条，右侧元信息 -->
    <template v-else-if="effectiveVariant === 'accent'">
      <span class="senro-section-title__accent-wrap">
        <span class="senro-section-title__text">{{ title }}</span>
        <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
        <span class="senro-section-title__deco-bar senro-section-title__deco-bar--long" aria-hidden="true" />
        <span class="senro-section-title__deco-bar senro-section-title__deco-bar--short" aria-hidden="true" />
      </span>
      <span v-if="titleEn || index != null" class="senro-section-title__meta">
        <span v-if="titleEn" class="senro-section-title__en">{{ titleEn }}</span>
        <span v-if="index != null" class="senro-section-title__index">{{ formattedIndex }}</span>
      </span>
    </template>

    <!-- icon · 左侧图标 + 标题 -->
    <template v-else-if="effectiveVariant === 'icon'">
      <span class="senro-section-title__icon" aria-hidden="true">{{ icon }}</span>
      <span class="senro-section-title__text">{{ title }}</span>
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
      <span v-if="titleEn || index != null" class="senro-section-title__meta">
        <span v-if="titleEn" class="senro-section-title__en">{{ titleEn }}</span>
        <span v-if="index != null" class="senro-section-title__index">{{ formattedIndex }}</span>
      </span>
    </template>

    <!-- ears · 双耳居中：左耳 + 标题 + 右耳 -->
    <template v-else-if="effectiveVariant === 'ears'">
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

    <!-- bar · 左侧竖线 + 标题 -->
    <template v-else-if="effectiveVariant === 'bar'">
      <span
        class="senro-section-title__bar"
        :style="barColor ? { background: barColor } : undefined"
        aria-hidden="true"
      />
      <span class="senro-section-title__text">{{ title }}</span>
      <span v-if="subtitle" class="senro-section-title__subtitle">{{ subtitle }}</span>
    </template>

    <!-- plain · 纯文字 -->
    <template v-else>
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

  &--center {
    justify-content: center;
  }

  /* ===== 块级间距节奏（spacing 开启时）：沿用原 Title 的外边距 ===== */
  &--spaced {
    &.senro-section-title--3,
    &.senro-section-title--4 {
      margin-bottom: var(--size-12);
    }

    &.senro-section-title--1 {
      margin-bottom: var(--size-48);
    }
  }

  /* ===== 文本基线：16px 区块标题 ===== */
  &__text {
    position: relative;
    z-index: 1;
    font-size: var(--fs-16);
    font-weight: 600;
    line-height: var(--lh-24);
    letter-spacing: -0.01em;
    color: var(--title);
  }

  /* ===== L1 · 一级标题：24px；line 变体：居左斜体 + 底部主题色胶囊短线 ===== */
  &--1 {
    .senro-section-title__text {
      font-size: var(--fs-24);
      line-height: var(--lh-32);
      /* Apple 排版：大字号收紧字距 */
      letter-spacing: -0.015em;
    }

    &.senro-section-title--line {
      flex-direction: column;
      align-items: flex-start;

      .senro-section-title__text {
        font-style: italic;
        letter-spacing: 0.02em;
        text-align: left;
      }

      &::after {
        content: '';
        display: block;
        width: var(--size-36);
        height: var(--size-4);
        margin-top: var(--size-8);
        border-radius: var(--radius-pill);
        background: linear-gradient(
          90deg,
          var(--primary) 0%,
          var(--primary-hover) 100%
        );
      }
    }
  }

  /* ===== L2 · 面板级标题：20px ===== */
  &--2 .senro-section-title__text {
    font-size: var(--fs-20);
    line-height: var(--lh-28);
  }

  /* ===== L4 · 子项标题：14px 主题色 ===== */
  &--4 .senro-section-title__text {
    font-size: var(--fs-14);
    line-height: var(--lh-22);
    color: var(--primary);
  }

  /* ===== bar · 左侧竖线 ===== */
  &__bar {
    flex-shrink: 0;
    width: 3px;
    height: var(--size-16);
    border-radius: 2px 0 0 2px;
    background: var(--primary);
  }

  /* ===== subtitle · 副标题 ===== */
  &__subtitle {
    font-size: var(--fs-12);
    font-weight: 400;
    line-height: var(--lh-20);
    color: var(--secondary-text);
  }

  /* ===== accent · 双圆角装饰横条 ===== */
  &__accent-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: var(--lh-24);
    padding-right: var(--size-48);
  }

  &__deco-bar {
    position: absolute;
    border-radius: var(--radius-pill);
    pointer-events: none;

    &--long {
      left: 0;
      right: 0;
      bottom: 2px;
      height: var(--size-4);
      background: var(--primary-border);
    }

    &--short {
      left: calc(100% - var(--size-48));
      right: 0;
      top: 2px;
      height: 2px;
      background: var(--primary-bg);
    }
  }

  /* ===== icon ===== */
  &__icon {
    font-size: var(--fs-16);
    line-height: 1;
    flex-shrink: 0;
  }

  /* ===== 右侧元信息（accent / icon 变体） ===== */
  &__meta {
    display: flex;
    align-items: center;
    gap: var(--size-8);
    margin-left: auto;
    flex-shrink: 0;
    padding-top: var(--size-4);

    @media (max-width: 640px) {
      gap: var(--size-6);
    }
  }

  &__index {
    font-size: var(--fs-14);
    font-weight: 600;
    line-height: var(--lh-22);
    color: var(--primary);
    font-variant-numeric: tabular-nums;
  }

  &__en {
    font-size: var(--fs-12);
    font-weight: 500;
    line-height: var(--lh-20);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--secondary-text);
    white-space: nowrap;

    @media (max-width: 640px) {
      letter-spacing: 0.04em;
    }
  }

  /* ===== ears · 双耳装饰：短线 + 菱形宝石，整体居中 ===== */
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
    background: linear-gradient(
      90deg,
      var(--primary-border) 0%,
      var(--primary) 100%
    );

    .senro-section-title__ear--right & {
      background: linear-gradient(
        90deg,
        var(--primary) 0%,
        var(--primary-border) 100%
      );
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

  /* ===== L4 · 双圆点装饰 ===== */
  &__dots {
    position: relative;
    flex-shrink: 0;
    width: var(--size-14);
    height: var(--size-10);
  }

  &__dot {
    position: absolute;
    top: 50%;
    width: var(--size-8);
    height: var(--size-8);
    border-radius: 50%;
    transform: translateY(-50%);

    /* 后圆：白底，略偏右 */
    &--back {
      left: 5px;
      z-index: 0;
      background: var(--surface);
      box-shadow: 0 0 0 1px var(--border);
    }

    /* 前圆：主题色，叠在左侧 */
    &--front {
      left: 0;
      z-index: 1;
      background: var(--primary);
    }
  }
}
</style>
