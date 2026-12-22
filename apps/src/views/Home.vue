<!--
  业务说明：coding-kit 首页（/）—— 品牌介绍 + 各分区入口卡片
-->
<template>
  <main class="home">
    <!-- 背景纹（基础展示：grid 网格 + 顶部渐隐），不随内容滚动、不响应鼠标 -->
    <SeedBackground class="home__bg" />
    <div ref="contentRef" class="home__scroll">
      <div class="home__inner">
      <header class="home__hero">
        <seed-logo mode="fancy" text="普菲森德开源 · coding-kit" :size="30" text-size="22px" class="home__title" />
        <p class="home__slogan">2+1 编码资产：AGENTS.md（AI 编码入口）+ coding-rules（规则与 Token）+ coding-ui（组件库）</p>
      </header>

      <SectionTitle type="exquisite" :level="2" align="left" title="文档导航" subtitle="DOCUMENTATION" index="01" :spacing="false" />
      <div class="home__cards">
        <SeedGrid :mobile="1" :tablet="2" :desktop="4" :wide="4" gap="16px">
          <SeedCards
            v-for="entry in NAV_CARDS"
            :key="entry.title"
            type="text"
            variant="go"
            :title="entry.title"
            @action="entry.go()"
          >
            <!-- 描述：超一行省略号截断；仅截断态悬停显示全文 Tooltip -->
            <SeedTooltip :content="entry.desc" placement="bottom" :disabled="!truncatedMap[entry.title]">
              <span :ref="(el) => setDescRef(entry.title, el)" class="home__card-desc">{{ entry.desc }}</span>
            </SeedTooltip>
          </SeedCards>
        </SeedGrid>
      </div>

      <SectionTitle type="exquisite" :level="2" align="left" title="设计原则" subtitle="DESIGN PRINCIPLES" index="02" :spacing="false" />
      <div class="home__cards home__cards--principles">
        <SeedGrid :mobile="1" :tablet="2" :desktop="4" :wide="4" gap="16px">
          <SeedCards
            v-for="card in PRINCIPLE_CARDS"
            :key="card.title"
            type="text"
            variant="article"
            :title="card.title"
          >
            <!-- 描述：超过 3 行省略号截断；仅截断态悬停显示全文 Tooltip -->
            <SeedTooltip :content="card.desc" placement="bottom" :disabled="!truncatedMap[card.title]">
              <p :ref="(el) => setDescRef(card.title, el)" class="home__principle-desc">{{ card.desc }}</p>
            </SeedTooltip>
          </SeedCards>
        </SeedGrid>
      </div>

      <SectionTitle type="exquisite" :level="2" align="left" title="快速开始" subtitle="QUICK START" index="03" :spacing="false" />
      <div class="home__quick">
        <p class="home__code">cd coding-kit && npm install && npm run dev</p>
        <SeedButton size="small" type="primary" @click="go('/doc?doc=guide/overview')">查看中心简介</SeedButton>
        <SeedButton size="small" @click="go('/component/basics')">浏览视觉组件</SeedButton>
      </div>
      </div>
    </div>
    <BackToTop :target="contentRef" right="40px" />
  </main>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import BackToTop from '@coding-ui/Others/BackToTop/index.vue'
import SectionTitle from '@coding-ui/Basics/SectionTitle/index.vue'

const router = useRouter()
const contentRef = ref<HTMLElement | null>(null)

/* ===== 卡片描述截断检测：省略号生效时才启用悬停 Tooltip ===== */

/** 描述元素注册表（key = 卡片标题） */
const descEls = new Map<string, HTMLElement>()
/** 各卡片描述是否处于截断态 */
const truncatedMap = reactive<Record<string, boolean>>({})

function setDescRef(key: string, el: unknown) {
  if (el instanceof HTMLElement) descEls.set(key, el)
  else descEls.delete(key)
}

function measureTruncation() {
  for (const [key, el] of descEls) {
    truncatedMap[key] = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
  }
}

