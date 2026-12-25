<script setup lang="ts">
import { ref } from 'vue'
import Button from '@coding-ui/Basics/Button/index.vue'
import Link from '@coding-ui/Basics/Link/index.vue'
import SectionTitle from '@coding-ui/Basics/SectionTitle/index.vue'
import Grid from '@coding-ui/Basics/Grid/index.vue'
import Eyedropper from '@coding-ui/Basics/Eyedropper/index.vue'
import ClickPop from '@coding-ui/Basics/ClickPop/index.vue'
import Switch from '@coding-ui/Forms/Switch/index.vue'
import AppIcon from '@/components/AppIcon.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

const clickPopEnabled = ref(false)
const usedFunFilter = ref('')
const usedFunCopied = ref(false)
function onUsedFunClick() {
  /* 演示占位：真实业务由调用方接管 */
}

/** Button 示例源码（第一版：仅本组件段启用代码预览壳） */
const buttonBasicCode = `<seed-button type="secondary">默认按钮</seed-button>
<seed-button type="primary">主要按钮</seed-button>
<seed-button type="success">成功按钮</seed-button>
<seed-button type="info">信息按钮</seed-button>
<seed-button type="warning">警告按钮</seed-button>
<seed-button type="danger">危险按钮</seed-button>`

const buttonPearlCode = `<seed-button type="primary" variant="pearl">主要</seed-button>
<seed-button type="success" variant="pearl">成功</seed-button>
<seed-button type="info" variant="pearl">信息</seed-button>
<seed-button type="warning" variant="pearl">警告</seed-button>
<seed-button type="danger" variant="pearl">危险</seed-button>`

const buttonPlainCode = `<seed-button type="secondary" variant="plain">朴素按钮</seed-button>
<seed-button type="primary" variant="plain">主要按钮</seed-button>
<seed-button type="success" variant="plain">成功按钮</seed-button>
<seed-button type="info" variant="plain">信息按钮</seed-button>
<seed-button type="warning" variant="plain">警告按钮</seed-button>
<seed-button type="danger" variant="plain">危险按钮</seed-button>`

const buttonCategoryCode = `<seed-button type="primary">文字</seed-button>
<seed-button type="secondary" aria-label="编辑">
  <template #icon>…</template>
</seed-button>
<seed-button type="primary" variant="pearl">
  <template #icon>…</template>
  编辑
</seed-button>
<seed-button type="primary" category="circle" variant="pearl" aria-label="编辑">
  <template #icon>…</template>
</seed-button>
<seed-button type="primary" category="circle" variant="plain" aria-label="编辑（朴素）">
  <template #icon>…</template>
</seed-button>`

const buttonSizeCode = `<seed-button type="primary" size="small">小</seed-button>
<seed-button type="primary">默认</seed-button>
<seed-button type="primary" size="large">大</seed-button>
<seed-button type="primary" loading>加载</seed-button>
<seed-button type="primary" disabled>禁用</seed-button>`

const buttonPulseCode = `<seed-button type="primary" pulse>闪动强调</seed-button>
<seed-button type="primary" variant="pearl" pulse>Pearl 闪动</seed-button>`


/** 自动注入的示例源码（代码预览壳） */
const autoCode_Basics_0_语义色_type = `<seed-link type="default" href="#">默认</seed-link>
        <seed-link type="primary" href="#">主要</seed-link>
        <seed-link type="success" href="#">成功</seed-link>
        <seed-link type="warning" href="#">警告</seed-link>
        <seed-link type="danger" href="#">危险</seed-link>
        <seed-link type="info" href="#">信息</seed-link>`

const autoCode_Basics_1_交互形态 = `<seed-link type="primary" :underline="false" href="#">无下划线</seed-link>
        <seed-link type="primary" disabled>禁用</seed-link>
        <seed-link type="success" href="#"><template #prefix>★</template>带图标</seed-link>
        <seed-link type="primary" href="#" target="_blank" rel="noopener">新窗口</seed-link>`

