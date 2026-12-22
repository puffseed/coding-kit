/** 业务说明：外观（浅色 / 深色 + 特色主题 + 自动）共享状态（coding-ui · Others/Appearances 独立维护） */
import { readonly, ref } from 'vue'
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

/** 当前外观模式（模块级单例，全站共享） */
const mode = ref<AppearanceMode>('auto')

/** 当前生效外观（模块级单例，全站共享） */
const appearance = ref<Appearance>(resolveAppearanceByMode(mode.value))

/** 跨窗口同步是否已绑定（同页只挂一次） */
let crossTabBound = false

/** 是否已完成持久化恢复（懒初始化自愈：宿主未显式编排时也能恢复上次主题） */
let initialized = false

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
  const next = resolveAppearanceByMode(mode.value, date)
  document.documentElement.setAttribute(APPEARANCE_ATTR, next)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', APPEARANCE_META_COLOR[next])
  if (appearance.value !== next) appearance.value = next
}

/** 其它窗口写入 localStorage 后，本窗口实时跟随（storage 事件不在发起写入的窗口触发） */
function applyModeFromOtherTab(raw: string | null): void {
  const next = normalizeAppearanceMode(raw)
  if (mode.value === next) return
  mode.value = next
  syncAppearance()
}

/** 绑定跨浏览器窗口 / 标签页外观同步 */
function bindCrossTabSync(): void {
  if (crossTabBound || typeof window === 'undefined') return
  crossTabBound = true
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.storageArea && event.storageArea !== localStorage) return
    if (event.key !== getAppearanceStorageKey()) return
    applyModeFromOtherTab(event.newValue)
  })
}

/** 存储键被 configureAppearance 覆写后：已完成初始化的会话按新键重读持久化 */
onAppearanceStorageKeyChange(() => {
  if (!initialized || typeof document === 'undefined') return
  mode.value = readStoredMode()
  syncAppearance()
})

export function useAppearance() {
  /**
   * 客户端初始化：读取持久化模式并校准生效外观（应用启动时调用一次）
   * 幂等可重复调用；存储键经 configureAppearance 覆写后重调即可按新键重读
   */
  function initFromStorage(): void {
    initialized = true
    mode.value = readStoredMode()
    syncAppearance()
    bindCrossTabSync()
  }
  /*
   * 懒初始化自愈（浏览器端首次调用即恢复）：持久化恢复不再强依赖宿主编排——
   * 组件自动导入 / 手动接入漏调 initFromStorage，或初始化早于 configureAppearance
   * 时，刷新后主题不再回落默认。幂等：已初始化则跳过。
   */
  if (!initialized && typeof document !== 'undefined') {
    initFromStorage()
  }

  function setMode(next: AppearanceMode): void {
    if (mode.value === next) return
    mode.value = next
    try {
      localStorage.setItem(getAppearanceStorageKey(), next)
    } catch {
      // 存储不可用时仅会话内生效
    }
    syncAppearance()
  }

  /** auto 模式下按当前时间重新校准（跨浅色窗口边界时自动切换） */
  function calibrate(): void {
    if (mode.value !== 'auto') return
    syncAppearance()
  }

  return {
    mode: readonly(mode),
    appearance: readonly(appearance),
    initFromStorage,
    setMode,
    calibrate,
  }
}