onMounted(() => {
  nextTick(() => measureTruncation())
  document.fonts?.ready.then(measureTruncation)
  window.addEventListener('resize', measureTruncation)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', measureTruncation)
  descEls.clear()
})

function go(target: string) {
  void router.push(target)
}

/** 首页导航卡片（标题 + 摘要 + 路由） */
const NAV_CARDS = [
  { title: '快速上手', desc: '启动文档预览、页面布局与外观主题验收', go: () => go('/doc?doc=developer/quick-start') },
  { title: '安装指南', desc: '一条命令安装 coding-kit 制品：版本锁定 / AI 规则薄桩 / UI 接入', go: () => go('/doc?doc=developer/install') },
  { title: '开发规则', desc: 'coding-rules 四插槽资产速查（代码规则 / 界面变量 / CloudBase / 接入AI）', go: () => go('/doc?doc=coding-rules/overview') },
  { title: '视觉组件', desc: 'coding-ui 全量组件实装预览（Element 风格分节路由页）', go: () => go('/component/basics') },
]

/** 设计原则卡片（本项目针对 AI 编码制定的规范体系说明，skill 项后续完善后增加） */
const PRINCIPLE_CARDS = [
  {
    title: '🤖 AI 编码规则',
    desc: 'AGENTS.md 唯一入口 + 场景化最小加载矩阵：AI 编码工具按场景载入规则与硬约束，规范以「写什么」为准绳沉淀。',
  },
  {
    title: '🧩 组件规范',
    desc: 'coding-ui 组件库统一交互与视觉口径：Token 档位合法、样式走站点变量、组件不写死业务，配套接入标准逐条可查。',
  },
  {
    title: '📦 制品分发',
    desc: '2+1 资产以 coding-kit 单包整仓发布至 CNB npm 制品库：npm i 一条命令安装即用（postinstall 自动生成 AI 规则薄桩），改源仓 → 打 tag 发版 → 业务仓 npm up 升级，版本可溯源。',
  },
  {
    title: '🛠️ Skill 能力（完善中）',
    desc: '面向 AI 编码工具的技能包体系（场景化操作手册与自动化流程），完善后随制品一并分发，敬请期待。',
  },
]
</script>

<style lang="scss" scoped>
.home {
  flex: 1;
  min-width: 0;
  min-height: 0;
  position: relative;
  background: var(--surface);
}

/* 背景纹：铺满首页视口层，滚动内容浮于其上 */
.home__bg {
  position: absolute;
  inset: 0;
}

.home__scroll {
  position: relative;
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.home__inner {
  max-width: 860px;
  margin: 0 auto;
  padding: var(--size-32) var(--size-24) var(--size-48);
}

.home__hero {
  margin-bottom: var(--size-32);
  padding-bottom: var(--size-20);
  border-bottom: 1px solid var(--separator, var(--border));
}

.home__title {
  margin: 0 0 var(--size-8);
}

.home__slogan {
  margin: 0;
  color: var(--secondary-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
}

/* 卡片栅格：统一走 SeedGrid 响应式组件（mobile 1 / tablet 2 / desktop·wide 4） */
.home__cards {
  margin: var(--size-16) 0 var(--size-32);
}

/* 设计原则卡片：article 卡多行说明 */
.home__principle-desc {
  margin: 0;
  color: var(--secondary-text);
  font-size: var(--fs-12, 12px);
  line-height: var(--lh-20, 20px);
  /* 超过 3 行以省略号截断 */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

/* 卡片描述：单行省略号截断，悬停显示全文（原生 title） */
.home__card-desc {
  display: block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.home__quick {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--size-12);
  margin-top: var(--size-16);
}

.home__code {
  margin: 0;
  padding: var(--size-8) var(--size-12);
  border-radius: var(--radius-sm);
  background: var(--fill);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: var(--fs-13);
  color: var(--main-text);
}
</style>
