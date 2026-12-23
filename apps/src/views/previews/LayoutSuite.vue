<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@coding-ui/LayoutSuite/PageHeader/index.vue'
import PageFooter from '@coding-ui/LayoutSuite/PageFooter/index.vue'
import Sidebar from '@coding-ui/LayoutSuite/Sidebar/index.vue'
import SettingsShell from '@coding-ui/LayoutSuite/SettingsShell/index.vue'
import {
  APPEARANCE_THEMES,
  APPEARANCE_THEME_LABELS,
  playAppearanceSwitch,
  resolveAppearanceByMode,
  useAppearance,
  AppearanceThemeCard,
  AppearanceThemePreview,
} from '@coding-ui/Others/Appearances'
import Button from '@coding-ui/Basics/Button/index.vue'
import type { HistoryRecordItem } from '@coding-ui/LargeModel/HistoryRecords/types'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

const navItems = [
  { key: 'home', label: '首页' },
  { key: 'guide', label: '使用指南' },
  { key: 'dev', label: '开发指南' },
  { key: 'components', label: '视觉组件' },
]
const navActive = ref('home')

const sidebarCollapsed = ref(false)
const sidebarTab = ref('经典')

const historyItems = ref<HistoryRecordItem[]>([
  { id: 'a1', title: '[公司名称]年度颁奖晚会主持稿', time: '2026-12-22 18:36', pinned: true },
  { id: 'a2', title: '[晚会名称]文艺晚会开场白', time: '2026-12-22 18:32' },
  { id: 'a3', title: '青春正好，欢迎你来到普菲森德', time: '2026-12-22 18:31' },
  { id: 'a4', title: '2026[公司名称]年会致辞稿件', time: '2026-12-20 23:12' },
  { id: 'a5', title: '普菲森德AI开源论坛致辞', time: '2026-12-20 22:30' },
])
const historyCurrent = ref('a1')

function onLog(action: string, detail: unknown) {
  /* 演示占位：真实业务由调用方接管 */
  console.info('[LayoutSuite]', action, detail)
}

/** 页眉具名处理函数（示例代码与演示绑定一致） */
function onNav(key: string) {
  navActive.value = key
  onLog('nav-select', key)
}

function onAction() {
  onLog('action', null)
}

/** 侧栏具名处理函数（示例代码与演示绑定一致） */
function onCreate() {
  onLog('create', null)
}

function onSidebarAction(key: string) {
  onLog('action', key)
}

function onSelect(item: HistoryRecordItem) {
  historyCurrent.value = item.id
  onLog('select', item.id)
}

function onPin(item: HistoryRecordItem, pinned: boolean) {
  item.pinned = pinned
  onLog('pin', item.id)
}

function onRename(id: string, title: string) {
  const target = historyItems.value.find((x) => x.id === id)
  if (target) target.title = title
  onLog('rename', id)
}

function onRemove(item: HistoryRecordItem) {
  historyItems.value = historyItems.value.filter((x) => x.id !== item.id)
  if (historyCurrent.value === item.id) historyCurrent.value = ''
  onLog('remove', item.id)
}

function onBatchRemove(targets: HistoryRecordItem[]) {
  const ids = targets.map((x) => x.id)
  historyItems.value = historyItems.value.filter((x) => !ids.includes(x.id))
  if (ids.includes(historyCurrent.value)) historyCurrent.value = ''
  onLog('batch-remove', ids)
}

const pageHeaderCode = `<seed-page-header
  sticky
  brand="AGENT-CODING-KIT"
  :nav-items="[
    { key: 'home', label: '首页' },
    { key: 'guide', label: '使用指南' },
    { key: 'dev', label: '开发指南' },
    { key: 'components', label: '视觉组件' },
  ]"
  :nav-active="active"
  action-label="开始体验"
  @nav-select="(key) => onNav(key)"
  @action="onAction"
>
  <template #actions>
    <!-- 自定义功能小图标：设置 / 使用指南等 -->
  </template>
</seed-page-header>`

/* 页脚示例按组分段：仅版权 / 版权 + 备案（备案缺省用组件内置模拟备案号，业务传 beian 覆盖） */
const pageFooterCode = `<seed-page-footer />`

const pageFooterBeianCode = `<seed-page-footer show-beian />

<!-- beian 缺省用内置模拟备案号；业务传入覆盖，项支持 { text, href } 新窗口跳转 -->
<seed-page-footer
  copyright="© 2026 普菲森德 · AGENT-CODING-KIT"
  show-beian
  :beian="['京ICP备XXXXXXXX号-X', '粤公网安备XXXXXXXXXXXX号']"
/>`

