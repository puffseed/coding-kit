<!--
  业务说明：SettingsShell 内置【存储监控】面板（形态对齐 LocalOrator StoragePanel 的通用化）
  - localStorage 统计：总占用 / 浏览器配额（navigator.storage.estimate）/ 条目数；
    分组柱状图（storage-group-of 自定义分组，缺省按 storage-prefix 前缀归「应用数据」/ 其余「其他来源」）；
    近 7 日趋势折线面积图（每天首次激活自动记录快照，保留 30 天，日志键 `${storage-prefix}settings-storage-log:v1`）
  - active=true 期间统计并记录当日快照；失活即停（弹窗关闭 / 切到其他页签）
  - 清空缓存走外壳左侧导航「清空缓存」（clear-cache 事件由业务接管），本面板不重复提供入口
-->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import SeedStatistic from '../../Datas/Statistic/index.vue'
import SeedEmpty from '../../Datas/Empty/index.vue'

const props = withDefaults(
  defineProps<{
    /** 是否激活（激活期间统计存储并记录当日快照；弹窗关闭 / 切到其他页签时置 false） */
    active?: boolean
    /** 应用存储键前缀（分组与快照日志键的前缀） */
    prefix?: string
    /** 自定义分组（localStorage key → 分组名）；缺省 prefix 前缀 → 「应用数据」，其余 → 「其他来源」 */
    groupOf?: (key: string) => string
  }>(),
  {
    active: false,
    prefix: '',
    groupOf: undefined,
  },
)

/** 快照日志键（自身也计入占用） */
const LOG_KEY = `${props.prefix}settings-storage-log:v1`

interface KeyUsage {
  key: string
  bytes: number
}

/** UTF-16 编码近似字节数（每字符 2 字节） */
function bytesOf(key: string, value: string): number {
  return (key.length + value.length) * 2
}

function collectUsage(): { total: number; keys: KeyUsage[] } {
  const keys: KeyUsage[] = []
  let total = 0
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i)
      if (key === null) continue
      const value = window.localStorage.getItem(key) ?? ''
      const bytes = bytesOf(key, value)
      keys.push({ key, bytes })
      total += bytes
    }
  } catch {
    // 存储不可用时按空统计展示
  }
  return { total, keys }
}

function defaultGroupOf(key: string): string {
  if (props.prefix && key.startsWith(props.prefix)) return '应用数据'
  return '其他来源'
}

function groupOf(key: string): string {
  return props.groupOf ? props.groupOf(key) : defaultGroupOf(key)
}

const totalBytes = ref(0)
const keyCount = ref(0)
const groups = ref<Array<{ name: string; bytes: number }>>([])
const quotaText = ref('--')

async function refreshQuota() {
  quotaText.value = '--'
  try {
    if (navigator.storage?.estimate) {
      const { quota } = await navigator.storage.estimate()
      if (quota) quotaText.value = `约 ${formatBytes(quota)}`
    }
  } catch {
    // 探测失败保持 --
  }
}

/* ===== 每日快照日志 ===== */

interface LogEntry {
  /** yyyy-MM-dd */
  date: string
  bytes: number
}

