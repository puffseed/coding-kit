<!--
  业务说明：全局【键盘】概念元素组件（coding-ui，Mac 键盘造型装饰）
  - 用途：个人站 Hero / 概念装饰区的键盘元素，以及打字练习等需要「键位实时高亮」的业务
  - 造型：Mac 键盘六行布局 —— 功能键行（esc / F1~F12 / ⏏）、数字行、QWERTY 行、
    caps lock / return 行、双 shift 行、底部 fn / ctrl / ⌥ / ⌘ / 空格 / 方向键行
  - 视觉：底座浅灰 + 键帽浅面立体投影，配色全部走站点 Token，深浅色外观自动适配；
    键帽保留按压手感（悬浮上浮 / 按下下沉），user-select 禁用避免误选中
  - 键位联动：可选传入 pressedCodes（KeyboardEvent.code 列表），命中的键帽渲染按压高亮态
    （不传时保持纯装饰）；键位 code 映射见 KeyDef.code，左右修饰键（shift / alt / ⌘）分开映射

  ========== 使用示例 ==========
  <!-- 全局已注册（nuxt.config components · coding-ui pathPrefix: false），无需 import -->
  <Keyboard />
  <!-- 键位联动：物理键盘按下时对应键帽高亮 -->
  <Keyboard :pressed-codes="['KeyA', 'Space']" />
-->
<script setup lang="ts">
defineOptions({ name: 'Keyboard' })

import { computed } from 'vue'

/** 键位定义：t 键帽文案 / m 宽度与形态修饰 / code 对应 KeyboardEvent.code（无实体键可缺省） */
interface KeyDef {
  t: string
  m?: 'fn' | 'eject' | 'delete' | 'wide2' | 'wide3' | 'wide5' | 'alt' | 'command' | 'arrow'
  code?: string
}

const props = withDefaults(
  defineProps<{
    /** 按压中的键位（KeyboardEvent.code 列表），命中键帽渲染高亮态；不传则纯装饰 */
    pressedCodes?: string[]
  }>(),
  {
    pressedCodes: () => [],
  },
)

/** 键盘六行键位（对应 Mac 键盘布局，code 用于外部键位联动高亮） */
const ROWS: KeyDef[][] = [
  [
    { t: 'esc', m: 'fn', code: 'Escape' },
    ...Array.from({ length: 12 }, (_, i) => ({
      t: `F${i + 1}`,
      m: 'fn' as const,
      code: `F${i + 1}`,
    })),
    { t: '⏏', m: 'eject' },
  ],
  [
    { t: '`', code: 'Backquote' },
    { t: '1', code: 'Digit1' },
    { t: '2', code: 'Digit2' },
    { t: '3', code: 'Digit3' },
    { t: '4', code: 'Digit4' },
    { t: '5', code: 'Digit5' },
    { t: '6', code: 'Digit6' },
    { t: '7', code: 'Digit7' },
    { t: '8', code: 'Digit8' },
    { t: '9', code: 'Digit9' },
    { t: '0', code: 'Digit0' },
    { t: '-', code: 'Minus' },
    { t: '=', code: 'Equal' },
    { t: 'delete', m: 'delete', code: 'Backspace' },
  ],
  [
    { t: 'tab', m: 'wide2', code: 'Tab' },
    { t: 'Q', code: 'KeyQ' },
    { t: 'W', code: 'KeyW' },
    { t: 'E', code: 'KeyE' },
    { t: 'R', code: 'KeyR' },
    { t: 'T', code: 'KeyT' },
    { t: 'Y', code: 'KeyY' },
    { t: 'U', code: 'KeyU' },
    { t: 'I', code: 'KeyI' },
    { t: 'O', code: 'KeyO' },
    { t: 'P', code: 'KeyP' },
    { t: '[', code: 'BracketLeft' },
    { t: ']', code: 'BracketRight' },
    { t: '\\', m: 'wide2', code: 'Backslash' },
  ],
  [
    { t: 'caps lock', m: 'wide2', code: 'CapsLock' },
    { t: 'A', code: 'KeyA' },
    { t: 'S', code: 'KeyS' },
    { t: 'D', code: 'KeyD' },
    { t: 'F', code: 'KeyF' },
    { t: 'G', code: 'KeyG' },
    { t: 'H', code: 'KeyH' },
    { t: 'J', code: 'KeyJ' },
    { t: 'K', code: 'KeyK' },
    { t: 'L', code: 'KeyL' },
    { t: ';', code: 'Semicolon' },
    { t: "'", code: 'Quote' },
    { t: 'return', m: 'wide2', code: 'Enter' },
  ],
  [
    { t: 'shift', m: 'wide3', code: 'ShiftLeft' },
    { t: 'Z', code: 'KeyZ' },
    { t: 'X', code: 'KeyX' },
    { t: 'C', code: 'KeyC' },
    { t: 'V', code: 'KeyV' },
    { t: 'B', code: 'KeyB' },
    { t: 'N', code: 'KeyN' },
    { t: 'M', code: 'KeyM' },
    { t: ',', code: 'Comma' },
    { t: '.', code: 'Period' },
    { t: '/', code: 'Slash' },
    { t: 'shift', m: 'wide3', code: 'ShiftRight' },
  ],
  [
    { t: 'fn' },
    { t: 'ctrl', code: 'ControlLeft' },
    { t: '⌥', m: 'alt', code: 'AltLeft' },
    { t: '⌘', m: 'command', code: 'MetaLeft' },
    { t: '', m: 'wide5', code: 'Space' },
    { t: '⌘', m: 'command', code: 'MetaRight' },
    { t: '⌥', m: 'alt', code: 'AltRight' },
    { t: '◀', m: 'arrow', code: 'ArrowLeft' },
    { t: '▼', m: 'arrow', code: 'ArrowDown' },
    { t: '▲', m: 'arrow', code: 'ArrowUp' },
    { t: '▶', m: 'arrow', code: 'ArrowRight' },
  ],
]

