<!--
  业务说明：SettingsShell 内置【资源监控】面板（形态对齐 LocalOrator ResourceUsagePanel 的通用化）
  - 数据源：resource-sample 回调（桌面端宿主经 preload 桥采样系统内存 / CPU / 进程分组，返回 SettingsResourceSample）；
    缺省降级为网页 JS 堆内存采样（performance.memory，Chromium 系可用；无数据渲染空状态）
  - active=true 期间每 interval（缺省 2s）采样一次，失活即停（弹窗关闭 / 聚合设置切到其他页签）
  - 展示：内存占比条（系统 / 应用 / 可用 三段，或应用内存单卡）+ CPU 卡 + 模块明细表
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SeedEmpty from '../../Datas/Empty/index.vue'
import type { SettingsResourceSample } from './types'

const props = withDefaults(
  defineProps<{
    /** 是否激活（激活期间周期采样；弹窗关闭 / 切到其他页签时置 false 停止采样） */
    active?: boolean
    /** 桌面端采样回调（宿主 preload 桥）；缺省降级网页 JS 堆采样 */
    sample?: () => SettingsResourceSample | null | Promise<SettingsResourceSample | null>
    /** 采样间隔毫秒（缺省 2000） */
    interval?: number
  }>(),
  {
    active: false,
    sample: undefined,
    interval: 2000,
  },
)

const snapshot = ref<SettingsResourceSample | null>(null)
const heap = ref<{ used: number; limit: number } | null>(null)

async function refresh() {
  if (props.sample) {
    try {
      snapshot.value = await props.sample()
    } catch {
      snapshot.value = null
    }
    return
  }
  /* 缺省降级：performance.memory（Chromium 系） */
  const memory = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory
  heap.value = memory ? { used: memory.usedJSHeapSize, limit: memory.jsHeapSizeLimit } : null
}

let timer: ReturnType<typeof setInterval> | undefined

function start() {
  if (timer) return
  void refresh()
  timer = setInterval(() => void refresh(), props.interval)
}

function stop() {
  if (timer) {
    clearInterval(timer)
    timer = undefined
  }
}

watch(
  () => props.active,
  (active) => {
    if (active) start()
    else stop()
  },
)

onMounted(() => {
  if (props.active) start()
})

onBeforeUnmount(stop)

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

const hasData = computed(() => Boolean(props.sample ? snapshot.value : heap.value))

const appName = computed(() => snapshot.value?.appName ?? '当前应用')

/** 内存三段占比条（提供 system 时渲染）/ 应用内存单卡（缺省） */
const systemBar = computed(() => {
  const system = snapshot.value?.system
  if (!system || system.totalBytes === 0) return null
  const round = (bytes: number) => Math.round((bytes / system.totalBytes) * 10000) / 100
  const app = snapshot.value?.memoryBytes ?? 0
  return {
    summary: `系统 ${formatBytes(system.usedBytes)} / ${appName.value} ${formatBytes(app)} / 可用 ${formatBytes(system.freeBytes)}`,
    app: round(app),
    others: round(system.usedBytes - app),
    free: round(system.freeBytes),
  }
})

const heapSummary = computed(() => {
  if (!heap.value) return '不可用'
  return `已用 ${formatBytes(heap.value.used)} / 上限 ${formatBytes(heap.value.limit)}`
})

const heapPct = computed(() => {
  if (!heap.value || heap.value.limit === 0) return 0
  return Math.round((heap.value.used / heap.value.limit) * 10000) / 100
})
</script>

