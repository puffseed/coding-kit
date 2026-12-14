<!--
  业务说明：coding-ui · Others/Appearances【全部主题选择弹窗】（AppearanceThemeDialog · 全局单例）
  - 主题清单（弹窗渲染共源）：appearance.ts 的 APPEARANCE_THEMES / APPEARANCE_THEME_LABELS
  - 切换动效：选中后自右上角圆心径向放大铺满（目标主题底色 → 应用主题 → 温馨文案驻留渐隐）；卡片选中仅示右上角标
  - 持久化：useAppearance.setMode（localStorage，存储键可经 configureAppearance 配置）
  - ⚠️ 相辅相成：特色主题 Token 覆写维护在 coding-rules/ui-variables/AppearanceVariable.css，
    本组件必须与 coding-rules/ui-variables 五件套一同引入，缺一不可

  ========== 使用示例 ==========
  <AppearanceThemeDialog v-model="appearanceVisible" />
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useAppearance } from './useAppearance'
import {
  APPEARANCE_THEME_LABELS,
  resolveAppearanceByMode,
  type Appearance,
  type AppearanceMode,
} from './appearance'

defineOptions({ name: 'AppearanceThemeDialog' })

const visible = defineModel<boolean>({ default: false })

const { mode, setMode } = useAppearance()

function closeDialog() {
  visible.value = false
}

