<!--
  业务说明：coding-ui · Datas【横向滚动屏】组件（站点公告条形态）
  - 形态：版心 1024px 居中，高 48px；主题色淡洗染屏面 + 主题色走字，左侧广播指示灯呼吸闪烁
  - 外观：全部艺术色经组件 Token 取自主题 Token（--primary / --primary-bg / --primary-border /
    --error 等派生），浅色 / 深色 / 特色主题切换自动联动换肤，无恒定硬编码色
  - 滚动方式：自动轮播——全部消息以分隔符串接，无缝循环滚动（内容复制两份 + translateX(-50%) 技巧），
    时长按内容宽度与 speed（px/s）动态计算；悬停暂停阅读，移出续播
  - 关闭：closable（默认 true）渲染屏面右侧关闭钮；点击后记录当日日期到 localStorage（按 dismissKey 归档），
    **当日不再显示**（跨天自动恢复），同时派发 close 事件供业务侧联动
  - 补充约定：
    · prefers-reduced-motion：走字动画关闭，屏面静态展示消息首屏
    · localStorage 不可用（隐私模式 / 配额满）时降级为「仅本次会话内不显示」，不抛错

  ========== 使用示例 ==========
  <SeedMarquee
    :messages="['欢迎使用本站', '新功能已上线']"
    dismiss-key="senro:<project>:home-marquee:v1"
    speed="48"
    @close="onMarqueeClose"
  />
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

defineOptions({ name: 'SeedMarquee' })

const props = withDefaults(
  defineProps<{
    /** 轮播消息清单（以分隔符串接后无缝循环滚动；空数组时整屏不渲染） */
    messages?: string[]
    /** 走字速度（px / 秒） */
    speed?: number
    /** 是否可关闭（屏面右侧关闭钮；关闭当日不再显示） */
    closable?: boolean
    /**
     * 关闭记录的 localStorage 归档键（**项目级必填**，避免多站共键串关闭状态）
     * - 空字符串：不写 localStorage，仅本次会话内隐藏
     */
    dismissKey?: string
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    messages: () => [],
    speed: 48,
    closable: true,
    dismissKey: '',
    ariaLabel: '滚动公告屏',
  },
)

const emit = defineEmits<{
  /** 点击关闭钮（组件内部已记录当日不再显示；事件供业务侧联动） */
  close: []
}>()

/* ===== 显隐：当日关闭记录（localStorage，跨天自动恢复；存储不可用降级为会话内隐藏） ===== */
const visible = ref(true)

/** 本地日期串（YYYY-MM-DD，取本地时区；跨天边界以用户本地日历为准） */
function todayStamp(): string {
  const now = new Date()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function readDismissedDate(): string | null {
  if (!props.dismissKey) return null
  try {
    return window.localStorage.getItem(props.dismissKey)
  } catch {
    return null
  }
}

function persistDismissal(): void {
  if (!props.dismissKey) return
  try {
    window.localStorage.setItem(props.dismissKey, todayStamp())
  } catch {
    /* 存储不可用：静默降级为仅本次会话内隐藏 */
  }
}

function evaluateVisibility(): void {
  visible.value = readDismissedDate() !== todayStamp()
}

function handleClose(): void {
  persistDismissal()
  visible.value = false
  emit('close')
}

onMounted(evaluateVisibility)

/** dismissKey 变化（业务复用组件挂不同公告）时重评显隐 */
watch(
  () => props.dismissKey,
  () => evaluateVisibility(),
)

/* ===== 走字时长：按内容半宽 / speed 动态计算（无缝循环 = 平移一个内容组宽度） ===== */
const trackRef = ref<HTMLElement | null>(null)
const loopDuration = ref(0)
let resizeObserver: ResizeObserver | null = null

/** 消息串接（空消息滤除；屏面为空时也不渲染走字动画） */
const displayMessages = computed(() => props.messages.map((msg) => msg.trim()).filter(Boolean))

const trackStyle = computed(() =>
  loopDuration.value > 0
    ? { '--senro-marquee-duration': `${loopDuration.value}s` }
    : undefined,
)

function measureTrack(): void {
  const track = trackRef.value
  if (!track) return
  const halfWidth = track.scrollWidth / 2
  const speed = props.speed > 0 ? props.speed : 48
  loopDuration.value = halfWidth > 0 ? halfWidth / speed : 0
}

onMounted(() => {
  nextTick(measureTrack)
  /* 内容宽度随视口字体变化时重算（ResizeObserver 兜底，观察销毁于卸载前） */
  if (trackRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => measureTrack())
    resizeObserver.observe(trackRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

watch(
  () => props.messages,
  () => nextTick(measureTrack),
  { deep: true },
)
</script>

<template>
  <div v-if="visible && displayMessages.length" class="senro-marquee" role="status" :aria-label="ariaLabel">
    <div class="senro-marquee__frame">
      <!-- 广播指示灯：呼吸闪烁 -->
      <span class="senro-marquee__lamp" aria-hidden="true" />

      <!-- 走字视口：内容复制两份 + translateX(-50%) 无缝循环 -->
      <div class="senro-marquee__viewport">
        <div ref="trackRef" class="senro-marquee__track" :style="trackStyle">
          <span v-for="copy in 2" :key="copy" class="senro-marquee__group" :aria-hidden="copy === 2">
            <span v-for="(msg, index) in displayMessages" :key="index" class="senro-marquee__item">
              {{ msg }}
              <i class="senro-marquee__sep" aria-hidden="true">◆</i>
            </span>
          </span>
        </div>
      </div>

      <!-- 关闭钮：当日不再显示 -->
      <button
        v-if="closable"
        type="button"
        class="senro-marquee__close"
        aria-label="关闭滚动公告（今日不再显示）"
        @click="handleClose"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
