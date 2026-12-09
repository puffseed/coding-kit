<!--
  业务说明：Switch 开关（表单布尔录入）
  - 基础用法：v-model 双向绑定；禁用状态：disabled
  - 类型：type="default"（缺省 · Pearl 玻璃质感）/ type="exquisite"（精美 · 实色胶囊 + 纯白圆点滑块）
  - default 视觉：46×20 胶囊滑轨 + 16px 圆形滑块，滑块内 ✕ / ✓ 图标随状态缩放切换
  - exquisite 视觉：开 = success 绿实色胶囊 + 纯白圆点滑块（无图标）；关 = 中性灰胶囊；
    左侧带状态小圆点（与开关左右间距各 12px，圆点颜色随开 / 关状态联动）
  - 样式参考按钮组件「圆角按钮（主要）」的 Pearl 玻璃质感（default 专属）：
    · 开（选中）：--primary 实色 + inset 三层玻璃高光 + ::before 顶部大椭圆光斑 + ::after 顶部渐变光泽，
      悬停光斑上浮 / 底色过渡至 --primary-hover
    · 关（未选中）：浅底胶囊 + 细描边（参考次要按钮），悬停描边与底色过渡
  - 动画：滑块位移（cubic-bezier 弹性）、✕ / ✓ 缩放切换、光斑悬停动效全部保留
  - 外观接入：全部取自设计 Token——default 选中底 = --primary；exquisite 开底 = --success（随浅 / 深外观与五特色主题联动）
  - 登记目录：Forms/（表单录入）
-->
<script setup lang="ts">
defineOptions({ name: 'SenroSwitch' })

const model = defineModel<boolean>({ default: false })