const cards = computed(() => {
  const base: Array<{ key: AppearanceMode; label: string }> = [
    { key: 'light', label: APPEARANCE_THEME_LABELS.light },
    { key: 'dark', label: APPEARANCE_THEME_LABELS.dark },
    { key: 'auto', label: APPEARANCE_THEME_LABELS.auto },
  ]
  const featured = (['forest', 'senro-ai', 'cicada', 'maple', 'ice'] as Appearance[]).map(
    (key) => ({ key: key as AppearanceMode, label: APPEARANCE_THEME_LABELS[key] }),
  )
  return [...base, ...featured]
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeDialog()
}

watch(visible, (open) => {
  if (open) document.addEventListener('keydown', onKeydown)
  else document.removeEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

/* ===== 应用主题（右上角径向放大过渡 + 温馨文案驻留） ===== */

/** 过渡进行中标记：动画未结束前忽略重复触发，避免覆盖层叠加 */
const switching = ref(false)

/** 右上角圆心放大时长（对齐参考卡 :before 0.35s） */
const CORNER_EXPAND_MS = 350

/** 外观切换温馨文案池（按主题意境定制；auto 档按解析结果展示对应时段文案） */
const WARM_TIPS: Record<Appearance, string[]> = {
  light: [
    '晨光落进屏幕里，明亮又清醒',
    '把世界调至明亮，思路更清晰',
    '一天的好心情，从浅色开始吧',
  ],
  dark: [
    '夜幕温柔降临，喧嚣都调暗了',
    '深色护住双眼，思绪更专注了',
    '灯火调暗一些，星光就亮起来',
  ],
  forest: [
    '走进林间深处，呼吸自然绿意',
    '苔绿漫上屏幕，心静自然凉了',
    '晨雾漫过森林，送来一片清凉',
  ],
  'senro-ai': [
    '科技蓝渐变起，智慧不断生长',
    '算力点亮灵感，生态一起呼吸',
    '数据波光流转，开启智慧生态',
  ],
  cicada: [
    '绿荫筛下日光，蝉鸣渐入耳来',
    '盛夏扑面而来，在蝉声里纳凉',
    '枝头蝉鸣阵阵，夏日正好当时',
  ],
  maple: [
    '层林尽染秋色，枫红落满屏幕',
    '一叶知秋意浓，暖色恰到好处',
    '拾一枚枫叶红，装点整个秋光',
  ],
  ice: [
    '雪落无声无息，世界安静下来',
    '冰蓝澄澈如镜，心也跟着清爽',
    '雪原夜色初上，凉意伴你入梦',
  ],
}

function handleSelect(theme: AppearanceMode) {
  closeDialog()
  if (theme === mode.value) return

  // 减少动效偏好：直接切换（Token 颜色过渡兜底）
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setMode(theme)
    return
  }
  if (switching.value) return
  switching.value = true

  const root = document.documentElement
  const prevTheme = root.getAttribute('data-theme') ?? ''
  const targetTheme = resolveAppearanceByMode(theme)
  root.setAttribute('data-theme', targetTheme)
  const rootStyle = getComputedStyle(root)
  const bg = rootStyle.getPropertyValue('--bg').trim() || '#f5f5f7'
  const tipColor = rootStyle.getPropertyValue('--title').trim()
  root.setAttribute('data-theme', prevTheme)

  /*
   * 过程态：右上角种子圆径向放大铺满视口（参考 .card:before scale，仅用于选中后切换）
   * 圆心约在视口右上角，向左下覆盖全屏。
   */
  const seed = 32
  const coverRadius = Math.hypot(window.innerWidth, window.innerHeight)
  const scaleTo = Math.ceil(coverRadius / (seed / 2)) + 1

  const overlay = document.createElement('div')
  overlay.setAttribute('data-senro-appearance-switch', '')
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:9999',
    'pointer-events:none',
    'overflow:hidden',
    'opacity:1',
    'transition:opacity 0.24s ease-in',
  ].join(';')

  const bloom = document.createElement('div')
  bloom.style.cssText = [
    'position:absolute',
    'top:-16px',
    'right:-16px',
    `width:${seed}px`,
    `height:${seed}px`,
    'border-radius:50%',
    `background:${bg}`,
    'transform:scale(1)',
    'transform-origin:50% 50%',
    `transition:transform ${CORNER_EXPAND_MS}ms ease-out`,
  ].join(';')
  overlay.appendChild(bloom)
  document.body.appendChild(overlay)

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      bloom.style.transform = `scale(${scaleTo})`
    })
  })

  window.setTimeout(() => setMode(theme), CORNER_EXPAND_MS)

  const tips = WARM_TIPS[targetTheme]
  const tip = document.createElement('p')
  tip.textContent = tips[Math.floor(Math.random() * tips.length)]
  tip.style.cssText = [
    'position:fixed',
    'inset:0',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'margin:0',
    'z-index:10000',
    'pointer-events:none',
    `color:${tipColor}`,
    'font-size:var(--fs-16)',
    'font-weight:600',
    'letter-spacing:0.08em',
    'opacity:0',
    'transition:opacity 0.2s ease-out',
  ].join(';')
  document.body.appendChild(tip)

  const tipInAt = CORNER_EXPAND_MS + 60
  /** 温馨文案驻留时长（切换铺满后居中展示，约 2s） */
  const tipHoldMs = 2000
  const tipOutAt = tipInAt + tipHoldMs
  const tipRemoveAt = tipOutAt + 290
  const overlayFadeAt = tipOutAt + 90
  const cleanupAt = overlayFadeAt + 280

  window.setTimeout(() => {
    tip.style.opacity = '1'
  }, tipInAt)
  window.setTimeout(() => {
    tip.style.opacity = '0'
  }, tipOutAt)
  window.setTimeout(() => {
    tip.remove()
  }, tipRemoveAt)

  window.setTimeout(() => {
    overlay.style.opacity = '0'
  }, overlayFadeAt)
  window.setTimeout(() => {
    overlay.remove()
    switching.value = false
  }, cleanupAt)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="senro-appearance-dialog">
      <div v-if="visible" class="senro-appearance-dialog" role="dialog" aria-modal="true" aria-label="全部主题">
        <div class="senro-appearance-dialog__mask" @click="closeDialog" />
        <div class="senro-appearance-dialog__panel">
          <div class="senro-appearance-dialog__head">
            <h2 class="senro-appearance-dialog__title">全部主题</h2>
            <button
              type="button"
              class="senro-appearance-dialog__close"
              aria-label="关闭主题选择"
              @click="closeDialog"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                <path
                  d="m6 6 12 12M18 6 6 18"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
            </button>
          </div>

          <div class="senro-appearance-dialog__grid" role="listbox" aria-label="主题清单">
            <button
              v-for="card in cards"
              :key="card.key"
              type="button"
              class="senro-appearance-card"
              role="option"
              :aria-selected="card.key === mode"
              @click="handleSelect(card.key)"
            >
              <span class="senro-appearance-card__preview" :class="`senro-appearance-card__preview--${card.key}`">
                <template v-if="card.key === 'light'">
                  <span class="sk senro-appearance-sk--light sk__side" />
                  <span class="sk senro-appearance-sk--light sk__title" />
                  <span class="sk senro-appearance-sk--light sk__line" />
                  <span class="sk senro-appearance-sk--light sk__line sk__line--short" />
                </template>
                <template v-else-if="card.key === 'dark'">
                  <span class="sk senro-appearance-sk--dark sk__side" />
                  <span class="sk senro-appearance-sk--dark sk__title" />
                  <span class="sk senro-appearance-sk--dark sk__line" />
                  <span class="sk senro-appearance-sk--dark sk__line sk__line--short" />
                </template>
                <template v-else-if="card.key === 'auto'">
                  <span class="sk senro-appearance-sk--light sk__side" />
                  <span class="sk senro-appearance-sk--light sk__title sk__title--half" />
                  <span class="sk senro-appearance-sk--dark sk__side sk__side--half" />
                  <span class="sk senro-appearance-sk--dark sk__title sk__title--half-r" />
                </template>
                <template v-else-if="card.key === 'forest'">
                  <svg viewBox="0 0 152 96" preserveAspectRatio="none" aria-hidden="true">
                    <rect width="152" height="96" fill="#e3f1e6" />
                    <circle cx="124" cy="22" r="10" fill="#fdf6d8" />
                    <path d="M0 62 34 40l30 22 26-16 34 20 28-14v44H0z" fill="#bfe0c6" />
                    <path d="M0 76l40-20 34 18 30-14 48 20v16H0z" fill="#8fcb9b" />
                    <path d="M20 96 40 58l20 38zM44 96 62 66l18 30zM76 96l14-24 14 24zM104 96l16-30 16 30z" fill="#3f8f5f" />
                    <path d="M40 58l-7 10h14zM62 66l-6 9h12zM90 72l-5 8h10zM120 66l-6 9h12z" fill="#2e7a4d" />
                    <rect y="90" width="152" height="6" fill="#6fb37f" />
                  </svg>
                </template>
                <template v-else-if="card.key === 'senro-ai'">
                  <svg viewBox="0 0 152 96" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="senro-ai-cover" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stop-color="#1890ff" />
                        <stop offset="1" stop-color="#13c2c2" />
                      </linearGradient>
                    </defs>
                    <rect width="152" height="96" fill="url(#senro-ai-cover)" />
                    <path d="M0 72c26-14 46 8 72-6s52-18 80-4v34H0z" fill="rgba(255,255,255,0.22)" />
                    <path d="M0 84c30-12 52 6 78-4s46-12 74-2v18H0z" fill="rgba(255,255,255,0.3)" />
                    <g stroke="rgba(255,255,255,0.85)" stroke-width="1.6" fill="none">
                      <path d="M34 34h22l10-12h24" />
                      <path d="M34 34v16h34" />
                    </g>
                    <g fill="#ffffff">
                      <circle cx="34" cy="34" r="3.4" />
                      <circle cx="56" cy="34" r="2.6" />
                      <circle cx="90" cy="22" r="2.6" />
                      <circle cx="68" cy="50" r="2.6" />
                    </g>
                  </svg>
                </template>
                <template v-else-if="card.key === 'cicada'">
                  <svg viewBox="0 0 152 96" preserveAspectRatio="none" aria-hidden="true">
                    <rect width="152" height="96" fill="#eef7dd" />
                    <circle cx="126" cy="18" r="12" fill="#fbe89a" />
                    <circle cx="112" cy="30" r="7" fill="rgba(251,232,154,0.55)" />
                    <path d="M-4 14C30 22 58 20 88 34" stroke="#8a9a5b" stroke-width="4" fill="none" stroke-linecap="round" />
                    <path d="M40 19c8-6 18-8 26-6-6 6-16 9-26 6z" fill="#5f9e3e" />
                    <path d="M62 25c10-4 20-3 26 1-8 4-19 4-26-1z" fill="#74b04c" />
                    <path d="M24 21c6-8 14-11 22-10-5 6-14 10-22 10z" fill="#6ca632" />
                    <ellipse cx="88" cy="36" rx="7" ry="4.6" fill="#4a5d23" />
                    <path d="M88 32c6-6 14-7 18-4-4 5-12 7-18 4z" fill="rgba(255,255,255,0.65)" />
                    <path d="M88 36c7-3 15-2 18 1-5 3-13 2-18-1z" fill="rgba(255,255,255,0.5)" />
                    <path d="M0 72c24-10 48 6 76-4s52-12 76 0v28H0z" fill="#c8e39a" />
                  </svg>
                </template>
                <template v-else-if="card.key === 'maple'">
                  <svg viewBox="0 0 152 96" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="senro-maple-sky" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="#fdf1e0" />
                        <stop offset="1" stop-color="#f8dcc0" />
                      </linearGradient>
                    </defs>
                    <rect width="152" height="96" fill="url(#senro-maple-sky)" />
                    <circle cx="26" cy="20" r="10" fill="#f6c37e" />
                    <g fill="#d9532b">
                      <path d="M62 30l4 5 6-2-2 6 5 3-5 3 1 6-6-2-4 5-4-5-6 2 1-6-5-3 5-3-2-6 6 2z" />
                      <path d="M108 44l3.4 4.2 5-1.6-1.6 5 4.2 2.6-4.2 2.4.8 5-5-1.6-3.4 4.2-3.4-4.2-5 1.6.8-5-4.2-2.4 4.2-2.6-1.6-5 5 1.6z" opacity="0.85" />
                    </g>
                    <path d="M62 44v8M108 60v7" stroke="#a63f1e" stroke-width="1.6" stroke-linecap="round" />
                    <g fill="#e8683a">
                      <path d="M36 62l3 3.6 4.4-1.4-1.4 4.4 3.6 2.2-3.6 2 .6 4.4-4.4-1.4-3 3.6-3-3.6-4.4 1.4.6-4.4-3.6-2 3.6-2.2-1.4-4.4 4.4 1.4z" opacity="0.75" />
                      <path d="M124 74l3 3.6 4.4-1.4-1.4 4.4 3.6 2.2-3.6 2 .6 4.4-4.4-1.4-3 3.6-3-3.6-4.4 1.4.6-4.4-3.6-2 3.6-2.2-1.4-4.4 4.4 1.4z" opacity="0.65" />
                    </g>
                    <path d="M0 88c30-8 62 6 90-2s44-8 62 0v10H0z" fill="#f0c9a0" />
                  </svg>
                </template>
                <template v-else-if="card.key === 'ice'">
                  <svg viewBox="0 0 152 96" preserveAspectRatio="none" aria-hidden="true">
                    <rect width="152" height="96" fill="#e6f1f9" />
                    <g fill="#ffffff" opacity="0.9">
                      <circle cx="24" cy="16" r="2" />
                      <circle cx="58" cy="10" r="1.6" />
                      <circle cx="96" cy="18" r="2.2" />
                      <circle cx="132" cy="12" r="1.6" />
                      <circle cx="42" cy="30" r="1.6" />
                      <circle cx="114" cy="34" r="1.8" />
                    </g>
                    <path d="M0 96 44 34l30 34 24-24 54 52z" fill="#b9d9ec" />
                    <path d="M44 34l-12 16 10 2 8-10 8 12 10-2z" fill="#ffffff" />
                    <path d="M98 44l-8 11 7 1 5-7 6 8 8-2z" fill="#f2fafd" />
                    <rect y="78" width="152" height="18" fill="#d3e8f4" />
                    <path d="M0 82c20-4 40 4 62 0s50-6 90 2v14H0z" fill="#e9f4fb" />
                  </svg>
                </template>
              </span>
              <span class="senro-appearance-card__name">{{ card.label }}</span>
            </button>

            <div class="senro-appearance-card senro-appearance-card--pending" aria-hidden="true">
              <span class="senro-appearance-card__preview senro-appearance-card__preview--pending">
                <span class="senro-appearance-card__more">敬请期待</span>
              </span>
              <span class="senro-appearance-card__name">&nbsp;</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
