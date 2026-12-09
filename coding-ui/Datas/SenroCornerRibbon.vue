<!--
  业务说明：coding-ui · Datas · CornerRibbon（卡片角标，两种形态）
  - 基础角标（type="basic"，默认）：贴角扁平标签
  - 立体绶带角标（type="ribbon"）：45° 缎带向外包裹宿主顶角；两端深色折角贴顶边 / 侧边呈绕背面
  - 尺寸：--cr-size（缺省 68px）等比缩放
  - 约定：宿主 position: relative；圆角卡片务必 overflow: visible（否则圆角裁剪会把角标「包进卡内」），
    角标自身 overflow:hidden 负责裁出对角缎带

  ========== 使用示例 ==========
  <SenroCornerRibbon type="ribbon" text="使用中" color="var(--primary)" />
  <SenroCornerRibbon type="ribbon" text="上新" />
  <SenroCornerRibbon type="ribbon" text="NEW" corner="top-left" :animated="false" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroCornerRibbon' })

import { computed } from 'vue'

/** 角标形态：basic 基础角标 / ribbon 立体绶带 */
export type SenroCornerRibbonType = 'basic' | 'ribbon'
/** 悬挂角位 */
export type SenroCornerRibbonCorner = 'top-right' | 'top-left'

const props = withDefaults(
  defineProps<{
    /** 角标文案 */
    text?: string
    /** 形态：basic（默认）/ ribbon */
    type?: SenroCornerRibbonType
    /** 角标颜色；不传则 basic=主色、ribbon=错误色 */
    color?: string
    /** 悬挂角位 */
    corner?: SenroCornerRibbonCorner
    /** 呼吸发光（仅 ribbon，可关） */
    animated?: boolean
  }>(),
  {
    text: '',
    type: 'basic',
    color: '',
    corner: 'top-right',
    animated: true,
  },
)

const colorStyle = computed<Record<string, string> | undefined>(() =>
  props.color ? { '--ribbon-color': props.color } : undefined,
)
</script>

<template>
  <span
    class="senro-corner-ribbon"
    :class="[
      `senro-corner-ribbon--${type}`,
      `senro-corner-ribbon--${corner}`,
      { 'senro-corner-ribbon--static': type === 'ribbon' && !animated },
    ]"
    :style="colorStyle"
    aria-hidden="true"
  >
    <span v-if="type === 'basic'" class="senro-corner-ribbon__label">{{ text }}</span>
    <span v-else class="senro-corner-ribbon__band">{{ text }}</span>
  </span>
</template>

<style lang="scss" scoped>
.senro-corner-ribbon {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 2;
  pointer-events: none;

  &--top-left {
    top: 0;
    right: auto;
    left: 0;
  }
}

/* ===== 基础角标 ===== */
.senro-corner-ribbon--basic {
  --ribbon-color: var(--primary);
  width: auto;
  height: auto;
  overflow: visible;
}

.senro-corner-ribbon__label {
  display: block;
  padding: 0 var(--size-8);
  color: #fff;
  background: var(--ribbon-color, var(--primary));
  font-size: var(--fs-11, 11px);
  font-weight: 500;
  font-style: normal;
  line-height: 20px;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.senro-corner-ribbon--basic.senro-corner-ribbon--top-right .senro-corner-ribbon__label {
  border-radius: 0 0 0 var(--radius-sm);
}

.senro-corner-ribbon--basic.senro-corner-ribbon--top-left .senro-corner-ribbon__label {
  border-radius: 0 0 var(--radius-sm) 0;
}

/*
 * ===== 立体绶带：角标向外包裹卡片（非卡片裁进角标）=====
 * 裁剪方略超出宿主顶角；缎带自裁；宿主须 overflow:visible，否则圆角会把缎带裁进卡内。
 */
.senro-corner-ribbon--ribbon {
  --cr: var(--cr-size, 68px);
  --ribbon-color: var(--error);
  --ribbon-color-deep: var(--ribbon-color);
  --ribbon-color-deep: color-mix(in srgb, var(--ribbon-color) 55%, #000);
  /* 超出宿主顶边 / 侧边 2px，折角落在卡外沿呈包裹 */
  top: -2px;
  right: -2px;
  width: calc(var(--cr) + 2px);
  height: calc(var(--cr) + 2px);
  overflow: hidden;
}

.senro-corner-ribbon--ribbon.senro-corner-ribbon--top-left {
  top: -2px;
  right: auto;
  left: -2px;
}

.senro-corner-ribbon__band {
  position: absolute;
  top: calc(var(--cr) * 0.22);
  display: block;
  width: calc(var(--cr) * 1.55);
  height: calc(var(--cr) * 0.3);
  box-sizing: border-box;
  padding: 0;
  background: var(--ribbon-color);
  color: #fff;
  font-size: calc(var(--cr) * 0.15);
  font-weight: 700;
  line-height: calc(var(--cr) * 0.3);
  letter-spacing: 0.1em;
  text-indent: 0.1em;
  text-align: center;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
  white-space: nowrap;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.14);
  animation: senroRibbonGlow 2.4s ease-in-out infinite;

  /* 折角：左上端 → 顶边外侧；右下端 → 侧边外侧 */
  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 100%;
    z-index: -1;
    width: 0;
    height: 0;
    border-style: solid;
    border-width: calc(var(--cr) * 0.045);
  }

  &::before {
    left: 0;
    border-color:
      var(--ribbon-color-deep) transparent transparent var(--ribbon-color-deep);
  }

  &::after {
    right: 0;
    border-color:
      var(--ribbon-color-deep) var(--ribbon-color-deep) transparent transparent;
  }
}

.senro-corner-ribbon--ribbon.senro-corner-ribbon--top-right .senro-corner-ribbon__band {
  right: calc(var(--cr) * -0.38);
  transform: rotate(45deg);
}

.senro-corner-ribbon--ribbon.senro-corner-ribbon--top-left .senro-corner-ribbon__band {
  left: calc(var(--cr) * -0.38);
  transform: rotate(-45deg);
}

.senro-corner-ribbon--static .senro-corner-ribbon__band {
  animation: none;
}

@keyframes senroRibbonGlow {
  0%,
  100% {
    filter: brightness(1);
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.14);
  }
  50% {
    filter: brightness(1.08);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.22);
  }
}
</style>
