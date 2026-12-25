<script setup lang="ts">
import { ref } from 'vue'
import Tag from '@coding-ui/Datas/Tag/index.vue'
import VideoPlayer from '@coding-ui/Datas/VideoPlayer/index.vue'
import Badge from '@coding-ui/Datas/Badge/index.vue'
import Banner from '@coding-ui/Datas/Banner/index.vue'
import ColorCard from '@coding-ui/Datas/ColorCard/index.vue'
import Avatar from '@coding-ui/Datas/Avatar/index.vue'
import Empty from '@coding-ui/Datas/Empty/index.vue'
import ProgressBar from '@coding-ui/Datas/ProgressBar/index.vue'
import Statistic from '@coding-ui/Datas/Statistic/index.vue'
import CornerMark from '@coding-ui/Datas/CornerMark/index.vue'
import Tree from '@coding-ui/Datas/Tree/index.vue'
import Cards from '@coding-ui/Datas/Cards/index.vue'
import Pagination from '@coding-ui/Datas/Pagination/index.vue'
import Skeleton from '@coding-ui/Datas/Skeleton/index.vue'
import AudioPlayer from '@coding-ui/Datas/AudioPlayer/index.vue'
import Table from '@coding-ui/Datas/Table/index.vue'
import LazyLoad from '@coding-ui/Datas/LazyLoad/index.vue'
import ActionBar from '@coding-ui/Datas/ActionBar/index.vue'
import Marquee from '@coding-ui/Datas/Marquee/index.vue'
import MusicPlayer from '@coding-ui/Datas/MusicPlayer/index.vue'
import LayoutSwitch from '@coding-ui/Datas/LayoutSwitch/index.vue'
import DragSort from '@coding-ui/Datas/DragSort/index.vue'
import CodeBlock from '@coding-ui/Datas/CodeBlock/index.vue'
import Category from '@coding-ui/Datas/Category/index.vue'
import Browser from '@coding-ui/Datas/Browser/index.vue'
import Terminal from '@coding-ui/Datas/Terminal/index.vue'
import Markdown from '@coding-ui/Datas/Markdown/index.vue'
import Button from '@coding-ui/Basics/Button/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'
import { PREVIEW_DEMO_IMAGE } from './previewDemoImage'
import ClientDownload from '@coding-ui/Datas/ClientDownload/index.vue'
import type { ClientDownloadItem } from '@coding-ui/Datas/ClientDownload/types'

/** ClientDownload 示例数据（模拟三端安装包） */
const clientDownloadItems = ref<ClientDownloadItem[]>([
  {
    key: 'windows',
    title: 'Windows',
    version: '版本 0.4.14',
    requirements: ['系统要求 Windows 10+', 'Setup.exe · NSIS 安装向导 · x64'],
    platform: 'windows',
  },
  {
    key: 'mac',
    title: 'macOS',
    version: '版本 0.4.14',
    requirements: ['系统要求 macOS 11+', 'DMG · Apple 芯片 / Intel 双包'],
    platform: 'mac',
  },
  {
    key: 'linux',
    title: 'Linux',
    version: '版本 0.4.14',
    requirements: ['AppImage 免安装可执行包', 'x86_64 · 下载后 chmod +x 再运行'],
    platform: 'linux',
  },
])

function onClientDownload(item: ClientDownloadItem) {
  /* 演示占位：真实下载由业务接管（或经 item.href 直链触发） */
  console.info('[ClientDownload]', item.key)
}

const clientDownloadCode = `<seed-client-download
  :items="[
    { key: 'windows', title: 'Windows', version: '版本 0.4.14', requirements: ['系统要求 Windows 10+', 'Setup.exe · NSIS 安装向导 · x64'] },
    { key: 'linux', title: 'Linux', version: '版本 0.4.14', requirements: ['AppImage 免安装可执行包', 'x86_64 · 下载后 chmod +x 再运行'] },
  ]"
  current="windows"
  @download="onDownload"
/>`

/* 视频播放器示例代码 */
const videoPlayerCode = `<seed-video-player
  src="/demo.mp4"
  poster="/cover.jpg"
  title="视频标题"
  download-name="视频标题"
  height="420px"
  @ended="onEnded"
/>`

/** 增删改示例：可编辑标签列表 */
const dynamicTags = ref(['效率工具', '计算器', '设计'])

function removeDynamicTag(index: number) {
  dynamicTags.value.splice(index, 1)
}

function addDynamicTag(value: string) {
  if (dynamicTags.value.includes(value)) return
  dynamicTags.value.push(value)
}

/** 下拉选项示例：状态切换标签 */
const tagSelectValue = ref('draft')

const tagSelectOptions = [
  { value: 'draft', label: '草稿' },
  { value: 'review', label: '评审中' },
  { value: 'done', label: '已完成' },
]

function onTagSelectChange(value: string) {
  tagSelectValue.value = value
}

/** 头像增删改示例：本地预览地址 */
const avatarUrl = ref('')

const tree = [
  {
    key: 'src',
    label: 'src',
    children: [
      { key: 'app', label: 'app', children: [{ key: 'page', label: 'page.tsx' }] },
      {
        key: 'components',
        label: 'components',
        children: [
          { key: 'ui', label: 'ui', children: [{ key: 'button', label: 'button.tsx' }] },
          { key: 'header', label: 'header.tsx' },
        ],
      },
    ],
  },
]

/** 手风琴示例：同级多个可展开节点，展开一个时收起其它 */
const treeAccordion = [
  {
    key: 'guide',
    label: '指南',
    children: [
      { key: 'intro', label: '介绍.md' },
      { key: 'start', label: '快速开始.md' },
    ],
  },
  {
    key: 'api',
    label: 'API',
    children: [
      { key: 'tree', label: 'Tree.md' },
      { key: 'button', label: 'Button.md' },
    ],
  },
  {
    key: 'faq',
    label: '常见问题',
    children: [{ key: 'q1', label: '如何定制.md' }],
  },
]

/** 禁用示例：node.disabled 单节点；整树用 disabled prop */
const treeWithDisabled = [
  {
    key: 'src',
    label: 'src',
    children: [
      { key: 'app', label: 'app.tsx' },
      { key: 'lock', label: 'secret.ts', disabled: true },
      { key: 'util', label: 'util.ts' },
    ],
  },
  { key: 'readme', label: 'README.md', disabled: true },
]

/** 可选标签名称示例：仅一级节点写 tag（子级即使写了也不展示） */
const treeWithTags = [
  {
    key: 'src',
    label: 'src',
    tag: '目录',
    children: [
      { key: 'app', label: 'app', children: [{ key: 'page', label: 'page.tsx' }] },
      { key: 'readme', label: 'README.md' },
    ],
  },
  { key: 'config', label: 'config', tag: '配置' },
]

/** 自定义图标示例：目录 / 文件用内联 SVG；亦可在节点上写 icon=iconfont 类名 */
const treeWithIcons = [
  {
    key: 'docs',
    label: 'docs',
    children: [
      { key: 'guide', label: 'guide.md' },
      { key: 'api', label: 'api.md' },
    ],
  },
  { key: 'readme', label: 'README.md' },
]

const paginationPage = ref(1)
const paginationPageSize = ref(8)
const paginationTotal = 86
const paginationSingleTotal = 5

const tableColumns = [
  { key: 'name', label: '名称', width: '100px' },
  { key: 'role', label: '角色' },
  { key: 'status', label: '状态', align: 'center' as const },
]
const tableData = [
  { id: '1', name: '张三', role: '编辑', status: '启用' },
  { id: '2', name: '李四', role: '审核', status: '启用' },
  { id: '3', name: '王五', role: '访客', status: '停用' },
]
const tableSelected = ref<Array<string | number>>([])

const lazySource = Array.from({ length: 12 }, (_, i) => `条目 ${i + 1}`)

const layoutMode = ref<'table' | 'card'>('table')

const dragList = ref([
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
  { id: 'c', label: 'Gamma' },
])

const codeSample = ref('{\n  "name": "LocalOrator"\n}')
const codeSampleEdit = ref('{\n  "name": "LocalOrator",\n  "mode": "edit"\n}')
const mdContent = ref('# 标题\n\n**粗体** 与列表。\n')

const showActionBar = ref(false)
const actionSelectAll = ref(false)

const categoryHint = ref('')
function onCategoryClick() {
  categoryHint.value = '已点击入口（业务侧打开分类管理弹窗）'
}

const categoryCrudList = ref<{ key: string; name: string }[]>([
  { key: 'speech', name: '演说' },
  { key: 'host', name: '主持' },
])
function onCategoryCrudSave(next: { key?: string; name: string }[]) {
  categoryCrudList.value = next.map((item) => ({
    key: item.key || '',
    name: item.name,
  }))
}

const tagTypeCode = `<seed-tag type="primary">primary</seed-tag>
<seed-tag type="success">success</seed-tag>
<seed-tag type="info">info</seed-tag>
<seed-tag type="warning">warning</seed-tag>
<seed-tag type="danger">danger</seed-tag>`

const tagEffectCode = `<seed-tag type="primary" effect="light">light</seed-tag>
<seed-tag type="success" effect="dark">dark</seed-tag>
<seed-tag type="warning" effect="plain">plain</seed-tag>`

const tagShapeCode = `<seed-tag type="primary" round>round</seed-tag>
<seed-tag color="#8b5cf6">自定义色</seed-tag>`

const tagEditableCode = `<seed-tag
  v-for="(tag, index) in dynamicTags"
  :key="tag"
  v-model="dynamicTags[index]"
  type="primary"
  effect="plain"
  editable
  closable
  @close="removeDynamicTag(index)"
/>
<seed-tag type="primary" effect="plain" addable @add="addDynamicTag" />`