.senro-appearance-dialog {
  position: fixed;
  inset: 0;
  z-index: 3200;
}

.senro-appearance-dialog__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
}

.senro-appearance-dialog__panel {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(720px, calc(100vw - var(--size-32)));
  max-height: calc(100vh - 64px);
  overflow: auto;
  padding: var(--size-20) var(--size-24) var(--size-24);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
}

.senro-appearance-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--size-16);
}

.senro-appearance-dialog__title {
  margin: 0;
  color: var(--title);
  font-size: var(--fs-20);
  font-weight: 700;
  line-height: 1.4;
}

.senro-appearance-dialog__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-30);
  height: var(--size-30);
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--secondary-text);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover {
    background: var(--fill);
    color: var(--title);
  }
}

.senro-appearance-dialog__grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--size-16) var(--size-16);

  @media (max-width: 640px) {
    grid-template-columns: repeat(3, 1fr);
  }
}

.senro-appearance-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  font-family: inherit;

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
    border-radius: var(--radius-md);
  }
}

.senro-appearance-card__preview {
  --appearance-card-radius: var(--radius-lg);
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 152 / 96;
  border-radius: var(--appearance-card-radius);
  overflow: hidden;
  border: var(--border-1) solid var(--border);
  z-index: 0;
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease;

  /*
   * 选中态右上角标（对齐参考 .go-corner）；
   * 径向放大铺满仅用于选中后的全屏过程层，不用在本卡片 :hover。
   */
  &::before {
    content: '';
    position: absolute;
    z-index: 3;
    top: 0;
    right: 0;
    width: 1.75em;
    height: 1.75em;
    background: var(--primary);
    border-radius: 0 var(--appearance-card-radius) 0 32px;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--dur-fast) ease;
  }

  .sk {
    z-index: 2;
  }

  svg {
    position: absolute;
    inset: 0;
    z-index: 2;
    width: 100%;
    height: 100%;
  }
}

