<!--
  业务说明：coding-ui · Datas · CornerMark（卡片角标）
  - basic（默认）：贴角扁平标签
  - ribbon：Premium 斜角绶带（裁剪方盒 + 45° 渐变缎带 + 折角投影）
  - hang：顶挂折耳带（下圆角 + 顶侧折耳，如「新品上市」）
  - 尺寸：ribbon 以 --cm-size（缺省 68px）等比；其余随文案撑开
  - 约定：宿主 position: relative；ribbon / hang 宿主务必 overflow: visible

  ========== 使用示例 ==========
  <CornerMark text="基础" />
  <CornerMark type="ribbon" text="使用中" color="var(--primary)" />
  <CornerMark type="hang" text="新品上市" corner="top-center" />
-->
<script setup lang="ts">
defineOptions({ name: 'CornerMark' })

import { computed } from 'vue'

/** 角标形态 */
export type CornerMarkType = 'basic' | 'ribbon' | 'hang'
/** 悬挂角位（hang 常用 top-center） */
export type CornerMarkCorner = 'top-right' | 'top-left' | 'top-center'

const props = withDefaults(
  defineProps<{
    /** 主文案 */
    text?: string
    /** 形态 */
    type?: CornerMarkType
    /** 角标色；缺省 basic=主色，其余=错误色 */
    color?: string
    /** 悬挂角位 */
    corner?: CornerMarkCorner
  }>(),
  {
    text: '',
    type: 'basic',
    color: '',
    corner: 'top-right',
  },
)

const colorStyle = computed<Record<string, string> | undefined>(() =>
  props.color ? { '--mark-color': props.color } : undefined,
)
</script>

<template>
  <span
    class="senro-corner-mark"
    :class="[`senro-corner-mark--${type}`, `senro-corner-mark--${corner}`]"
    :style="colorStyle"
    aria-hidden="true"
  >
    <!-- basic -->
    <span v-if="type === 'basic'" class="senro-corner-mark__label">{{ text }}</span>

    <!-- ribbon -->
    <span v-else-if="type === 'ribbon'" class="senro-corner-mark__band">{{ text }}</span>

    <!-- hang · 顶挂折耳 -->
    <span v-else-if="type === 'hang'" class="senro-corner-mark__hang">{{ text }}</span>
  </span>
</template>

<style lang="scss" scoped>
.senro-corner-mark {
  --mark-color: var(--error);
  --mark-fold: color-mix(in srgb, var(--mark-color) 58%, #000);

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

  &--top-center {
    top: 0;
    left: 50%;
    right: auto;
    transform: translateX(-50%);
  }
}

/* ===== basic · 贴角扁平标签 ===== */
.senro-corner-mark--basic {
  --mark-color: var(--primary);
  width: auto;
  height: auto;
  overflow: visible;
}

.senro-corner-mark__label {
  display: block;
  padding: 0 var(--size-8);
  color: #fff;
  background: var(--mark-color, var(--primary));
  font-size: var(--fs-10);
  font-weight: 500;
  font-style: normal;
  line-height: var(--lh-18);
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.senro-corner-mark--basic.senro-corner-mark--top-right .senro-corner-mark__label {
  border-radius: 0 0 0 var(--radius-sm);
}

.senro-corner-mark--basic.senro-corner-mark--top-left .senro-corner-mark__label {
  border-radius: 0 0 var(--radius-sm) 0;
}

/*
 * ===== ribbon · Premium 斜角绶带 =====
 * 基准尺寸 150：偏移 -10 / 带宽 40 / 折角 10 / 投影 140 —— 全部相对 --cm 等比。
 */
.senro-corner-mark--ribbon {
  --cm: var(--cm-size, 68px);
  --mark-grad-from: color-mix(in srgb, var(--mark-color) 72%, #fff);
  --mark-grad-to: color-mix(in srgb, var(--mark-color) 78%, #000);

  top: calc(var(--cm) * -1 / 15);
  right: calc(var(--cm) * -1 / 15);
  width: var(--cm);
  height: var(--cm);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  &::after {
    content: '';
    position: absolute;
    width: calc(var(--cm) / 15);
    height: calc(var(--cm) / 15);
    bottom: 0;
    right: 0;
    z-index: -1;
    background: linear-gradient(
      45deg,
      var(--mark-grad-from) 0%,
      var(--mark-color) 51%,
      var(--mark-grad-to) 100%
    );
    box-shadow: calc(var(--cm) * -14 / 15) calc(var(--cm) * -14 / 15) var(--mark-fold);
  }
}

.senro-corner-mark--ribbon.senro-corner-mark--top-left {
  top: calc(var(--cm) * -1 / 15);
  right: auto;
  left: calc(var(--cm) * -1 / 15);

  &::after {
    right: auto;
    left: 0;
    box-shadow: calc(var(--cm) * 14 / 15) calc(var(--cm) * -14 / 15) var(--mark-fold);
  }
}

.senro-corner-mark--ribbon.senro-corner-mark--top-center {
  top: calc(var(--cm) * -1 / 15);
  left: 50%;
  right: auto;
  transform: translateX(-50%);
}

.senro-corner-mark__band {
  --mark-grad-from: color-mix(in srgb, var(--mark-color) 72%, #fff);
  --mark-grad-to: color-mix(in srgb, var(--mark-color) 78%, #000);

  position: absolute;
  width: 150%;
  height: calc(var(--cm) * 4 / 15);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 0 var(--size-4);
  background: linear-gradient(
    45deg,
    var(--mark-grad-from) 0%,
    var(--mark-color) 51%,
    var(--mark-grad-to) 100%
  );
  color: #fff;
  font-size: var(--fs-10);
  font-weight: 600;
  line-height: var(--lh-18);
  letter-spacing: 0.1em;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 5px 10px rgba(0, 0, 0, 0.23);
}

.senro-corner-mark--ribbon.senro-corner-mark--top-right .senro-corner-mark__band {
  transform: rotate(45deg) translateY(calc(var(--cm) * -2 / 15));
}

.senro-corner-mark--ribbon.senro-corner-mark--top-left .senro-corner-mark__band {
  transform: rotate(-45deg) translateY(calc(var(--cm) * -2 / 15));
}

.senro-corner-mark--ribbon.senro-corner-mark--top-center .senro-corner-mark__band {
  transform: rotate(45deg) translateY(calc(var(--cm) * -2 / 15));
}

/* ===== hang · 顶挂折耳（图1） ===== */
.senro-corner-mark--hang {
  top: 0;
  overflow: visible;
}

.senro-corner-mark__hang {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 72px;
  padding: var(--size-6) var(--size-14) var(--size-8);
  background: var(--mark-color);
  color: #fff;
  font-size: var(--fs-10);
  font-weight: 800;
  line-height: var(--lh-18);
  letter-spacing: 0.06em;
  white-space: nowrap;
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);

  /* 顶侧折耳：深色三角绕背面 */
  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 0;
    width: 0;
    height: 0;
    border-style: solid;
  }

  &::before {
    left: -8px;
    border-width: 0 8px 8px 0;
    border-color: transparent var(--mark-fold) transparent transparent;
  }

  &::after {
    right: -8px;
    border-width: 0 0 8px 8px;
    border-color: transparent transparent transparent var(--mark-fold);
  }
}
</style>