const tagSelectCode = `<seed-tag
  v-model="tagSelectValue"
  type="primary"
  effect="plain"
  :options="[
    { value: 'draft', label: '草稿' },
    { value: 'review', label: '评审中' },
    { value: 'done', label: '已完成' },
  ]"
  @change="onTagSelectChange"
/>`

const badgeContentCode = `<seed-badge :value="12"><seed-button size="small">消息</seed-button></seed-badge>
<seed-badge :value="120" :max="99"><seed-button size="small">封顶</seed-button></seed-badge>
<seed-badge content="新"><seed-button size="small">自定义</seed-button></seed-badge>
<seed-badge is-dot><seed-button size="small">铃</seed-button></seed-badge>
<seed-badge :value="9" hidden><seed-button size="small">hidden</seed-button></seed-badge>`

const badgeTypeCode = `<seed-badge :value="3" type="primary"><seed-button size="small">primary</seed-button></seed-badge>
<seed-badge :value="3" type="success"><seed-button size="small">success</seed-button></seed-badge>
<seed-badge :value="3" type="warning"><seed-button size="small">warning</seed-button></seed-badge>
<seed-badge :value="3" type="danger"><seed-button size="small">danger</seed-button></seed-badge>
<seed-badge :value="3" type="info"><seed-button size="small">info</seed-button></seed-badge>`

const badgePulseCode = `<seed-badge :value="1" pulse><seed-button size="small">脉冲</seed-button></seed-badge>`

const avatarBasicCode = `<seed-avatar>张</seed-avatar>
<seed-avatar shape="square">李</seed-avatar>`

const avatarSizeCode = `<seed-avatar>默</seed-avatar>
<seed-avatar size="large">大</seed-avatar>
<seed-avatar shape="square" size="large">方</seed-avatar>`

const avatarGroupCode = `<div class="avatar-group">
  <span class="avatar-group__more">+3</span>
  <seed-avatar class="avatar-group__item" :src="imageUrl" alt="成员 1" />
  <seed-avatar class="avatar-group__item" :src="imageUrl" alt="成员 2" />
</div>`

const avatarFitCode = `<seed-avatar :src="imageUrl" fit="cover" />
<seed-avatar :src="imageUrl" fit="contain" />
<seed-avatar :src="imageUrl" fit="fill" />
<seed-avatar :src="imageUrl" fit="none" />
<seed-avatar :src="imageUrl" fit="scale-down" />`

const avatarFallbackCode = `<seed-avatar src="https://invalid.example/x.png">退</seed-avatar>`

const avatarEditableCode = `<seed-avatar v-model="avatarUrl" size="large" editable closable>我</seed-avatar>
<seed-avatar v-model="avatarUrl" size="large" shape="square" editable closable />`

const progressLineCode = `<seed-progress-bar :model-value="50" />
<seed-progress-bar :model-value="40" status="primary" />
<seed-progress-bar :model-value="66" status="success" />
<seed-progress-bar :model-value="55" status="warning" />
<seed-progress-bar :model-value="30" status="exception" />`

const progressInsideCode = `<seed-progress-bar :model-value="70" text-inside status="primary" />
<seed-progress-bar :model-value="100" text-inside status="success" />
<seed-progress-bar :model-value="80" text-inside status="warning" />
<seed-progress-bar :model-value="50" text-inside status="exception" />`

const progressStripedCode = `<seed-progress-bar :model-value="75" striped />
<seed-progress-bar :model-value="50" color="var(--info, #409eff)" />`

const progressCircleCode = `<seed-progress-bar type="circle" :model-value="0" />
<seed-progress-bar type="circle" :model-value="25" />
<seed-progress-bar type="circle" :model-value="66" status="success" />`

const progressDashboardCode = `<seed-progress-bar type="dashboard" :model-value="10" status="exception" />
<seed-progress-bar type="dashboard" :model-value="50" />
<seed-progress-bar type="dashboard" :model-value="80" status="success" />`

const statisticBasicCode = `<seed-statistic label="占用" value="12 MB" />
<seed-statistic label="总用户" value="1,280" hint="付费 96 人" />`

const statisticIconCode = `<seed-statistic label="用户" value="1,280" hint="iconfont" icon="icon-user" />
<seed-statistic label="存储" value="12 MB" hint="内联 SVG">
  <template #icon><!-- 内联 SVG --></template>
</seed-statistic>`

const statisticChartCode = `<seed-statistic
  type="chart"
  label="近 7 日调用"
  :value="1280"
  :data="[12, 18, 15, 22, 19, 28, 31]"
  hint="环比 +12%"
/>
<seed-statistic
  type="chart"
  label="失败次数"
  :value="7"
  :data="[2, 1, 4, 3, 5, 2, 7]"
  hint="近 7 日"
  accent="var(--error)"
  tint="var(--error-bg, …)"
/>`

const statisticAccentCode = `<seed-statistic
  label="成功率"
  value="98.6%"
  hint="近 7 日"
  accent="var(--success)"
  tint="var(--success-bg, …)"
/>
<seed-statistic
  label="告警"
  value="3"
  accent="var(--error)"
  tint="var(--error-bg, …)"
/>`

const emptyVariantCode = `<seed-empty description="暂无数据" />
<seed-empty compact description="紧凑空态" />
<seed-empty loading description="加载中…" />`

const emptySlotCode = `<seed-empty description="自定义操作">
  <seed-button size="small" type="primary">去创建</seed-button>
</seed-empty>`

const bannerBasicCode = `<seed-banner
  title="欢迎使用 LocalOrator"
  description="统一视觉组件与编码规范，加速业务交付。"
  button-text="立即体验"
  :icon="PREVIEW_DEMO_IMAGE"
/>`

const bannerIconLeftCode = `<seed-banner
  title="图标居左"
  description="icon-position=left"
  button-text="了解更多"
  :icon="PREVIEW_DEMO_IMAGE"
  icon-position="left"
/>`

const bannerItems = [
  {
    title: '欢迎使用 LocalOrator',
    description: '统一视觉组件与编码规范，加速业务交付。',
    buttonText: '立即体验',
    icon: PREVIEW_DEMO_IMAGE,
  },
  {
    title: '表格与横幅已升级',
    description: '斑马纹、多选、轮播横幅可直接复用。',
    buttonText: '查看更新',
    icon: PREVIEW_DEMO_IMAGE,
    iconPosition: 'left' as const,
  },
  {
    title: '保持节奏前进',
    description: '悬停可暂停自动轮播。',
    buttonText: '继续',
    icon: PREVIEW_DEMO_IMAGE,
  },
]

const bannerCarouselCode = `<seed-banner :items="bannerItems" :interval="4000" />`

const colorCardBasicCode = `<seed-color-card />`

const colorCardCustomCode = `<seed-color-card
  :colors="[
    { color: '#e11d48', label: 'Rose' },
    { color: '#3b82f6', label: 'Blue' },
    { color: '#10b981', label: 'Emerald' },
    '#8b5cf6',
  ]"
/>`

const colorCardGradientCode = `<seed-color-card
  copied-tip="✅设置成功"
  :colors="[
    { gradient: 'linear-gradient(135deg, #f43f5e, #f97316)', label: 'Rose-Orange' },
    { gradient: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', label: 'Sky-Blue' },
    { gradient: 'linear-gradient(135deg, #8b5cf6, #d946ef)', label: 'Violet-Fuchsia' },
    'linear-gradient(135deg, #84cc16, #10b981)',
  ]"
/>`

const terminalMobileCode = `<seed-terminal type="mobile" />`

const terminalTabletCode = `<seed-terminal type="tablet" orientation="portrait" />
<seed-terminal type="tablet" orientation="landscape" />`

const terminalWebCode = `<seed-terminal type="web">
  <div class="screen-demo">Hello MacBook</div>
</seed-terminal>`

const cornerBasicCode = `<seed-corner-mark type="basic" text="基础" />
<seed-corner-mark type="basic" text="基础" corner="top-left" />
<seed-corner-mark type="basic" text="圆角" corner="top-left" radius="8px" />`

const cornerRibbonCode = `<seed-corner-mark type="ribbon" text="使用中" />
<seed-corner-mark type="ribbon" text="上新" corner="top-left" />
<seed-corner-mark type="ribbon" text="主色" color="var(--primary)" />`

const cornerHangCode = `<seed-corner-mark type="hang" text="新品上市" corner="top-center" />`

const treeBasicCode = `<seed-tree :data="tree" :default-expanded-keys="['src']" />`

const treeAccordionCode = `<seed-tree accordion :data="treeAccordion" :default-expanded-keys="['guide']" />`

const treeCheckboxCode = `<seed-tree
  :data="tree"
  show-checkbox
  :default-expanded-keys="['src', 'components', 'ui']"
  :default-checked-keys="['button', 'page']"
  current-key="button"
/>`

const treeTagCode = `<seed-tree :data="treeWithTags" :default-expanded-keys="['src']" />`

const treeDisabledCode = `<seed-tree
  :data="treeWithDisabled"
  show-checkbox
  :default-expanded-keys="['src']"
  :default-checked-keys="['app']"
/>
<seed-tree :data="treeWithDisabled" disabled :default-expanded-keys="['src']" />`

const treeIconCode = `<seed-tree :data="treeWithIcons" :default-expanded-keys="['docs']">
  <template #icon="{ isLeaf }">
  </template>
</seed-tree>`

const cardsTextCode = `<seed-cards
  type="text"
  variant="article"
  title="标题"
  description="摘要文案"
  date="2026-12-14"
/>
<seed-cards
  type="text"
  variant="go"
  title="产品名"
  description="悬停径向铺满"
/>`

const cardsIconCode = `<seed-cards
  type="text"
  variant="icon"
  title="AI 生成稿件"
  description="流式生成演讲稿 / 主持稿，边生成边查看、可随时停止"
  icon="icon-sparkles"
>
  <!-- #icon 插槽可传内联 SVG，优先于 icon 类名 -->
</seed-cards>`