const sidebarCode = `<seed-sidebar
  v-model:collapsed="sidebarCollapsed"
  v-model:tab="sidebarTab"
  :tabs="['经典', '演说']"
  :items="historyItems"
  :current="historyCurrent"
  create-label="新建稿件"
  :actions="[{ key: 'browser', label: '浏览器' }]"
  history-label="历史记录"
  search-placeholder="搜索历史"
  @create="onCreate"
  @action="onSidebarAction"
  @select="onSelect"
  @pin="onPin"
  @rename="onRename"
  @remove="onRemove"
  @batch-remove="onBatchRemove"
>
  <!-- 页签区可经 #tabs 插槽自定义（提供后覆盖内置 SeedTabs 渲染） -->
  <!-- 底栏左下角 #bottom 自定义：上传历史记录等 -->

  <template #bottom>
    <!-- 左下角自定义功能：上传历史记录等 -->
  </template>
</seed-sidebar>`

/* 设置壳演示：显隐与当前页签 */
const settingsVisible = ref(false)
const settingsPane = ref('appearance')

/* 后台管理类侧边栏演示：分组树形导航 */
const adminCollapsed = ref(false)
const adminCurrent = ref('guide/quick-start')
const adminNav = [
  {
    key: 'cat:guide',
    label: '开发指南',
    icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>',
    children: [
      { key: 'guide/overview', label: '中心简介' },
      { key: 'guide/quick-start', label: '快速上手' },
      { key: 'guide/install', label: '安装指南' },
    ],
  },
  {
    key: 'cat:rules',
    label: '开发规则',
    tag: '速查',
    children: [{ key: 'rules/overview', label: '概览' }],
  },
  {
    key: 'cat:components',
    label: '视觉组件',
    children: [{ key: 'components/basics', label: '基础元素' }],
  },
]

function onAdminNav(node: { key: string }) {
  adminCurrent.value = node.key
  onLog('node-click', node.key)
}

function onClearCache() {
  onLog('clear-cache', null)
}

/* ===== 系统外观面板（与 LocalOrator SettingsDialog 同源：当前主题大预览 + 全部主题卡片网格） ===== */

const { mode, setMode } = useAppearance()

/** 卡片清单：基础三档（浅色 / 深色 / 自动）+ 特色主题（APPEARANCE_THEMES 已含浅 / 深色，去重） */
const themeCards = computed<Array<{ key: 'auto' | (typeof APPEARANCE_THEMES)[number]; label: string }>>(() => {
  const base: Array<{ key: 'auto' | (typeof APPEARANCE_THEMES)[number]; label: string }> = [
    { key: 'light', label: APPEARANCE_THEME_LABELS.light },
    { key: 'dark', label: APPEARANCE_THEME_LABELS.dark },
    { key: 'auto', label: APPEARANCE_THEME_LABELS.auto },
  ]
  const featured = APPEARANCE_THEMES
    .filter((key) => key !== 'light' && key !== 'dark')
    .map((key) => ({ key, label: APPEARANCE_THEME_LABELS[key] }))
  return [...base, ...featured]
})

/** 顶部大预览：当前生效外观（auto 解析为浅色 / 深色） */
const resolvedTheme = computed(() => resolveAppearanceByMode(mode.value))

function handleThemeSelect(key: 'auto' | (typeof APPEARANCE_THEMES)[number]) {
  if (key === mode.value) return
  playAppearanceSwitch(key, setMode)
}

const settingsShellCode = `<seed-settings-shell
  v-model="settingsVisible"
  v-model:pane="settingsPane"
  :resource-sample="onResourceSample"
  storage-prefix="my-app:"
  @pane-change="(key) => onLog('pane-change', key)"
  @clear-cache="onClearCache"
>
  <!-- 资源监控 / 存储监控 / 接入密钥 / 离线模型不传插槽即渲染内置缺省面板；
       业务面板经 #pane-<key> 插槽覆盖内置（如 #pane-appearance / #pane-offline） -->
  <template #pane-appearance>…系统外观面板…</template>
</seed-settings-shell>`

/* 后台管理类侧边栏示例代码 */
const adminSidebarCode = `<seed-sidebar
  variant="admin"
  v-model:collapsed="adminCollapsed"
  storage-key="preview.sidebar-collapsed"
  :items="adminNav"
  :current-key="adminCurrent"
  @node-click="onAdminNav"
/>`
</script>

