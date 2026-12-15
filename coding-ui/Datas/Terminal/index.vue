<!--
  【组件】Terminal 终端设备框
  【说明】移动端（仅竖版）/ 平板端（竖横）/ 网页端（仅横版）外壳；默认插槽为屏幕内容。
  【注意】web 的开合动画由 animate 控制，默认关闭。

  【用法】
  <SeedTerminal type="mobile" />
  <SeedTerminal type="tablet" orientation="landscape" />
  <SeedTerminal type="web" :animate="true">屏幕内容</SeedTerminal>
-->
<script lang="ts">
export type { TerminalOrientation, TerminalType } from './types'
</script>
<template>
  <div
    class="senro-terminal"
    :class="[
      `senro-terminal--${resolvedType}`,
      `is-${resolvedOrientation}`,
      { 'is-animate': resolvedType === 'web' && animate },
    ]"
  >
    <!-- 移动端 -->
    <div v-if="resolvedType === 'mobile'" class="senro-terminal__device">
      <span class="senro-terminal__btn senro-terminal__btn--mute" aria-hidden="true" />
      <span class="senro-terminal__btn senro-terminal__btn--vol-up" aria-hidden="true" />
      <span class="senro-terminal__btn senro-terminal__btn--vol-down" aria-hidden="true" />
      <span class="senro-terminal__btn senro-terminal__btn--power" aria-hidden="true" />
      <div class="senro-terminal__bezel">
        <span class="senro-terminal__notch" aria-hidden="true" />
        <div class="senro-terminal__screen-body">
          <slot>
            <div class="senro-terminal__placeholder">Mobile</div>
          </slot>
        </div>
      </div>
    </div>

    <!-- 平板端 -->
    <div v-else-if="resolvedType === 'tablet'" class="senro-terminal__device">
      <div class="senro-terminal__bezel">
        <span class="senro-terminal__camera" aria-hidden="true" />
        <div class="senro-terminal__screen-body">
          <slot>
            <div class="senro-terminal__placeholder">Tablet</div>
          </slot>
        </div>
      </div>
    </div>

    <!-- 网页端（笔记本） -->
    <div v-else class="senro-terminal__laptop">
      <div class="senro-terminal__lid">
        <span class="senro-terminal__lid-edge" aria-hidden="true" />
        <span class="senro-terminal__webcam" aria-hidden="true" />
        <div class="senro-terminal__display">
          <div class="senro-terminal__screen-body">
            <slot>
              <div class="senro-terminal__placeholder">Web</div>
            </slot>
          </div>
        </div>
        <span class="senro-terminal__chin" aria-hidden="true" />
      </div>
      <div class="senro-terminal__keyboard" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TerminalOrientation, TerminalType } from './types'

defineOptions({ name: 'SeedTerminal' })

const props = withDefaults(
  defineProps<{
    /** 终端类型 */
    type?: TerminalType
    /** 屏幕方向（mobile 强制竖版；web 强制横版） */
    orientation?: TerminalOrientation
    /** 网页端是否播放开合动画（默认关） */
    animate?: boolean
  }>(),
  {
    type: 'mobile',
    orientation: 'portrait',
    animate: false,
  },
)

const resolvedType = computed<TerminalType>(() => props.type)

const resolvedOrientation = computed<TerminalOrientation>(() => {
  if (props.type === 'mobile') return 'portrait'
  if (props.type === 'web') return 'landscape'
  return props.orientation
})
</script>

<style scoped lang="scss">
@use './index.scss';

.senro-terminal__placeholder {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 100%;
  padding: 12px;
  font-size: 12px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.72);
  background: linear-gradient(160deg, #1e293b 0%, #0f172a 55%, #111827 100%);
}
</style>