const cardsIndexCode = `<seed-cards
  type="text"
  variant="index"
  index="01"
  title="输入或上传"
  description="一句话主题、大纲，或上传文档解析全文"
/>
<seed-cards
  type="text"
  variant="index"
  index="02"
  title="AI 生成稿件"
  description="流式生成演讲稿 / 主持稿，可随时停止"
/>`

const cardsImageCode = `<seed-cards
  type="media"
  variant="image"
  title="图片卡"
  description="上图区铺满封面 + 单行标题 + 三行摘要，悬停上浮。"
  cover-image="https://example.com/cover.jpg"
/>`

const cardsCoverCode = `<seed-cards
  type="media"
  variant="cover"
  title="封面卡"
  description="封面图正面，悬停白色内容板淡入盖满整卡。"
  cover-image="https://example.com/cover.jpg"
/>`

const paginationDefaultCode = `<seed-pagination
  v-model:page="paginationPage"
  v-model:page-size="paginationPageSize"
  :total="paginationTotal"
/>`

const paginationSimpleCode = `<seed-pagination
  type="simple"
  v-model:page="paginationPage"
  v-model:page-size="paginationPageSize"
  :total="paginationTotal"
/>`

const paginationBackgroundCode = `<seed-pagination
  type="background"
  v-model:page="paginationPage"
  v-model:page-size="paginationPageSize"
  :total="paginationTotal"
/>`

const paginationHideCode = `<seed-pagination
  hide-on-single-page
  v-model:page="paginationPage"
  v-model:page-size="paginationPageSize"
  :total="paginationSingleTotal"
/>`

const skeletonTableCode = `<seed-skeleton type="table" />`

const skeletonCardCode = `<seed-skeleton type="card" />`

const audioPlayerCode = `<seed-audio-player src="/samples/demo.mp3" />`

const tableBasicCode = `<seed-table :columns="tableColumns" :data="tableData" row-key="id" />`

const tableZebraCode = `<seed-table type="zebra" :columns="tableColumns" :data="tableData" row-key="id" />`

const tableSelectCode = `<seed-table
  selectable
  v-model:selected="tableSelected"
  :columns="tableColumns"
  :data="tableData"
  row-key="id"
/>`

const tableEmptyCode = `<seed-table :columns="tableColumns" :data="[]" empty-text="暂无记录" />`

const lazyLoadCode = `<seed-lazy-load :source="lazySource" :batch-size="5" unit="条">
  <template #default="{ items }">
    <seed-tag v-for="item in items" :key="item">{{ item }}</seed-tag>
  </template>
</seed-lazy-load>`

const codeBlockEditCode = `<seed-code-block
  v-model="codeSampleEdit"
  mode="edit"
  language="JSON"
  title="config.json"
  :min-rows="3"
  :max-rows="8"
  placeholder="请输入代码"
/>`

const codeBlockPreviewCode = `<seed-code-block
  v-model="codeSample"
  mode="preview"
  language="JSON"
  title="config.json"
  :min-rows="3"
  :max-rows="8"
  readonly
/>`

const marqueeMessagesCode = `<seed-marquee
  :messages="['欢迎使用 LocalOrator', '视觉组件预览已更新']"
  :closable="false"
  dismiss-key=""
  :speed="40"
/>`

const marqueeBoardCode = `<Transition name="notice-board-pop">
  <seed-marquee
    v-if="showMarqueeBoard"
    type="board"
    title="关于系统升级维护通知"
    content="本周六 02:00–04:00 进行例行维护。维护期间编辑功能暂不可用，请提前保存稿件。"
    @close="showMarqueeBoard = false"
  />
</Transition>
<seed-button v-if="!showMarqueeBoard" size="small" @click="showMarqueeBoard = true">重新显示公告</seed-button>`

const showMarqueeBoard = ref(true)

const musicPlaying = ref(true)

const musicPlayerCode = `<seed-music-player
  title="Glow"
  artist="Echo"
  :duration="45"
  v-model:playing="musicPlaying"
  @prev="onPrev"
  @next="onNext"
  @radar="onRadar"
/>`

const layoutSwitchCode = `<seed-layout-switch v-model="layoutMode" aria-label="预览布局切换" />`

const categoryManageCode = `<seed-category trigger-only @click="onCategoryClick" />`

const categoryCrudCode = `<seed-category
  v-model:categories="categoryCrudList"
  title="管理分类"
  show-key
  :max-count="10"
  @save="onCategoryCrudSave"
/>`

const dragSortCode = `<seed-drag-sort v-model="dragList" mode="handle" axis="y" item-key="id">
  <template #default="{ item, itemAttrs, handleAttrs, dragging }">
    <div v-bind="itemAttrs" :class="{ dragging }">
      <span v-bind="handleAttrs">⠿</span>
      <span>{{ item.label }}</span>
    </div>
  </template>
</seed-drag-sort>`

const actionBarCode = `<seed-button @click="showActionBar = true">打开底部栏</seed-button>
<seed-action-bar
  v-if="showActionBar"
  v-model:select-all="actionSelectAll"
  title="批量操作"
  :confirm-disabled="!actionSelectAll"
  @cancel="showActionBar = false"
  @confirm="showActionBar = false"
>
  <template #actions>
    <seed-button size="small" type="secondary" variant="pearl">导出</seed-button>
  </template>
</seed-action-bar>`

const browserWindowCode = `<seed-browser to="https://example.com">
  <seed-button size="small" type="secondary">另开 example.com</seed-button>
</seed-browser>`

const markdownEditorCode = `<seed-markdown v-model="mdContent" :height="220" placeholder="请输入 Markdown…" />`
const socialMediaCode = `<seed-social-media />`

/** 自定义图标演示：SVG path + #icon 插槽；iconfont 见代码示例（业务仓引入后写 item.icon） */
const socialCustomItems = [
  {
    key: 'github',
    label: 'GitHub',
    href: 'https://github.com/',
    path: 'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.8c.85 0 1.7.11 2.5.33 1.9-1.29 2.74-1.02 2.74-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86v2.76c0 .27.18.58.69.48A10 10 0 0 0 12 2Z',
    color: '#24292f',
  },
  {
    key: 'slot',
    label: '插槽 SVG',
    href: 'https://example.com/',
    color: '#7c5cfc',
  },
]

const socialCustomCode = `<!-- 阿里 iconfont（业务仓须已引入样式） -->
<seed-social-media :items="[{ key: 'wx', label: '微信', href: '…', icon: 'icon-wechat', color: '#07c160' }]" />

<!-- SVG path -->
<seed-social-media :items="[{ key: 'gh', label: 'GitHub', href: '…', path: 'M12 2a10…', color: '#24292f' }]" />

<!-- #icon 插槽传内联 SVG（优先） -->
<seed-social-media :items="list">
  <template #icon="{ item }">
    <svg v-if="item.key === 'slot'" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2 4.5 7v5.2c0 4.55 3.2 8.8 7.5 9.8 4.3-1 7.5-5.25 7.5-9.8V7L12 2Z" />
    </svg>
    <svg v-else viewBox="0 0 24 24" fill="currentColor"><path :d="item.path" /></svg>
  </template>
</seed-social-media>`
</script>

