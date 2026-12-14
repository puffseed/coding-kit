<!--
  业务说明：coding-ui · 全局【公告板】组件（站点维护公告海报）
  - 用途：站点首页右下角常驻展示「站点维护公告」，样 kata 咔淘维护公告海报 100% 还原：
    多彩描边外框 + 白色衬边 + 青绿板面 + 黄色马克笔标题高亮 + 活页打孔内容纸 +
    手绘装饰（眼睛 / 包裹盒）+ 左下角品牌署名
  - 外观接入（已接入外观业务）：框架 / 文字 / 阴影 / 圆角走站点语义 Token（--surface / --title /
    --main-text / --shadow / --radius-*）随浅 / 深外观联动（纸面正文 = --main-text，深色下自动翻浅）；
    海报艺术色经组件 Token（--senro-notice-face / --senro-notice-face-deep / --senro-notice-highlight 等）
    暴露——板面色与深色调成对覆写即可整体换肤，五个特色主题已在 ui-variables/AppearanceVariable.css
    按主题覆写（浅色缺省 = 青绿 kata 海报原色）
  - 关闭：closable（默认 true）渲染右上角圆形关闭钮；默认隐藏，鼠标悬停公告板后显示
    （无 hover 能力的触控端常显）；点击派发 close（显隐由业务 v-if 控制，组件不自持状态）；
    推荐外层配 Transition name="notice-board-pop"（样式已内置）
  - 内容：title 公告名称（highlight 指定黄色马克笔高亮片段）；content 公告内容（\n 分段）；
    signName / signDate 署名与日期（可选，缺省不渲染）；brand 左下角品牌署名（可选）

  ========== 使用示例 ==========
  <NoticeBoard
    title="关于服务器升级维护通知"
    highlight="升级维护通知"
    :content="notice.content"
    brand="Acme"
    @close="onNoticeClose"
  />
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'NoticeBoard' })

/* ===== 手绘眼睛动效：瞳孔跟随鼠标方向 + 定时眨眼 ===== */
const eyesRef = ref<HTMLElement | null>(null)
/** 瞳孔相对眼眶中心的最大位移（px） */
const PUPIL_MAX_SHIFT = 3.5
let pointerFrame = 0
let latestPointer: { x: number, y: number } | null = null
let reduceMotionQuery: MediaQueryList | null = null

function applyPupilShift() {
  pointerFrame = 0
  if (!eyesRef.value || !latestPointer) return
  const eyes = eyesRef.value.querySelectorAll<HTMLElement>('.senro-notice-board__eye')
  eyes.forEach((eye) => {
    const rect = eye.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const dx = latestPointer!.x - (rect.left + rect.width / 2)
    const dy = latestPointer!.y - (rect.top + rect.height / 2)
    const distance = Math.hypot(dx, dy) || 1
    const ratio = Math.min(distance, 600) / 600
    const shiftX = Math.max(-PUPIL_MAX_SHIFT, Math.min(PUPIL_MAX_SHIFT, (dx / distance) * PUPIL_MAX_SHIFT * ratio))
    const shiftY = Math.max(-PUPIL_MAX_SHIFT, Math.min(PUPIL_MAX_SHIFT, (dy / distance) * PUPIL_MAX_SHIFT * ratio))
    eye.style.setProperty('--eye-pupil-x', `${shiftX.toFixed(2)}px`)
    eye.style.setProperty('--eye-pupil-y', `${shiftY.toFixed(2)}px`)
  })
}

function handlePointerMove(event: PointerEvent) {
  latestPointer = { x: event.clientX, y: event.clientY }
  if (reduceMotionQuery?.matches) return
  if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPupilShift)
}

onMounted(() => {
  reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', handlePointerMove)
  if (pointerFrame) cancelAnimationFrame(pointerFrame)
  pointerFrame = 0
})

