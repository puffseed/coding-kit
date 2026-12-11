<!--
  业务说明：coding-ui · 【Calendar 日历】
  - 能力：月视图 · 今日高亮 · 事件标记/悬停文案 · 默认折叠，点击标题区展开月网格 · 底部事件摘要
  - 交互：对齐参考卡——header 全幅 checkbox 控制展开；默认收起（grid 中间行 0fr）
  - 外观：厚描边 + 右上年份 notch + 凹角；色值走 ui-variables Token，强调色默认对齐参考红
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

/** 与参考卡一致：英文月份名 + capitalize */
const monthLabel = computed(() => {
  const names = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ]
  return names[monthNum.value - 1] || viewMonth.value
})

/** 周起始：周一 */
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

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
      label: 'Today',
      text: props.events[today] || 'No events',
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
        aria-label="Expand or collapse month view"
        @change="onExpandChange"
      />
      {{ monthLabel }}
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
.senro-calendar {
  --senro-cal-bg: var(--surface-secondary, #f2f2f2);
  --senro-cal-txt: var(--title, #191a1b);
  --senro-cal-txt-sec: var(--secondary-text, var(--muted, #7c7c7e));
  --senro-cal-accent: var(--error, #f7414a);
  --senro-cal-accent-fg: var(--txt-status, #e8e8e8);
  --senro-cal-border: 6px;
  --senro-cal-shadow-alpha: 0.5;
  --senro-cal-radius: 26px;
  --senro-cal-notch-h: 32px;
  --senro-cal-notch-w: 72px;

  position: relative;
  min-width: 120px;
  max-width: 300px;
  width: 100%;
  border-radius: var(--senro-cal-radius);
  box-shadow:
    0 calc(2px + var(--senro-cal-border)) var(--senro-cal-border) calc(-1 * var(--senro-cal-border))
      rgba(0, 0, 0, var(--senro-cal-shadow-alpha)),
    0 0 0 var(--senro-cal-border) var(--senro-cal-accent);
  background-color: var(--senro-cal-bg);
  font-family: inherit;
  font-size: 1rem;
  color: var(--senro-cal-txt);
  display: grid;
  grid-template-rows: var(--senro-cal-notch-h) 0fr auto;
  grid-template-columns: calc(100% - var(--senro-cal-notch-w)) var(--senro-cal-notch-w);
  grid-template-areas:
    'header header'
    'body body'
    'footer footer';
  padding: 0.75rem;
  transition:
    grid-template-rows 0.5s cubic-bezier(0.23, 1, 0.32, 1),
    row-gap 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  user-select: none;

  &.is-expanded {
    grid-template-rows: var(--senro-cal-notch-h) 1fr auto;

    .senro-calendar__body {
      padding-bottom: 1rem;

      &::before {
        background-color: #000;
      }
    }

    .senro-calendar__expand::after {
      transform: rotate(0deg);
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
    font-size: 0.8rem;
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
    padding-left: 1.25rem;
    margin-bottom: 1rem;
    min-height: var(--senro-cal-notch-h);
    text-transform: capitalize;
    z-index: 3;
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

    &::after {
      content: '';
      pointer-events: none;
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      aspect-ratio: 1;
      display: grid;
      place-items: center;
      background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgc3Ryb2tlLXdpZHRoPSIxLjUiIHN0cm9rZT0iIzE5MWExYiI+CiAgPHBhdGggc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJtMTkuNSA4LjI1LTcuNSA3LjUtNy41LTcuNSIgLz4KPC9zdmc+");
      background-repeat: no-repeat;
      background-position: center;
      background-size: 18px 18px;
      transition: transform 0.3s ease;
      transform: rotate(-90deg);
    }

    &:focus-visible {
      outline: 2px solid var(--primary, var(--senro-cal-accent));
      outline-offset: 2px;
      border-radius: 4px;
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
    font-size: 0.9rem;
    min-height: 0;
    overflow: hidden;
    transition: padding 0.2s ease-out;

    &::before {
      content: '';
      position: absolute;
      width: 100%;
      height: 1px;
      background-color: transparent;
      transition: background-color 0.3s ease;
      top: -0.5rem;
    }
  }

  &__weekday,
  &__date {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.1rem 0.25rem;
    color: var(--senro-cal-txt-sec);
    transition: color 0.3s ease;
  }

  &__weekday {
    font-size: 0.75rem;
  }

  &__date {
    border: 0;
    background: transparent;
    cursor: help;
    border-radius: 5px;
    min-height: 28px;
    font: inherit;
    color: var(--senro-cal-txt-sec);

    &.is-empty {
      visibility: hidden;
      pointer-events: none;
    }

    &:hover:not(.is-empty):not(:disabled) {
      color: var(--senro-cal-txt);
    }

    &.is-today {
      font-weight: bold;
      color: var(--senro-cal-bg);

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: 5px;
        background-color: var(--senro-cal-accent);
        mix-blend-mode: darken;
      }
    }

    &.is-event:not(.is-today) {
      font-weight: bold;
      color: var(--senro-cal-accent);
    }

    &.is-selected:not(.is-today) {
      box-shadow: inset 0 0 0 2px var(--primary, var(--senro-cal-accent));
    }

    &.is-event:hover::after {
      content: var(--senro-cal-event);
      position: absolute;
      padding: 0.25rem 0.75rem;
      border-radius: 5px;
      width: fit-content;
      background-color: rgba(0, 0, 0, 0.7);
      color: var(--senro-cal-bg);
      top: -100%;
      z-index: 4;
      white-space: nowrap;
      font-size: 12px;
      font-weight: 500;
      pointer-events: none;
    }

    &:focus-visible {
      outline: 2px solid var(--primary, var(--senro-cal-accent));
      outline-offset: 1px;
    }
  }

  &__footer {
    grid-area: footer;
    grid-column: 1 / -1;
    color: var(--senro-cal-txt-sec);
    font-size: 0.8rem;
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.15rem;
  }

  &__event {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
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