<template>
  <div>
    <PreviewSection
      title="Tag-标签"
      desc="标签用于标记分类、状态或关键词。高度统一 24px；支持新增 / 编辑 / 删除。"
    >
      <PreviewGroup
        label="语义色 type"
        desc="primary / success / info / warning / danger 五档语义色。"
        code-title="Tag · type"
        :code="tagTypeCode"
        :code-tags="['type']"
        code-desc="属性来定义标签语义色。"
      >
        <seed-tag type="primary">primary</seed-tag>
        <seed-tag type="success">success</seed-tag>
        <seed-tag type="info">info</seed-tag>
        <seed-tag type="warning">warning</seed-tag>
        <seed-tag type="danger">danger</seed-tag>
      </PreviewGroup>
      <PreviewGroup
        label="填充效果 effect"
        desc="light 浅底（默认）/ dark 实心底 / plain 描边。"
        code-title="Tag · effect"
        :code="tagEffectCode"
        :code-tags="['type', 'effect']"
        code-desc="属性来定义填充效果。"
      >
        <seed-tag type="primary" effect="light">light</seed-tag>
        <seed-tag type="success" effect="dark">dark</seed-tag>
        <seed-tag type="warning" effect="plain">plain</seed-tag>
      </PreviewGroup>
      <PreviewGroup
        label="形态"
        desc="round 胶囊圆角；color 自定义主色覆盖 type。"
        code-title="Tag · 形态"
        :code="tagShapeCode"
        :code-tags="['round', 'color']"
        code-desc="属性来定义圆角或自定义主色。"
      >
        <seed-tag type="primary" round>round</seed-tag>
        <seed-tag color="#8b5cf6">自定义色</seed-tag>
      </PreviewGroup>
      <PreviewGroup
        label="增删改"
        desc="closable 删除；editable + v-model 点击编辑；addable 虚线入口 @add 新增。"
        code-title="Tag · 增删改"
        :code="tagEditableCode"
        :code-tags="['editable', 'closable', 'addable']"
        code-desc="属性来启用编辑、删除与新增。"
      >
        <div class="tag-edit-row">
          <seed-tag
            v-for="(tag, index) in dynamicTags"
            :key="`${tag}-${index}`"
            v-model="dynamicTags[index]"
            type="primary"
            effect="plain"
            editable
            closable
            @close="removeDynamicTag(index)"
          />
          <seed-tag type="primary" effect="plain" addable @add="addDynamicTag" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="下拉选项"
        desc="options 传入即进入下拉形态：点击标签展开玻璃浮层单选，v-model 绑定选中 value，@change 派发变化。"
        code-title="Tag · 下拉选项"
        :code="tagSelectCode"
        :code-tags="['options', 'v-model', 'change']"
        code-desc="属性传入选项列表即可切换为下拉选择标签。"
      >
        <div class="tag-edit-row">
          <seed-tag
            v-model="tagSelectValue"
            type="primary"
            effect="plain"
            :options="tagSelectOptions"
            @change="onTagSelectChange"
          />
          <seed-tag
            v-model="tagSelectValue"
            type="success"
            :options="tagSelectOptions"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Badge-徽标"
      desc="徽标用于在子元素角落展示数量、红点或短文案。下方按内容形态、语义色与动效分模块展示。"
    >
      <PreviewGroup
        label="内容形态"
        desc="数字 value、封顶 max、自定义 content、红点 is-dot、隐藏 hidden。"
        code-title="Badge · 内容形态"
        :code="badgeContentCode"
        :code-tags="['value', 'max', 'content', 'is-dot', 'hidden']"
        code-desc="属性来定义徽标展示形态。"
      >
        <seed-badge :value="12"><seed-button size="small">消息</seed-button></seed-badge>
        <seed-badge :value="120" :max="99"><seed-button size="small">封顶</seed-button></seed-badge>
        <seed-badge content="新"><seed-button size="small">自定义</seed-button></seed-badge>
 <seed-badge is-dot><seed-button size="small" variant="pearl" aria-label="点">铃</seed-button></seed-badge>
        <seed-badge :value="9" hidden><seed-button size="small">hidden</seed-button></seed-badge>
      </PreviewGroup>
      <PreviewGroup
        label="语义色 type"
        desc="primary / success / warning / danger / info。"
        code-title="Badge · type"
        :code="badgeTypeCode"
        :code-tags="['type', 'value']"
        code-desc="属性来定义徽标语义色。"
      >
        <seed-badge :value="3" type="primary"><seed-button size="small">primary</seed-button></seed-badge>
        <seed-badge :value="3" type="success"><seed-button size="small">success</seed-button></seed-badge>
        <seed-badge :value="3" type="warning"><seed-button size="small">warning</seed-button></seed-badge>
        <seed-badge :value="3" type="danger"><seed-button size="small">danger</seed-button></seed-badge>
        <seed-badge :value="3" type="info"><seed-button size="small">info</seed-button></seed-badge>
      </PreviewGroup>
      <PreviewGroup
        label="动效 pulse"
        desc="脉冲呼吸，适合强提醒场景。"
        code-title="Badge · pulse"
        :code="badgePulseCode"
        :code-tags="['pulse', 'value']"
        code-desc="属性来启用脉冲动效。"
      >
        <seed-badge :value="1" pulse><seed-button size="small">脉冲</seed-button></seed-badge>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Banner-横幅"
      desc="标题 + 可选描述 / 按钮 / 图标；items≥2 自动轮播；上一页/下一页箭头默认隐藏，悬停显示。"
    >
      <PreviewGroup
        label="基础"
        desc="右侧图片图标 + 描述 + 按钮。"
        code-title="Banner · 基础"
        :code="bannerBasicCode"
        :code-tags="['title', 'description', 'button-text', 'icon']"
        code-desc="属性来定义横幅内容与图标。"
      >
        <seed-banner
          title="欢迎使用 LocalOrator"
          description="统一视觉组件与编码规范，加速业务交付。"
          button-text="立即体验"
          :icon="PREVIEW_DEMO_IMAGE"
        />
      </PreviewGroup>
      <PreviewGroup
        label="图标居左"
        desc="icon-position=left。"
        code-title="Banner · icon-position"
        :code="bannerIconLeftCode"
        :code-tags="['icon-position']"
        code-desc="属性来切换图标左右位置。"
      >
        <seed-banner
          title="图标居左"
          description="icon-position=left"
          button-text="了解更多"
          :icon="PREVIEW_DEMO_IMAGE"
          icon-position="left"
        />
      </PreviewGroup>
      <PreviewGroup
        label="轮播"
        desc="items≥2；默认自动播放，悬停暂停；底部指示点；左右箭头悬停才显示。"
        code-title="Banner · 轮播"
        :code="bannerCarouselCode"
        :code-tags="['items', 'autoplay', 'interval', 'show-dots', 'show-arrows']"
        code-desc="属性来启用横幅轮播与翻页箭头。"
      >
        <seed-banner :items="bannerItems" :interval="4000" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ColorCard-颜色卡"
      desc="横向色块预览条。悬停放大（邻项联动）；点击复制色值，成功 tip 显示 ✅Copy。支持纯色与渐变色板。"
    >
      <PreviewGroup
        label="基础"
        desc="不传 colors 时使用内置 10 色板。"
        code-title="ColorCard · 基础"
        :code="colorCardBasicCode"
        :code-tags="['colors']"
        code-desc="属性来查看默认色板。"
      >
        <seed-color-card />
      </PreviewGroup>
      <PreviewGroup
        label="渐变色板"
        desc="colors 传 { gradient, label } 或含 gradient( 的字符串即渐变项；点击复制完整渐变串；copied-tip 自定义成功文案。"
        code-title="ColorCard · 渐变色板"
        :code="colorCardGradientCode"
        :code-tags="['colors', 'gradient', 'copied-tip']"
        code-desc="属性来定义渐变色板。"
      >
        <seed-color-card
          copied-tip="✅设置成功"
          :colors="[
            { gradient: 'linear-gradient(135deg, #f43f5e, #f97316)', label: 'Rose-Orange' },
            { gradient: 'linear-gradient(135deg, #f59e0b, #facc15)', label: 'Amber-Yellow' },
            { gradient: 'linear-gradient(135deg, #84cc16, #10b981)', label: 'Lime-Emerald' },
            { gradient: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', label: 'Sky-Blue' },
            { gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', label: 'Blue-Violet' },
            { gradient: 'linear-gradient(135deg, #8b5cf6, #d946ef)', label: 'Violet-Fuchsia' },
            'linear-gradient(135deg, #ec4899, #f43f5e)',
          ]"
        />
      </PreviewGroup>
      <PreviewGroup
        label="自定义色板"
        desc="colors 支持色值字符串或 { color, label }。"
        code-title="ColorCard · 自定义"
        :code="colorCardCustomCode"
        :code-tags="['colors', 'label']"
        code-desc="属性来定义自定义色板。"
      >
        <seed-color-card
          :colors="[
            { color: '#e11d48', label: 'Rose' },
            { color: '#3b82f6', label: 'Blue' },
            { color: '#10b981', label: 'Emerald' },
            '#8b5cf6',
          ]"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Avatar-头像"
      desc="头像支持字符、图片与失败回退；size default/large；editable 上传/更换，closable 清除。"
    >
      <PreviewGroup
        label="基础"
        desc="circle 圆形（默认）/ square 方圆角；字符或图片。"
        code-title="Avatar · 基础"
        :code="avatarBasicCode"
        :code-tags="['shape']"
        code-desc="属性来定义头像形状。"
      >
        <seed-avatar>张</seed-avatar>
        <seed-avatar shape="square">李</seed-avatar>
      </PreviewGroup>
      <PreviewGroup
        label="尺寸 size"
        desc="default（--size-30）/ large（--size-100）。"
        code-title="Avatar · size"
        :code="avatarSizeCode"
        :code-tags="['size', 'shape']"
        code-desc="属性来定义头像尺寸。"
      >
        <seed-avatar>默</seed-avatar>
        <seed-avatar size="large">大</seed-avatar>
        <seed-avatar shape="square" size="large">方</seed-avatar>
      </PreviewGroup>
      <PreviewGroup
        label="头像组"
        desc="叠放组合示例：左侧 +N 计数盖住后续头像；偏移约 0.65×边长。业务可按同结构拼装。"
        code-title="Avatar · 头像组"
        :code="avatarGroupCode"
        :code-tags="['src']"
        code-desc="属性与叠放结构组合展示头像组。"
      >
        <div class="avatar-group" role="group" aria-label="头像组，另有 3 人">
          <span class="avatar-group__more" aria-hidden="true">+3</span>
          <seed-avatar class="avatar-group__item" :src="PREVIEW_DEMO_IMAGE" alt="成员 1" />
          <seed-avatar class="avatar-group__item" :src="PREVIEW_DEMO_IMAGE" alt="成员 2" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="适应方式 fit"
        desc="cover / contain / fill / none / scale-down（与 Image 同口径）。"
        code-title="Avatar · fit"
        :code="avatarFitCode"
        :code-tags="['src', 'fit']"
        code-desc="属性来定义图片适应方式。"
      >
        <seed-avatar :src="PREVIEW_DEMO_IMAGE" fit="cover" />
        <seed-avatar :src="PREVIEW_DEMO_IMAGE" fit="contain" />
        <seed-avatar :src="PREVIEW_DEMO_IMAGE" fit="fill" />
        <seed-avatar :src="PREVIEW_DEMO_IMAGE" fit="none" />
        <seed-avatar :src="PREVIEW_DEMO_IMAGE" fit="scale-down" />
      </PreviewGroup>
      <PreviewGroup
        label="失败回退"
        desc="src 加载失败时回退到默认插槽字符。"
        code-title="Avatar · 失败回退"
        :code="avatarFallbackCode"
        :code-tags="['src']"
        code-desc="加载失败时回退到默认插槽。"
      >
        <seed-avatar src="https://invalid.example/x.png">退</seed-avatar>
      </PreviewGroup>
      <PreviewGroup
        label="增删改（上传）"
        desc="悬停点相机上传/更换；右上角 × 清除。选图写入 v-model 并派发 @change(File)。large 更适合上传态。"
        code-title="Avatar · 上传"
        :code="avatarEditableCode"
        :code-tags="['v-model', 'editable', 'closable', 'size']"
        code-desc="属性来启用上传与清除。"
      >
        <seed-avatar v-model="avatarUrl" size="large" editable closable>我</seed-avatar>
        <seed-avatar v-model="avatarUrl" size="large" shape="square" editable closable />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ProgressBar-进度条"
      desc="线形 / 百分比内显 / 条纹与自定义色 / 环形 / 仪表盘。type · text-inside · status · color · striped。"
    >
      <PreviewGroup
        label="线形进度条"
        desc="默认 type=line；百分比外置右侧。"
        code-title="ProgressBar · line"
        :code="progressLineCode"
        :code-tags="['model-value', 'status', 'show-text']"
        code-desc="属性来定义线形进度与状态色。"
      >
        <div class="bar-col">
          <seed-progress-bar :model-value="50" />
          <seed-progress-bar :model-value="40" status="primary" />
          <seed-progress-bar :model-value="66" status="success" />
          <seed-progress-bar :model-value="55" status="warning" />
          <seed-progress-bar :model-value="30" status="exception" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="百分比内显"
        desc="text-inside：百分比落在填充条内右侧；默认加高描边。"
        code-title="ProgressBar · text-inside"
        :code="progressInsideCode"
        :code-tags="['text-inside', 'model-value', 'status']"
        code-desc="属性来定义内显百分比线形进度。"
      >
        <div class="bar-col">
          <seed-progress-bar :model-value="70" text-inside status="primary" />
          <seed-progress-bar :model-value="100" text-inside status="success" />
          <seed-progress-bar :model-value="80" text-inside status="warning" />
          <seed-progress-bar :model-value="50" text-inside status="exception" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="条纹与自定义色"
        desc="striped 条纹动画；color 覆盖状态色。"
        code-title="ProgressBar · striped"
        :code="progressStripedCode"
        :code-tags="['striped', 'color', 'model-value']"
        code-desc="属性来定义条纹或自定义色。"
      >
        <div class="bar-col">
          <seed-progress-bar :model-value="75" striped />
          <seed-progress-bar :model-value="50" color="var(--info, #409eff)" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="环形进度条"
        desc="type=circle；中心百分比；width 控制外径。"
        code-title="ProgressBar · circle"
        :code="progressCircleCode"
        :code-tags="['type', 'model-value', 'width']"
        code-desc="属性来定义环形进度。"
      >
        <div class="bar-row">
          <seed-progress-bar type="circle" :model-value="0" />
          <seed-progress-bar type="circle" :model-value="25" />
          <seed-progress-bar type="circle" :model-value="66" status="success" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="仪表盘形进度条"
        desc="type=dashboard；底部开口约 90° 的 270° 弧。"
        code-title="ProgressBar · dashboard"
        :code="progressDashboardCode"
        :code-tags="['type', 'model-value', 'status']"
        code-desc="属性来定义仪表盘进度。"
      >
        <div class="bar-row">
          <seed-progress-bar type="dashboard" :model-value="10" status="exception" />
          <seed-progress-bar type="dashboard" :model-value="50" />
          <seed-progress-bar type="dashboard" :model-value="80" status="success" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Statistic-统计数值"
      desc="数值统计：type=basic 数值显示 / type=chart 精简 SVG 平滑折线。可按业务语义配置 accent / tint 染色。"
    >
      <PreviewGroup
        label="basic · 数值"
        desc="默认形态：label + value；可选 hint。"
        code-title="Statistic · basic"
        :code="statisticBasicCode"
        :code-tags="['label', 'value', 'hint']"
        code-desc="属性来定义数值展示。"
      >
        <seed-statistic label="占用" value="12 MB" />
        <seed-statistic label="总用户" value="1,280" hint="付费 96 人" />
      </PreviewGroup>
      <PreviewGroup
        label="图标自定义"
        desc="icon=阿里 iconfont 类名；#icon 插槽传内联 SVG（插槽优先）。业务仓须已引入 iconfont。"
        code-title="Statistic · icon"
        :code="statisticIconCode"
        :code-tags="['icon', '#icon']"
        code-desc="属性或插槽来自定义图标。"
      >
        <seed-statistic label="用户" value="1,280" hint="iconfont" icon="icon-user" />
        <seed-statistic label="存储" value="12 MB" hint="内联 SVG">
          <template #icon>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5v6c0 1.7 4 3 9 3s9-1.3 9-3V5" />
              <path d="M3 11v6c0 1.7 4 3 9 3s9-1.3 9-3v-6" />
            </svg>
          </template>
        </seed-statistic>
      </PreviewGroup>
      <PreviewGroup
        label="chart · 精简图表"
        desc="右侧内联 SVG 平滑折线/面积（非 echarts）；data 为序列。"
        code-title="Statistic · chart"
        :code="statisticChartCode"
        :code-tags="['type', 'data', 'accent', 'tint']"
        code-desc="属性来定义图表型统计。"
      >
        <seed-statistic
          type="chart"
          label="近 7 日调用"
          :value="1280"
          :data="[12, 18, 15, 22, 19, 28, 31]"
          hint="环比 +12%"
        />
        <seed-statistic
          type="chart"
          label="失败次数"
          :value="7"
          :data="[2, 1, 4, 3, 5, 2, 7]"
          hint="近 7 日"
          accent="var(--error)"
          tint="var(--error-bg, color-mix(in srgb, var(--error) 12%, transparent))"
        />
      </PreviewGroup>
      <PreviewGroup
        label="语义染色"
        desc="accent 驱动描边/折线色，tint 驱动渐染底/面积。"
        code-title="Statistic · accent"
        :code="statisticAccentCode"
        :code-tags="['accent', 'tint']"
        code-desc="属性来定义语义染色。"
      >
        <seed-statistic
          label="成功率"
          value="98.6%"
          hint="近 7 日"
          accent="var(--success)"
          tint="var(--success-bg, color-mix(in srgb, var(--success) 12%, transparent))"
        />
        <seed-statistic
          label="告警"
          value="3"
          accent="var(--error)"
          tint="var(--error-bg, color-mix(in srgb, var(--error) 12%, transparent))"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Empty-空状态"
      desc="空状态占位。支持默认态、紧凑态、加载态，以及底部操作插槽。"
    >
      <PreviewGroup
        label="展示形态"
        desc="默认 / compact 紧凑 / loading 加载。"
        code-title="Empty · 形态"
        :code="emptyVariantCode"
        :code-tags="['compact', 'loading', 'description']"
        code-desc="属性来定义空状态形态。"
      >
        <seed-empty description="暂无数据" />
        <seed-empty compact description="紧凑空态" />
        <seed-empty loading description="加载中…" />
      </PreviewGroup>
      <PreviewGroup
        label="操作插槽"
        desc="默认插槽渲染在描述下方，常用于引导按钮。"
        code-title="Empty · 插槽"
        :code="emptySlotCode"
        :code-tags="['description']"
        code-desc="属性与默认插槽自定义底部操作。"
      >
        <seed-empty description="自定义操作">
          <seed-button size="small" type="primary">去创建</seed-button>
        </seed-empty>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="CornerMark-角标"
      desc="卡片角标。basic / ribbon / hang 三态；corner 含 top-center。"
    >
      <PreviewGroup
        label="basic 基础角标"
        desc="贴角扁平标签；corner 支持 top-right / top-left；radius 传宿主圆角同值时贴角外侧随圆角轮廓裁圆（圆角卡片缺角修复）。"
        code-title="CornerMark · basic"
        :code="cornerBasicCode"
        :code-tags="['type', 'text', 'corner', 'radius']"
        code-desc="属性来定义基础角标。"
      >
        <div class="mark-box">
          <seed-corner-mark type="basic" text="基础" />
          basic · 右上
        </div>
        <div class="mark-box">
          <seed-corner-mark type="basic" text="基础" corner="top-left" />
          basic · 左上
        </div>
        <div class="mark-box">
          <seed-corner-mark type="basic" text="圆角" corner="top-left" radius="8px" />
          basic · radius
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="ribbon Premium 绶带"
        desc="宿主需 overflow:visible；--cm-size 等比缩放；可传 color。"
        code-title="CornerMark · ribbon"
        :code="cornerRibbonCode"
        :code-tags="['type', 'corner', 'color']"
        code-desc="属性来定义绶带角标。"
      >
        <div class="mark-box mark-box--visible">
          <seed-corner-mark type="ribbon" text="使用中" />
          ribbon · 右上
        </div>
        <div class="mark-box mark-box--visible">
          <seed-corner-mark type="ribbon" text="上新" corner="top-left" />
          ribbon · 左上
        </div>
        <div class="mark-box mark-box--visible">
          <seed-corner-mark type="ribbon" text="主色" color="var(--primary)" />
          ribbon · color
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="hang 顶挂折耳"
        desc="下圆角 + 顶侧折耳；常用 corner=top-center。"
        code-title="CornerMark · hang"
        :code="cornerHangCode"
        :code-tags="['type', 'corner', 'text']"
        code-desc="属性来定义顶挂折耳角标。"
      >
        <div class="mark-box mark-box--wide mark-box--visible">
          <seed-corner-mark type="hang" text="新品上市" corner="top-center" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Tree-树形"
      desc="树形结构展示。支持展开收起、复选、手风琴；disabled 整树禁用 / node.disabled 单节点禁用；图标可自定义；标签名称（node.tag）可选，默认不展示。"
    >
      <PreviewGroup
        label="基础展开"
        desc="仅展开，不含复选；缺省内置文件夹 / 文件图标；默认无标签。"
        code-title="Tree · 基础"
        :code="treeBasicCode"
        :code-tags="['data', 'default-expanded-keys']"
        code-desc="属性来定义树数据与默认展开。"
      >
        <div style="width: 280px">
          <seed-tree :data="tree" :default-expanded-keys="['src']" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="手风琴模式"
        desc="accordion：同级仅可展开一个；展开某一节点时自动收起同级其它已展开节点。"
        code-title="Tree · accordion"
        :code="treeAccordionCode"
        :code-tags="['accordion', 'data']"
        code-desc="属性来启用手风琴展开。"
      >
        <div style="width: 280px">
          <seed-tree accordion :data="treeAccordion" :default-expanded-keys="['guide']" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="复选与选中"
        desc="show-checkbox 开启勾选；default-checked-keys 预勾选；勾选父节点会联动子节点；current-key 高亮。"
        code-title="Tree · checkbox"
        :code="treeCheckboxCode"
        :code-tags="['show-checkbox', 'default-checked-keys', 'current-key']"
        code-desc="属性来定义勾选与高亮。"
      >
        <div style="width: 320px">
          <seed-tree
            :data="tree"
            show-checkbox
            :default-expanded-keys="['src', 'components', 'ui']"
            :default-checked-keys="['button', 'page']"
            current-key="button"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="可选标签名称"
        desc="仅一级节点支持 node.tag；子级不展示；未写则不渲染。"
        code-title="Tree · tag"
        :code="treeTagCode"
        :code-tags="['data']"
        code-desc="节点数据 node.tag 可选展示标签。"
      >
        <div style="width: 280px">
          <seed-tree :data="treeWithTags" :default-expanded-keys="['src']" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="禁用状态"
        desc="node.disabled 禁用单节点（不可点 / 不可勾 / 不可展）；disabled 整树禁用。"
        code-title="Tree · disabled"
        :code="treeDisabledCode"
        :code-tags="['disabled', 'show-checkbox']"
        code-desc="属性或节点 disabled 控制禁用。"
      >
        <div style="width: 280px; display: flex; flex-direction: column; gap: 16px">
          <seed-tree
            :data="treeWithDisabled"
            show-checkbox
            :default-expanded-keys="['src']"
            :default-checked-keys="['app']"
          />
          <seed-tree :data="treeWithDisabled" disabled :default-expanded-keys="['src']" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="自定义图标"
        desc="#icon 作用域插槽（node / open / isLeaf）；也可在节点上写 icon=阿里 iconfont 类名。"
        code-title="Tree · icon"
        :code="treeIconCode"
        :code-tags="['#icon']"
        code-desc="插槽自定义节点图标。"
      >
        <div style="width: 280px">
          <seed-tree :data="treeWithIcons" :default-expanded-keys="['docs']">
            <template #icon="{ isLeaf }">
              <svg
                v-if="isLeaf"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 2H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
              </svg>
            </template>
          </seed-tree>
        </div>
      </PreviewGroup>
    </PreviewSection>

      <PreviewSection
      title="Cards-卡片"
      desc="卡片：type=text 文字（article / go / icon 图标+文字 / index 序号+文字）/ media 图文并茂；@action 由业务接管（icon / index 为展示型）。"
    >
      <PreviewGroup
        label="文字 · article / go"
        desc="文章卡、右上角标悬停铺满。"
        code-title="Cards · text"
        :code="cardsTextCode"
        :code-tags="['type', 'variant', 'title']"
        code-desc="属性来定义文字卡片。"
      >
        <div class="cards-preview-row">
          <seed-cards
            type="text"
            variant="article"
            title="标题"
            description="摘要文案，悬停标题变色与箭头滑动。"
            date="2026-12-14"
          />
          <seed-cards
            type="text"
            variant="go"
            title="产品名"
            description="右上角标；悬停自右上径向铺满后文字反白。"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="文字 · icon 图标+文字"
        desc="渐变图标芯片 + 标题 + 描述；#icon 插槽优先，icon 为阿里 iconfont 类名；悬停上浮 + 顶部渐变描线。"
        code-title="Cards · icon"
        :code="cardsIconCode"
        :code-tags="['variant', 'icon']"
        code-desc="属性来定义图标文字卡。"
      >
        <div class="cards-preview-row">
          <seed-cards
            type="text"
            variant="icon"
            title="AI 生成稿件"
            description="流式生成演讲稿 / 主持稿，章节结构自动排版，边生成边查看、可随时停止"
          >
            <template #icon>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
              </svg>
            </template>
          </seed-cards>
          <seed-cards
            type="text"
            variant="icon"
            title="密钥本地缓存"
            description="API KEY 仅保存在本机浏览器，不上传服务器，保证安全离线可用"
          >
            <template #icon>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              </svg>
            </template>
          </seed-cards>
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="文字 · index 序号+文字"
        desc="渐变描边序号（mono 字体）+ 标题 + 描述；#index 插槽优先。悬停上浮 + 主色描边。"
        code-title="Cards · index"
        :code="cardsIndexCode"
        :code-tags="['variant', 'index']"
        code-desc="属性来定义序号文字卡。"
      >
        <div class="cards-preview-row">
          <seed-cards
            type="text"
            variant="index"
            index="01"
            title="输入或上传"
            description="一句话主题、大纲，或上传 docx / pdf / txt 文档解析全文"
          />
          <seed-cards
            type="text"
            variant="index"
            index="02"
            title="AI 生成稿件"
            description="流式生成演讲稿 / 主持稿，边生成边查看，可随时停止"
          />
          <seed-cards
            type="text"
            variant="index"
            index="03"
            title="编辑与分享"
            description="左侧实时编辑并自动保存历史，右侧 HTML 预览、下载、分享到微信"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="图文 · image"
        desc="上图区铺满封面（coverImage，缺省占位图标）+ 单行标题 + 三行摘要，悬停上浮。"
        code-title="Cards · image"
        :code="cardsImageCode"
        :code-tags="['type', 'variant', 'cover-image']"
        code-desc="属性来定义封面图卡。"
      >
        <div class="cards-preview-row">
          <seed-cards
            type="media"
            variant="image"
            title="图片卡"
            description="上图区铺满封面 + 单行标题 + 三行摘要，悬停整体上浮。"
            :cover-image="PREVIEW_DEMO_IMAGE"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="图文 · cover"
        desc="封面图正面（coverImage，缺省渐变底 + 图标）；悬停白色内容板淡入盖满整卡。"
        code-title="Cards · cover"
        :code="cardsCoverCode"
        :code-tags="['type', 'variant', 'cover-image']"
        code-desc="属性来定义封面卡。"
      >
        <div class="cards-preview-row">
          <seed-cards
            type="media"
            variant="cover"
            title="封面卡"
            description="封面图正面，悬停白色内容板淡入盖满整卡，点击卡片派发 @action。"
            :cover-image="PREVIEW_DEMO_IMAGE"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Pagination-分页"
      desc="分页：type=default 总数+翻页文案+每页档位 / simple 精简一体框 / background 页码方块（当前页主色）；hide-on-single-page 仅一页隐藏。v-model:page / v-model:pageSize，越界自动收敛。"
    >
      <PreviewGroup
        label="基础 default"
        desc="数据切片由业务按 page / pageSize 计算。"
        code-title="Pagination · default"
        :code="paginationDefaultCode"
        :code-tags="['v-model:page', 'v-model:page-size', 'total']"
        code-desc="属性来绑定分页与总数。"
      >
        <seed-pagination
          v-model:page="paginationPage"
          v-model:page-size="paginationPageSize"
          :total="paginationTotal"
        />
      </PreviewGroup>
      <PreviewGroup
        label="精简 simple"
        desc="仅上一页 / 当前页 / 总页 / 下一页一体框。"
        code-title="Pagination · simple"
        :code="paginationSimpleCode"
        :code-tags="['type', 'v-model:page', 'total']"
        code-desc="属性来定义精简分页。"
      >
        <seed-pagination
          type="simple"
          v-model:page="paginationPage"
          v-model:page-size="paginationPageSize"
          :total="paginationTotal"
        />
      </PreviewGroup>
      <PreviewGroup
        label="带背景色 background"
        desc="上一页 + 页码方块 + 省略号 + 下一页；当前页主色底，其余浅底。"
        code-title="Pagination · background"
        :code="paginationBackgroundCode"
        :code-tags="['type']"
        code-desc="属性来启用带背景色页码方块。"
      >
        <seed-pagination
          type="background"
          v-model:page="paginationPage"
          v-model:page-size="paginationPageSize"
          :total="paginationTotal"
        />
      </PreviewGroup>
      <PreviewGroup
        label="仅一页隐藏"
        desc="hide-on-single-page；本例 total=5、pageSize=8 → 仅 1 页，分页不渲染。"
        code-title="Pagination · hide-on-single-page"
        :code="paginationHideCode"
        :code-tags="['hide-on-single-page']"
        code-desc="属性来在仅一页时隐藏分页。"
      >
        <seed-pagination
          hide-on-single-page
          v-model:page="paginationPage"
          v-model:page-size="paginationPageSize"
          :total="paginationSingleTotal"
        />
        <span style="color: var(--secondary-text); font-size: 12px">（仅一页，已隐藏）</span>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Skeleton-骨架屏"
      desc="加载占位：type=table 表格行条（缺省）/ card 卡片；animated 脉冲默认开。"
    >
      <PreviewGroup
        label="表格 table"
        desc="四条不等宽圆角行条。"
        code-title="Skeleton · table"
        :code="skeletonTableCode"
        :code-tags="['type']"
        code-desc="属性来定义表格骨架。"
      >
        <div style="width: 100%; max-width: 360px">
          <seed-skeleton type="table" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="卡片 card"
        desc="封面块 + 文案行。"
        code-title="Skeleton · card"
        :code="skeletonCardCode"
        :code-tags="['type']"
        code-desc="属性来定义卡片骨架。"
      >
        <seed-skeleton type="card" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="AudioPlayer-音频播放器"
      desc="紧凑胶囊：播放/暂停 + 装饰波形 + 已播时长；src 为音频地址。"
    >
      <PreviewGroup
        label="基础"
        desc="点击播放试听（示例为 MDN 短音频）。"
        code-title="AudioPlayer"
        :code="audioPlayerCode"
        :code-tags="['src']"
        code-desc="属性来绑定音频地址。"
      >
        <seed-audio-player src="https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Table-表格"
      desc="type：bordered 带边框（默认）/ zebra 斑马纹（仅表体）；行悬停高亮；可选 selectable 多选；空数据内置 Empty 紧凑态。"
    >
      <PreviewGroup
        label="带边框（默认）"
        desc="type=bordered；行悬停；row-key 指定行标识；align / width 按列配置。"
        code-title="Table · bordered"
        :code="tableBasicCode"
        :code-tags="['type', 'columns', 'data', 'row-key']"
        code-desc="属性来定义表格类型与列数据。"
      >
        <div style="width: 100%; max-width: 480px">
          <seed-table :columns="tableColumns" :data="tableData" row-key="id" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="斑马纹"
        desc="type=zebra：仅表体奇偶行着色，表头不显示斑马纹；支持行悬停。"
        code-title="Table · zebra"
        :code="tableZebraCode"
        :code-tags="['type']"
        code-desc="属性来切换斑马纹类型。"
      >
        <div style="width: 100%; max-width: 480px">
          <seed-table type="zebra" :columns="tableColumns" :data="tableData" row-key="id" />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="多选"
        desc="selectable + v-model:selected；表头全选 / 半选；建议配合 row-key。"
        code-title="Table · selectable"
        :code="tableSelectCode"
        :code-tags="['selectable', 'v-model:selected', 'row-key']"
        code-desc="属性来启用多选并绑定选中行。"
      >
        <div style="width: 100%; max-width: 480px">
          <seed-table
            selectable
            v-model:selected="tableSelected"
            :columns="tableColumns"
            :data="tableData"
            row-key="id"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="空数据"
        desc="data 为空时展示 emptyText。"
        code-title="Table · 空数据"
        :code="tableEmptyCode"
        :code-tags="['data', 'empty-text']"
        code-desc="属性来定义空数据文案。"
      >
        <div style="width: 100%; max-width: 480px">
          <seed-table :columns="tableColumns" :data="[]" empty-text="暂无记录" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="LazyLoad-懒加载"
      desc="分批渲染 + 滚动触底续载；source 引用变更重置批次，底部「加载更多」兜底。"
    >
      <PreviewGroup
        label="分批列表"
        desc="batch-size 控制首屏与每批条数；插槽接收 items。"
        code-title="LazyLoad · 分批"
        :code="lazyLoadCode"
        :code-tags="['source', 'batch-size', '#default']"
        code-desc="属性与插槽定义分批懒加载。"
      >
        <seed-lazy-load :source="lazySource" :batch-size="5" unit="条">
          <template #default="{ items }">
            <div class="lazy-grid">
              <seed-tag v-for="item in items" :key="item" type="info" effect="plain">{{ item }}</seed-tag>
            </div>
          </template>
        </seed-lazy-load>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="CodeBlock-代码块"
      desc="语雀风格代码块：语法高亮、折叠标题栏、preview 只读与 edit 全功能。"
    >
      <PreviewGroup
        label="edit 全功能"
        desc="mode=edit（默认）：可改名称 / 语言 / 风格，复制与「更多」设置齐全。"
        code-title="CodeBlock · edit"
        :code="codeBlockEditCode"
        :code-tags="['mode', 'v-model', 'language', 'title', 'placeholder']"
        code-desc="属性来定义可编辑代码块。"
      >
        <div style="width: 100%; max-width: 420px">
          <seed-code-block
            v-model="codeSampleEdit"
            mode="edit"
            language="JSON"
            title="config.json"
            :min-rows="3"
            :max-rows="8"
            placeholder="请输入代码"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="preview 只读"
        desc="mode=preview 适合文档内嵌展示。"
        code-title="CodeBlock · preview"
        :code="codeBlockPreviewCode"
        :code-tags="['mode', 'v-model', 'language', 'readonly']"
        code-desc="属性来定义只读代码块。"
      >
        <div style="width: 100%; max-width: 420px">
          <seed-code-block
            v-model="codeSample"
            mode="preview"
            language="JSON"
            title="config.json"
            :min-rows="3"
            :max-rows="8"
            readonly
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Marquee-跑马灯"
      desc="两种形态：bar 站点横向滚动公告屏（主题色走字、悬停暂停）；board 公告海报（多彩描边 + 活页纸）。closable 当日关闭（预览不写 dismissKey）。"
    >
      <PreviewGroup
        label="轮播消息"
        desc="messages 串接无缝循环；空数组不渲染。"
        code-title="Marquee · messages"
        :code="marqueeMessagesCode"
        :code-tags="['messages', 'speed', 'closable']"
        code-desc="属性来定义跑马灯消息。"
      >
        <seed-marquee
          :messages="['欢迎使用 LocalOrator', '视觉组件预览已更新', '悬停可暂停阅读']"
          :closable="false"
          dismiss-key=""
          :speed="40"
        />
      </PreviewGroup>
      <PreviewGroup
        label="公告海报 board"
        desc="type=board 呈公告海报；title / content 分段；悬停右上角显示关闭；推荐外层 Transition name=notice-board-pop。"
        code-title="Marquee · board"
        :code="marqueeBoardCode"
        :code-tags="['type', 'title']"
        code-desc="属性来定义公告海报。"
      >
        <div class="marquee-board-wrap">
          <Transition name="notice-board-pop">
            <seed-marquee
              v-if="showMarqueeBoard"
              type="board"
              title="关于系统升级维护通知"
              content="本周六 02:00–04:00 进行例行维护。维护期间编辑功能暂不可用，请提前保存稿件。"
              @close="showMarqueeBoard = false"
            />
          </Transition>
          <seed-button v-if="!showMarqueeBoard" size="small" @click="showMarqueeBoard = true">重新显示公告</seed-button>
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="MusicPlayer-音乐播放器"
      desc="黑色播放卡：渐变封面 + 曲目信息 + 跳动音量条 + 计时进度条；v-model:playing 播放态，@prev / @next / @radar 业务接管。"
    >
      <PreviewGroup
        label="播放卡"
        desc="点击播放/暂停切换；暂停时音量条与计时冻结。"
        code-title="MusicPlayer · playing"
        :code="musicPlayerCode"
        :code-tags="['title', 'playing']"
        code-desc="属性来定义音乐播放器。"
      >
        <seed-music-player
          v-model:playing="musicPlaying"
          title="Glow"
          artist="Echo"
          :duration="45"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="LayoutSwitch-布局切换"
      desc="表格 / 卡片布局切换图标组；≥1025px 显示，列表渲染由业务接管。"
    >
      <PreviewGroup
        label="v-model"
        desc="绑定 table | card；带 Tooltip 说明。"
        code-title="LayoutSwitch · v-model"
        :code="layoutSwitchCode"
        :code-tags="['v-model']"
        code-desc="属性来绑定布局模式。"
      >
        <seed-layout-switch v-model="layoutMode" aria-label="预览布局切换" />
        <span class="layout-hint">当前：{{ layoutMode }}</span>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Category-分类管理"
      desc="入口图标 + 内置 CRUD 弹窗（默认）；trigger-only 时仅派发 click。"
    >
      <PreviewGroup
        label="CRUD 弹窗"
        desc="点击入口图标即可打开管理弹窗；保存派发 @save / update:categories（预览本地回写）。"
        code-title="Category · CRUD"
        :code="categoryCrudCode"
        :code-tags="['v-model:categories', 'show-key', '@save']"
        code-desc="属性与事件定义分类 CRUD。"
      >
        <seed-category
          v-model:categories="categoryCrudList"
          title="管理分类"
          hint="预览示例：可增删改名称与标识，拖拽排序后点保存。"
          show-key
          :max-count="10"
          @save="onCategoryCrudSave"
        />
        <span class="layout-hint">当前 {{ categoryCrudList.length }} 个：{{ categoryCrudList.map((c) => c.name).join('、') || '无' }}</span>
      </PreviewGroup>
      <PreviewGroup
        label="仅入口"
        desc="trigger-only：不挂内置弹窗，只派发 click。"
        code-title="Category · 入口"
        :code="categoryManageCode"
        :code-tags="['trigger-only', '@click']"
        code-desc="事件由业务打开分类管理。"
      >
        <seed-category trigger-only @click="onCategoryClick" />
        <span v-if="categoryHint" class="layout-hint">{{ categoryHint }}</span>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="DragSort-拖拽排序"
      desc="原生 HTML5 拖拽排序；默认显示间隙中点插入线；表格行场景传 :indicator=&quot;false&quot; 保留 contents 布局。"
    >
      <PreviewGroup
        label="handle + 插入线"
        desc="拖动手柄重排；悬停目标时主题色插入线落在相邻项间隙中点。"
        code-title="DragSort · handle"
        :code="dragSortCode"
        :code-tags="['v-model', 'mode', 'axis', 'item-key', 'indicator']"
        code-desc="属性来定义手柄拖拽与插入线。"
      >
        <div class="drag-preview">
          <seed-drag-sort v-model="dragList" mode="handle" axis="y" item-key="id">
            <template #default="{ item, itemAttrs, handleAttrs, dragging }">
              <div
                class="drag-row"
                v-bind="itemAttrs"
                :class="{ 'drag-row--dragging': dragging }"
              >
                <span v-bind="handleAttrs" class="drag-row__handle" title="拖拽排序">⠿</span>
                <span>{{ item.label }}</span>
              </div>
            </template>
          </seed-drag-sort>
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ActionBar-操作栏"
      desc="吸底批量操作条 Teleport 到 body；全选 + 标题「批量操作」；#title / #actions 自定义功能插槽。"
    >
      <PreviewGroup
        label="批量操作"
        desc="默认标题「批量操作」；#actions 可插导出等自定义功能（有内容才出竖线）。"
        code-title="ActionBar · 批量操作"
        :code="actionBarCode"
        :code-tags="['title', 'v-model:select-all', '#actions', '@confirm']"
        code-desc="属性与插槽定义吸底操作栏。"
      >
        <seed-button size="small" type="primary" @click="showActionBar = true">打开底部栏</seed-button>
        <seed-action-bar
          v-if="showActionBar"
          v-model:select-all="actionSelectAll"
          title="批量操作"
          :confirm-disabled="!actionSelectAll"
          @cancel="showActionBar = false"
          @confirm="showActionBar = false"
        >
          <template #actions>
            <seed-button size="small" type="secondary" variant="pearl">导出</seed-button>
          </template>
        </seed-action-bar>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Terminal-终端设备框"
      desc="mobile 仅竖版；tablet 支持竖/横；web 仅横版（笔记本）。默认插槽渲染屏幕内容；网页端 animate 控制开合动画（默认关）。"
    >
      <PreviewGroup
        label="移动端"
        desc="竖版手机框：刘海 + 侧键；屏幕内容可经默认插槽注入。"
        code-title="Terminal · mobile"
        :code="terminalMobileCode"
        :code-tags="['type']"
        code-desc="属性来切换终端类型。"
      >
        <seed-terminal type="mobile" />
      </PreviewGroup>
      <PreviewGroup
        label="平板端"
        desc="orientation=portrait / landscape。"
        code-title="Terminal · tablet"
        :code="terminalTabletCode"
        :code-tags="['type', 'orientation']"
        code-desc="属性来定义平板方向。"
      >
        <seed-terminal type="tablet" orientation="portrait" />
        <seed-terminal type="tablet" orientation="landscape" />
      </PreviewGroup>
      <PreviewGroup
        label="网页端"
        desc="横版笔记本外壳；插槽为屏幕内容。"
        code-title="Terminal · web"
        :code="terminalWebCode"
        :code-tags="['type', 'animate']"
        code-desc="属性来启用笔记本开合动画。"
      >
        <seed-terminal type="web">
          <div class="terminal-web-demo">Hello MacBook</div>
        </seed-terminal>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Browser-浏览器窗"
      desc="包装触发器另开浏览器标签；返回关标签路由由 configureBrowser 注入。"
    >
      <PreviewGroup
        label="包装点击"
        desc="to 为站内路径或完整 URL；display:contents 不破坏布局。"
        code-title="Browser · to"
        :code="browserWindowCode"
        :code-tags="['to']"
        code-desc="属性来定义另开标签地址。"
      >
        <seed-browser to="https://example.com">
          <seed-button size="small" type="secondary">另开 example.com</seed-button>
        </seed-browser>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Markdown-Markdown编辑器"
      desc="手写封装：原生 textarea + 工具栏 + 轻量预览；编辑 / 对比 / 预览三态，v-model 双向绑定。"
    >
      <PreviewGroup
        label="紧凑高度"
        desc="固定高度演示；工具栏支持加粗 / 列表 / 链接等常用语法。"
        code-title="Markdown · 紧凑"
        :code="markdownEditorCode"
        :code-tags="['v-model', 'height', 'placeholder']"
        code-desc="属性来定义编辑器高度与占位。"
      >
        <div class="md-editor-preview">
          <seed-markdown v-model="mdContent" :height="220" placeholder="请输入 Markdown…" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="SocialMedia-社交媒体"
      desc="默认微信 / CNB / UUMit / 小红书；图标支持阿里 iconfont（item.icon）、SVG path（item.path）/ Vue SVG 组件（item.svg）、#icon 插槽（优先）。"
    >
      <PreviewGroup
        label="默认四项"
        desc="不传 items 即用内置预设。"
        code-title="SocialMedia · 默认"
        :code="socialMediaCode"
        :code-tags="['items']"
        code-desc="属性来定义社交项列表。"
      >
        <seed-social-media />
      </PreviewGroup>
      <PreviewGroup
        label="自定义图标"
        desc="icon=阿里 iconfont 类名；path=SVG path；业务仓须已引入 iconfont。#icon 插槽可传内联 SVG。"
        code-title="SocialMedia · 自定义图标"
        :code="socialCustomCode"
        :code-tags="['items', 'icon', 'path', 'svg']"
        code-desc="属性与插槽来定义自定义图标。"
      >
        <seed-social-media :items="socialCustomItems">
          <template #icon="{ item }">
            <svg
              v-if="item.key === 'slot'"
              class="senro-social__icon"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d="M12 2 4.5 7v5.2c0 4.55 3.2 8.8 7.5 9.8 4.3-1 7.5-5.25 7.5-9.8V7L12 2Zm0 2.2 5.5 2.55v4.45c0 3.35-2.25 6.5-5.5 7.35-3.25-.85-5.5-4-5.5-7.35V8.25L12 4.2Z"
              />
            </svg>
            <svg
              v-else
              class="senro-social__icon"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path :d="item.path" />
            </svg>
          </template>
        </seed-social-media>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ClientDownload-客户端下载"
      desc="客户端下载卡片：圆形图标 + 平台标题 + 版本行 + 系统要求行 + 通栏下载按钮；current 命中项主色描边 +「当前系统」绶带 + 实色按钮。"
    >
      <PreviewGroup
        label="三端卡片 · 当前系统"
        desc="current='windows' 命中项实色按钮与绶带；@download 业务接管（item.href 存在时组件同步触发直链）。"
        code-title="ClientDownload · 基础"
        :code="clientDownloadCode"
        :code-tags="['items', 'current']"
        code-desc="属性来定义下载卡与当前系统。"
      >
        <seed-client-download
          :items="clientDownloadItems"
          current="windows"
          @download="onClientDownload"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="VideoPlayer-视频播放器"
      desc="自绘控制条：播放 / 暂停、快进（+10s）、快退（−10s）、进度条点击跳转、封面（poster 缺省取视频首帧）、静音切换、下载（download 可关，文件名 download-name 缺省取 title 或地址文件名）。"
    >
      <PreviewGroup
        label="自绘控制条 · 封面 · 下载"
        desc="播放 / 暂停、快进 / 快退、进度条跳转、静音与下载；height 控视频区高度。"
        code-title="VideoPlayer · 基础"
        :code="videoPlayerCode"
        :code-tags="['src', 'poster', 'download']"
        code-desc="@play / @pause / @ended 供业务接管。"
      >
        <div class="video-player-demo">
          <VideoPlayer
            src="/file-preview/非遗剪纸技艺视频介绍.mp4"
            title="非遗剪纸技艺介绍"
            download-name="非遗剪纸技艺介绍"
            height="380px"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style scoped>
