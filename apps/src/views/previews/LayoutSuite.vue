<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@coding-ui/LayoutSuite/PageHeader/index.vue'
import PageFooter from '@coding-ui/LayoutSuite/PageFooter/index.vue'
import Sidebar from '@coding-ui/LayoutSuite/Sidebar/index.vue'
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
  brand="CODING-KIT"
  version="0.4.14"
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
  copyright="© 2026 普菲森德 · CODING-KIT"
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
            :brand="'CODING-KIT'"
            :version="'0.4.14'"
            :nav-items="navItems"
            :nav-active="navActive"
            action-label="开始体验"
            @nav-select="onNav"
            @action="onAction"
            @version-click="onLog('version-click', null)"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup label="无导航页头" desc="navItems 为空：品牌居左、动作居右两端分布。"
        code-title="PageHeader · 无导航"
        :code="`<seed-page-header brand=&quot;CODING-KIT&quot; />`"
        code-desc="属性来自定义品牌文案。"
      >
        <div class="layout-demo-box">
          <PageHeader brand="CODING-KIT" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="PageFooter-页脚"
      desc="布局套件页脚（48px）：版权默认水平垂直居中；开启备案后版权居左、备案居右（缺省用内置模拟备案号，业务传 beian 覆盖）。"
    >
      <PreviewGroup label="仅版权 · 居中" desc="copyright 缺省「© 2026 普菲森德 · CODING-KIT」。"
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
      desc="大模型问答形态侧边栏（展开 256px / 收起 46px，高度充满父容器）：模式页签（可选）+ 新建 + #actions 自定义功能行（浏览器等）+ 历史记录标题折叠搜索 + HistoryRecords 卡片 + 底栏 #bottom 自定义（上传等）与展开 / 收起。"
    >
      <PreviewGroup label="展开 / 收起形态" desc="v-model:collapsed 切换；收起态 46px 图标栏（显示器 / 新建 / 自定义 / 历史悬停浮层 + 底栏）；Esc 逐级退出批量与确认态。"
        code-title="Sidebar · 展开 / 收起"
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
              <seed-button category="circle" variant="plain" aria-label="上传历史记录" @click="onLog('upload', null)">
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

.sidebar-demo {
  height: 420px;
  display: flex;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: var(--solid);
}
</style>
