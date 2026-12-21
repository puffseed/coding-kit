<script setup lang="ts">
import { h, ref } from 'vue'
import Tabs from '@coding-ui/Navigations/Tabs/index.vue'
import Steps from '@coding-ui/Navigations/Steps/index.vue'
import Breadcrumb from '@coding-ui/Navigations/Breadcrumb/index.vue'
import Dropdown from '@coding-ui/Navigations/Dropdown/index.vue'
import Tabbar from '@coding-ui/Navigations/Tabbar/index.vue'
import SidebarMenu from '@coding-ui/Navigations/SidebarMenu/index.vue'
import NavMenu from '@coding-ui/Navigations/NavMenu/index.vue'
import PageHeader from '@coding-ui/Navigations/PageHeader/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

/** 预览用：首页屋形图标 */
const IconHome = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linejoin': 'round',
    }),
  ])

/** 预览用：书本 / 层级图标 */
const IconBooks = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M5 5.5h10a2 2 0 0 1 2 2V19H7a2 2 0 0 1-2-2V5.5Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
    }),
    h('path', {
      d: 'M9 5.5V4a1 1 0 0 1 1-1h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-1',
      stroke: 'currentColor',
      'stroke-width': '1.8',
    }),
  ])

/** 预览用：站点地图图标 */
const IconSitemap = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('circle', { cx: '12', cy: '6', r: '2.2', stroke: 'currentColor', 'stroke-width': '1.8' }),
    h('circle', { cx: '6', cy: '18', r: '2.2', stroke: 'currentColor', 'stroke-width': '1.8' }),
    h('circle', { cx: '18', cy: '18', r: '2.2', stroke: 'currentColor', 'stroke-width': '1.8' }),
    h('path', {
      d: 'M12 8.2V12m0 0H6.5A1.5 1.5 0 0 0 5 13.5V15.8M12 12h5.5A1.5 1.5 0 0 1 19 13.5V15.8',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
    }),
  ])

const breadcrumbBasic = [
  { label: '首页', href: '#/' },
  { label: '其他层级标题', href: '#/other' },
  { label: '当前页标题' },
]

const breadcrumbWithIcon = [
  { key: 'home', href: '#/', icon: IconHome },
  { key: 'other', label: '其他层级标题', href: '#/other', icon: IconBooks },
  { key: 'current', label: '当前页标题', icon: IconSitemap },
]

const breadcrumbWithDropdown = [
  { label: '首页', href: '#/' },
  {
    label: '其他层级标题',
    href: '#/other',
    dropdown: [
      { key: 'a', label: '通用' },
      { key: 'b', label: '布局' },
      { key: 'c', label: '导航' },
    ],
  },
  { label: '当前页标题' },
]

const dropdownItems = [
  { key: '1', label: '操作一' },
  { key: '2', label: '操作二' },
  { key: '3', label: '操作三' },
  { key: '4', label: '禁用项', disabled: true },
  { key: '5', label: '分割项', divided: true },
]

const dropdownLast = ref('')

const tab = ref('a')
const subTab = ref('day')
const sliderDefault = ref('a')
const chipDefault = ref('c')
const exquisiteTab = ref('html')
const railTab = ref('overview')
const step = ref(1)
const stepStatus = [
  { title: '填写', description: '基本信息', status: 'finish' as const },
  { title: '确认', description: '核对内容', status: 'process' as const },
  { title: '完成', description: '提交结果', status: 'wait' as const },
]
const stepError = [
  { title: '提交', description: '已完成', status: 'finish' as const },
  { title: '审核', description: '失败', status: 'error' as const },
  { title: '发布', description: '待处理', status: 'wait' as const },
]

/** Tabbar 预览矢量图标（勿用文字首字占位） */
const TabIconHome = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linejoin': 'round',
    }),
  ])
const TabIconPack = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M4 8.5h16v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-11Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
    }),
    h('path', {
      d: 'M8 8.5V7a4 4 0 0 1 8 0v1.5',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
    }),
  ])