<template>
  <div class="senro-resource-pane">
    <SeedMessage
      v-if="!sample"
      type="info"
      message="当前为网页环境降级采样（仅页面 JS 堆内存）；完整的系统内存 / CPU / 模块占用请经 resource-sample 采样回调接入。"
    />

    <SeedEmpty v-if="!hasData" compact description="暂无采样数据" />

    <template v-else>
      <!-- 内存：系统 / 应用 / 可用 三段占比条（桌面采样） -->
      <section v-if="systemBar" class="senro-resource-pane__card">
        <div class="senro-resource-pane__row">
          <span class="senro-resource-pane__label">内存</span>
          <span class="senro-resource-pane__value">{{ systemBar.summary }}</span>
        </div>
        <div class="senro-resource-pane__bar" role="img" aria-label="内存占用占比条">
          <span class="senro-resource-pane__bar-seg senro-resource-pane__bar-seg--app" :style="{ width: `${systemBar.app}%` }" />
          <span class="senro-resource-pane__bar-seg senro-resource-pane__bar-seg--others" :style="{ width: `${systemBar.others}%` }" />
          <span class="senro-resource-pane__bar-seg senro-resource-pane__bar-seg--free" :style="{ width: `${systemBar.free}%` }" />
        </div>
        <div class="senro-resource-pane__legend">
          <span class="senro-resource-pane__legend-item"><i class="senro-resource-pane__dot senro-resource-pane__dot--app" />{{ appName }}</span>
          <span class="senro-resource-pane__legend-item"><i class="senro-resource-pane__dot senro-resource-pane__dot--others" />其他程序</span>
          <span class="senro-resource-pane__legend-item"><i class="senro-resource-pane__dot senro-resource-pane__dot--free" />可用</span>
        </div>
      </section>

      <!-- 缺省：页面 JS 堆内存 -->
      <section v-else class="senro-resource-pane__card">
        <div class="senro-resource-pane__row">
          <span class="senro-resource-pane__label">页面 JS 堆内存</span>
          <span class="senro-resource-pane__value">{{ heapSummary }}</span>
        </div>
        <div class="senro-resource-pane__bar" role="img" aria-label="JS 堆内存占比条">
          <span class="senro-resource-pane__bar-seg senro-resource-pane__bar-seg--app" :style="{ width: `${heapPct}%` }" />
          <span class="senro-resource-pane__bar-seg senro-resource-pane__bar-seg--free" :style="{ width: `${100 - heapPct}%` }" />
        </div>
        <div class="senro-resource-pane__legend">
          <span class="senro-resource-pane__legend-item"><i class="senro-resource-pane__dot senro-resource-pane__dot--app" />已用堆</span>
          <span class="senro-resource-pane__legend-item"><i class="senro-resource-pane__dot senro-resource-pane__dot--free" />堆上限</span>
        </div>
      </section>

      <!-- CPU 卡（桌面采样） -->
      <section v-if="snapshot?.cpuPercent !== undefined" class="senro-resource-pane__card">
        <div class="senro-resource-pane__row">
          <span class="senro-resource-pane__label">CPU</span>
          <span class="senro-resource-pane__value">{{ appName }} {{ snapshot.cpuPercent.toFixed(1) }}%</span>
        </div>
      </section>

      <!-- 模块明细表（桌面采样） -->
      <section v-if="snapshot?.modules?.length" class="senro-resource-pane__card">
        <table class="senro-resource-pane__table">
          <thead>
            <tr>
              <th>模块</th>
              <th>进程</th>
              <th>内存</th>
              <th>CPU</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mod in snapshot.modules" :key="mod.label">
              <td>{{ mod.label }}</td>
              <td>{{ mod.count !== undefined ? `${mod.count} 个` : '--' }}</td>
              <td>{{ mod.memoryBytes !== undefined ? formatBytes(mod.memoryBytes) : '--' }}</td>
              <td>{{ mod.cpuPercent === null || mod.cpuPercent === undefined ? '不可用' : `${mod.cpuPercent.toFixed(1)}%` }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.senro-resource-pane {
  display: flex;
  flex-direction: column;
  gap: var(--size-12, 12px);
}

.senro-resource-pane__card {
  padding: var(--size-12, 12px) var(--size-16, 16px);
  border-radius: var(--radius-md, 8px);
  background: var(--surface);
  border: var(--border-1, 1px) solid var(--border);
}

.senro-resource-pane__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--size-12, 12px);
}

.senro-resource-pane__label {
  color: var(--title);
  font-size: var(--fs-14, 14px);
  line-height: var(--lh-22, 22px);
  font-weight: 600;
}

.senro-resource-pane__value {
  color: var(--secondary-text);
  font-size: var(--fs-12, 12px);
  line-height: var(--lh-20, 20px);
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.senro-resource-pane__bar {
  display: flex;
  height: 6px;
  margin-top: var(--size-8, 8px);
  border-radius: var(--radius-pill, 999px);
  overflow: hidden;
  background: var(--fill);
}

.senro-resource-pane__bar-seg {
  height: 100%;

  &--app {
    background: var(--primary);
  }

  &--others {
    background: var(--border);
  }

  &--free {
    background: var(--fill);
  }
}

.senro-resource-pane__legend {
  display: flex;
  align-items: center;
  gap: var(--size-16, 16px);
  margin-top: var(--size-8, 8px);
}

.senro-resource-pane__legend-item {
  display: inline-flex;
  align-items: center;
  gap: var(--size-6, 6px);
  color: var(--secondary-text);
  font-size: var(--fs-12, 12px);
  line-height: var(--lh-20, 20px);
}

.senro-resource-pane__dot {
  width: 6px;
  height: 6px;
  border-radius: var(--radius-pill, 999px);

  &--app {
    background: var(--primary);
  }

  &--others {
    background: var(--border);
  }

  &--free {
    background: var(--fill);
    border: var(--border-1, 1px) solid var(--border);
  }
}

.senro-resource-pane__table {
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    padding: var(--size-8, 8px) var(--size-4, 4px);
    text-align: left;
    font-variant-numeric: tabular-nums;
  }

  th {
    color: var(--secondary-text);
    font-size: var(--fs-12, 12px);
    line-height: var(--lh-20, 20px);
    font-weight: 500;
    border-bottom: var(--border-1, 1px) solid var(--border);
  }

  td {
    color: var(--main-text);
    font-size: var(--fs-13, 13px);
    line-height: var(--lh-22, 22px);
    border-bottom: var(--border-1, 1px) solid var(--border);

    &:last-child {
      text-align: right;
    }
  }

  th:not(:first-child),
  td:not(:first-child) {
    text-align: right;
  }

  tbody tr:last-child td {
    border-bottom: none;
  }
}
</style>