.senro-appearance-card[aria-selected='true'] {
  .senro-appearance-card__preview {
    border-color: color-mix(in srgb, var(--primary) 55%, var(--border));
    box-shadow:
      0 0 0 2px var(--surface),
      0 0 0 4px var(--primary);

    &::before {
      opacity: 1;
    }
  }

  .senro-appearance-card__name {
    color: var(--title);
    font-weight: 600;
  }
}

.senro-appearance-card:hover:not(.senro-appearance-card--pending) {
  .senro-appearance-card__preview {
    border-color: color-mix(in srgb, var(--primary) 35%, var(--border));
    box-shadow: var(--shadow-sm, var(--shadow-md));
  }

  .senro-appearance-card__name {
    color: var(--primary);
    transition: color var(--dur-fast) ease;
  }
}

.senro-appearance-card__name {
  margin-top: var(--size-8);
  color: var(--main-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  text-align: center;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.senro-appearance-card--pending {
  cursor: default;

  .senro-appearance-card__preview::before {
    display: none;
  }
}

.senro-appearance-card__preview--pending {
  background: var(--fill);
  border-style: dashed;
}

.senro-appearance-card__more {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--disabled-text);
  font-size: var(--fs-14);
}

.sk {
  position: absolute;
  display: block;
  border-radius: 3px;
}

.sk__side {
  left: var(--size-10);
  top: var(--size-12);
  width: 22px;
  height: 52px;
  border-radius: 5px;
}

.sk__title {
  left: var(--size-40);
  top: var(--size-14);
  width: 56px;
  height: 9px;
}

.sk__line {
  left: var(--size-40);
  top: var(--size-32);
  width: 92px;
  height: var(--size-6);
}

.sk__line--short {
  top: 44px;
  width: 64px;
}

.senro-appearance-card__preview--light {
  background: #ffffff;
  border-color: var(--border);
}

.senro-appearance-sk--light {
  background: #e7e7ea;
}

.senro-appearance-card__preview--dark {
  background: #3a3a3c;
  border-color: #2c2c2e;
}

.senro-appearance-sk--dark {
  background: #55555a;
}

.senro-appearance-card__preview--auto {
  background: linear-gradient(90deg, #ffffff 0 50%, #3a3a3c 50% 100%);
}

.sk__title--half {
  width: 26px;
}

.sk__side--half {
  left: calc(50% + var(--size-10));
}

.sk__title--half-r {
  left: calc(50% + var(--size-40));
  background: #55555a;
}

.senro-appearance-dialog-enter-active,
.senro-appearance-dialog-leave-active {
  transition: opacity var(--dur-fast) ease;
}

.senro-appearance-dialog-enter-active .senro-appearance-dialog__panel,
.senro-appearance-dialog-leave-active .senro-appearance-dialog__panel {
  transition: transform var(--dur-fast) var(--ease-apple);
}

.senro-appearance-dialog-enter-from,
.senro-appearance-dialog-leave-to {
  opacity: 0;
}

.senro-appearance-dialog-enter-from .senro-appearance-dialog__panel,
.senro-appearance-dialog-leave-to .senro-appearance-dialog__panel {
  transform: translate(-50%, calc(-50% + 8px));
}
</style>
