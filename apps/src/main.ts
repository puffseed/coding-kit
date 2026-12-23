/**
 * 业务说明：coding-kit 入口
 * - 组件注册：glob 全量注册 coding-ui（含 LargeModel 族——宿主能力经 apps/src/shims-host 垫片）
 * - 样式底座：coding-rules/ui-variables 五件套 + 外观初始化（语义等价 coding-ui 根入口）
 * - 路由：Web / dev 用 history 模式（URL 无 #），桌面打包 file:// 回落 hash；?doc= query 由 useHelpDoc 读写
 */
import { createApp, defineComponent, h, type App as VueApp, type Component } from 'vue'
import { createRouter, createWebHashHistory, createWebHistory, RouterView } from 'vue-router'
import { configureAppearance, useAppearance } from '../../coding-ui/Others/Appearances'
import HelpPage from './layout/index.vue'
import Home from './views/Home.vue'
import DocPage from './views/DocPage.vue'
import AnimationPage from './views/AnimationPage.vue'
import BasicsPage from './views/BasicsPage.vue'
import ConceptualElePage from './views/ConceptualElePage.vue'
import DatasPage from './views/DatasPage.vue'
import FilePreviewPage from './views/FilePreviewPage.vue'
import FormsPage from './views/FormsPage.vue'
import NavigationsPage from './views/NavigationsPage.vue'
import LargeModelPage from './views/LargeModelPage.vue'
import LayoutSuitePage from './views/LayoutSuitePage.vue'
import NoticesPage from './views/NoticesPage.vue'
import OthersPage from './views/OthersPage.vue'

import '../../coding-rules/ui-variables/ThemeVariable.css'
import '../../coding-rules/ui-variables/AppearanceVariable.css'
import '../../coding-rules/ui-variables/SystemVariable.css'
import '../../coding-rules/ui-variables/ProjectReset.css'
import '../../coding-rules/ui-variables/Animation.css'
import './styles/app.scss'
import { installDesktopBridge } from './utils/desktopBridge'

/* 全量注册 coding-ui 组件（含 LargeModel 族：宿主能力经 shims-host 垫片） */
const pageModules = import.meta.glob<{ default: Component }>(
  [
    '../../coding-ui/**/index.vue',
    '../../coding-ui/Notices/Loading/Loading.vue',
    '../../coding-ui/Forms/ColorPicker/ColorPicker.vue',
    '../../coding-ui/Forms/ColorGroup/ColorGroup.vue',
    '../../coding-ui/Others/Appearances/AppearanceThemeDialog.vue',
  ],
  { eager: true },
)

const components = new Map<string, Component>()
for (const [path, mod] of Object.entries(pageModules)) {
  const normalized = path.replace(/\\/g, '/')
  const name = normalized.endsWith('/index.vue')
    ? normalized.split('/').slice(-2)[0]
    : normalized.split('/').pop()!.replace(/\.vue$/, '')
  components.set(`Seed${name}`, mod.default)
}

const router = createRouter({
  /* Web / dev：history 模式（URL 无 #）；桌面打包 file:// 加载时回落 hash 模式 */
  history: window.location.protocol === 'file:' ? createWebHashHistory() : createWebHistory(),
  routes: [
    {
      path: '/',
      component: HelpPage,
      children: [
        { path: '', component: Home },
        { path: 'doc', component: DocPage },
        { path: 'component/animation/:section?', component: AnimationPage },
        { path: 'component/basics/:section?', component: BasicsPage },
        { path: 'component/conceptual-ele/:section?', component: ConceptualElePage },
        { path: 'component/datas/:section?', component: DatasPage },
        { path: 'component/file-preview/:section?', component: FilePreviewPage },
        { path: 'component/forms/:section?', component: FormsPage },
        { path: 'component/large-model/:section?', component: LargeModelPage },
        { path: 'component/layoutsuite/:section?', component: LayoutSuitePage },
        { path: 'component/navigations/:section?', component: NavigationsPage },
        { path: 'component/notices/:section?', component: NoticesPage },
        { path: 'component/others/:section?', component: OthersPage },
        { path: ':pathMatch(.*)*', redirect: '/' },
      ],
    },
  ],
})

const codingUIPreview = {
  install(app: VueApp) {
    for (const [name, component] of components) {
      app.component(name, component)
    }
    configureAppearance({ storageKey: 'senro:coding-kit-preview:appearance-mode' })
    const { initFromStorage, calibrate } = useAppearance()
    initFromStorage()
    window.setInterval(() => calibrate(), 60_000)
  },
}

/* Tauri 桌面端：挂载前注入 window.desktop 桥（标题栏据此渲染）；纯 Web 环境空操作 */
void (async () => {
  await installDesktopBridge()

  /* 根组件仅做 RouterView 出口：布局（HelpPage）作为 '/' 路由组件由 RouterView 渲染一次——
     若直接 createApp(HelpPage)，首个 RouterView depth=0 会把 matched[0]（HelpPage 自身）再渲染一遍，外壳嵌套两层 */
  const AppRoot = defineComponent({
    name: 'AppRoot',
    render: () => h(RouterView),
  })

  createApp(AppRoot).use(router).use(codingUIPreview).mount('#app')
})()