const TabIconScan = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M5 8V6.5A1.5 1.5 0 0 1 6.5 5H8M16 5h1.5A1.5 1.5 0 0 1 19 6.5V8M19 16v1.5a1.5 1.5 0 0 1-1.5 1.5H16M8 19H6.5A1.5 1.5 0 0 1 5 17.5V16',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
    }),
    h('path', {
      d: 'M7.5 12h9',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
    }),
  ])
const TabIconHeart = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M12 20s-6.5-4.2-8.6-7.6C1.8 9.6 3.2 6.5 6.2 6c1.7-.3 3.3.5 4.3 1.8C11.5 6.5 13.1 5.7 14.8 6c3 .5 4.4 3.6 2.8 6.4C15.5 15.8 12 20 12 20Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linejoin': 'round',
    }),
  ])
const TabIconUser = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('circle', { cx: '12', cy: '8', r: '3.2', stroke: 'currentColor', 'stroke-width': '1.8' }),
    h('path', {
      d: 'M5.5 19.2c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
    }),
  ])
const TabIconDoc = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M7 4.5h7l3.5 3.5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V6A1.5 1.5 0 0 1 7 4.5Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linejoin': 'round',
    }),
    h('path', { d: 'M14 4.5V8h3.5', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linejoin': 'round' }),
  ])
const TabIconPlay = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('circle', { cx: '12', cy: '12', r: '8', stroke: 'currentColor', 'stroke-width': '1.8' }),
    h('path', {
      d: 'M10.5 9.2v5.6L15.2 12 10.5 9.2Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linejoin': 'round',
    }),
  ])
const TabIconRocket = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'none' }, [
    h('path', {
      d: 'M12 3.5c3.2 1.4 5.5 5 5.5 9.2 0 1.4-.3 2.6-.8 3.7l-1.9-.4-1.3 2.4-1.5-1.1-1.5 1.1-1.3-2.4-1.9.4A9.4 9.4 0 0 1 6.5 12.7C6.5 8.5 8.8 4.9 12 3.5Z',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linejoin': 'round',
    }),
    h('circle', { cx: '12', cy: '11', r: '1.6', stroke: 'currentColor', 'stroke-width': '1.6' }),
  ])

const tabbarIconMap: Record<string, () => ReturnType<typeof h>> = {
  home: TabIconHome,
  pack: TabIconPack,
  scan: TabIconScan,
  service: TabIconHeart,
  me: TabIconUser,
  news: TabIconDoc,
  video: TabIconPlay,
  hot: TabIconRocket,
}

const tabbarKey = ref('home')
/** 默认仅矢量图标（不传 label） */
const tabbarItems = [
  { key: 'home' },
  { key: 'pack' },
  { key: 'scan', featured: true },
  { key: 'service' },
  { key: 'me' },
]
const tabbarSimpleKey = ref('news')
const tabbarSimpleItems = [
  { key: 'news' },
  { key: 'video' },
  { key: 'hot' },
  { key: 'me' },
]
/** 上图标、下文字：传 label */
const tabbarLabeledKey = ref('home')
const tabbarLabeledItems = [
  { key: 'home', label: '首页' },
  { key: 'pack', label: '包裹' },
  { key: 'service', label: '客服' },
  { key: 'me', label: '我的' },
]

const sidebarCollapsed = ref(false)
const navMenuActive = ref('profile')
const navMenuGroups = [
  {
    key: 'overview',
    items: [{ key: 'dash', label: '概览' }],
  },
  {
    key: 'account',
    label: '账户',
    items: [
      { key: 'profile', label: '资料' },
      { key: 'security', label: '安全' },
      { key: 'billing', label: '账单', disabled: true },
    ],
  },
]

const topNavActive = ref('home')
const topNavItems = [
  { key: 'home', label: '首页' },
  { key: 'features', label: '应用特性' },
  { key: 'flow', label: '使用流程' },
  { key: 'audience', label: '服务人群' },
  { key: 'download', label: '客户端下载' },
  { key: 'about', label: '关于我们' },
]