/** 按压键位集合（加速键帽命中判断） */
const pressedSet = computed(() => new Set(props.pressedCodes))

/** 键帽是否处于外部按压高亮态 */
function isPressed(key: KeyDef): boolean {
  return Boolean(key.code && pressedSet.value.has(key.code))
}
</script>

<template>
  <!-- 区块说明：键盘概念元素（纯装饰，读屏忽略） -->
  <div class="senro-keyboard" aria-hidden="true">
    <div v-for="(row, r) in ROWS" :key="r" class="senro-keyboard__row">
      <span
        v-for="(key, k) in row"
        :key="`${r}-${k}`"
        class="senro-keyboard__key"
        :class="[key.m && `senro-keyboard__key--${key.m}`, isPressed(key) && 'senro-keyboard__key--pressed']"
      >{{ key.t }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 底座：浅灰面板 + 立体投影（局部布局尺寸，组件内约定） */
.senro-keyboard {
  --senro-kb-width: min(600px, 100%);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--size-4);
  width: var(--senro-kb-width);
  padding: var(--size-20);
  border-radius: var(--radius-md);
  background: var(--fill);
  box-shadow: var(--shadow-md);
  user-select: none;
}

.senro-keyboard__row {
  display: flex;
  /* 左右间距与行距对齐（行距见 .senro-keyboard gap） */
  gap: var(--size-4);
}

/* 键帽：浅面 + 细描边 + 下投影，悬浮上浮 / 按下下沉的按压手感 */
.senro-keyboard__key {
  flex: 1;
  min-width: var(--size-36);
  padding: var(--size-8) var(--size-4);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-xs);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  color: var(--main-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: center;
  cursor: pointer;
  transition:
    background var(--dur-base) var(--ease-apple),
    transform var(--dur-fast) var(--ease-apple),
    color var(--dur-base) var(--ease-apple),
    border-color var(--dur-base) var(--ease-apple);

  &:hover {
    background: var(--hover);
    transform: translateY(calc(var(--size-2) * -1));
  }

  &:active {
    transform: translateY(var(--size-2));
  }
}

/* 外部联动按压高亮：主题色底 + 下沉（打字练习等业务实时标记触发键位） */
.senro-keyboard__key--pressed,
.senro-keyboard__key--pressed:hover {
  background: var(--primary-bg);
  border-color: var(--primary);
  color: var(--primary);
  box-shadow: none;
  transform: translateY(var(--size-2));
}

/* 功能键行：矮键帽 */
.senro-keyboard__key--fn {
  max-height: var(--size-24);
  padding: var(--size-4);
}

/* 弹出键：与功能键行同高，右侧留出间隔 */
.senro-keyboard__key--eject {
  margin-left: var(--size-16);
  padding: var(--size-4) var(--size-20);
}

/* delete：宽键帽 */
.senro-keyboard__key--delete {
  padding: var(--size-8) var(--size-20);
}

/* 宽度变体：tab / 反斜杠 / caps lock / return ×2，shift ×3，空格 ×5 */
.senro-keyboard__key--wide2 {
  flex: 2;
}

.senro-keyboard__key--wide3 {
  flex: 3;
}

.senro-keyboard__key--wide5 {
  flex: 5;
  min-width: var(--size-48);
  padding: var(--size-8);
}

/* ⌥ / ⌘：符号键帽（大字号小内衬） */
.senro-keyboard__key--alt,
.senro-keyboard__key--command {
  min-width: var(--size-36);
  padding: var(--size-2);
  font-size: var(--fs-16);
}

/* 方向键：窄键帽 */
.senro-keyboard__key--arrow {
  min-width: var(--size-30);
}

/* 窄屏：键帽压缩为自适应紧凑布局 */
@media (max-width: 640px) {
  .senro-keyboard {
    --senro-kb-width: 100%;
    padding: var(--size-12);
  }

  .senro-keyboard__key {
    min-width: 0;
    padding: var(--size-4) var(--size-2);
  }

  .senro-keyboard__key--delete,
  .senro-keyboard__key--eject {
    padding: var(--size-4) var(--size-8);
  }
}

/* 减少动效偏好：关闭按压位移 */
@media (prefers-reduced-motion: reduce) {
  .senro-keyboard__key {
    transition: none;

    &:hover,
    &:active,
    &.senro-keyboard__key--pressed,
    &.senro-keyboard__key--pressed:hover {
      transform: none;
    }
  }
}
</style>
