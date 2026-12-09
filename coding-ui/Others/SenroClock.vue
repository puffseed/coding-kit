<!--
  业务说明：coding-ui · 全局【时钟】组件（Clock）· 老式木壳挂钟拟物重构（对照实拍样机还原）
  - 造型（参考老式 BNS 木壳挂钟 1:1 还原，拟物约定色，自成场景不随站点外观切换）：
    · 枣红木壳外框（受光/背光渐变 + 底部深色基座带）
    · 上部浅橙木纹面板（竖向木纹双条纹 + 大圆角，内嵌于红框）
    · 银圈米白银面表盘：黑色衬线数字 1-12 + 60 分钟刻度 + 星标 +
      双上弦孔（银圈包边）+ 黑色时/分针 + 金点黑轴
    · 下部玻璃摆锤窗：暗红内膛 + 白色手绘装饰画（虚线水纹 / 齿轮 / 气泡 /
      红鱼 / 白鱼 / 回形涡卷 / 扇贝）+ 银色棱纹摆锤盘（往复摆动）+ 玻璃反光 +
      窗底上拱红木弧（实拍窗底弧线）
  - 走时：客户端 setInterval 每秒重算三针角度（JS 驱动；SSR 下渲染为初始时刻待水合）
  - 尺寸：size 属性控制整机宽度（CSS 值），高度按实拍比例 1:1.475 自适应

  ========== 使用示例 ==========
  <SenroClock size="180px" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroClock' })

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 整机宽度（CSS 值），高度按实拍比例自适应 */
    size?: string
    /** 是否显示秒针 */
    showSecond?: boolean
  }>(),
  {
    size: '200px',
    showSecond: true,
  },
)

const now = ref<Date>(new Date())
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  now.value = new Date()
  timer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

/** 时针角度（12 小时制 + 分钟插值，走时连续） */
const hourDeg = computed(
  () => (now.value.getHours() % 12) * 30 + now.value.getMinutes() * 0.5,
)
/** 分针角度（秒插值，走时连续） */
const minuteDeg = computed(() => now.value.getMinutes() * 6 + now.value.getSeconds() * 0.1)
/** 秒针角度（每秒跳动一格） */
const secondDeg = computed(() => now.value.getSeconds() * 6)

/** 无障碍读数：当前时间 */
const ariaLabel = computed(() => `当前时间 ${now.value.toTimeString().slice(0, 8)}`)

/** 刻度定位：自表盘中心旋转 n 格后向表缘平移 */
function tickStyle(index: number) {
  return {
    transform: `translate(-50%, -50%) rotate(${index * 6}deg) translateY(calc(var(--senro-dial) * -0.465))`,
  }
}

/** 数字钟点定位：旋转到位后反向旋回保持直立（数字中心位于表缘内 14% 半径处） */
function numeralStyle(n: number) {
  return {
    transform: `translate(-50%, -50%) rotate(${n * 30}deg) translateY(calc(var(--senro-dial) * -0.36)) rotate(${-n * 30}deg)`,
  }
}
</script>

