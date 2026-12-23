<!--
  业务说明：coding-ui · 数据展示【VideoPlayer】视频播放器（自绘控制条）
  - 能力：播放 / 暂停、快进（+10s）、快退（−10s）、进度条点击 / 拖拽跳转、封面（poster；缺省取视频首帧）、
    时长 / 当前进度回显、下载（download 或 download-name 可关）、静音切换
  - 形态：视频区 + 底部控制条（播放 / 快退 / 快进 / 进度条 / 时间 / 静音 / 下载）；
    视频铺满容器宽度，height 控视频区高度（缺省 420px）
  - 事件：play / pause / ended（业务可接管）

  ========== 使用示例 ==========
  <SeedVideoPlayer src="/demo.mp4" poster="/cover.jpg" download-name="非遗剪纸" />
  <SeedVideoPlayer :src="url" :download="false" height="480px" @ended="onEnd" />
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

defineOptions({ name: 'SeedVideoPlayer' })

const props = withDefaults(
  defineProps<{
    /** 视频地址 */
    src?: string
    /** 封面地址（缺省取视频首帧自动呈现） */
    poster?: string
    /** 无障碍名称 */
    ariaLabel?: string
    /** 播放器标题（下载文件名缺省取 title 或地址文件名） */
    title?: string
    /** 视频区高度（CSS 高度值） */
    height?: string
    /** 是否显示下载按钮（下载文件名经 download-name，缺省取 title 或地址文件名） */
    download?: boolean
    /** 下载文件名（缺省 title 或地址文件名） */
    downloadName?: string
    /** 快进 / 快退步长秒数 */
    seekStep?: number
  }>(),
  {
    src: '',
    poster: '',
    ariaLabel: '视频播放器',
    title: '',
    height: '420px',
    download: true,
    downloadName: '',
    seekStep: 10,
  },
)

const emit = defineEmits<{
  play: []
  pause: []
  ended: []
}>()

const videoRef = ref<HTMLVideoElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const playing = ref(false)
const muted = ref(false)
const current = ref(0)
const duration = ref(0)