const autoCode_Basics_2_经典_classic_分类可调 = `<div class="section-title-align-demo">
          <seed-section-title type="classic" :level="1" title="一级标题 · 基本信息" :spacing="false" />
          <seed-section-title type="classic" :level="2" title="二级标题 · 栏目说明" :spacing="false" />
          <seed-section-title type="classic" :level="3" title="三级标题 · 补充说明" :spacing="false" />
        </div>`

const autoCode_Basics_3_居中_ears_双耳 = `<seed-section-title type="ears" title="软件技能" />`

const autoCode_Basics_4_居中_underline_横线 = `<seed-section-title
          type="underline"
          title="应用特性"
          subtitle="开箱即用，数据与密钥全程留在本机"
        />`

const autoCode_Basics_5_精美套件_exquisite_一级 = `<seed-section-title
          type="exquisite"
          :level="1"
          title="主要界面"
          subtitle="MAIN INTERFACE"
          index="02"
        />`

const autoCode_Basics_6_精美套件_exquisite_二级 = `<seed-section-title
          type="exquisite"
          :level="2"
          title="会员/直播管理"
          subtitle="MEMBER MANAGEMENT"
        />`

const autoCode_Basics_7_精美套件_exquisite_三级 = `<seed-section-title type="exquisite" :level="3" title="会员管理" />`

const autoCode_Basics_8_显示位置_align = `<div class="section-title-align-demo">
          <seed-section-title
            type="exquisite"
            :level="1"
            align="left"
            title="居左对齐"
            subtitle="ALIGN LEFT"
            index="01"
            :spacing="false"
          />
          <seed-section-title
            type="exquisite"
            :level="1"
            align="center"
            title="居中对齐"
            subtitle="ALIGN CENTER"
            index="02"
            :spacing="false"
          />
          <seed-section-title
            type="exquisite"
            :level="1"
            align="right"
            title="居右对齐"
            subtitle="ALIGN RIGHT"
            index="03"
            :spacing="false"
          />
        </div>`

const autoCode_Basics_9_断点列数 = `<seed-grid :mobile="2" :tablet="3" :desktop="4" :wide="6" gap="8px" style="width: 100%">
          <div v-for="n in 6" :key="n" class="cell">{{ n }}</div>
        </seed-grid>`













const autoCode_Basics_16_尺寸与状态 = `<seed-eyedropper />
        <seed-eyedropper size="small" label="屏幕取色" />
        <seed-eyedropper disabled />`

const autoCode_Basics_17_enabled_开关 = `<div class="click-pop-demo">
          <p class="click-pop-demo__hint">
            下方浅色区域可点试；实际与 App 根挂载一样，<strong>整页</strong>左键均会触发。
          </p>
          <div class="click-pop-demo__pad">在此区域内点击试试</div>
          <label class="click-pop-demo__switch">
            <span>启用 ClickPop</span>
            <seed-switch v-model="clickPopEnabled" />
          </label>
        </div>`

const autoCode_Basics_18_基础 = `<seed-logo />
        <seed-logo text="普菲森德开源" />`

const autoCode_Basics_19_精美动效 = `<!-- 悬停：徽标连续旋转 + 文字渐变扫光 -->
        <seed-logo mode="fancy" text="普菲森德开源 · coding-kit" :size="30" />`

const autoCode_Basics_20_logo类型 = `<!-- default：组件内置 favicon（默认） -->
        <seed-logo />
        <!-- svg / png：src 传资源地址 -->
        <seed-logo logo-type="svg" src="/favicon.svg" text="SVG 徽标" />
        <seed-logo logo-type="png" src="/favicon.svg" text="PNG 徽标" />
        <!-- icon：阿里图标类名（业务仓须已引入 iconfont 样式） -->
        <seed-logo logo-type="icon" icon="icon-logo" text="图标徽标" />`