<template>
  <div
    class="senro-clock"
    :style="{ '--senro-clock-size': size }"
    role="img"
    :aria-label="ariaLabel"
  >
    <!-- 枣红木壳 -->
    <div class="senro-clock__case">
      <!-- 浅橙木纹面板（上部） -->
      <div class="senro-clock__panel">
        <!-- 银圈银面表盘 -->
        <div class="senro-clock__face">
          <!-- 分钟刻度（60 格） -->
          <span
            v-for="n in 60"
            :key="`t${n}`"
            class="senro-clock__tick"
            :style="tickStyle(n)"
          />
          <!-- 数字钟点 1-12 -->
          <span
            v-for="n in 12"
            :key="`n${n}`"
            class="senro-clock__numeral"
            :style="numeralStyle(n)"
          >{{ n }}</span>
          <!-- 星标 -->
          <div class="senro-clock__brand" aria-hidden="true">
            <svg class="senro-clock__star" viewBox="0 0 24 24" fill="none">
              <path d="M12 3 L13.6 9.2 L20 10.4 L15 14.4 L16.6 21 L12 17.4 L7.4 21 L9 14.4 L4 10.4 L10.4 9.2 Z" fill="#2a2a2c" />
              <ellipse cx="12" cy="12" rx="9" ry="3.4" stroke="#2a2a2c" stroke-width="1.2" transform="rotate(-18 12 12)" />
            </svg>
          </div>
          <!-- 双上弦孔 -->
          <span class="senro-clock__hole senro-clock__hole--l" aria-hidden="true" />
          <span class="senro-clock__hole senro-clock__hole--r" aria-hidden="true" />
          <!-- 时 / 分 / 秒针 -->
          <span
            class="senro-clock__hand senro-clock__hand--hour"
            :style="{ transform: `translateX(-50%) rotate(${hourDeg}deg)` }"
          />
          <span
            class="senro-clock__hand senro-clock__hand--minute"
            :style="{ transform: `translateX(-50%) rotate(${minuteDeg}deg)` }"
          />
          <span
            v-if="showSecond"
            class="senro-clock__hand senro-clock__hand--second"
            :style="{ transform: `translateX(-50%) rotate(${secondDeg}deg)` }"
          />
          <!-- 中心轴点（黑轴金点） -->
          <span class="senro-clock__axis" />
        </div>
      </div>

      <!-- 玻璃摆锤窗：暗红内膛 + 装饰画 + 摆锤 -->
      <div class="senro-clock__window">
        <!-- 白色手绘装饰画（实拍同款元素与布局） -->
        <svg class="senro-clock__art" viewBox="0 0 300 190" preserveAspectRatio="none" aria-hidden="true">
          <!-- 虚线水纹（左右横排） -->
          <g stroke="#f5efe6" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.85">
            <path d="M6 62 H72" stroke-dasharray="16 9" />
            <path d="M228 54 H294" stroke-dasharray="16 9" />
            <path d="M208 88 H294" stroke-dasharray="12 8" />
            <path d="M6 122 H60" stroke-dasharray="12 8" />
            <path d="M242 132 H294" stroke-dasharray="12 8" />
            <path d="M6 158 H44" stroke-dasharray="10 7" />
          </g>
          <!-- 齿轮（左上，双齿轮） -->
          <g stroke="#f5efe6" fill="none">
            <circle cx="62" cy="28" r="9" stroke-width="6" stroke-dasharray="4 3.4" />
            <circle cx="86" cy="38" r="6.5" stroke-width="5" stroke-dasharray="3.4 3" />
          </g>
          <!-- 气泡（左中） -->
          <g stroke="#f5efe6" fill="none" opacity="0.85">
            <circle cx="80" cy="72" r="3" stroke-width="1.8" />
            <circle cx="89" cy="63" r="2.2" stroke-width="1.5" />
            <circle cx="96" cy="76" r="1.8" stroke-width="1.3" />
            <circle cx="120" cy="96" r="2.6" stroke-width="1.5" />
            <circle cx="128" cy="88" r="1.8" stroke-width="1.2" />
          </g>
          <!-- 红鱼（摆锤右上） -->
          <g>
            <path d="M188 46 Q204 32 222 40 Q218 52 202 56 Q192 58 188 46 Z" fill="#d4402e" />
            <path d="M220 36 L236 28 L231 44 Z" fill="#d4402e" />
            <circle cx="196" cy="44" r="1.6" fill="#f5efe6" />
          </g>
          <!-- 白鱼（左下，红色鳍纹） -->
          <g>
            <path d="M28 132 Q46 116 66 124 Q60 138 44 142 Q33 145 28 132 Z" fill="#f5efe6" />
            <path d="M38 130 Q48 126 56 130" stroke="#d4402e" stroke-width="2.4" fill="none" />
            <path d="M64 120 L76 112 L72 126 Z" fill="#f5efe6" />
            <circle cx="36" cy="128" r="1.4" fill="#8a4a34" />
          </g>
          <!-- 小红鱼（右缘） -->
          <g>
            <ellipse cx="266" cy="152" rx="8" ry="4.5" fill="#d4402e" />
            <path d="M274 152 L283 147 L283 157 Z" fill="#d4402e" />
          </g>
          <!-- 回形涡卷（右侧大卷纹） -->
          <g stroke="#f5efe6" stroke-width="3.4" stroke-linecap="round" fill="none" opacity="0.9">
            <path d="M232 104 C 252 96, 264 110, 254 122 C 246 131, 232 127, 234 116" />
            <path d="M244 78 Q268 84 266 112 Q264 132 242 138" />
          </g>
          <!-- 白蝶形小鱼（中下） -->
          <path
            d="M112 150 L124 158 L112 166 L116 158 Z M136 150 L124 158 L136 166 L132 158 Z"
            fill="#f5efe6"
            opacity="0.92"
          />
          <!-- 扇贝（底中） -->
          <g>
            <path d="M138 178 A 14 14 0 0 1 166 178 Z" fill="#f5efe6" opacity="0.92" />
            <path d="M145 178 L152 166 L159 178" stroke="#8a4a34" stroke-width="1.4" fill="none" />
          </g>
          <!-- 散点 -->
          <g fill="#f5efe6" opacity="0.7">
            <circle cx="176" cy="150" r="1.8" />
            <circle cx="184" cy="142" r="1.4" />
            <circle cx="30" cy="96" r="1.6" />
          </g>
        </svg>

        <!-- 摆锤（杆 + 棱纹盘，绕窗顶悬挂点往复摆动） -->
        <div class="senro-clock__swing" aria-hidden="true">
          <span class="senro-clock__rod" />
          <span class="senro-clock__disc" />
        </div>

        <!-- 玻璃反光 -->
        <span class="senro-clock__glass" aria-hidden="true" />
        <!-- 窗底上拱红木弧（实拍窗底弧线） -->
        <span class="senro-clock__arch" aria-hidden="true" />
      </div>

      <!-- 底部深色基座带 -->
      <span class="senro-clock__base" aria-hidden="true" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* ===== 老式木壳挂钟：尺寸均由整机宽度 --senro-clock-size 派生（比例 1:1.475） ===== */