const props = withDefaults(
  defineProps<{
    /** 公告名称（板面大标题） */
    title?: string
    /** 标题中需要黄色马克笔高亮的片段（须为 title 的子串，缺省不高亮） */
    highlight?: string
    /** 公告内容（\n 分段渲染进活页纸） */
    content?: string
    /** 署名（活页纸底部；缺省不渲染） */
    signName?: string
    /** 日期（活页纸底部；缺省不渲染） */
    signDate?: string
    /** 左下角品牌署名（缺省不渲染） */
    brand?: string
    /** 是否可关闭（右上角圆形关闭钮） */
    closable?: boolean
    /** 板面宽度（CSS 值，默认 320px） */
    width?: string
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    title: '',
    highlight: '',
    content: '',
    signName: '',
    signDate: '',
    brand: '',
    closable: true,
    width: '320px',
    ariaLabel: '站点公告',
  },
)

const emit = defineEmits<{
  /** 点击关闭钮（显隐由业务侧 v-if 控制） */
  close: []
}>()

/** 公告内容分段（空行滤除） */
const contentLines = computed(() =>
  props.content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean),
)

/** 标题高亮三段切分（highlight 非空且命中 title 才生效；未命中整题不高亮） */
const titleParts = computed(() => {
  const title = props.title
  const hit = props.highlight.trim()
  if (!hit || !title.includes(hit)) return null
  const index = title.indexOf(hit)
  return {
    before: title.slice(0, index),
    hit,
    after: title.slice(index + hit.length),
  }
})

/** 活页纸打孔列（8 孔） */
const HOLE_COUNT = 8
const holes = Array.from({ length: HOLE_COUNT }, (_, i) => i)
</script>

<template>
  <article
    class="senro-notice-board"
    :style="{ '--nb-width': width }"
    :aria-label="ariaLabel"
  >
    <!-- 关闭钮：白色圆钮压在多彩外框右上角 -->
    <button
      v-if="closable"
      type="button"
      class="senro-notice-board__close"
      aria-label="关闭公告"
      @click="emit('close')"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>

    <!-- 手绘装饰：左上外框眼睛 -->
    <span ref="eyesRef" class="senro-notice-board__eyes" aria-hidden="true">
      <span class="senro-notice-board__eye"><i /></span>
      <span class="senro-notice-board__eye"><i /></span>
    </span>

    <!-- 板面主体：多彩描边（渐变条） → 白色衬边 → 青绿板面 -->
    <div class="senro-notice-board__frame">
      <div class="senro-notice-board__mat">
        <div class="senro-notice-board__face">
          <h3 class="senro-notice-board__title">
            <template v-if="titleParts">
              {{ titleParts.before }}<mark class="senro-notice-board__mark">{{ titleParts.hit }}</mark>{{ titleParts.after }}
            </template>
            <template v-else>{{ title }}</template>
          </h3>

          <!-- 活页打孔内容纸（轻微左倾，贴白纸质感） -->
          <div class="senro-notice-board__paper">
            <span class="senro-notice-board__holes" aria-hidden="true">
              <i v-for="hole in holes" :key="hole" />
            </span>
            <div class="senro-notice-board__paper-body">
              <p v-for="(line, index) in contentLines" :key="index" class="senro-notice-board__line">{{ line }}</p>
              <div v-if="signName || signDate" class="senro-notice-board__sign">
                <p v-if="signName">{{ signName }}</p>
                <p v-if="signDate">{{ signDate }}</p>
              </div>
            </div>
          </div>

          <p v-if="brand" class="senro-notice-board__brand">{{ brand }}</p>

          <!-- 包裹盒：板面内部右下角（锚定板面，不再压内容纸 / 外溢板边） -->
          <svg class="senro-notice-board__parcel" viewBox="0 0 64 56" aria-hidden="true">
            <path d="M6 20 32 8l26 12v26L32 58 6 46z" fill="var(--senro-notice-parcel, #fdfaf3)" stroke="var(--senro-notice-parcel-line, #d8cfc0)" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M6 20l26 12 26-12M32 32v26" fill="none" stroke="var(--senro-notice-parcel-line, #d8cfc0)" stroke-width="1.6" />
            <path d="M32 32 19 26v-6l13 6 13-6v6z" fill="var(--senro-notice-parcel-tape, #f0e7d6)" />
          </svg>
        </div>
      </div>
    </div>
  </article>
</template>

<style lang="scss" scoped src="./index.scss"></style>