/* 视频播放器演示容器：限定高度，播放器铺满 */
.video-player-demo {
  display: flex;
  flex-direction: column;
}
.marquee-board-wrap {
  position: relative;
  min-height: 200px;
}

.bar-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 360px;
}

.bar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
}

.mark-box {
  position: relative;
  width: 160px;
  height: 90px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 24px 12px;
  overflow: hidden;
  background: var(--surface-secondary, var(--bg));
  color: var(--muted);
  font-size: var(--fs-12, 12px);
}

.mark-box--wide {
  width: 220px;
}

.mark-box--visible {
  overflow: visible;
}

.tag-edit-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.cards-preview-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--size-16, 16px);
  width: 100%;
}

.lazy-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.layout-hint {
  font-size: var(--fs-12, 12px);
  color: var(--muted);
}

.drag-preview {
  width: 100%;
  max-width: 320px;
}

.drag-preview :deep(.senro-drag-sort--box) {
  gap: 10px;
}

.drag-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-secondary, var(--bg));
  font-size: var(--fs-14, 14px);
}

.drag-row--dragging {
  opacity: 0.55;
}

.drag-row__handle {
  cursor: grab;
  color: var(--muted);
  user-select: none;
}

.md-editor-preview {
  width: 100%;
  min-width: 0;
  flex: 1 1 100%;
}