withDefaults(
  defineProps<{
    /** 样式类型：default Pearl 质感（缺省）/ exquisite 精美（实色胶囊 + 左侧状态圆点） */
    type?: 'default' | 'exquisite'
    /** 禁用状态 */
    disabled?: boolean
    /** 无可见文本时的无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    type: 'default',
    disabled: false,
    ariaLabel: '',
  },
)

function handleChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked
}
</script>

<template>
  <label class="switch" :class="[type === 'exquisite' ? 'switch--exquisite' : '', { 'switch--disabled': disabled }]">
    <input
      type="checkbox"
      class="switch__input"
      :checked="model"
      :disabled="disabled"
      :aria-label="ariaLabel || undefined"
      @change="handleChange"
    />
    <!-- 精美类型专属：左侧状态小圆点（颜色随开 / 关状态联动） -->
    <span v-if="type === 'exquisite'" class="switch__dot" aria-hidden="true" />
    <div class="slider">
      <div class="circle">
        <!-- ✕：关闭态图标 -->
        <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="6" height="6" x="0" y="0" viewBox="0 0 365.696 365.696" class="cross" aria-hidden="true">
          <g>
            <path d="M243.188 182.86 356.32 69.726c12.5-12.5 12.5-32.766 0-45.247L341.238 9.398c-12.504-12.503-32.77-12.503-45.25 0L182.86 122.528 69.727 9.374c-12.5-12.5-32.766-12.5-45.247 0L9.375 24.457c-12.5 12.504-12.5 32.77 0 45.25l113.152 113.152L9.398 295.99c-12.503 12.503-12.503 32.769 0 45.25L24.48 356.32c12.5 12.5 32.766 12.5 45.247 0l113.132-113.132L295.99 356.32c12.503 12.5 32.769 12.5 45.25 0l15.081-15.082c12.5-12.504 12.5-32.77 0-45.25zm0 0" fill="currentColor" />
          </g>
        </svg>
        <!-- ✓：开启态图标 -->
        <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="10" height="10" x="0" y="0" viewBox="0 0 24 24" class="checkmark" aria-hidden="true">
          <g>
            <path d="M9.707 19.121a.997.997 0 0 1-1.414 0l-5.646-5.647a1.5 1.5 0 0 1 0-2.121l.707-.707a1.5 1.5 0 0 1 2.121 0L9 14.171l9.525-9.525a1.5 1.5 0 0 1 2.121 0l.707.707a1.5 1.5 0 0 1 0 2.121z" fill="currentColor" />
          </g>
        </svg>
      </div>
    </div>
  </label>
</template>

<style scoped>
.switch {
  /* switch */
  --switch-width: 46px;
  --switch-height: var(--wh-20);
  /* 选中滑轨：主题色（随浅 / 深外观与五特色外观主题联动；同主要按钮色体系） */
  --switch-checked-bg: var(--primary, #0071e3);
  --switch-checked-bg-hover: var(--primary-hover, #0071e3);
  --switch-offset: calc((var(--switch-height) - var(--circle-diameter)) / 2);
  --switch-transition: all 0.2s cubic-bezier(0.27, 0.2, 0.25, 1.51);
  /* circle */
  --circle-diameter: 16px;
  --circle-bg: var(--surface, #fff);
  --circle-shadow: 1px 1px 2px rgba(146, 146, 146, 0.45);
  --circle-checked-shadow: -1px 1px 2px rgba(163, 163, 163, 0.45);
  --circle-transition: var(--switch-transition);
  /* icon */
  --icon-transition: all 0.2s cubic-bezier(0.27, 0.2, 0.25, 1.51);
  --icon-cross-color: var(--secondary-text, rgb(131, 131, 131));
  --icon-cross-size: 6px;
  --icon-checkmark-color: var(--primary, #0071e3);
  --icon-checkmark-size: 10px;

  display: inline-block;
}

.switch__input {
  display: none;
}

.switch svg {
  transition: var(--icon-transition);
  position: absolute;
  height: auto;
}

.switch .checkmark {
  width: var(--icon-checkmark-size);
  color: var(--icon-checkmark-color);
  transform: scale(0);
}

.switch .cross {
  width: var(--icon-cross-size);
  color: var(--icon-cross-color);
}

/* ===== 关（未选中）：浅底胶囊 + 细描边（参考次要按钮） ===== */
.slider {
  box-sizing: border-box;
  width: var(--switch-width);
  height: var(--switch-height);
  border: var(--border-1) solid var(--border);
  background: var(--fill);
  border-radius: var(--radius-pill);
  display: flex;
  align-items: center;
  position: relative;
  transition: var(--switch-transition);
  cursor: pointer;
}

.switch:hover .switch__input:not(:disabled) ~ .slider {
  border-color: var(--primary-border);
}

.circle {
  width: var(--circle-diameter);
  height: var(--circle-diameter);
  background: var(--circle-bg);
  border-radius: inherit;
  box-shadow: var(--circle-shadow);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--circle-transition);
  z-index: 1;
  position: absolute;
  left: var(--switch-offset);
}

/* ===== 开（选中）：Pearl 玻璃质感（参考圆角按钮主要） ===== */
.switch__input:checked ~ .slider {
  border-color: transparent;
  background-color: var(--switch-checked-bg);
  overflow: hidden;
  box-shadow:
    inset 0 1.5px 4px rgba(255, 255, 255, 0.3),
    inset 0 -0.5px 1.5px rgba(0, 0, 0, 0.7),
    inset 0 -2px 4px rgba(255, 255, 255, 0.5),
    0 3px 8px rgba(0, 0, 0, 0.22);
}

/* 顶部大椭圆光斑（按钮 ::before 同构，随 20px 轨道等比缩小） */
.switch__input:checked ~ .slider::before {
  content: '';
  position: absolute;
  pointer-events: none;
  left: -15%;
  right: -15%;
  top: -100%;
  bottom: 25%;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.14);
  transition: all 0.3s ease;
}

/* 顶部渐变光泽（按钮 ::after 同构） */
.switch__input:checked ~ .slider::after {
  content: '';
  position: absolute;
  pointer-events: none;
  left: 6%;
  right: 6%;
  top: 12%;
  bottom: 40%;
  border-radius: 22px 22px 0 0;
  box-shadow: inset 0 4px 4px -4px rgba(255, 255, 255, 0.8);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0) 100%);
  transition: all 0.3s ease;
}

.switch__input:checked ~ .slider .checkmark {
  transform: scale(1);
}

.switch__input:checked ~ .slider .cross {
  transform: scale(0);
}

.switch__input:checked ~ .slider .circle {
  left: calc(100% - var(--circle-diameter) - var(--switch-offset));
  box-shadow: var(--circle-checked-shadow);
}

/* 悬停：底色过渡至主题悬停色 + 光斑动效（按钮悬停同构） */
.switch:hover .switch__input:checked:not(:disabled) ~ .slider {
  background-color: var(--switch-checked-bg-hover);
}

.switch:hover .switch__input:checked:not(:disabled) ~ .slider::before {
  transform: translateY(-5%);
}

.switch:hover .switch__input:checked:not(:disabled) ~ .slider::after {
  opacity: 0.4;
  transform: translateY(5%);
}

/* 禁用状态 */

.switch--disabled {
  opacity: 0.6;
}

.switch--disabled .slider {
  cursor: not-allowed;
}

/* ===== 精美类型（exquisite）：实色胶囊 + 纯白圆点滑块 + 左侧状态圆点 ===== */
.switch--exquisite {
  display: inline-flex;
  align-items: center;
  /* 轨道配色：开 = success 绿（随浅 / 深外观与特色主题联动）；关 = 中性灰 */
  --switch-exq-on: var(--success, #34c759);
  --switch-exq-on-hover: var(--success-hover, #30d158);
  --switch-exq-off: var(--info-border, #e5e5ea);
  --switch-exq-off-hover: color-mix(in srgb, var(--secondary-text, #6e6e73) 12%, var(--info-border, #e5e5ea));
  /* 滑块：纯白圆点无图标，随 20px 轨道同步收敛为 16px（--switch-offset 自动重算） */
  --circle-diameter: 16px;
}

/* 左侧状态小圆点：与开关左右间距各 12px，颜色随开 / 关状态联动 */
.switch__dot {
  width: var(--size-6);
  height: var(--size-6);
  margin: 0 var(--size-12);
  border-radius: 50%;
  background: var(--secondary-text, #6e6e73);
  transition: var(--switch-transition);
}

.switch__input:checked + .switch__dot {
  background: var(--switch-exq-on, var(--success, #34c759));
}

/* 轨道基础（关态）：中性灰实色、无描边 */
.switch--exquisite .slider {
  border-color: transparent;
  background: var(--switch-exq-off);
}

/* 开态：success 绿实色，移除 Pearl 玻璃质感（光斑 / 渐变 / inset 阴影） */
.switch--exquisite .switch__input:checked ~ .slider {
  border-color: transparent;
  background-color: var(--switch-exq-on);
  box-shadow: 0 2px 6px color-mix(in srgb, var(--switch-exq-on) 35%, transparent);
}

.switch--exquisite .switch__input:checked ~ .slider::before,
.switch--exquisite .switch__input:checked ~ .slider::after {
  content: none;
}

/* 隐藏 ✕ / ✓ 图标：精美类型滑块为纯白圆点 */
.switch--exquisite .cross,
.switch--exquisite .checkmark {
  display: none;
}

/* exquisite 悬停：关态灰加深 / 开态绿加深，描边保持透明 */
.switch:hover .switch--exquisite .switch__input:not(:disabled) ~ .slider {
  border-color: transparent;
}

.switch:hover .switch--exquisite .switch__input:not(:checked):not(:disabled) ~ .slider {
  background: var(--switch-exq-off-hover);
}

.switch:hover .switch--exquisite .switch__input:checked:not(:disabled) ~ .slider {
  background-color: var(--switch-exq-on-hover);
}
</style>