/** 自动注入的示例源码（代码预览壳） */
const autoCode_Navigations_0_尺寸_size = `<seed-tabs
          v-model="tab"
          :items="[
            { name: 'a', label: '资料' },
            { name: 'b', label: '设置' },
            { name: 'c', label: '通知' },
          ]"
        />
        <seed-tabs
          v-model="tab"
          size="small"
          :items="[
            { name: 'a', label: '资料' },
            { name: 'b', label: '设置' },
            { name: 'c', label: '通知' },
          ]"
        />`

const autoCode_Navigations_1_基础 = `<seed-tabs
          v-model="tab"
          :items="[
            { name: 'a', label: '资料' },
            { name: 'b', label: '设置' },
            { name: 'c', label: '通知' },
          ]"
        />`

const autoCode_Navigations_2_副文案 = `<seed-tabs
          v-model="subTab"
          :items="[
            { name: 'day', label: '日', sub: 'Day', dot: true },
            { name: 'week', label: '周', sub: 'Week' },
            { name: 'month', label: '月', sub: 'Month' },
          ]"
        />`

const autoCode_Navigations_3_滑块 = `<seed-tabs
          v-model="sliderDefault"
          variant="slider"
          :items="[
            { name: 'a', label: '分类 A' },
            { name: 'b', label: '分类 B' },
            { name: 'c', label: '分类 C' },
          ]"
        />`

const autoCode_Navigations_4_chip_芯片 = `<seed-tabs
          v-model="chipDefault"
          variant="chip"
          :items="[
            { name: 'a', label: 'Chip A' },
            { name: 'b', label: 'Chip B' },
            { name: 'c', label: 'Chip C' },
          ]"
        />`

const autoCode_Navigations_4b_精美标签 = `<seed-tabs
          v-model="exquisiteTab"
          variant="exquisite"
          :items="[
            { name: 'html', label: 'HTML' },
            { name: 'react', label: 'React' },
            { name: 'vue', label: 'Vue' },
          ]"
        >
          <template #panel="{ item }">{{ item?.label }} 面板内容</template>
        </seed-tabs>`

const autoCode_Navigations_4c_导轨位置 = `<seed-tabs
          v-model="railTab"
          variant="rail"
          :items="[
            { name: 'overview', label: '概览' },
            { name: 'basic', label: 'basic 基础（默认）' },
            { name: 'pearl', label: 'pearl 玻璃' },
            { name: 'plain', label: 'plain 朴素' },
          ]"
        />
        <seed-tabs
          v-model="railTab"
          variant="rail"
          placement="right"
          :items="[
            { name: 'overview', label: '概览' },
            { name: 'basic', label: 'basic 基础（默认）' },
            { name: 'pearl', label: 'pearl 玻璃' },
            { name: 'plain', label: 'plain 朴素' },
          ]"
        />`

const autoCode_Navigations_5_禁用 = `<seed-tabs
          model-value="a"
          disabled
          :items="[
            { name: 'a', label: '禁用' },
            { name: 'b', label: '组' },
          ]"
        />
        <seed-tabs
          model-value="a"
          :items="[
            { name: 'a', label: '可选' },
            { name: 'b', label: '单项禁用', disabled: true },
          ]"
        />`

const autoCode_Navigations_6_水平基础 = `<div style="width: 100%">
          <seed-steps v-model="step" :items="[{ title: '一步' }, { title: '二步' }, { title: '三步' }]" />
        </div>`

const autoCode_Navigations_7_状态_status = `<div style="width: 100%">
          <seed-steps :active="1" :items="stepStatus" />
        </div>
        <div style="width: 100%">
          <seed-steps :active="1" :items="stepError" />
        </div>`

const autoCode_Navigations_8_简易与自定义图标 = `<div style="width: 100%">
          <seed-steps
            simple
            :active="1"
            :items="[{ title: '简易一' }, { title: '简易二' }, { title: '简易三' }]"
          />
        </div>
        <div style="width: 100%">
          <seed-steps :active="0" :items="[{ title: '图标A' }, { title: '图标B' }, { title: '图标C' }]">
            <template #icon-0>★</template>
            <template #icon-1>◆</template>
            <template #icon-2>●</template>
          </seed-steps>
        </div>`

