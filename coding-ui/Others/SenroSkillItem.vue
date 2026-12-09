<!--
  业务说明：coding-ui · 全局【软件技能】组件
  - 用途：首页「软件技能」图标网格（工具图标，悬浮 Tooltip 显示完整名称）
  - 能力：图标尺寸可调、外链跳转、悬停浮起、可选图标下方简称（label，默认不展示）、悬浮说明
  - 约定：图标走 props.icon；链接走 props.href；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroSkillItem icon="/icons/figma.png" name="Figma 设计" href="https://figma.com" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroSkillItem' })

import { computed } from 'vue'

/** 图标尺寸档位 */
export type SenroSkillSize = 'small' | 'default' | 'large'

const props = withDefaults(
  defineProps<{
    /** 图标地址 */
    icon?: string
    /** 简称文案（图标下方，可选；不传时仅展示图标） */
    label?: string
    /** 完整名称（无障碍标签 / 悬浮说明） */
    name?: string
    /** 图标尺寸档位 */
    size?: SenroSkillSize
    /** 外链地址 */
    href?: string
    /** 链接打开方式 */
    target?: '_blank' | '_self'
    /** 是否显示悬浮说明 */
    showTip?: boolean
  }>(),
  {
    icon: '',
    label: '',
    name: '',
    size: 'default',
    href: '',
    target: '_blank',
    showTip: true,
  },
)

/** 无障碍标签 */
const ariaLabel = computed(() =>
  props.href ? `${props.name || props.label} 下载` : props.name || props.label,
)
</script>

<template>
  <li class="senro-skill-item" :class="`senro-skill-item--${size}`">
    <!-- 名称悬浮提示包裹整个图标（悬停显示完整名称） -->
    <SenroTooltip :content="name" placement="bottom" :disabled="!(showTip && name)">
      <a
        v-if="href"
        :href="href"
        :target="target"
        rel="noopener noreferrer"
        class="senro-skill-item__link"
        :aria-label="ariaLabel"
      >
        <img
          v-if="icon"
          class="senro-skill-item__icon"
          :src="icon"
          :alt="name || label"
          loading="lazy"
        >
        <span v-else class="senro-skill-item__icon senro-skill-item__icon--text" aria-hidden="true">
          {{ (label || name).slice(0, 2) }}
        </span>
      </a>
      <span v-else class="senro-skill-item__link" :aria-label="ariaLabel">
        <img
          v-if="icon"
          class="senro-skill-item__icon"
          :src="icon"
          :alt="name || label"
          loading="lazy"
        >
        <span v-else class="senro-skill-item__icon senro-skill-item__icon--text" aria-hidden="true">
          {{ (label || name).slice(0, 2) }}
        </span>
      </span>
    </SenroTooltip>

    <!-- 图标下方简称（可选，默认不展示） -->
    <span v-if="label" class="senro-skill-item__label">
      {{ label }}
    </span>
  </li>
</template>

<style lang="scss" scoped>
.senro-skill-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-6);
  min-width: var(--size-48);
}

.senro-skill-item__link {
  display: flex;
  border-radius: var(--radius-sm);
  transition: transform var(--dur-fast) ease, box-shadow var(--dur-fast) ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 var(--size-4) var(--size-12) color-mix(in srgb, var(--primary) 20%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-skill-item__icon {
  display: block;
  border-radius: var(--radius-sm);
  border: 2px solid var(--bg);
  object-fit: contain;
}

/* ===== 图标尺寸档位：small 24px / default 32px / large 36px（与按钮尺寸体系对齐） ===== */
.senro-skill-item--small .senro-skill-item__icon {
  width: var(--size-24);
  height: var(--size-24);
}

/* small 档位：图标内文字占位同步降为 12px（24px 图标容器内 14px 会偏大） */
.senro-skill-item--small .senro-skill-item__icon--text {
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

.senro-skill-item--default .senro-skill-item__icon {
  width: var(--size-32);
  height: var(--size-32);
}

.senro-skill-item--large .senro-skill-item__icon {
  width: var(--size-36);
  height: var(--size-36);
}

.senro-skill-item__icon--text {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--fill);
  color: var(--secondary-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  font-weight: 600;
}

.senro-skill-item__label {
  font-size: var(--fs-12);
  font-weight: 500;
  line-height: var(--lh-20);
  color: var(--secondary-text);
  white-space: nowrap;
  text-align: center;
}
</style>
