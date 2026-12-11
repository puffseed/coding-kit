<!--
  业务说明：coding-ui · 【Calendar 日历】
  - 能力：月视图 · 今日高亮 · 事件标记/悬停文案 · 默认折叠，点击标题区展开月网格 · 底部事件摘要
  - 交互：对齐参考卡——header 全幅 checkbox 控制展开；默认收起（grid 中间行 0fr）
  - 外观：厚描边 + 右上年份 notch + 凹角；全部艺术色经组件 Token 取自主题 Token
    （--primary / --surface-secondary / --title / --secondary-text / --white / --overlay /
    --shadow-md 等），浅色 / 深色 / 特色主题切换自动联动换肤，无恒定硬编码色
  - 约定：v-model 绑定选中日期（YYYY-MM-DD）；events 为日期→文案映射

  ========== 使用示例 ==========
  <Calendar v-model="day" :events="{ '2026-10-20': 'Meeting' }" />
  <Calendar month="2026-10" :default-expanded="true" />
-->
<script setup lang="ts">
defineOptions({ name: 'Calendar' })

import { computed, ref, watch } from 'vue'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 初始展示年月（YYYY-MM）；默认当天所在月 */
    month?: string
    /** 事件：日期键 YYYY-MM-DD → 文案 */
    events?: Record<string, string>
    /** 默认是否展开月网格（缺省 false = 折叠） */
    defaultExpanded?: boolean
  }>(),
  {
    month: '',
    events: () => ({}),
    defaultExpanded: false,
  },
)

const emit = defineEmits<{
  change: [date: string]
  'panel-change': [month: string]
  'expand-change': [expanded: boolean]
}>()

const expanded = ref(props.defaultExpanded)

watch(
  () => props.defaultExpanded,
  (v) => {
    expanded.value = v
  },
)

watch(
  () => props.month,
  (v) => {
    if (v) viewMonth.value = v
  },
)

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const viewMonth = ref(
  props.month || (model.value ? model.value.slice(0, 7) : todayStr().slice(0, 7)),
)

const year = computed(() => Number(viewMonth.value.slice(0, 4)))
const monthNum = computed(() => Number(viewMonth.value.slice(5, 7)))

/** 中文月份名 */
const monthLabel = computed(() => {
  const names = [
    '一月',
    '二月',
    '三月',
    '四月',
    '五月',
    '六月',
    '七月',
    '八月',
    '九月',
    '十月',
    '十一月',
    '十二月',
  ]
  return names[monthNum.value - 1] || viewMonth.value
})

/** 周起始：周一 */
const weekdays = ['一', '二', '三', '四', '五', '六', '日']

const cells = computed(() => {
  const y = year.value
  const m = monthNum.value
  const first = new Date(y, m - 1, 1)
  let start = first.getDay() - 1
  if (start < 0) start = 6
  const daysInMonth = new Date(y, m, 0).getDate()
  const list: Array<{ day: number | null; date?: string }> = []
  for (let i = 0; i < start; i += 1) list.push({ day: null })
  for (let d = 1; d <= daysInMonth; d += 1) {
    const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    list.push({ day: d, date })
  }
  while (list.length % 7 !== 0) list.push({ day: null })
  while (list.length < 42) list.push({ day: null })
  return list
})

const footerEvents = computed(() => {
  const today = todayStr()
  const rows: Array<{ date: string; label: string; text: string }> = [
    {
      date: today,
      label: '今天',
      text: props.events[today] || '暂无日程',
    },
  ]
  for (const [date, text] of Object.entries(props.events)) {
    if (date === today) continue
    if (date.startsWith(viewMonth.value)) {
      rows.push({
        date,
        label: `${Number(date.slice(8))} / ${monthNum.value}`,
        text,
      })
    }
  }
  return rows.slice(0, 4)
})

function pick(date?: string) {
  if (!date) return
  model.value = date
  emit('change', date)
}

function onExpandChange(event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  expanded.value = checked
  emit('expand-change', checked)
}
</script>