const autoCode_Navigations_9_竖直_direction = `<div style="width: 280px">
          <seed-steps
            direction="vertical"
            :active="1"
            :items="[
              { title: '下单', description: '已支付' },
              { title: '发货', description: '备货中' },
              { title: '签收', description: '待送达' },
            ]"
          />
        </div>`

const autoCode_Navigations_10_基础 = `<seed-breadcrumb :items="breadcrumbBasic" />`

const autoCode_Navigations_11_带图标 = `<seed-breadcrumb :items="breadcrumbWithIcon" />`

const autoCode_Navigations_12_带下拉菜单 = `<seed-breadcrumb :items="breadcrumbWithDropdown" />`

const autoCode_Navigations_13_设置分隔符 = `<seed-breadcrumb :items="breadcrumbBasic" separator="/" />
<seed-breadcrumb :items="breadcrumbBasic" separator=">" />`

const autoCode_Navigations_14_基础 = `<seed-dropdown :items="dropdownItems" @command="(key) => (dropdownLast = key)" />
        <span v-if="dropdownLast" class="cp-muted">最近选中：{{ dropdownLast }}</span>`

const autoCode_Navigations_15_触发方式_trigger = `<seed-dropdown trigger="hover" :items="dropdownItems">
          <span>悬停触发</span>
        </seed-dropdown>
        <seed-dropdown trigger="click" :items="dropdownItems">
          <span>点击触发</span>
        </seed-dropdown>`

const autoCode_Navigations_16_中心凸起_featured = `<div class="cp-tabbar-demo">
          <seed-tabbar
            :items="tabbarItems"
            :active-key="tabbarKey"
            :z-index="1"
            @change="(item) => (tabbarKey = item.key)"
          >
            <template #icon="{ item }">
              <component :is="tabbarIconMap[item.key] || TabIconHome" />
            </template>
          </seed-tabbar>
        </div>`

const autoCode_Navigations_17_基础 = `<div class="cp-tabbar-demo">
          <seed-tabbar
            :items="tabbarSimpleItems"
            :active-key="tabbarSimpleKey"
            :z-index="1"
            @change="(item) => (tabbarSimpleKey = item.key)"
          >
            <template #icon="{ item }">
              <component :is="tabbarIconMap[item.key] || TabIconUser" />
            </template>
          </seed-tabbar>
        </div>`

const autoCode_Navigations_17b_图标文字 = `<div class="cp-tabbar-demo">
          <seed-tabbar
            :items="tabbarLabeledItems"
            :active-key="tabbarLabeledKey"
            :z-index="1"
            @change="(item) => (tabbarLabeledKey = item.key)"
          >
            <template #icon="{ item }">
              <component :is="tabbarIconMap[item.key] || TabIconHome" />
            </template>
          </seed-tabbar>
        </div>`

const autoCode_Navigations_18_组合 = `<div class="cp-sidebar-demo">
          <seed-sidebar-menu v-model:collapsed="sidebarCollapsed" title="个人中心">
            <seed-nav-menu
              :groups="navMenuGroups"
              :active="navMenuActive"
              :collapsed="sidebarCollapsed"
              @select="(item) => (navMenuActive = item.key)"
            >
              <template #icon="{ item }">
                <span aria-hidden="true">{{ item.label.slice(0, 1) }}</span>
              </template>
            </seed-nav-menu>
          </seed-sidebar-menu>
        </div>`

const pageHeaderCode = `<seed-page-header title="详情页面" @back="() => {}" />`
const pageHeaderIconCode = `<seed-page-header title="详情页面" back-shape="icon" @back="() => {}" />`
const navMenuTopCode = `<seed-nav-menu variant="top" :items="topNavItems" :active="topNavActive" @select="…" />`
const navMenuTopUnderlineCode = `<seed-nav-menu variant="top" top-shape="underline" :items="topNavItems" :active="topNavActive" @select="…" />`
</script>

