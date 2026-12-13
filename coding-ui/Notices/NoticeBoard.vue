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

<style lang="scss" scoped>
/* 海报艺术色（组件 Token，外观主题可整体覆写换肤） */
.senro-notice-board {
  /* 板面：青绿（kata 海报主色；特色主题经 AppearanceVariable.css 覆写换肤） */
  --senro-notice-face: #5ec8c2;
  /* 板面深色调（渐变暗端 / 打孔内阴影 / 内容纸投影的基色；与 face 成对覆写） */
  --senro-notice-face-deep: #0b3f3c;
  /* 马克笔高亮：明黄 */
  --senro-notice-highlight: #ffd93b;
  /* 多彩描边（海报外框彩虹条） */
  --senro-notice-rainbow: linear-gradient(135deg, #ffd93b 0%, #8fd0ff 30%, #ffb3c8 55%, #a7f0cf 78%, #ffd93b 100%);
  --senro-notice-parcel: #fdfaf3;
  --senro-notice-parcel-line: #d8cfc0;
  --senro-notice-parcel-tape: #f0e7d6;
  /* 板面深色字（标题 / 品牌在青绿底上恒用近黑，不随外观翻转） */
  --senro-notice-ink: #1b1b1b;
  /* 纸面正文：接语义主文本色（深色外观下自动翻浅，保证深色纸面可读） */
  --senro-notice-paper-text: var(--main-text, #3a3a3a);

  position: relative;
  width: var(--nb-width, 320px);
  max-width: 100%;
  font-family: var(--font-sans);
}

/* ===== 关闭钮：白色圆钮压在外框右上角；默认隐藏，悬停公告板后显示 ===== */
.senro-notice-board__close {
  position: absolute;
  top: calc(var(--size-8) * -1);
  right: calc(var(--size-8) * -1);
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: var(--border-1) solid var(--border);
  border-radius: 50%;
  background: var(--surface);
  color: var(--secondary-text);
  cursor: pointer;
  box-shadow: var(--shadow);
  opacity: 0;
  pointer-events: none;
  transition:
    opacity var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple),
    transform var(--dur-fast) var(--ease-apple),
    box-shadow var(--dur-fast) var(--ease-apple);

  svg {
    width: 13px;
    height: 13px;
  }

  &:hover {
    color: var(--error);
    transform: scale(1.08);
    box-shadow: 0 4px 12px color-mix(in srgb, var(--error) 25%, transparent);
  }

  &:focus-visible {
    opacity: 1;
    pointer-events: auto;
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-notice-board:hover .senro-notice-board__close {
  opacity: 1;
  pointer-events: auto;
}

/* 触控等无 hover 能力设备：关闭钮常显，避免无法关闭 */
@media (hover: none) {
  .senro-notice-board__close {
    opacity: 1;
    pointer-events: auto;
  }
}

/* ===== 多彩描边（渐变条承载） → 白色衬边 ===== */
.senro-notice-board__frame {
  padding: 3px;
  border-radius: calc(var(--radius-md) + 3px);
  background: var(--senro-notice-rainbow);
  box-shadow: var(--shadow);
}

.senro-notice-board__mat {
  padding: var(--size-10);
  border-radius: var(--radius-md);
  background: var(--surface);
}

/* ===== 青绿板面 ===== */
.senro-notice-board__face {
  position: relative;
  padding: var(--size-12) var(--size-16) var(--size-14);
  border-radius: var(--radius-sm);
  background: linear-gradient(160deg, color-mix(in srgb, var(--senro-notice-face) 92%, #ffffff) 0%, var(--senro-notice-face) 46%, color-mix(in srgb, var(--senro-notice-face) 90%, var(--senro-notice-face-deep, #0b3f3c)) 100%);
}

/* ===== 大标题：居中加粗近黑 + 黄色马克笔高亮片段 ===== */
.senro-notice-board__title {
  position: relative;
  z-index: 1;
  margin: 0 0 var(--size-16);
  text-align: center;
  font-size: var(--fs-20);
  font-weight: 900;
  line-height: 1.35;
  color: var(--senro-notice-ink);
  word-break: break-word;
}

.senro-notice-board__mark {
  padding: 0 var(--size-6);
  border-radius: 3px;
  background: linear-gradient(180deg, transparent 10%, var(--senro-notice-highlight) 10% 94%, transparent 94%);
  color: var(--senro-notice-ink);
}

/* ===== 活页打孔内容纸 ===== */
.senro-notice-board__paper {
  position: relative;
  z-index: 1;
  margin-left: var(--size-20);
  padding: var(--size-16) var(--size-14) var(--size-16) var(--size-20);
  border-radius: var(--radius-xs);
  background: var(--surface);
  box-shadow: 0 3px 10px color-mix(in srgb, var(--senro-notice-face-deep, #0b3f3c) 30%, transparent);
}

/* 打孔列：孔色透出板面青绿，带内圈阴影模拟活页孔 */
.senro-notice-board__holes {
  position: absolute;
  top: var(--size-12);
  bottom: var(--size-12);
  left: -var(--size-6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;

  i {
    width: var(--size-12);
    height: var(--size-12);
    border-radius: 50%;
    background: var(--senro-notice-face);
    box-shadow:
      inset 0 1px 2px color-mix(in srgb, var(--senro-notice-face-deep, #0b3f3c) 55%, transparent),
      0 1px 0 rgba(255, 255, 255, 0.9);
  }
}

.senro-notice-board__paper-body {
  max-height: 300px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.senro-notice-board__line {
  margin: 0 0 var(--size-8);
  font-size: var(--fs-12);
  font-weight: 500;
  line-height: 1.72;
  color: var(--senro-notice-paper-text);
  word-break: break-word;

  &:last-child {
    margin-bottom: 0;
  }
}

/* 署名区：加粗左对齐（海报原样式） */
.senro-notice-board__sign {
  margin-top: var(--size-12);

  p {
    margin: 0;
    font-size: var(--fs-12);
    font-weight: 700;
    line-height: 1.7;
    color: var(--senro-notice-ink);
  }
}

/* 包裹盒：板面右下角背景装饰——缩小置于文字层之下，半透明渐隐不遮挡内容 */
.senro-notice-board__parcel {
  position: absolute;
  right: var(--size-14);
  bottom: var(--size-8);
  z-index: 0;
  width: 46px;
  height: var(--size-40);
  opacity: 0.35;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

/* 品牌署名：板面左下角加粗近黑（置于包裹盒背景装饰之上） */
.senro-notice-board__brand {
  position: relative;
  z-index: 1;
  margin: var(--size-12) 0 0 var(--size-4);
  font-size: var(--fs-14);
  font-weight: 800;
  color: var(--senro-notice-ink);
}

/* ===== 手绘装饰 ===== */
/* 眼睛：压在左上外框上（海报同位） */
.senro-notice-board__eyes {
  position: absolute;
  top: -var(--size-14);
  left: var(--size-6);
  z-index: 2;
  display: flex;
  gap: 3px;
}

.senro-notice-board__eye {
  position: relative;
  width: var(--size-24);
  height: var(--size-24);
  border: 3px solid var(--senro-notice-ink);
  border-radius: 50%;
  background: #ffffff;
  overflow: hidden;
  /* 眨眼：整眼纵向压缩 → 复原（transform-origin 眼心，周期内约 96% 时间睁眼） */
  transform-origin: center;
  animation: senro-notice-eye-blink 4.6s ease-in-out infinite;

  i {
    position: absolute;
    top: var(--size-6);
    left: 5px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--senro-notice-ink);
    /* 瞳孔跟随鼠标：位移量由脚本按眼心 → 指针方向写入（--eye-pupil-x / y，最大 ±3.5px） */
    transform: translate(var(--eye-pupil-x, 0px), var(--eye-pupil-y, 0px));
    transition: transform 0.16s ease-out;

    &::after {
      content: '';
      position: absolute;
      top: 1px;
      right: 1px;
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: #ffffff;
    }
  }
}

@keyframes senro-notice-eye-blink {
  0%,
  92%,
  100% {
    transform: scaleY(1);
  }

  95% {
    transform: scaleY(0.08);
  }
}

/* 进出场（外层 Transition name="notice-board-pop"） */
.notice-board-pop-enter-active,
.notice-board-pop-leave-active {
  transition:
    opacity var(--dur-base) var(--ease-apple),
    transform var(--dur-base) var(--ease-apple);
}

.notice-board-pop-enter-from,
.notice-board-pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.96);
}

@media (prefers-reduced-motion: reduce) {
  .notice-board-pop-enter-active,
  .notice-board-pop-leave-active {
    transition: none;
  }

  /* 减少动态：关闭眨眼动画与瞳孔跟随过渡（脚本侧同步跳过位移写入） */
  .senro-notice-board__eye {
    animation: none;
  }

  .senro-notice-board__eye i {
    transition: none;
  }
}
</style>