<template>
  <div
    class="senro-calendar"
    :class="{ 'is-expanded': expanded }"
    :style="{ '--senro-cal-status': `'${year}'` }"
  >
    <div class="senro-calendar__corner senro-calendar__corner--1" aria-hidden="true" />
    <div class="senro-calendar__corner senro-calendar__corner--2" aria-hidden="true" />

    <header class="senro-calendar__header">
      <input
        class="senro-calendar__expand"
        type="checkbox"
        :checked="expanded"
        :aria-expanded="expanded"
        aria-label="展开或收起月视图"
        @change="onExpandChange"
      />
      <span class="senro-calendar__month">{{ monthLabel }}</span>
    </header>

    <div class="senro-calendar__body" :aria-hidden="!expanded">
      <div v-for="(w, wi) in weekdays" :key="`w-${wi}`" class="senro-calendar__weekday">{{ w }}</div>
      <button
        v-for="(cell, i) in cells"
        :key="i"
        type="button"
        class="senro-calendar__date"
        :class="{
          'is-empty': !cell.day,
          'is-today': cell.date === todayStr(),
          'is-event': !!(cell.date && events[cell.date]),
          'is-selected': cell.date === model,
        }"
        :disabled="!cell.day || !expanded"
        :tabindex="expanded && cell.day ? 0 : -1"
        :style="
          cell.date && events[cell.date]
            ? { '--senro-cal-event': `'${events[cell.date]}'` }
            : undefined
        "
        @click="pick(cell.date)"
      >
        {{ cell.day || '' }}
      </button>
    </div>

    <footer class="senro-calendar__footer">
      <div v-for="row in footerEvents" :key="row.date" class="senro-calendar__event">
        <span class="senro-calendar__event-date">{{ row.label }}</span>
        <span class="senro-calendar__event-text">{{ row.text }}</span>
      </div>
    </footer>
  </div>
</template>