const progress = computed(() => (duration.value > 0 ? (current.value / duration.value) * 100 : 0))

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '00:00'
  const s = Math.floor(seconds)
  const pad = (n: number) => `${n}`.padStart(2, '0')
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`
}

const timeText = computed(() => `${formatTime(current.value)} / ${formatTime(duration.value)}`)

function togglePlay() {
  const video = videoRef.value
  if (!video) return
  if (video.paused) void video.play()
  else video.pause()
}

function seekBy(step: number) {
  const video = videoRef.value
  if (!video || !Number.isFinite(video.duration)) return
  video.currentTime = Math.min(Math.max(video.currentTime + step, 0), video.duration)
}

function seekTo(event: PointerEvent) {
  const video = videoRef.value
  if (!video || !Number.isFinite(video.duration)) return
  const bar = event.currentTarget as HTMLElement
  const rect = bar.getBoundingClientRect()
  const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
  video.currentTime = ratio * video.duration
}

/* 进度条按下拖动：捕获指针后左右实时跟随（移动即写入 currentTime），松开结束 */
const seeking = ref(false)

function onProgressDown(event: PointerEvent) {
  const video = videoRef.value
  if (!video || !Number.isFinite(video.duration)) return
  seeking.value = true
  const bar = event.currentTarget as HTMLElement
  try {
    bar.setPointerCapture(event.pointerId)
  } catch {
    // 捕获不可用时退化为 window 级监听
  }
  const onMove = (e: PointerEvent) => {
    if (!videoRef.value) return
    const rect = bar.getBoundingClientRect()
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
    videoRef.value.currentTime = ratio * videoRef.value.duration
  }
  const onUp = () => {
    seeking.value = false
    bar.removeEventListener('pointermove', onMove)
    bar.removeEventListener('pointerup', onUp)
    bar.removeEventListener('pointercancel', onUp)
    try {
      if (bar.hasPointerCapture(event.pointerId)) bar.releasePointerCapture(event.pointerId)
    } catch {
      // 释放失败忽略
    }
  }
  bar.addEventListener('pointermove', onMove)
  bar.addEventListener('pointerup', onUp)
  bar.addEventListener('pointercancel', onUp)
}

function toggleMute() {
  const video = videoRef.value
  if (!video) return
  video.muted = !video.muted
  muted.value = video.muted
}

function onDownload(event: Event) {
  if (!props.download) return
  /* 携带 download 属性的锚点由浏览器接管；本方法仅兜底处理跨域下载失败提示语义 */
  const anchor = event.currentTarget as HTMLAnchorElement
  if (!anchor.download) event.preventDefault()
}

const downloadFileName = computed(() => {
  if (props.downloadName) return props.downloadName
  if (props.title) return props.title
  const last = props.src.split('/').pop() || 'video'
  return decodeURIComponent(last.split('?')[0] || 'video')
})

onMounted(() => {
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})

/* ===== 舞台高度：auto = 16:9 自适应（无黑边、视频完整显示），其余按传入 CSS 高度定高 ===== */
const stageStyle = computed(() =>
  props.height === 'auto' ? { height: 'auto', aspectRatio: '16 / 9' } : { height: props.height },
)

/* ===== 全屏（Full screen API；Esc / 再次点击退出） ===== */
const fullscreen = ref(false)

function toggleFullscreen() {
  const root = stageRef.value?.parentElement
  if (!root) return
  if (document.fullscreenElement) {
    void document.exitFullscreen()
  } else {
    void (root.requestFullscreen?.() ?? (root as HTMLElement & { webkitRequestFullscreen?: () => void }).webkitRequestFullscreen?.())
  }
}

function onFullscreenChange() {
  fullscreen.value = document.fullscreenElement === stageRef.value?.parentElement
}
</script>

<template>
  <div class="senro-video-player" role="region" :aria-label="ariaLabel">
    <!-- 视频区：铺满容器宽；poster 封面（缺省取首帧） -->
    <div ref="stageRef" class="senro-video-player__stage" :style="stageStyle">
      <video
        v-if="src"
        ref="videoRef"
        class="senro-video-player__video"
        :src="src"
        :poster="poster || undefined"
        preload="metadata"
        disablepictureinpicture
        controlslist="nodownload nofullscreen noremoteplayback noplaybackrate"
        :aria-label="ariaLabel"
        @play="playing = true; emit('play')"
        @pause="playing = false; emit('pause')"
        @ended="playing = false; emit('ended')"
        @timeupdate="current = videoRef?.currentTime ?? 0"
        @loadedmetadata="duration = videoRef?.duration ?? 0"
        @durationchange="duration = videoRef?.duration ?? 0"
      />
      <div v-else class="senro-video-player__fallback">请在业务中传入可播放的视频 src</div>
    </div>

    <!-- 底部控制条：播放 · 快退 · 快进 · 进度条 · 时间 · 静音 · 下载 -->
    <div v-if="src" class="senro-video-player__bar">
      <button
        type="button"
        class="senro-video-player__btn"
        :aria-label="playing ? '暂停' : '播放'"
        @click="togglePlay"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none" aria-hidden="true">
          <path v-if="!playing" d="M8 5v14l11-7z" />
          <path v-else d="M6 5h4v14H6zM14 5h4v14h-4z" />
        </svg>
      </button>

      <button type="button" class="senro-video-player__btn" aria-label="快退" @click="seekBy(-seekStep)">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M11 17A5 5 0 1 0 6.5 9" /><path d="M6 4v5h5" />
        </svg>
      </button>
      <button type="button" class="senro-video-player__btn" aria-label="快进" @click="seekBy(seekStep)">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M13 17a5 5 0 1 1 4.5-8" /><path d="M18 4v5h-5" />
        </svg>
      </button>

      <!-- 进度条（点击 / 按下拖拽实时跳转；已播主色填充，拖动中拇指放大反馈） -->
      <div
        class="senro-video-player__progress"
        :class="{ 'senro-video-player__progress--seeking': seeking }"
        role="slider"
        aria-label="播放进度"
        :aria-valuenow="Math.round(progress)"
        aria-valuemin="0"
        aria-valuemax="100"
        @pointerdown="onProgressDown"
        @click="seekTo($event as PointerEvent)"
      >
        <span class="senro-video-player__progress-fill" :style="{ width: `${progress}%` }" />
        <span class="senro-video-player__progress-thumb" :style="{ left: `${progress}%` }" />
      </div>

      <span class="senro-video-player__time" aria-label="播放时间">{{ timeText }}</span>

      <button type="button" class="senro-video-player__btn" :aria-label="muted ? '取消静音' : '静音'" @click="toggleMute">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
          <path v-if="!muted" d="M16.5 8.5a5 5 0 0 1 0 7" />
          <path v-else d="M17 9l4 6M21 9l-4 6" />
        </svg>
      </button>

      <a
        v-if="download"
        class="senro-video-player__btn senro-video-player__download"
        :href="src"
        :download="downloadFileName"
        aria-label="下载视频"
        @click="onDownload"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
        </svg>
      </a>

      <!-- 全屏（Full screen API；Esc / 再次点击退出） -->
      <button type="button" class="senro-video-player__btn" :aria-label="fullscreen ? '退出全屏' : '全屏'" @click="toggleFullscreen">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <g v-if="!fullscreen">
            <path d="M4 9V4h5" /><path d="M20 9V4h-5" /><path d="M4 15v5h5" /><path d="M20 15v5h-5" />
          </g>
          <g v-else>
            <path d="M9 4v5H4" /><path d="M15 4v5h5" /><path d="M9 20v-5H4" /><path d="M15 20v-5h5" />
          </g>
        </svg>
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-video-player {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  /* 底色透明：黑底仅由视频舞台承担，避免圆角裁剪处露出黑色角标 */
  background: transparent;
}

/* 全屏态：舞台充满剩余高度（忽略定高），根底色转黑铺满屏幕 */
.senro-video-player:fullscreen {
  background: #000;

  .senro-video-player__stage {
    height: auto !important;
    flex: 1;
    aspect-ratio: auto !important;
  }
}

/* 视频区：铺满容器宽，视频等比 contain 居中 */
.senro-video-player__stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
}

.senro-video-player__video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;

  /* 隐藏 Chrome 悬停时注入的原生覆盖按钮（画中画 / 投放）——控制统一由底部自绘控制条承担 */
  &::-webkit-media-controls-enclosure {
    display: none !important;
  }
}

.senro-video-player__fallback {
  padding: var(--size-24, 24px);
  color: rgb(255 255 255 / 60%);
  font-size: var(--fs-13, 13px);
}

/* ===== 底部控制条 ===== */
.senro-video-player__bar {
  display: flex;
  align-items: center;
  gap: var(--size-8, 8px);
  padding: var(--size-8, 8px) var(--size-12, 12px);
  background: var(--surface);
  border-top: var(--border-1, 1px) solid var(--border);
  /* 自带底圆角：不依赖根元素裁剪，任何外层容器都不会遮挡圆角 */
  border-radius: 0 0 var(--radius-md, 8px) var(--radius-md, 8px);
}

.senro-video-player__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-30, 30px);
  height: var(--size-30, 30px);
  padding: 0;
  border: none;
  border-radius: var(--radius-sm, 6px);
  background: var(--fill);
  color: var(--main-text);
  cursor: pointer;
  transition: background var(--dur-fast, 0.15s) ease, color var(--dur-fast, 0.15s) ease;
  text-decoration: none;

  &:hover {
    background: var(--primary-bg);
    color: var(--primary);
  }
}

.senro-video-player__download {
  color: var(--main-text);
}

/* 进度条：细轨 + 主色已播填充 + 圆点拇指（点击 / 拖拽跳转） */
.senro-video-player__progress {
  position: relative;
  flex: 1;
  height: 6px;
  border-radius: var(--radius-pill, 999px);
  background: var(--fill);
  cursor: pointer;
  /* 拖动进度时不被触摸滚动打断 */
  touch-action: none;
}

/* 拖动中：拇指放大反馈 */
.senro-video-player__progress--seeking .senro-video-player__progress-thumb {
  width: 15px;
  height: 15px;
}

.senro-video-player__progress-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: var(--radius-pill, 999px);
  background: var(--primary);
}

.senro-video-player__progress-thumb {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: var(--radius-pill, 999px);
  background: var(--primary);
  transform: translate(-50%, -50%);
  box-shadow: 0 0 0 2px var(--surface);
  pointer-events: none;
}

.senro-video-player__time {
  flex-shrink: 0;
  color: var(--secondary-text);
  font-size: var(--fs-12, 12px);
  line-height: var(--lh-20, 20px);
  font-variant-numeric: tabular-nums;
}
</style>