.terminal-web-demo {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 100%;
  padding: 16px;
  color: #fff;
  letter-spacing: 1px;
  text-shadow: 0 0 5px #fff;
  background-image: linear-gradient(
    15deg,
    #3f51b1 0%,
    #5a55ae 13%,
    #7b5fac 25%,
    #8f6aae 38%,
    #a86aa4 50%,
    #cc6b8e 62%,
    #f18271 75%,
    #f3a469 87%,
    #f7c978 100%
  );
}

/* Avatar 头像组叠放（+N 在上，头像依次后移） */
.avatar-group {
  --avatar-group-size: var(--size-30);
  --avatar-group-step: calc(var(--avatar-group-size) * 0.65);
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  width: calc(var(--avatar-group-size) + var(--avatar-group-step) * 2);
  height: var(--avatar-group-size);
  z-index: 1;
  cursor: pointer;
}

.avatar-group__more {
  position: relative;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--avatar-group-size);
  height: var(--avatar-group-size);
  border-radius: 50%;
  background: var(--title, #000);
  color: var(--white, #fff);
  font-size: var(--fs-12, 12px);
  font-weight: 600;
  line-height: 1;
  flex-shrink: 0;
}

.avatar-group__item {
  position: absolute;
  top: 0;
}

.avatar-group__item:nth-child(2) {
  left: var(--avatar-group-step);
  z-index: 2;
}

.avatar-group__item:nth-child(3) {
  left: calc(var(--avatar-group-step) * 2);
  z-index: 1;
}
</style>