<template>
  <div>
    <PreviewSection
      title="PageHeader-页眉"
      desc="布局套件页眉（56px）：左侧 Logo 精美动效（默认显示）+ 中部 NavMenu 顶部导航（可选显示）+ 右侧外观主题入口（默认显示）与 #actions 自定义功能小图标。"
    >
      <PreviewGroup label="标准页头" desc="brand / navItems / navActive；右侧内置外观主题入口，#actions 追加自定义小图标。"
        code-title="PageHeader · 标准"
        :code="pageHeaderCode"
        :code-tags="['brand', 'nav-items']"
        code-desc="属性来自定义页头品牌与导航。"
      >
        <div class="layout-demo-box">
          <PageHeader
            :brand="'AGENT-CODING-KIT'"
            :nav-items="navItems"
            :nav-active="navActive"
            action-label="开始体验"
            @nav-select="onNav"
            @action="onAction"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup label="无导航页头" desc="navItems 为空：品牌居左、动作居右两端分布。"
        code-title="PageHeader · 无导航"
        :code="`<seed-page-header brand=&quot;AGENT-CODING-KIT&quot; />`"
        code-desc="属性来自定义品牌文案。"
      >
        <div class="layout-demo-box">
          <PageHeader brand="AGENT-CODING-KIT" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="PageFooter-页脚"
      desc="布局套件页脚（48px）：版权默认水平垂直居中；开启备案后版权居左、备案居右（缺省用内置模拟备案号，业务传 beian 覆盖）。"
    >
      <PreviewGroup label="仅版权 · 居中" desc="copyright 缺省「© 2026 普菲森德 · AGENT-CODING-KIT」。"
        code-title="PageFooter · 居中"
        :code="pageFooterCode"
        :code-tags="['copyright']"
        code-desc="属性来自定义版权文案。"
      >
        <div class="layout-demo-box">
          <seed-page-footer />
        </div>
      </PreviewGroup>
      <PreviewGroup label="版权 + 备案 · 两端" desc="show-beian 开启；beian 项支持 { text, href } 新窗口跳转，#beian 插槽可完全自定义。"
        code-title="PageFooter · 备案"
        :code="pageFooterBeianCode"
        :code-tags="['show-beian', 'beian']"
        code-desc="属性来开启并自定义备案信息。"
      >
        <div class="layout-demo-box">
          <seed-page-footer show-beian />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Sidebar-侧边栏"
      desc="模型应用类侧边栏（variant=model，展开 234px / 收起 46px，高度充满父容器）：模式页签（可选）+ 新建 + #actions 自定义功能行（浏览器等）+ 历史记录标题折叠搜索 + HistoryRecords 卡片 + 底栏 #bottom 自定义（上传等）与展开 / 收起。"
    >
      <PreviewGroup label="模型应用类（variant=model，缺省）" desc="234px↔46px：模式页签 / 新建 / #actions / 历史搜索行（芯片↔胶囊）+ HistoryRecords 卡片 + 底栏；v-model:collapsed 切换，收起态悬停「历史」出浮层；Esc 逐级退出批量与确认态。"
        code-title="Sidebar · 模型应用类"
        :code="sidebarCode"
        :code-tags="['v-model:collapsed', 'tabs', 'items']"
        code-desc="属性来定义侧栏数据与形态。"
      >
        <div class="sidebar-demo">
          <seed-sidebar
            v-model:collapsed="sidebarCollapsed"
            v-model:tab="sidebarTab"
            :tabs="['经典', '演说']"
            :items="historyItems"
            :current="historyCurrent"
            create-label="新建稿件"
            :actions="[{ key: 'browser', label: '浏览器' }]"
            history-label="历史记录"
            search-placeholder="搜索历史"
            @tab-change="onLog('tab-change', sidebarTab)"
            @create="onCreate"
            @action="onSidebarAction"
            @select="onSelect"
            @pin="onPin"
            @rename="onRename"
            @remove="onRemove"
            @batch-remove="onBatchRemove"
          >
            <template #bottom>
              <seed-button category="rounded" variant="plain" size="small" aria-label="上传历史记录" @click="onLog('upload', null)">
                <template #icon>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 3v12" />
                    <path d="m7 8 5-5 5 5" />
                    <path d="M5 21h14" />
                  </svg>
                </template>
              </seed-button>
            </template>
          </seed-sidebar>
        </div>
      </PreviewGroup>
      <PreviewGroup label="后台管理类（variant=admin）" desc="234px↔48px：SeedTree 分组树形 ↔ 一级图标列（悬停出树形浮层，滚动定位当前项）；右缘骑缝圆钮切换，storage-key 持久化。"
        code-title="Sidebar · 后台管理类"
        :code="adminSidebarCode"
        :code-tags="['variant', 'items']"
        code-desc="items 传 AdminSidebarNode 分组树，@node-click 全量回抛。"
      >
        <div class="sidebar-demo sidebar-demo--admin">
          <SeedSidebar
            variant="admin"
            v-model:collapsed="adminCollapsed"
            :items="adminNav"
            :current-key="adminCurrent"
            @node-click="onAdminNav"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="SettingsShell-设置壳"
      desc="聚合设置弹窗统一基座：SeedDialog 宽幅弹窗 + 左侧分组导航（缺省内置五项）+ 危险操作「清空缓存」贴底；资源监控 / 存储监控 / 接入密钥 / 离线模型内置缺省面板（插槽可覆盖），#pane-<key> 承接业务面板。"
    >
      <PreviewGroup label="设置弹窗" desc="点击按钮唤起；v-model:pane 打开直落指定页签；@clear-cache 由业务接管二次确认。"
        code-title="SettingsShell · 标准"
        :code="settingsShellCode"
        :code-tags="['panes', 'v-model:pane']"
        code-desc="panes 缺省内置五项，业务传全量覆盖。"
      >
        <div class="layout-demo-box layout-demo-box--trigger">
          <SeedButton
            category="rounded"
            variant="plain"
            size="small"
            aria-label="打开设置"
            @click="settingsVisible = true"
          >
            <template #icon>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </template>
          </SeedButton>
          <SettingsShell
            v-model="settingsVisible"
            v-model:pane="settingsPane"
            @pane-change="(key: string) => onLog('pane-change', key)"
            @clear-cache="onClearCache"
          >
            <template #pane-appearance>
              <div class="settings-appearance">
                <!-- 顶部大预览卡：当前主题界面示意 -->
                <div class="settings-appearance__stage">
                  <span class="settings-appearance__badge">当前主题</span>
                  <div class="settings-appearance__mock">
                    <AppearanceThemePreview :theme="resolvedTheme" />
                  </div>
                </div>

                <h3 class="settings-appearance__title">全部主题</h3>
                <div class="settings-appearance__grid" role="listbox" aria-label="外观主题">
                  <AppearanceThemeCard
                    v-for="card in themeCards"
                    :key="card.key"
                    :theme="card.key"
                    :label="card.label"
                    :selected="card.key === mode"
                    @select="handleThemeSelect(card.key)"
                  />
                </div>
              </div>
            </template>
            <!-- 资源监控 / 存储监控 / 接入密钥 / 离线模型：不传插槽即渲染组件内置缺省面板
                 （桌面端可传 resource-sample 深度采样；离线模型面板经 #pane-offline 注入） -->
          </SettingsShell>
        </div>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style scoped>
