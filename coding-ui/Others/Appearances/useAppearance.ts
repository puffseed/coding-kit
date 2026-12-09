/** 业务说明：外观（浅色 / 深色 + 特色主题 + 自动）共享状态（coding-ui · Others/Appearances 独立维护） */
import { readonly, ref } from 'vue'
import {
  APPEARANCE_ATTR,
  APPEARANCE_META_COLOR,
  configureAppearance,
  getAppearanceStorageKey,
  normalizeAppearanceMode,
  resolveAppearanceByMode,
  type Appearance,
  type AppearanceMode,
} from './appearance'

export { configureAppearance }

/** 当前外观模式（模块级单例，全站共享） */
const mode = ref<AppearanceMode>('auto')

/** 当前生效外观（模块级单例，全站共享） */
const appearance = ref<Appearance>(resolveAppearanceByMode(mode.value))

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

export function useAppearance() {
  /** 客户端初始化：读取持久化模式并校准生效外观（应用启动时调用一次） */
  function initFromStorage(): void {
    mode.value = readStoredMode()
    syncAppearance()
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