<style lang="scss" scoped>
/* 艺术色：组件 Token 全部取自主题 Token，浅 / 深 / 特色主题自动换肤 */
.senro-calendar {
  --senro-cal-bg: var(--surface-secondary);
  --senro-cal-txt: var(--title);
  --senro-cal-txt-sec: var(--secondary-text);
  /* 描边 / 年份 notch / 今日 / 事件：主题色联动外观 */
  --senro-cal-accent: var(--primary);
  --senro-cal-accent-fg: var(--white);
  --senro-cal-tip-bg: var(--overlay);
  --senro-cal-tip-fg: var(--white);
  --senro-cal-border: var(--size-6);
  --senro-cal-radius: 26px;
  --senro-cal-notch-h: var(--size-32);
  --senro-cal-notch-w: 72px;

  position: relative;
  /* 按内容收缩，避免折叠态右侧大块留白 */
  width: fit-content;
  min-width: 200px;
  max-width: 300px;
  border-radius: var(--senro-cal-radius);
  box-shadow:
    var(--shadow-md),
    0 0 0 var(--senro-cal-border) var(--senro-cal-accent);
  background-color: var(--senro-cal-bg);
  font-family: inherit;
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  color: var(--senro-cal-txt);
  display: grid;
  grid-template-rows: var(--senro-cal-notch-h) 0fr auto;
  grid-template-columns: calc(100% - var(--senro-cal-notch-w)) var(--senro-cal-notch-w);
  grid-template-areas:
    'header header'
    'body body'
    'footer footer';
  padding: var(--size-12);
  transition:
    grid-template-rows var(--dur-slow) var(--ease-apple),
    row-gap var(--dur-slow) var(--ease-apple);
  user-select: none;

  &.is-expanded {
    grid-template-rows: var(--senro-cal-notch-h) 1fr auto;

    .senro-calendar__body {
      padding-bottom: var(--size-8);

      &::before {
        background-color: color-mix(in srgb, var(--senro-cal-txt) 18%, transparent);
      }
    }
  }

  &::after {
    content: var(--senro-cal-status);
    position: absolute;
    top: 0;
    right: 0;
    width: var(--senro-cal-notch-w);
    height: var(--senro-cal-notch-h);
    display: grid;
    place-items: center;
    border-radius: 0 calc(0.9 * var(--senro-cal-radius));
    background-color: var(--senro-cal-accent);
    text-transform: capitalize;
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    color: var(--senro-cal-accent-fg);
    z-index: 2;
  }

  &__corner {
    position: absolute;
    width: var(--senro-cal-notch-h);
    height: var(--senro-cal-notch-h);
    background-color: var(--senro-cal-accent);
    border-radius: 50% 0 50% 50%;
    mask: radial-gradient(
      circle at center,
      #0000 calc(0.5 * var(--senro-cal-notch-h)),
      #000 calc(0.5 * var(--senro-cal-notch-h) + 1px)
    );
    z-index: 1;
    pointer-events: none;

    &--1 {
      top: 0;
      right: var(--senro-cal-notch-w);
    }

    &--2 {
      top: var(--senro-cal-notch-h);
      right: 0;
    }
  }

  &__header {
    grid-area: header;
    grid-column: 1 / 2;
    position: relative;
    display: flex;
    align-items: center;
    font-weight: bold;
    /* 箭头命中区 18px + 与月份 6px 间距 */
    padding-left: calc(18px + var(--size-6));
    margin-bottom: var(--size-16);
    min-height: var(--senro-cal-notch-h);
    z-index: 3;
  }

  &__month {
    position: relative;
    z-index: 1;
    pointer-events: none;
  }

  &__expand {
    position: absolute;
    inset: 0;
    margin: 0;
    border: none;
    appearance: none;
    cursor: pointer;
    z-index: 2;
    background: transparent;

    /* 箭头色走 --senro-cal-txt，随外观联动（mask + 底色，禁硬编码描边 SVG） */
    &::after {
      content: '';
      pointer-events: none;
      position: absolute;
      top: 50%;
      left: 0;
      width: 18px;
      height: 18px;
      transform: translateY(-50%) rotate(-90deg);
      background-color: var(--senro-cal-txt);
      -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='1.5' stroke='%23000'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='m19.5 8.25-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E");
      mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='1.5' stroke='%23000'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='m19.5 8.25-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E");
      -webkit-mask-repeat: no-repeat;
      mask-repeat: no-repeat;
      -webkit-mask-position: center;
      mask-position: center;
      -webkit-mask-size: 18px 18px;
      mask-size: 18px 18px;
      transition: transform var(--dur-base) ease;
    }

    &:checked::after,
    .senro-calendar.is-expanded &::after {
      transform: translateY(-50%) rotate(0deg);
    }

    &:focus-visible {
      outline: 2px solid var(--senro-cal-accent);
      outline-offset: 2px;
      border-radius: var(--radius-sm);
    }
  }

  &__body {
    position: relative;
    grid-area: body;
    grid-column: 1 / -1;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    grid-template-rows: repeat(6, 1fr);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    min-height: 0;
    overflow: hidden;
    transition: padding var(--dur-fast) ease-out;

    &::before {
      content: '';
      position: absolute;
      width: 100%;
      height: 1px;
      background-color: transparent;
      transition: background-color var(--dur-base) ease;
      top: calc(-1 * var(--size-8));
    }
  }

  &__weekday,
  &__date {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.1rem var(--size-4);
    color: var(--senro-cal-txt-sec);
    transition: color var(--dur-base) ease;
  }

  &__weekday {
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }

  &__date {
    border: 0;
    background: transparent;
    cursor: help;
    border-radius: var(--radius-sm);
    min-height: var(--size-24);
    font: inherit;
    color: var(--senro-cal-txt-sec);

    &.is-empty {
      visibility: hidden;
      pointer-events: none;
    }

    &:hover:not(.is-empty):not(:disabled) {
      color: var(--senro-cal-txt);
    }

    /* 今日：主题色实心底 + 白字（禁 mix-blend-mode，避免深色外观发黑） */
    &.is-today {
      font-weight: bold;
      color: var(--senro-cal-accent-fg);

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: var(--radius-sm);
        background-color: var(--senro-cal-accent);
      }
    }

    &.is-event:not(.is-today) {
      font-weight: bold;
      color: var(--senro-cal-accent);
    }

    &.is-selected:not(.is-today) {
      box-shadow: inset 0 0 0 2px var(--senro-cal-accent);
    }

    &.is-event:hover::after {
      content: var(--senro-cal-event);
      position: absolute;
      padding: var(--size-4) var(--size-12);
      border-radius: var(--radius-sm);
      width: fit-content;
      background-color: var(--senro-cal-tip-bg);
      color: var(--senro-cal-tip-fg);
      top: -100%;
      z-index: 4;
      white-space: nowrap;
      font-size: var(--fs-12);
      line-height: var(--lh-20);
      font-weight: 500;
      pointer-events: none;
    }

    &:focus-visible {
      outline: 2px solid var(--senro-cal-accent);
      outline-offset: 1px;
    }
  }

  &__footer {
    grid-area: footer;
    grid-column: 1 / -1;
    color: var(--senro-cal-txt-sec);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.15rem;
  }

  &__event {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--size-24);
  }

  &__event-date {
    flex-shrink: 0;
  }

  &__event-text {
    text-align: right;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .senro-calendar {
    transition: none;
  }

  .senro-calendar__expand::after,
  .senro-calendar__body,
  .senro-calendar__body::before,
  .senro-calendar__date {
    transition: none;
  }
}
</style>