<template>
  <div>
    <PreviewSection
      title="Tabs-标签页"
      desc="尺寸 default 30px / small 24px；variant=basic / slider / chip / exquisite / rail；rail 位置 placement=left（默认）/ right；禁用。"
    >
      <PreviewGroup label="尺寸 size" desc="default 页签高 30px；small 页签高 24px。"
        code-title="尺寸 size"
        :code="autoCode_Navigations_0_尺寸_size"
        :code-tags="['size', 'v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tabs
          v-model="tab"
          :items="[
            { name: 'a', label: '资料' },
            { name: 'b', label: '设置' },
            { name: 'c', label: '通知' },
          ]"
        />
        <seed-tabs
          v-model="tab"
          size="small"
          :items="[
            { name: 'a', label: '资料' },
            { name: 'b', label: '设置' },
            { name: 'c', label: '通知' },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup label="基础" desc="variant=basic（默认）。"
        code-title="基础"
        :code="autoCode_Navigations_1_基础"
        :code-tags="['v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tabs
          v-model="tab"
          :items="[
            { name: 'a', label: '资料' },
            { name: 'b', label: '设置' },
            { name: 'c', label: '通知' },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup label="副文案" desc="basic + sub / dot。"
        code-title="副文案"
        :code="autoCode_Navigations_2_副文案"
        :code-tags="['v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tabs
          v-model="subTab"
          :items="[
            { name: 'day', label: '日', sub: 'Day', dot: true },
            { name: 'week', label: '周', sub: 'Week' },
            { name: 'month', label: '月', sub: 'Month' },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup label="滑块" desc="variant=slider。"
        code-title="滑块"
        :code="autoCode_Navigations_3_滑块"
        :code-tags="['variant', 'v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tabs
          v-model="sliderDefault"
          variant="slider"
          :items="[
            { name: 'a', label: '分类 A' },
            { name: 'b', label: '分类 B' },
            { name: 'c', label: '分类 C' },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup label="chip 芯片" desc="variant=chip；独立边框芯片。"
        code-title="chip 芯片"
        :code="autoCode_Navigations_4_chip_芯片"
        :code-tags="['variant', 'v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tabs
          v-model="chipDefault"
          variant="chip"
          :items="[
            { name: 'a', label: 'Chip A' },
            { name: 'b', label: 'Chip B' },
            { name: 'c', label: 'Chip C' },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup
        label="精美标签"
        desc="variant=exquisite；主题色底栏 + 选中页签凹角衔接。"
        code-title="精美标签"
        :code="autoCode_Navigations_4b_精美标签"
        :code-tags="['variant', 'v-model']"
        code-desc="属性来定义精美标签形态。"
      >
        <seed-tabs
          v-model="exquisiteTab"
          variant="exquisite"
          :items="[
            { name: 'html', label: 'HTML' },
            { name: 'react', label: 'React' },
            { name: 'vue', label: 'Vue' },
          ]"
        >
          <template #panel="{ item }">{{ item?.label }} 面板内容</template>
        </seed-tabs>
      </PreviewGroup>
      <PreviewGroup
        label="导轨式 rail"
        desc="variant=rail；纵向轨道线 + 选中胶囊指示条；位置 placement=left（默认）/ right。"
        code-title="导轨式 rail"
        :code="autoCode_Navigations_4c_导轨位置"
        :code-tags="['variant', 'placement', 'v-model']"
        code-desc="placement 定义导轨所在侧。"
      >
        <seed-tabs
          v-model="railTab"
          variant="rail"
          :items="[
            { name: 'overview', label: '概览' },
            { name: 'basic', label: 'basic 基础（默认）' },
            { name: 'pearl', label: 'pearl 玻璃' },
            { name: 'plain', label: 'plain 朴素' },
          ]"
        />
        <seed-tabs
          v-model="railTab"
          variant="rail"
          placement="right"
          :items="[
            { name: 'overview', label: '概览' },
            { name: 'basic', label: 'basic 基础（默认）' },
            { name: 'pearl', label: 'pearl 玻璃' },
            { name: 'plain', label: 'plain 朴素' },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup label="禁用" desc="整组 disabled；单项 disabled。"
        code-title="禁用"
        :code="autoCode_Navigations_5_禁用"
        :code-tags="['disabled', 'model-value']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tabs
          model-value="a"
          disabled
          :items="[
            { name: 'a', label: '禁用' },
            { name: 'b', label: '组' },
          ]"
        />
        <seed-tabs
          model-value="a"
          :items="[
            { name: 'a', label: '可选' },
            { name: 'b', label: '单项禁用', disabled: true },
          ]"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Steps-步骤条"
      desc="步骤条。支持水平/竖直方向、简易模式、状态覆写与自定义节点图标。"
    >
      <PreviewGroup label="水平基础" desc="v-model / active 控制当前步；标题在上、状态在下。"
        code-title="水平基础"
        :code="autoCode_Navigations_6_水平基础"
        :code-tags="['v-model', 'title', 'width', 'step']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 100%">
          <seed-steps v-model="step" :items="[{ title: '一步' }, { title: '二步' }, { title: '三步' }]" />
        </div>
      </PreviewGroup>
      <PreviewGroup label="状态 status" desc="finish / process / wait / error。"
        code-title="状态 status"
        :code="autoCode_Navigations_7_状态_status"
        :code-tags="['width', 'status', 'active']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 100%">
          <seed-steps :active="1" :items="stepStatus" />
        </div>
        <div style="width: 100%">
          <seed-steps :active="1" :items="stepError" />
        </div>
      </PreviewGroup>
      <PreviewGroup label="简易与自定义图标" desc="simple 不展示描述；#icon-n 插槽自定义节点。"
        code-title="简易与自定义图标"
        :code="autoCode_Navigations_8_简易与自定义图标"
        :code-tags="['title', 'width', 'simple', 'active']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 100%">
          <seed-steps
            simple
            :active="1"
            :items="[{ title: '简易一' }, { title: '简易二' }, { title: '简易三' }]"
          />
        </div>
        <div style="width: 100%">
          <seed-steps :active="0" :items="[{ title: '图标A' }, { title: '图标B' }, { title: '图标C' }]">
            <template #icon-0>★</template>
            <template #icon-1>◆</template>
            <template #icon-2>●</template>
          </seed-steps>
        </div>
      </PreviewGroup>
      <PreviewGroup label="竖直 direction" desc="direction=&quot;vertical&quot;；标题与描述左右排布，状态标签同行右侧。"
        code-title="竖直 direction"
        :code="autoCode_Navigations_9_竖直_direction"
        :code-tags="['direction', 'title', 'width', 'active']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 280px">
          <seed-steps
            direction="vertical"
            :active="1"
            :items="[
              { title: '下单', description: '已支付' },
              { title: '发货', description: '备货中' },
              { title: '签收', description: '待送达' },
            ]"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Breadcrumb-面包屑"
      desc="类型：基础 / 带图标 / 带下拉菜单 / 设置分隔符。items 驱动；仅图标项用圆形按钮；separator 默认 /，可设 >；末项为当前页。"
    >
      <PreviewGroup label="基础" desc="首页 / 其他层级 / 当前页；末项不可点。"
        code-title="基础"
        :code="autoCode_Navigations_10_基础"
        :code-tags="['demo']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-breadcrumb :items="breadcrumbBasic" />
      </PreviewGroup>
      <PreviewGroup label="带图标" desc="item.icon 为 Vue 组件；无 label 的仅图标项用 SeedButton 圆形按钮。"
        code-title="带图标"
        :code="autoCode_Navigations_11_带图标"
        :code-tags="['demo']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-breadcrumb :items="breadcrumbWithIcon" />
      </PreviewGroup>
      <PreviewGroup label="带下拉菜单" desc="item.dropdown + 右侧小三角；点击展开。"
        code-title="带下拉菜单"
        :code="autoCode_Navigations_12_带下拉菜单"
        :code-tags="['demo']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-breadcrumb :items="breadcrumbWithDropdown" />
      </PreviewGroup>
      <PreviewGroup
        label="设置分隔符"
        desc="斜杠 /（默认）与箭头 >。"
        code-title="Breadcrumb · separator"
        :code="autoCode_Navigations_13_设置分隔符"
        :code-tags="['separator']"
        code-desc="属性来设置面包屑分隔符。"
      >
        <seed-breadcrumb :items="breadcrumbBasic" separator="/" />
        <seed-breadcrumb :items="breadcrumbBasic" separator=">" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Dropdown-下拉菜单"
      desc="类型：基础（悬停后显示更多操作）。触发 hover / click；items 或 #dropdown。"
    >
      <PreviewGroup label="基础" desc="默认 hover 展开；选中经 @command 回传。"
        code-title="基础"
        :code="autoCode_Navigations_14_基础"
        :code-tags="['demo']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-dropdown :items="dropdownItems" @command="(key) => (dropdownLast = key)" />
        <span v-if="dropdownLast" class="cp-muted">最近选中：{{ dropdownLast }}</span>
      </PreviewGroup>
      <PreviewGroup label="触发方式 trigger" desc="hover（默认）与 click。"
        code-title="触发方式 trigger"
        :code="autoCode_Navigations_15_触发方式_trigger"
        :code-tags="['trigger']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-dropdown trigger="hover" :items="dropdownItems">
          <span>悬停触发</span>
        </seed-dropdown>
        <seed-dropdown trigger="click" :items="dropdownItems">
          <span>点击触发</span>
        </seed-dropdown>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Tabbar-底部导航"
      desc="苹果玻璃风格悬浮胶囊导航（毛玻璃底 + 顶部高光 + 选中玻璃药丸）。默认仅图标；传 item.label 呈上图标、下文字。featured 中心凸起玻璃钮。桌面 ≥1025px 默认隐藏。"
    >
      <PreviewGroup label="基础" desc="默认仅 SVG 图标；选中主色。"
        code-title="基础"
        :code="autoCode_Navigations_17_基础"
        :code-tags="['items', 'active-key']"
        code-desc="属性来定义仅图标 Tabbar。"
      >
        <div class="cp-tabbar-demo">
          <seed-tabbar
            :items="tabbarSimpleItems"
            :active-key="tabbarSimpleKey"
            :z-index="1"
            @change="(item) => (tabbarSimpleKey = item.key)"
          >
            <template #icon="{ item }">
              <component :is="tabbarIconMap[item.key] || TabIconUser" />
            </template>
          </seed-tabbar>
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="图标+文字"
        desc="传 label：上图标、下文字。"
        code-title="图标+文字"
        :code="autoCode_Navigations_17b_图标文字"
        :code-tags="['label', 'items', 'active-key']"
        code-desc="属性来定义图标下文案。"
      >
        <div class="cp-tabbar-demo">
          <seed-tabbar
            :items="tabbarLabeledItems"
            :active-key="tabbarLabeledKey"
            :z-index="1"
            @change="(item) => (tabbarLabeledKey = item.key)"
          >
            <template #icon="{ item }">
              <component :is="tabbarIconMap[item.key] || TabIconHome" />
            </template>
          </seed-tabbar>
        </div>
      </PreviewGroup>
      <PreviewGroup label="中心凸起 featured" desc="仅矢量图标；中心扫码钮凸起。"
        code-title="中心凸起 featured"
        :code="autoCode_Navigations_16_中心凸起_featured"
        :code-tags="['featured', 'items', 'active-key']"
        code-desc="属性来定义中心凸起项。"
      >
        <div class="cp-tabbar-demo">
          <seed-tabbar
            :items="tabbarItems"
            :active-key="tabbarKey"
            :z-index="1"
            @change="(item) => (tabbarKey = item.key)"
          >
            <template #icon="{ item }">
              <component :is="tabbarIconMap[item.key] || TabIconHome" />
            </template>
          </seed-tabbar>
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="PageHeader-页头"
      desc="详情页头：返回 + 分隔 + 标题；返回默认「图标+文字」，back-shape 传 icon 可选仅图标（SeedButton 圆形按钮）；@back 交业务跳转。"
    >
      <PreviewGroup
        label="基础"
        desc="返回文案可配；@back 交业务跳转。"
        code-title="PageHeader"
        :code="pageHeaderCode"
        :code-tags="['title', 'back-text']"
        code-desc="属性来定义页头。"
      >
        <seed-page-header title="详情页面" />
      </PreviewGroup>
      <PreviewGroup
        label="返回仅图标"
        desc="back-shape 传 icon 隐藏返回文案，返回图标走 SeedButton 圆形按钮。"
        code-title="返回仅图标"
        :code="pageHeaderIconCode"
        :code-tags="['back-shape']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-page-header title="详情页面" back-shape="icon" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="NavMenu-导航菜单"
      desc="类型 top 顶部导航（胶囊 / underline 上下结构）· side 侧边导航（分组手风琴，可搭配 SidebarMenu）。"
    >
      <PreviewGroup
        label="顶部导航"
        desc="variant=top；胶囊横排，激活浅蓝底。"
        code-title="NavMenu · top"
        :code="navMenuTopCode"
        :code-tags="['variant', 'items', 'active']"
        code-desc="属性来定义顶部导航。"
      >
        <seed-nav-menu
          variant="top"
          :items="topNavItems"
          :active="topNavActive"
          @select="(item) => (topNavActive = item.key)"
        />
      </PreviewGroup>
      <PreviewGroup
        label="顶部导航 · 上下结构"
        desc="top-shape=underline；文字（上）+ 短横线（下，居中），激活 / 悬停显横线。"
        code-title="NavMenu · top underline"
        :code="navMenuTopUnderlineCode"
        :code-tags="['top-shape']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-nav-menu
          variant="top"
          top-shape="underline"
          :items="topNavItems"
          :active="topNavActive"
          @select="(item) => (topNavActive = item.key)"
        />
      </PreviewGroup>
      <PreviewGroup
        label="侧边导航"
        desc="variant=side + SidebarMenu；展开仅文案，收起显示 #icon。"
        code-title="NavMenu · side"
        :code="autoCode_Navigations_18_组合"
        :code-tags="['variant', 'v-model', 'title', 'active']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="cp-sidebar-demo">
          <seed-sidebar-menu v-model:collapsed="sidebarCollapsed" title="个人中心">
            <seed-nav-menu
              variant="side"
              :groups="navMenuGroups"
              :active="navMenuActive"
              :collapsed="sidebarCollapsed"
              @select="(item) => (navMenuActive = item.key)"
            >
              <template #icon="{ item }">
                <span aria-hidden="true">{{ item.label.slice(0, 1) }}</span>
              </template>
            </seed-nav-menu>
          </seed-sidebar-menu>
        </div>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style lang="scss" scoped>
/* Tabbar 预览：取消 fixed / 桌面隐藏与居中位移；垫彩色渐变底让玻璃模糊折射可见 */
.cp-tabbar-demo {
  width: 100%;
  max-width: 420px;
  padding: var(--size-16) var(--size-12);
  overflow: visible;
  border-radius: var(--radius-lg);
  background:
    radial-gradient(120% 110% at 18% 0%, color-mix(in srgb, var(--primary) 30%, transparent) 0%, transparent 58%),
    radial-gradient(120% 110% at 85% 100%, color-mix(in srgb, #00d4ff 26%, transparent) 0%, transparent 55%),
    var(--surface);

  :deep(.senro-tabbar) {
    position: relative;
    left: auto;
    right: auto;
    bottom: auto;
    margin-inline: 0;
    transform: none;
    display: flex !important;
  }
}

.cp-sidebar-demo {
  width: 100%;
  max-width: 280px;
}

.cp-muted {
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}
</style>