.layout-demo-box {
  width: 100%;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: var(--solid);
}

.layout-demo-box--trigger {
  padding: var(--size-16);
}

.layout-demo-pane-text {
  margin: 0;
  color: var(--secondary-text);
  font-size: var(--fs-13, 13px);
}

/* ===== 系统外观面板（对齐 LocalOrator SettingsDialog 外观页签） ===== */
.settings-appearance {
  display: flex;
  flex-direction: column;
  gap: var(--size-12);
}

.settings-appearance__stage {
  position: relative;
  padding: var(--size-20) var(--size-24) var(--size-24);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.settings-appearance__badge {
  position: absolute;
  top: var(--size-12);
  right: var(--size-12);
  z-index: 1;
  padding: var(--size-4) var(--size-10);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--surface);
  color: var(--secondary-text);
  font-size: var(--fs-11, 11px);
  line-height: var(--lh-18, 18px);
}

.settings-appearance__mock {
  max-width: 560px;
  margin: 0 auto;
}

.settings-appearance__title {
  margin: var(--size-8) 0 0;
  color: var(--title);
  font-size: var(--fs-16);
  line-height: var(--lh-24);
  font-weight: 700;
}

.settings-appearance__grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--size-12);

  @media (max-width: 760px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 520px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.sidebar-demo {
  height: 420px;
  display: flex;
  border-radius: var(--radius-md);
  /* 侧边栏收起态悬停浮层（历史 / 树形）须外溢容器：不裁切 */
  overflow: visible;
  border: var(--solid);
}

/* 贴满容器的侧边栏圆角随容器继承，防止方角遮挡容器圆角 */
.sidebar-demo .senro-sidebar,
.sidebar-demo .senro-admin-sidebar {
  border-radius: inherit;
}
</style>
