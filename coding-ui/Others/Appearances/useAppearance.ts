/** 业务说明：外观（浅色 / 深色 + 特色主题 + 自动）共享状态（coding-ui · Others/Appearances 独立维护）
 *  抗双实例：全部单例状态挂 globalThis 注册表（Symbol.for 键）——打包器把本模块复制成多份
 *  （Vite 预打包裸入口 + 子路径源码直出等）时，多份副本仍读写同一份 mode/appearance/标记，
 *  主题持久化恢复与切换在全路由、全实例间保持一致，宿主无需任何打包器专项配置。 */
import { readonly, ref, type Ref } from 'vue'
import {
  APPEARANCE_ATTR,
  APPEARANCE_META_COLOR,
  configureAppearance,
  getAppearanceStorageKey,
  normalizeAppearanceMode,
  onAppearanceStorageKeyChange,
  resolveAppearanceByMode,
  type Appearance,
  type AppearanceMode,
} from './appearance'

export { configureAppearance }

/* ===== 全局注册表单例状态（对模块双实例免疫） ===== */
interface AppearanceState {
  /** 当前外观模式（全站共享） */
  mode: Ref<AppearanceMode>
  /** 当前生效外观（全站共享） */
  appearance: Ref<Appearance>
  /** 跨窗口同步是否已绑定（同页只挂一次） */
  crossTabBound: boolean
  /** 是否已完成持久化恢复（懒初始化自愈：宿主未显式编排时也能恢复上次主题） */
  initialized: boolean
}

/** globalThis 注册表键（Symbol.for 跨模块副本共享） */
const STATE_KEY = Symbol.for('senro.coding-ui.appearance.state')

function readState(): AppearanceState {
  const host = globalThis as unknown as Record<symbol, AppearanceState | undefined>
  return (host[STATE_KEY] ??= {
    mode: ref<AppearanceMode>('auto'),
    appearance: ref<Appearance>(resolveAppearanceByMode('auto')),
    crossTabBound: false,
    initialized: false,
  })
}

/** 从 localStorage 读取持久化的外观模式（无效值 / 隐私模式回退 auto；历史 `puffseed-ai` 归一为 `senro-ai`） */
function readStoredMode(): AppearanceMode {
  try {
    const stored = localStorage.getItem(getAppearanceStorageKey())
    return normalizeAppearanceMode(stored)
  } catch {
    return 'auto'
  }
}

/**
 * 按当前模式刷新生效外观：
 * - DOM 属性无条件校准（手动切换后保证一致）
 * - 共享状态仅在值变化时更新
 */
function syncAppearance(date: Date = new Date()): void {
  const state = readState()
  const next = resolveAppearanceByMode(state.mode.value, date)
  document.documentElement.setAttribute(APPEARANCE_ATTR, next)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', APPEARANCE_META_COLOR[next])
  if (state.appearance.value !== next) state.appearance.value = next
}

/** 其它窗口写入 localStorage 后，本窗口实时跟随（storage 事件不在发起写入的窗口触发） */
function applyModeFromOtherTab(raw: string | null): void {
  const state = readState()
  const next = normalizeAppearanceMode(raw)
  if (state.mode.value === next) return
  state.mode.value = next
  syncAppearance()
}

/** 绑定跨浏览器窗口 / 标签页外观同步 */
function bindCrossTabSync(): void {
  const state = readState()
  if (state.crossTabBound || typeof window === 'undefined') return
  state.crossTabBound = true
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.storageArea && event.storageArea !== localStorage) return
    if (event.key !== getAppearanceStorageKey()) return
    applyModeFromOtherTab(event.newValue)
  })
}

/** 存储键被 configureAppearance 覆写后：已完成初始化的会话按新键重读持久化 */
onAppearanceStorageKeyChange(() => {
  const state = readState()
  if (!state.initialized || typeof document === 'undefined') return
  state.mode.value = readStoredMode()
  syncAppearance()
})

export function useAppearance() {
  const state = readState()
  /**
   * 客户端初始化：读取持久化模式并校准生效外观（应用启动时调用一次）
   * 幂等可重复调用；存储键经 configureAppearance 覆写后重调即可按新键重读
   */
  function initFromStorage(): void {
    state.initialized = true
    state.mode.value = readStoredMode()
    syncAppearance()
    bindCrossTabSync()
  }
  /*
   * 懒初始化自愈（浏览器端首次调用即恢复）：持久化恢复不再强依赖宿主编排——
   * 组件自动导入 / 手动接入漏调 initFromStorage，或初始化早于 configureAppearance
   * 时，刷新后主题不再回落默认。幂等：已初始化则跳过。
   */
  if (!state.initialized && typeof document !== 'undefined') {
    initFromStorage()
  }

  function setMode(next: AppearanceMode): void {
    if (state.mode.value === next) return
    state.mode.value = next
    try {
      localStorage.setItem(getAppearanceStorageKey(), next)
    } catch {
      // 存储不可用时仅会话内生效
    }
    syncAppearance()
  }

  /** auto 模式下按当前时间重新校准（跨浅色窗口边界时自动切换） */
  function calibrate(): void {
    if (state.mode.value !== 'auto') return
    syncAppearance()
  }

  return {
    mode: readonly(state.mode),
    appearance: readonly(state.appearance),
    initFromStorage,
    setMode,
    calibrate,
  }
}