.senro-clock {
  --senro-dial: calc(var(--senro-clock-size) * 0.62);
  display: inline-block;
}

/* 枣红木壳（受光/背光渐变 + 磨损高光棱） */
.senro-clock__case {
  position: relative;
  width: var(--senro-clock-size);
  height: calc(var(--senro-clock-size) * 1.475);
  border-radius: calc(var(--senro-clock-size) * 0.045);
  background: linear-gradient(90deg, #571f14 0%, #7d3526 14%, #6e2a1e 55%, #4c1a10 100%);
  box-shadow:
    0 calc(var(--senro-clock-size) * 0.05) calc(var(--senro-clock-size) * 0.14) rgba(50, 18, 8, 0.4),
    inset 0 2px 0 rgba(255, 170, 140, 0.22),
    inset 0 -2px 0 rgba(0, 0, 0, 0.35);
}

/* 浅橙木纹面板（内嵌红框，大圆角） */
.senro-clock__panel {
  position: absolute;
  top: 2.8%;
  left: 8%;
  right: 8%;
  height: 54%;
  border-radius: calc(var(--senro-clock-size) * 0.055);
  background:
    repeating-linear-gradient(90deg, rgba(190, 118, 40, 0.32) 0 3px, rgba(255, 255, 255, 0) 3px 17px),
    repeating-linear-gradient(90deg, rgba(255, 226, 160, 0.3) 0 1px, rgba(255, 255, 255, 0) 1px 27px),
    linear-gradient(180deg, #f0bf70 0%, #e8b25e 55%, #dda44e 100%);
  box-shadow:
    inset 0 2px 5px rgba(255, 236, 190, 0.4),
    inset 0 -4px 8px rgba(150, 90, 25, 0.35),
    0 1px 0 rgba(255, 200, 160, 0.18);
}

/* 表盘：细银圈 + 银白盘面 + 玻璃高光 */
.senro-clock__face {
  position: absolute;
  top: calc(var(--senro-clock-size) * 0.083);
  left: 50%;
  width: var(--senro-dial);
  height: var(--senro-dial);
  transform: translateX(-50%);
  border-radius: 50%;
  background:
    radial-gradient(circle at 38% 30%, rgba(255, 255, 255, 0.65), rgba(255, 255, 255, 0) 55%),
    linear-gradient(180deg, #f0f0ee 0%, #e2e2e0 62%, #c9c9c6 100%);
  box-shadow:
    0 0 0 calc(var(--senro-dial) * 0.012) #b9b9b6,
    0 0 0 calc(var(--senro-dial) * 0.026) #d9d9d6,
    0 0 0 calc(var(--senro-dial) * 0.034) #8f8f8c,
    inset 0 calc(var(--senro-dial) * 0.03) calc(var(--senro-dial) * 0.09) rgba(120, 120, 116, 0.32),
    0 calc(var(--senro-dial) * 0.05) calc(var(--senro-dial) * 0.1) rgba(50, 18, 8, 0.35);
}

/* 分钟刻度 */
.senro-clock__tick {
  position: absolute;
  top: 50%;
  left: 50%;
  width: calc(var(--senro-dial) * 0.011);
  min-width: 1px;
  height: calc(var(--senro-dial) * 0.038);
  border-radius: 1px;
  background: #2a2a2c;
}

/* 数字钟点（黑色衬线粗体，实拍同款版式） */
.senro-clock__numeral {
  position: absolute;
  top: 50%;
  left: 50%;
  font-family: Georgia, 'Times New Roman', 'STSong', serif;
  font-weight: 700;
  font-size: calc(var(--senro-dial) * 0.115);
  line-height: 1;
  color: #17171a;
  user-select: none;
}

/* 星标（表盘中轴上方） */
.senro-clock__brand {
  position: absolute;
  top: 26%;
  left: 50%;
  transform: translateX(-50%);
  color: #2a2a2c;
  user-select: none;
}

.senro-clock__star {
  display: block;
  width: calc(var(--senro-dial) * 0.12);
  height: calc(var(--senro-dial) * 0.12);
}

/* 上弦孔（中轴下方两枚，银圈包边） */
.senro-clock__hole {
  position: absolute;
  top: 62%;
  width: calc(var(--senro-dial) * 0.07);
  height: calc(var(--senro-dial) * 0.07);
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #4a4a4c, #131315 70%);
  box-shadow:
    0 0 0 calc(var(--senro-dial) * 0.016) #c6c6c3,
    inset 0 1px 2px rgba(0, 0, 0, 0.6);

  &--l {
    left: calc(50% - var(--senro-dial) * 0.15);
    transform: translateX(-50%);
  }

  &--r {
    left: calc(50% + var(--senro-dial) * 0.15);
    transform: translateX(-50%);
  }
}

/* 指针（黑色时 / 分针 + 金色秒针） */
.senro-clock__hand {
  position: absolute;
  bottom: 50%;
  left: 50%;
  transform-origin: 50% 100%;

  &--hour {
    width: calc(var(--senro-dial) * 0.055);
    height: calc(var(--senro-dial) * 0.28);
    border-radius: calc(var(--senro-dial) * 0.028);
    background: #1c1c1e;
  }

  &--minute {
    width: calc(var(--senro-dial) * 0.04);
    height: calc(var(--senro-dial) * 0.42);
    border-radius: calc(var(--senro-dial) * 0.02);
    background: #1c1c1e;
  }

  &--second {
    width: calc(var(--senro-dial) * 0.016);
    height: calc(var(--senro-dial) * 0.46);
    border-radius: calc(var(--senro-dial) * 0.01);
    background: #d9a11b;
  }
}

/* 中心轴点：黑轴 + 金点（实拍同款） */
.senro-clock__axis {
  position: absolute;
  top: 50%;
  left: 50%;
  width: calc(var(--senro-dial) * 0.1);
  height: calc(var(--senro-dial) * 0.1);
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: #1c1c1e;

  &::after {
    content: '';
    position: absolute;
    inset: 28%;
    border-radius: 50%;
    background: #d9a11b;
  }
}

/* 玻璃摆锤窗：暗红内膛 */
.senro-clock__window {
  position: absolute;
  top: 60%;
  bottom: 6.5%;
  left: 13%;
  right: 13%;
  overflow: hidden;
  border-radius: calc(var(--senro-clock-size) * 0.02);
  background: linear-gradient(180deg, #3a1812 0%, #4c211a 55%, #59271d 100%);
  box-shadow:
    inset 0 calc(var(--senro-clock-size) * 0.025) calc(var(--senro-clock-size) * 0.07) rgba(0, 0, 0, 0.5);
}

/* 装饰画：铺满摆锤窗 */
.senro-clock__art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* 摆锤：绕窗顶悬挂点往复摆动（零宽容器定点旋转） */
.senro-clock__swing {
  position: absolute;
  top: 2%;
  left: 50%;
  width: 0;
  height: 0;
  animation: senro-clock-swing 1.9s ease-in-out infinite alternate;
}

.senro-clock__rod {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--senro-clock-size) * 0.011);
  min-width: 1.5px;
  height: calc(var(--senro-clock-size) * 0.11);
  transform: translateX(-50%);
  background: linear-gradient(180deg, #c9c9c5, #8f8f8c);
}

/* 棱纹摆锤盘：放射条纹 + 银圈 + 中心盖（盘径收小，完整悬于窗底拱弧之上） */
.senro-clock__disc {
  position: absolute;
  top: calc(var(--senro-clock-size) * 0.11);
  left: 0;
  width: calc(var(--senro-clock-size) * 0.24);
  aspect-ratio: 1;
  transform: translateX(-50%);
  border-radius: 50%;
  background: repeating-conic-gradient(from 8deg, #e2e2df 0deg 7deg, #b5b5b2 7deg 14deg);
  box-shadow:
    0 0 0 calc(var(--senro-clock-size) * 0.012) #a8a8a5,
    0 calc(var(--senro-clock-size) * 0.02) calc(var(--senro-clock-size) * 0.05) rgba(0, 0, 0, 0.45);

  &::after {
    content: '';
    position: absolute;
    inset: 30%;
    border-radius: 50%;
    background: radial-gradient(circle at 40% 35%, #e6e6e3, #a8a8a5 80%);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.25);
  }
}

@keyframes senro-clock-swing {
  from {
    transform: rotate(-12deg);
  }
  to {
    transform: rotate(12deg);
  }
}

/* 玻璃反光层 */
.senro-clock__glass {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    rgba(255, 255, 255, 0.14) 0%,
    rgba(255, 255, 255, 0.05) 28%,
    rgba(255, 255, 255, 0) 45%,
    rgba(255, 255, 255, 0.08) 78%,
    rgba(255, 255, 255, 0.02) 100%
  );
  pointer-events: none;
}

/* 窗底上拱红木弧（实拍窗底弧线） */
.senro-clock__arch {
  position: absolute;
  bottom: 0;
  left: -14%;
  width: 128%;
  height: 17%;
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  background: linear-gradient(180deg, #7d3526 0%, #571f14 100%);
  box-shadow: inset 0 2px 0 rgba(255, 170, 140, 0.18);
  pointer-events: none;
}

/* 底部深色基座带 */
.senro-clock__base {
  position: absolute;
  bottom: 0;
  left: 1.5%;
  right: 1.5%;
  height: 5%;
  border-radius: calc(var(--senro-clock-size) * 0.025);
  background: linear-gradient(180deg, #5c2418 0%, #3f150c 100%);
  box-shadow: inset 0 1px 0 rgba(255, 170, 140, 0.16);
}

/* 弱动效偏好：停摆 + 关闭秒针跳动 */
@media (prefers-reduced-motion: reduce) {
  .senro-clock__swing {
    animation: none;
    transform: rotate(0deg);
  }

  .senro-clock__hand {
    transition: none;
  }
}
</style>