const autoCode_Basics_Logo文字颜色 = `<seed-logo text-color="#0ea5e9" text="天蓝文字" />
        <seed-logo text-color="#e11d48" text="玫红文字" />
        <seed-logo mode="fancy" text-color="#10b981" text="精美动效 · 自定义色" />`

const autoCode_Basics_21_业务类型 = `<seed-used-fun
          type="filter"
          v-model="usedFunFilter"
          :options="[
            { value: '', label: '全部' },
            { value: 'x', label: '选项 X' },
            { value: 'y', label: '选项 Y' },
          ]"
        />
        <seed-used-fun type="close" label="关闭" @click="onUsedFunClick" />
        <seed-used-fun type="copy" text="复制内容" />
        <seed-used-fun type="help" label="帮助说明" @click="onUsedFunClick" />
        <seed-used-fun type="refresh" label="刷新列表" @click="onUsedFunClick" />
        <seed-used-fun type="delete" label="删除该项" @click="onUsedFunClick" />`

const autoCode_Basics_22_filter_筛选 = `<seed-used-fun
          type="filter"
          v-model="usedFunFilter"
          :options="[
            { value: '', label: '全部' },
            { value: 'x', label: '选项 X' },
            { value: 'y', label: '选项 Y' },
          ]"
        />
        <seed-used-fun type="filter" v-model="usedFunFilter" size="small" :options="options" />
        <seed-used-fun type="filter" disabled :options="options" />`

const autoCode_Basics_23_copy_复制 = `<seed-used-fun type="copy" text="copied" />
        <seed-used-fun type="copy" text="copied" size="small" label="复制内容" />
        <seed-used-fun type="copy" text="copied" disabled />
        <!-- 指示器模式：只展示状态，不自行复制 -->
        <seed-used-fun type="copy" indicator :copied="copied" />`

const autoCode_Basics_25_基础换肤 = `<seed-scrollbar height="160px">
          <div v-for="n in 12" :key="n" class="scrollbar-row">滚动行 {{ n }}</div>
        </seed-scrollbar>
        <seed-scrollbar height="160px" size="6px" thumb="#c0c4cc" thumb-hover="#909399">
          <div v-for="n in 12" :key="n" class="scrollbar-row">自定义滑块 {{ n }}</div>
        </seed-scrollbar>`

const autoCode_Basics_24_点击类 = `<seed-used-fun type="close" label="关闭对话框" @click="handleClose" />
        <seed-used-fun type="help" label="帮助说明" @click="openHelp" />
        <seed-used-fun type="refresh" label="刷新列表" @click="reload" />
        <seed-used-fun type="delete" label="删除该项" @click="remove(id)" />
        <seed-used-fun type="refresh" size="small" label="小尺寸刷新" @click="reload" />
        <seed-used-fun type="refresh" disabled label="刷新（禁用）" @click="reload" />`
</script>

