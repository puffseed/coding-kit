<script setup lang="ts">
import Robot from '@coding-ui/ConceptualEle/Robot/index.vue'
import Time from '@coding-ui/ConceptualEle/Time/index.vue'
import Background from '@coding-ui/ConceptualEle/Background/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

const robotCode = `<seed-robot />`

const timeCode = `<seed-time day="星期一" date="2026-12-14" time="20:54" />`

const backgroundCode = `<div style="position: relative; height: 160px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden">
  <seed-background />
</div>`

const backgroundCheckerCode = `<div style="position: relative; height: 160px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden">
  <seed-background type="checker" />
</div>`
</script>

<template>
  <div>
    <PreviewSection
      title="Background-背景纹"
      desc="type=grid 细密方格网格（首页同款）/ type=checker 棋盘格；父级需相对定位；masked 顶部径向渐隐。"
    >
      <PreviewGroup
        label="基础展示"
        desc="默认 opacity=0.5、masked。"
        code-title="Background"
        :code="backgroundCode"
        :code-tags="['opacity', 'masked']"
        code-desc="属性来查看背景纹挂载写法。"
      >
        <div
          style="
            position: relative;
            width: 100%;
            height: 160px;
            border: 1px solid var(--border);
            border-radius: 8px;
            overflow: hidden;
            background: var(--bg);
          "
        >
          <seed-background />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="棋盘格 checker"
        desc="type=checker 45° 棋盘格纹（格色接语义色，随外观换肤）。"
        code-title="Background · checker"
        :code="backgroundCheckerCode"
        :code-tags="['type']"
        code-desc="属性来查看棋盘格背景纹写法。"
      >
        <div
          style="
            position: relative;
            width: 100%;
            height: 160px;
            border: 1px solid var(--border);
            border-radius: 8px;
            overflow: hidden;
            background: var(--bg);
          "
        >
          <seed-background type="checker" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Robot-机器人"
      desc="可选品牌 IP 装饰件，不承载表单或数据语义。跨项目可按需引入，不作为业务必选依赖。"
    >
      <PreviewGroup
        label="基础展示"
        desc="默认外观；无业务必选 props。预览区相对定位并居中偏移。"
        code-title="Robot"
        :code="robotCode"
        :code-tags="['demo']"
        code-desc="用于查看 Robot 基础挂载写法。"
      >
        <div style="position: relative; width: 100%; height: 200px">
          <seed-robot :offset-x="0" :offset-y="0" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Time-时间"
      desc="时间云卡：星期 / 日期 / 时刻；悬停展开、云朵旋转、天气图标放大。icon / #icon 可换天气图标；@action 业务接管。"
    >
      <PreviewGroup
        label="文案注入"
        desc="day / date / time。"
        code-title="Time"
        :code="timeCode"
        :code-tags="['day', 'date', 'time']"
        code-desc="属性来注入星期、日期与时刻。"
      >
        <seed-time day="星期一" date="2026-12-14" time="20:54" />
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>