function loadLog(): LogEntry[] {
  try {
    const raw = window.localStorage.getItem(LOG_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as LogEntry[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function todayKey(): string {
  const d = new Date()
  const pad = (n: number) => `${n}`.padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 记录当天快照（同日覆盖更新），保留最近 30 天 */
function recordSnapshot(total: number) {
  try {
    const list = loadLog()
    const date = todayKey()
    const index = list.findIndex((e) => e.date === date)
    if (index >= 0) list[index].bytes = total
    else list.push({ date, bytes: total })
    const trimmed = list.slice(-30)
    window.localStorage.setItem(LOG_KEY, JSON.stringify(trimmed))
  } catch {
    // 存储不可用时跳过快照
  }
}

/** 近 7 个快照（按日期升序） */
const trend = computed(() => loadLog().slice(-7))

/* ===== 柱状图（SVG 手绘） ===== */

const bars = computed(() => {
  const chartWidth = 540
  const chartHeight = 110
  const baseY = 152
  const count = Math.max(groups.value.length, 1)
  const slot = chartWidth / count
  const barWidth = Math.min(72, slot * 0.55)
  const max = Math.max(...groups.value.map((g) => g.bytes), 1)
  return groups.value.map((g, index) => {
    const height = Math.round((g.bytes / max) * chartHeight)
    const x = 40 + index * slot + (slot - barWidth) / 2
    return {
      name: g.name,
      x,
      y: baseY - height,
      width: barWidth,
      height,
      centerX: x + barWidth / 2,
      label: formatBytes(g.bytes),
    }
  })
})

/* ===== 折线图（SVG 手绘 · 直线段折线 + 面积） ===== */

const linePoints = computed(() => {
  const points = trend.value
  if (points.length < 2) return []
  const minX = 70
  const maxX = 550
  const minY = 30
  const maxY = 148
  const maxBytes = Math.max(...points.map((p) => p.bytes), 1)
  const minBytes = Math.min(...points.map((p) => p.bytes))
  const span = Math.max(maxBytes - minBytes, 1)
  return points.map((p, index) => {
    const x = minX + ((maxX - minX) * index) / (points.length - 1)
    const y = maxBytes === minBytes
      ? (minY + maxY) / 2
      : maxY - ((p.bytes - minBytes) / span) * (maxY - minY)
    return { date: p.date, bytes: p.bytes, x, y, label: p.date.slice(5) }
  })
})

const linePath = computed(() =>
  linePoints.value.map((p, index) => `${index === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' '),
)

const areaPath = computed(() => {
  if (linePoints.value.length < 2) return ''
  const baseY = 148
  const first = linePoints.value[0]
  const last = linePoints.value[linePoints.value.length - 1]
  return `${linePath.value} L${last.x} ${baseY} L${first.x} ${baseY} Z`
})

/* ===== 展示换算 ===== */

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes)) return '--'
  const trim = (n: number) => n.toFixed(1).replace(/\.0$/, '')
  const kb = bytes / 1024
  if (kb < 1024) return `${trim(kb)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${trim(mb)} MB`
  return `${trim(mb / 1024)} GB`
}

/* ===== 激活统计 ===== */

function startStorageStats() {
  const { total, keys } = collectUsage()
  recordSnapshot(total)
  totalBytes.value = total
  keyCount.value = keys.length
  const merged = new Map<string, number>()
  keys.forEach(({ key, bytes }) => {
    const name = groupOf(key)
    merged.set(name, (merged.get(name) ?? 0) + bytes)
  })
  groups.value = [...merged.entries()].map(([name, bytes]) => ({ name, bytes }))
  void refreshQuota()
}

watch(
  () => props.active,
  (active) => {
    if (active) startStorageStats()
  },
)

onMounted(() => {
  /* 默认激活挂载：补一次统计（watch 非 immediate，避开统计 ref 的 TDZ） */
  if (props.active) startStorageStats()
})
</script>

<template>
  <div class="senro-storage-pane">
    <!-- 本机存储占用统计 -->
    <div class="senro-storage-pane__stats">
      <SeedStatistic label="本机缓存占用" :value="formatBytes(totalBytes)" />
      <SeedStatistic label="浏览器存储配额" :value="quotaText" />
      <SeedStatistic label="存储条目" :value="keyCount" />
    </div>

    <!-- 柱状图：分组占用 -->
    <section class="senro-storage-pane__card">
      <h3 class="senro-storage-pane__card-title">存储占用 · 分组柱状图</h3>
      <svg class="senro-storage-pane__chart" viewBox="0 0 600 196" role="img" aria-label="各分组存储占用柱状图">
        <line class="senro-storage-pane__axis" x1="40" y1="152" x2="580" y2="152" />
        <g v-for="bar in bars" :key="bar.name">
          <rect class="senro-storage-pane__bar-rect" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" rx="4" />
          <text class="senro-storage-pane__chart-value" :x="bar.centerX" :y="bar.y - 6">{{ bar.label }}</text>
          <text class="senro-storage-pane__chart-name" :x="bar.centerX" :y="172">{{ bar.name }}</text>
        </g>
      </svg>
    </section>

    <!-- 折线图：近 7 日趋势 -->
    <section class="senro-storage-pane__card">
      <h3 class="senro-storage-pane__card-title">存储占用 · 近 7 日趋势折线面积图</h3>
      <svg v-if="linePoints.length >= 2" class="senro-storage-pane__chart" viewBox="0 0 600 196" role="img" aria-label="近 7 日存储占用趋势折线面积图">
        <defs>
          <linearGradient id="senro-storage-area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop class="senro-storage-pane__area-stop" offset="0" stop-opacity="0.32" />
            <stop class="senro-storage-pane__area-stop" offset="1" stop-opacity="0.04" />
          </linearGradient>
        </defs>
        <line class="senro-storage-pane__axis" x1="40" y1="152" x2="580" y2="152" />
        <path class="senro-storage-pane__area" :d="areaPath" />
        <path class="senro-storage-pane__line" :d="linePath" />
        <g v-for="point in linePoints" :key="point.date">
          <circle class="senro-storage-pane__chart-dot" :cx="point.x" :cy="point.y" r="4" />
          <text class="senro-storage-pane__chart-value" :x="point.x" :y="point.y - 10">{{ formatBytes(point.bytes) }}</text>
          <text class="senro-storage-pane__chart-name" :x="point.x" :y="172">{{ point.label }}</text>
        </g>
      </svg>
      <SeedEmpty v-else compact description="暂无足够的历史快照（每天首次打开本面板自动记录一次，连续使用数日后生成趋势曲线）" />
    </section>
  </div>
</template>

<style lang="scss" scoped>
.senro-storage-pane {
  display: flex;
  flex-direction: column;
  gap: var(--size-12, 12px);
}

.senro-storage-pane__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--size-12, 12px);

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
}

.senro-storage-pane__card {
  padding: var(--size-12, 12px) var(--size-16, 16px);
  border-radius: var(--radius-md, 8px);
  background: var(--surface);
  border: var(--border-1, 1px) solid var(--border);
}

.senro-storage-pane__card-title {
  margin: 0 0 var(--size-8, 8px);
  color: var(--title);
  font-size: var(--fs-14, 14px);
  line-height: var(--lh-22, 22px);
  font-weight: 600;
}

.senro-storage-pane__chart {
  display: block;
  width: 100%;
  height: auto;
}

.senro-storage-pane__axis {
  stroke: var(--border);
  stroke-width: 1;
}

.senro-storage-pane__bar-rect {
  fill: var(--primary);
  opacity: 0.85;
}

.senro-storage-pane__area {
  fill: url(#senro-storage-area-gradient);
}

.senro-storage-pane__area-stop {
  stop-color: var(--primary);
}

.senro-storage-pane__line {
  fill: none;
  stroke: var(--primary);
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.senro-storage-pane__chart-dot {
  fill: var(--primary);
}

.senro-storage-pane__chart-value {
  fill: var(--main-text);
  font-size: var(--fs-10, 10px);
  text-anchor: middle;
  font-variant-numeric: tabular-nums;
}

.senro-storage-pane__chart-name {
  fill: var(--secondary-text);
  font-size: var(--fs-10, 10px);
  text-anchor: middle;
}
</style>