<template>
  <div>
    <PreviewSection
      title="Button-按钮"
      desc="风格 variant：basic / pearl / plain；分类 category：rounded / circle；可选 pulse 外圈闪动。"
    >
      <PreviewGroup
        label="basic 基础（默认）"
        desc="扁平实色；悬停切换至语义悬停色。secondary 为默认描边钮。"
        code-title="Button · basic"
        :code="buttonBasicCode"
        :code-tags="['type']"
        code-desc="属性来定义 Button 的语义色。"
      >
        <seed-button type="secondary">默认按钮</seed-button>
        <seed-button type="primary">主要按钮</seed-button>
        <seed-button type="success">成功按钮</seed-button>
        <seed-button type="info">信息按钮</seed-button>
        <seed-button type="warning">警告按钮</seed-button>
        <seed-button type="danger">危险按钮</seed-button>
      </PreviewGroup>
      <PreviewGroup
        label="pearl 玻璃"
        desc="Pearl 玻璃光影；圆角 --radius-pill；悬停光斑上移。仅语义实色（无 secondary）。"
        code-title="Button · pearl"
        :code="buttonPearlCode"
        :code-tags="['type', 'variant']"
        code-desc="属性来定义 Pearl 玻璃按钮。"
      >
        <seed-button type="primary" variant="pearl">主要</seed-button>
        <seed-button type="success" variant="pearl">成功</seed-button>
        <seed-button type="info" variant="pearl">信息</seed-button>
        <seed-button type="warning" variant="pearl">警告</seed-button>
        <seed-button type="danger" variant="pearl">危险</seed-button>
      </PreviewGroup>
      <PreviewGroup
        label="plain 朴素"
        desc="浅底 + 语义描边与文字；悬停变为实色填充（白字）。"
        code-title="Button · plain"
        :code="buttonPlainCode"
        :code-tags="['type', 'variant']"
        code-desc="属性来定义朴素按钮。"
      >
        <seed-button type="secondary" variant="plain">朴素按钮</seed-button>
        <seed-button type="primary" variant="plain">主要按钮</seed-button>
        <seed-button type="success" variant="plain">成功按钮</seed-button>
        <seed-button type="info" variant="plain">信息按钮</seed-button>
        <seed-button type="warning" variant="plain">警告按钮</seed-button>
        <seed-button type="danger" variant="plain">危险按钮</seed-button>
      </PreviewGroup>
      <PreviewGroup
        label="分类 category"
        desc="rounded 圆角（文字 / 图标 / 图标+文字）· circle 圆形（仅图标；可配 pearl / plain）。"
        code-title="Button · category"
        :code="buttonCategoryCode"
        :code-tags="['category', 'variant']"
        code-desc="属性来定义圆角 / 圆形分类。"
      >
        <seed-button type="primary">文字</seed-button>
        <seed-button type="secondary" aria-label="编辑">
          <template #icon>
            <AppIcon name="pencil" :size="14" :stroke-width="2" />
          </template>
        </seed-button>
        <seed-button type="primary" variant="pearl">
          <template #icon>
            <AppIcon name="pencil" :size="14" :stroke-width="2" />
          </template>
          编辑
        </seed-button>
        <seed-button type="primary" category="circle" variant="pearl" aria-label="编辑">
          <template #icon>
            <AppIcon name="pencil" :size="14" :stroke-width="2" />
          </template>
        </seed-button>
        <seed-button type="primary" category="circle" variant="plain" aria-label="编辑（朴素）">
          <template #icon>
            <AppIcon name="pencil" :size="14" :stroke-width="2" />
          </template>
        </seed-button>
      </PreviewGroup>
      <PreviewGroup
        label="尺寸与状态"
        desc="small 24px / default 30px / large 36px；loading / disabled。"
        code-title="Button · size"
        :code="buttonSizeCode"
        :code-tags="['size', 'loading', 'disabled']"
        code-desc="属性来定义尺寸与状态。"
      >
        <seed-button type="primary" size="small">小</seed-button>
        <seed-button type="primary">默认</seed-button>
        <seed-button type="primary" size="large">大</seed-button>
        <seed-button type="primary" loading>加载</seed-button>
        <seed-button type="primary" disabled>禁用</seed-button>
      </PreviewGroup>
      <PreviewGroup
        label="闪动 pulse"
        desc="外圈 box-shadow 脉冲；强调入口可选开启。"
        code-title="Button · pulse"
        :code="buttonPulseCode"
        :code-tags="['pulse']"
        code-desc="属性来启用外圈闪动。"
      >
        <seed-button type="primary" pulse>闪动强调</seed-button>
        <seed-button type="primary" variant="pearl" pulse>Pearl 闪动</seed-button>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Link-链接"
      desc="文字链接用于跳转与轻量操作。下方按语义色与交互形态分模块展示。"
    >
      <PreviewGroup label="语义色 type" desc="default / primary / success / warning / danger / info。"
        code-title="语义色 type"
        :code="autoCode_Basics_0_语义色_type"
        :code-tags="['type']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-link type="default" href="#">默认</seed-link>
        <seed-link type="primary" href="#">主要</seed-link>
        <seed-link type="success" href="#">成功</seed-link>
        <seed-link type="warning" href="#">警告</seed-link>
        <seed-link type="danger" href="#">危险</seed-link>
        <seed-link type="info" href="#">信息</seed-link>
      </PreviewGroup>
      <PreviewGroup label="交互形态" desc="underline、禁用、前缀图标、新窗口打开。"
        code-title="交互形态"
        :code="autoCode_Basics_1_交互形态"
        :code-tags="['type', 'disabled', 'underline']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-link type="primary" :underline="false" href="#">无下划线</seed-link>
        <seed-link type="primary" disabled>禁用</seed-link>
        <seed-link type="success" href="#"><template #prefix>★</template>带图标</seed-link>
        <seed-link type="primary" href="#" target="_blank" rel="noopener">新窗口</seed-link>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="SectionTitle-章节标题"
      desc="标题类型 type：classic 左竖线 / ears 居中双耳 / underline 居中横线 / exquisite 精美套件；分类 level：1/2/3；位置 align；字号 20/16/14。"
    >
      <PreviewGroup label="经典 classic · 分类可调" desc="左竖线；一级 20px / 二级 16px / 三级 14px。"
        code-title="经典 classic"
        :code="autoCode_Basics_2_经典_classic_分类可调"
        :code-tags="['type', 'align', 'level', 'title']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="section-title-align-demo">
          <seed-section-title type="classic" :level="1" title="一级标题 · 基本信息" :spacing="false" />
          <seed-section-title type="classic" :level="2" title="二级标题 · 栏目说明" :spacing="false" />
          <seed-section-title type="classic" :level="3" title="三级标题 · 补充说明" :spacing="false" />
        </div>
      </PreviewGroup>
      <PreviewGroup label="居中 · ears 双耳" desc="强制居中；两侧装饰耳；分类 level 可调。"
        code-title="居中"
        :code="autoCode_Basics_3_居中_ears_双耳"
        :code-tags="['type', 'title']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-section-title type="ears" title="软件技能" />
      </PreviewGroup>
      <PreviewGroup label="居中 · underline 横线" desc="强制居中；横线 + 副标题在线下；分类 level 可调。"
        code-title="居中"
        :code="autoCode_Basics_4_居中_underline_横线"
        :code-tags="['type', 'title', 'subtitle', 'underline']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-section-title
          type="underline"
          title="应用特性"
          subtitle="开箱即用，数据与密钥全程留在本机"
        />
      </PreviewGroup>
      <PreviewGroup label="精美套件 exquisite · 一级" desc="形态锁定一级：序号水印 + 主副标题 + 底色条 + 右侧双圆；仅可调 align。"
        code-title="精美套件 exquisite"
        :code="autoCode_Basics_5_精美套件_exquisite_一级"
        :code-tags="['type', 'level', 'title', 'subtitle']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-section-title
          type="exquisite"
          :level="1"
          title="主要界面"
          subtitle="MAIN INTERFACE"
          index="02"
        />
      </PreviewGroup>
      <PreviewGroup label="精美套件 exquisite · 二级" desc="形态锁定二级：左侧双圆 + 主标题 + 同行英文。"
        code-title="精美套件 exquisite"
        :code="autoCode_Basics_6_精美套件_exquisite_二级"
        :code-tags="['type', 'level', 'title', 'subtitle']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-section-title
          type="exquisite"
          :level="2"
          title="会员/直播管理"
          subtitle="MEMBER MANAGEMENT"
        />
      </PreviewGroup>
      <PreviewGroup label="精美套件 exquisite · 三级" desc="形态锁定三级：圆点 + 主标题。"
        code-title="精美套件 exquisite"
        :code="autoCode_Basics_7_精美套件_exquisite_三级"
        :code-tags="['type', 'level', 'title']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-section-title type="exquisite" :level="3" title="会员管理" />
      </PreviewGroup>
      <PreviewGroup label="显示位置 align" desc="精美一级：居左 / 居中 / 居右。"
        code-title="显示位置 align"
        :code="autoCode_Basics_8_显示位置_align"
        :code-tags="['type', 'align', 'level', 'title']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="section-title-align-demo">
          <seed-section-title
            type="exquisite"
            :level="1"
            align="left"
            title="居左对齐"
            subtitle="ALIGN LEFT"
            index="01"
            :spacing="false"
          />
          <seed-section-title
            type="exquisite"
            :level="1"
            align="center"
            title="居中对齐"
            subtitle="ALIGN CENTER"
            index="02"
            :spacing="false"
          />
          <seed-section-title
            type="exquisite"
            :level="1"
            align="right"
            title="居右对齐"
            subtitle="ALIGN RIGHT"
            index="03"
            :spacing="false"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Logo-品牌标识" desc="徽标 + 品牌文字；mode=basic（默认）/ fancy（精美动效）；徽标来源 logoType=default / svg / png / icon。">
      <PreviewGroup label="基础（默认）" desc="内置 favicon 徽标 + 文字；text 自定义品牌文案。"
        code-title="基础"
        :code="autoCode_Basics_18_基础"
        :code-tags="['text']"
        code-desc="属性来自定义品牌文案。"
      >
        <seed-logo />
        <seed-logo text="普菲森德开源" />
      </PreviewGroup>
      <PreviewGroup label="精美动效" desc="mode=fancy；悬停徽标连续旋转 + 文字渐变扫光，移出复位。"
        code-title="精美动效"
        :code="autoCode_Basics_19_精美动效"
        :code-tags="['mode', 'size']"
        code-desc="悬停本示例体验动效。"
      >
        <seed-logo mode="fancy" text="普菲森德开源 · coding-kit" :size="30" />
      </PreviewGroup>
      <PreviewGroup label="自定义文字颜色" desc="text-color 自定义品牌文字颜色（CSS 色值 / Token）；basic 与 fancy 扫光均生效。"
        code-title="文字颜色"
        :code="autoCode_Basics_Logo文字颜色"
        :code-tags="['text-color']"
        code-desc="text-color 自定义品牌文字颜色，缺省 var(--title)。"
      >
        <seed-logo text-color="#0ea5e9" text="天蓝文字" />
        <seed-logo text-color="#e11d48" text="玫红文字" />
        <seed-logo mode="fancy" text-color="#10b981" text="精美动效 · 自定义色" />
      </PreviewGroup>
      <PreviewGroup label="logo类型" desc="default 内置 favicon / svg / png（src）/ icon（iconfont 类名，业务仓须已引入样式）。"
        code-title="logo类型"
        :code="autoCode_Basics_20_logo类型"
        :code-tags="['logo-type', 'src', 'icon']"
        code-desc="属性来切换徽标来源。"
      >
        <seed-logo />
        <seed-logo logo-type="svg" src="/favicon.svg" text="SVG 徽标" />
        <seed-logo logo-type="png" src="/favicon.svg" text="PNG 徽标" />
        <seed-logo logo-type="icon" icon="icon-logo" text="图标徽标" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Grid-栅格" desc="响应式栅格。按断点配置列数，并统一 gap 间距。">
      <PreviewGroup label="断点列数" desc="mobile / tablet / desktop / wide。"
        code-title="断点列数"
        :code="autoCode_Basics_9_断点列数"
        :code-tags="['width', 'gap', 'mobile', 'tablet']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-grid :mobile="2" :tablet="3" :desktop="4" :wide="6" gap="8px" style="width: 100%">
          <div v-for="n in 6" :key="n" class="cell">{{ n }}</div>
        </seed-grid>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="UsedFun-常用功能图标" desc="六合一业务整合（type=filter / close / copy / help / refresh / delete），业务类型支持对应业务逻辑；尺寸两档 default 30×30 / small 24×24。">
      <PreviewGroup label="业务类型 type" desc="filter 下拉筛选（v-model）/ close 关闭 / copy 复制 / help 帮助 / refresh 刷新 / delete 删除；点击类派发 click，业务接管。"
        code-title="业务类型"
        :code="autoCode_Basics_21_业务类型"
        :code-tags="['type', 'v-model', 'text']"
        code-desc="type 切换业务类型，支持对应业务逻辑。"
      >
        <seed-used-fun
          type="filter"
          v-model="usedFunFilter"
          :options="[
            { value: '', label: '全部' },
            { value: 'x', label: '选项 X' },
            { value: 'y', label: '选项 Y' },
          ]"
        />
        <seed-used-fun type="close" label="关闭" @click="onUsedFunClick" />
        <seed-used-fun type="copy" text="复制内容" />
        <seed-used-fun type="help" label="帮助说明" @click="onUsedFunClick" />
        <seed-used-fun type="refresh" label="刷新列表" @click="onUsedFunClick" />
        <seed-used-fun type="delete" label="删除该项" @click="onUsedFunClick" />
      </PreviewGroup>
      <PreviewGroup label="filter 筛选" desc="漏斗 + 下拉单选；v-model 绑定选中值（空串 = 全部）；选中非空时图标保持激活态。"
        code-title="filter 筛选"
        :code="autoCode_Basics_22_filter_筛选"
        :code-tags="['type', 'v-model', 'options']"
        code-desc="属性来配置筛选项。"
      >
        <seed-used-fun
          type="filter"
          v-model="usedFunFilter"
          :options="[
            { value: '', label: '全部' },
            { value: 'x', label: '选项 X' },
            { value: 'y', label: '选项 Y' },
          ]"
        />
        <seed-used-fun
          type="filter"
          v-model="usedFunFilter"
          size="small"
          :options="[
            { value: '', label: '全部' },
            { value: 'x', label: '选项 X' },
          ]"
        />
        <seed-used-fun
          type="filter"
          disabled
          :options="[
            { value: '', label: '全部' },
            { value: 'x', label: '选项 X' },
          ]"
        />
      </PreviewGroup>
      <PreviewGroup label="copy 复制" desc="点击复制 text；成功切换对勾 + Toast；indicator 指示器模式只展示状态。"
        code-title="copy 复制"
        :code="autoCode_Basics_23_copy_复制"
        :code-tags="['type', 'text', 'notify']"
        code-desc="属性来查看复制写法。"
      >
        <seed-used-fun type="copy" text="copied" />
        <seed-used-fun type="copy" text="copied" size="small" label="复制内容" />
        <seed-used-fun type="copy" text="copied" disabled />
        <seed-used-fun type="copy" indicator :copied="usedFunCopied" @click="usedFunCopied = !usedFunCopied" />
      </PreviewGroup>
      <PreviewGroup label="close / help / refresh / delete" desc="点击类图标：派发 click 由业务接管；close 默认无气泡（tooltip 开启）；help 警告色、delete 错误色。"
        code-title="close / help / refresh / delete"
        :code="autoCode_Basics_24_点击类"
        :code-tags="['type', 'label', 'disabled']"
        code-desc="属性来查看点击类写法。"
      >
        <seed-used-fun type="close" label="关闭对话框" @click="onUsedFunClick" />
        <seed-used-fun type="help" label="帮助说明" @click="onUsedFunClick" />
        <seed-used-fun type="refresh" label="刷新列表" @click="onUsedFunClick" />
        <seed-used-fun type="delete" label="删除该项" @click="onUsedFunClick" />
        <seed-used-fun type="close" size="small" label="小尺寸关闭" @click="onUsedFunClick" />
        <seed-used-fun type="delete" size="small" label="小尺寸删除" @click="onUsedFunClick" />
        <seed-used-fun type="refresh" disabled label="刷新（禁用）" @click="onUsedFunClick" />
        <seed-used-fun type="delete" disabled label="删除（禁用）" @click="onUsedFunClick" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Eyedropper-取色器" desc="屏幕取色入口（EyeDropper API）；尺寸两档 default 30×30 / small 24×24。">
      <PreviewGroup label="尺寸与状态" desc="default / small / disabled。"
        code-title="尺寸与状态"
        :code="autoCode_Basics_16_尺寸与状态"
        :code-tags="['size', 'disabled']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-eyedropper />
        <seed-eyedropper size="small" label="屏幕取色" />
        <seed-eyedropper disabled />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ClickPop-点击波纹"
      desc="全局鼠标左键点击彩蛋：在点击处弹出文案并上浮淡出（默认 12 词循环）。挂载后监听 document，pointer-events: none 不挡交互；生产环境常挂于 App 根。"
    >
      <seed-click-pop
        :enabled="clickPopEnabled"
        :words="['预览', '彩蛋', '富强', '和谐']"
      />
      <PreviewGroup
        label="enabled 开关"
        desc="开启后在帮助页任意位置左键点击即可看到上浮词；关闭后不再响应。words 可自定义文案池。"
      
        code-title="enabled 开关"
        :code="autoCode_Basics_17_enabled_开关"
        :code-tags="['v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="click-pop-demo">
          <p class="click-pop-demo__hint">
            下方浅色区域可点试；实际与 App 根挂载一样，<strong>整页</strong>左键均会触发。
          </p>
          <div class="click-pop-demo__pad">在此区域内点击试试</div>
          <label class="click-pop-demo__switch">
            <span>启用 ClickPop</span>
            <seed-switch v-model="clickPopEnabled" />
          </label>
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Scrollbar-浏览器滚动条"
      desc="包裹内容区滚动，浏览器原生滚动条换肤为细圆角浅灰样式（webkit + Firefox 双通道）；height / size / thumb / thumb-hover / track 可覆盖。"
    >
      <PreviewGroup label="基础换肤" desc="height 限高滚动；size / thumb / thumb-hover 自定义滑块。"
        code-title="基础换肤"
        :code="autoCode_Basics_25_基础换肤"
        :code-tags="['height', 'size', 'thumb']"
        code-desc="属性来自定义滚动条样式。"
      >
        <div class="scrollbar-demo">
          <seed-scrollbar height="160px">
            <div v-for="n in 12" :key="n" class="scrollbar-row">滚动行 {{ n }}</div>
          </seed-scrollbar>
          <seed-scrollbar height="160px" size="6px" thumb="#c0c4cc" thumb-hover="#909399">
            <div v-for="n in 12" :key="n" class="scrollbar-row">自定义滑块 {{ n }}</div>
          </seed-scrollbar>
        </div>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style scoped>
.cell {
  padding: 12px;
  background: var(--surface-muted);
  border-radius: 6px;
  text-align: center;
}

.title-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.section-title-align-demo {
  display: flex;
  flex-direction: column;
  gap: 28px;
  width: 100%;
}

.click-pop-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.click-pop-demo__hint {
  margin: 0;
  font-size: var(--fs-13);
  color: var(--secondary-text);
}

.click-pop-demo__pad {
  padding: 24px;
  border-radius: 8px;
  background: var(--surface-muted);
  text-align: center;
  color: var(--secondary-text);
  user-select: none;
}

.click-pop-demo__switch {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: var(--fs-14);
  color: var(--title);
}

.scrollbar-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  width: 100%;
}

.scrollbar-row {
  padding: 10px 14px;
  color: var(--secondary-text);
  font-size: var(--fs-13);
}
</style>
