/**
 * 业务说明：coding-ui 根入口（Vue 插件，开箱即用的唯一接入点）
 *
 * ⚠️ 相辅相成：本文件自动装载 coding-rules/ui-variables 五件套 Token 样式
 *   （ThemeVariable / AppearanceVariable / SystemVariable / ProjectReset / Animation）——
 *   引入本插件即隐式携带 coding-rules 样式底座，二者缺一不可。
 *
 * ========== 接入（业务仓 main.ts 三行） ==========
 * import codingUI from '@/coding-ui'
 * app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })
 * // 组件全局注册 + ui-variables 五件套样式 + 外观（浅色 / 深色 / 特色主题）初始化，一步完成
 *
 * ========== 插件选项 ==========
 * - appearanceStorageKey：外观模式 localStorage 键（缺省通用键 'senro:appearance-mode'；
 *   历史项目传项目专属键可保留老用户已保存的偏好）
 * - appearanceAutoCalibrate：auto 模式是否每分钟自动校准（默认 true；跨浅色窗口自动切换）
 */
import type { App } from 'vue'
import { configureAppearance, useAppearance } from './Others/Appearances'

/* ===== 样式底座：coding-rules/ui-variables 五件套（相辅相成，缺一不可） ===== */
import '../coding-rules/ui-variables/ThemeVariable.css'
import '../coding-rules/ui-variables/AppearanceVariable.css'
import '../coding-rules/ui-variables/SystemVariable.css'
import '../coding-rules/ui-variables/ProjectReset.css'
import '../coding-rules/ui-variables/Animation.css'

/* ===== 全局组件（app.component 注册集） ===== */
import Button from './Basics/Button/index.vue'
import CloseIcon from './Basics/CloseIcon/index.vue'
import SectionTitle from './Basics/SectionTitle/index.vue'
import Grid from './Basics/Grid/index.vue'
import Input from './Forms/Input/index.vue'
import Search from './Forms/Search/index.vue'
import Select from './Forms/Select/index.vue'
import FilesUpload from './Forms/FilesUpload/index.vue'
import Checkbox from './Forms/Checkbox/index.vue'
import Datetime from './Forms/Datetime/index.vue'
import Radio from './Forms/Radio/index.vue'
import Tooltip from './Notices/Tooltip/index.vue'
import FeedbackToast from './Notices/FeedbackToast/index.vue'
import MessageAlert from './Notices/MessageAlert/index.vue'
import ConfirmBox from './Notices/ConfirmBox/index.vue'
import Dialog from './Others/Dialog/index.vue'
import Drawer from './Others/Drawer/index.vue'
import Empty from './Datas/Empty/index.vue'
import Tag from './Datas/Tag/index.vue'
import CornerMark from './Datas/CornerMark/index.vue'
import Statistic from './Datas/Statistic/index.vue'
import ActionBar from './Datas/ActionBar/index.vue'
import DragSort from './Datas/DragSort/index.vue'
import Tree from './Datas/Tree/index.vue'
import Marquee from './Datas/Marquee/index.vue'
import AiPromptBar from './LargeModel/AiPromptBar/index.vue'
import AnswerLoading from './LargeModel/AnswerLoading/index.vue'

/** 全局注册的组件表（键 = 组件名，值 = 组件定义；与各 .vue 的 defineOptions name 一致） */
const components = {
  Button,
  CloseIcon,
  SectionTitle,
  Grid,
  Input,
  Search,
  Select,
  FilesUpload,
  Checkbox,
  Datetime,
  Radio,
  Tooltip,
  FeedbackToast,
  MessageAlert,
  ConfirmBox,
  Dialog,
  Drawer,
  Empty,
  Tag,
  CornerMark,
  Statistic,
  ActionBar,
  DragSort,
  Tree,
  Marquee,
  AiPromptBar,
  AnswerLoading,
} as const

export interface CodingUIPluginOptions {
  /** 外观模式 localStorage 存储键（缺省 'senro:appearance-mode'；历史项目传专属键保留老用户偏好） */
  appearanceStorageKey?: string
  /** auto 模式是否每分钟自动校准（默认 true） */
  appearanceAutoCalibrate?: boolean
}

/** coding-ui Vue 插件：全局组件注册 + ui-variables 样式底座 + 外观业务初始化 */
const codingUI = {
  install(app: App, options: CodingUIPluginOptions = {}) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component)
    }

    /* 外观：应用启动恢复上次选择；auto 模式每分钟校准（跨浅色窗口边界自动切换） */
    configureAppearance({ storageKey: options.appearanceStorageKey })
    const { initFromStorage, calibrate } = useAppearance()
    initFromStorage()
    if (options.appearanceAutoCalibrate !== false) {
      window.setInterval(() => calibrate(), 60_000)
    }
  },
}

export default codingUI

/* ===== 业务侧按需引用（组合式与类型） ===== */
export { configureAppearance, useAppearance }
export type { Appearance, AppearanceMode } from './Others/Appearances'
export { useFeedbackToast } from './Notices/FeedbackToast/index.vue'
export type { FeedbackToastPosition } from './Notices/FeedbackToast/index.vue'
export { useCoverCurtainVisible } from './Others/CoverCurtain/index.vue'
export {
  resolveLoadingTiming,
  LOADING_DRAW_DELAY_MS,
  LOADING_TARGET_MS,
} from './Notices/Loading'
export type { LoadingTiming } from './Notices/Loading'
export type {
  ColorGroupStop,
  ColorSolidValue,
  ColorGradientValue,
  ColorGroupValue,
} from './Forms/ColorPicker'
