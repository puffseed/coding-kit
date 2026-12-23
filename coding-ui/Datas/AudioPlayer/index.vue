<!--
  业务说明：coding-ui · 全局【音频播放器】（Datas）
  - 紧凑胶囊两行布局：上排 播放/暂停 + 波形条；下排 播放进度条（点击跳转）+ 时间（已播 / 总时长）；底色走外观 Token（--surface-secondary）
  - src 为音频地址；无 src 时按钮禁用
  - 播放钮悬停：主色加深 + 轻微放大；波形为装饰脉冲（播放中加强动效）
  - @play / @pause / @ended 供业务接管

  ========== 使用示例 ==========
  <SeedAudioPlayer src="/demo.mp3" />
  <SeedAudioPlayer :src="url" aria-label="旁白试听" @ended="onEnded" />
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

defineOptions({ name: 'SeedAudioPlayer' })

const props = withDefaults(
  defineProps<{
    /** 音频地址 */
    src?: string
    /** 无障碍名称 */
    ariaLabel?: string
  }>(),
  {
    src: '',
    ariaLabel: '音频播放器',
  },
)

const emit = defineEmits<{
  play: []
  pause: []
  ended: []
}>()

const audioRef = ref<HTMLAudioElement | null>(null)
const playing = ref(false)
const currentSec = ref(0)
const durationSec = ref(0)

/** 波形条相对高度（装饰） */
const WAVE_BARS = [0.35, 0.7, 0.5, 1, 0.6, 0.35, 0.85, 0.5] as const

const progress = computed(() => (durationSec.value > 0 ? (currentSec.value / durationSec.value) * 100 : 0))

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

const currentLabel = computed(() => formatTime(currentSec.value))
const durationLabel = computed(() => formatTime(durationSec.value))

/** 进度条点击跳转 */
function seekTo(event: MouseEvent) {
  const el = audioRef.value
  if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return
  const bar = event.currentTarget as HTMLElement
  const rect = bar.getBoundingClientRect()
  const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
  el.currentTime = ratio * el.duration
  currentSec.value = el.currentTime
}

function syncPlaying() {
  const el = audioRef.value
  playing.value = Boolean(el && !el.paused && !el.ended)
}

async function toggle() {
  const el = audioRef.value
  if (!el || !props.src) return
  if (el.paused) {
    try {
      await el.play()
      emit('play')
    } catch {
      /* 自动播放策略等：保持暂停 */
    }
  } else {
    el.pause()
    emit('pause')
  }
  syncPlaying()
}

function onTimeUpdate() {
  currentSec.value = audioRef.value?.currentTime ?? 0
}

function onEnded() {
  playing.value = false
  currentSec.value = 0
  emit('ended')
}

watch(
  () => props.src,
  () => {
    playing.value = false
    currentSec.value = 0
    durationSec.value = 0
    const el = audioRef.value
    if (el) {
      el.pause()
      el.load()
    }
  },
)

onBeforeUnmount(() => {
  audioRef.value?.pause()
})
</script>

<template>
  <div
    class="senro-audio-player"
    :class="{ 'senro-audio-player--playing': playing }"
    role="group"
    :aria-label="ariaLabel"
  >
    <audio
      ref="audioRef"
      class="senro-audio-player__media"
      :src="src || undefined"
      preload="metadata"
      @play="syncPlaying"
      @pause="syncPlaying"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="durationSec = audioRef?.duration ?? 0"
      @durationchange="durationSec = audioRef?.duration ?? 0"
      @ended="onEnded"
    />

    <!-- 上排：播放钮 + 波形 -->
    <div class="senro-audio-player__row">
      <button
        type="button"
        class="senro-audio-player__play"
        :disabled="!src"
        :aria-label="playing ? '暂停' : '播放'"
        @click="toggle"
      >
        <svg v-if="!playing" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M8 5v14l11-7z" fill="currentColor" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
          <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
        </svg>
      </button>

      <div class="senro-audio-player__wave" aria-hidden="true">
        <span
          v-for="(h, i) in WAVE_BARS"
          :key="i"
          class="senro-audio-player__bar"
          :style="{ '--senro-bar-h': h }"
        />
      </div>
    </div>

    <!-- 下排：播放进度条（点击跳转）+ 时间（已播 / 总时长） -->
    <div class="senro-audio-player__footer">
      <div
        class="senro-audio-player__progress"
        role="slider"
        aria-label="播放进度"
        :aria-valuenow="Math.round(progress)"
        aria-valuemin="0"
        aria-valuemax="100"
        @click="seekTo"
      >
        <span class="senro-audio-player__progress-fill" :style="{ width: `${progress}%` }" />
        <span class="senro-audio-player__progress-thumb" :style="{ left: `${progress}%` }" />
      </div>
      <span class="senro-audio-player__time">{{ currentLabel }} / {{ durationLabel }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
