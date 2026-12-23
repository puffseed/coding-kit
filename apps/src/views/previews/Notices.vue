<script setup lang="ts">
import { ref } from 'vue'
import Tooltip from '@coding-ui/Notices/Tooltip/index.vue'
import Message from '@coding-ui/Notices/Message/index.vue'
import ConfirmBox from '@coding-ui/Notices/ConfirmBox/index.vue'
import { useToast, type ToastPosition } from '@coding-ui/Notices/Toast/index.vue'
import Loading from '@coding-ui/Notices/Loading/Loading.vue'
import DeviceHint from '@coding-ui/Notices/DeviceHint/index.vue'
import Button from '@coding-ui/Basics/Button/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

const confirmPrimary = ref(false)
const confirmWarning = ref(false)
const confirmDanger = ref(false)

/* 设备适配提示示例代码 */
const deviceHintCode = `<seed-device-hint
  mobile-title="小屏设备"
  tablet-title="平板设备"
  :tablet-min="768"
  :desktop-min="1024"
  :z-index="9999"
/>

<!-- 预览 / 文档：static-kind 仅渲染提示卡片本身 -->
<seed-device-hint static-kind="mobile" />`

const showLoadingDemo = ref(false)
const loadingTypes = [
  'dots',
  'squares',
  'wifi',
  'bar',
  'orbit',
  'bike',
  'heart',
  'keyboard',
] as const

const loadingTypesCode = `<seed-loading local type="dots" />`

const { notify } = useToast()

const toastPositions: Array<{ key: ToastPosition; label: string }> = [
  { key: 'top', label: '顶部' },
  { key: 'bottom', label: '底部' },
  { key: 'top-left', label: '左上角' },
  { key: 'top-right', label: '右上角' },
  { key: 'bottom-left', label: '左下角' },
  { key: 'bottom-right', label: '右下角' },
  { key: 'center', label: '水平垂直居中' },
]

function demoToast(position: ToastPosition, label: string) {
  notify(`${label}提示`, position)
}


/** 自动注入的示例源码（代码预览壳） */
const autoCode_Notices_0_定位_placement = `<seed-tooltip content="上" placement="top"><seed-button size="small">top</seed-button></seed-tooltip>
        <seed-tooltip content="上左" placement="top-left"><seed-button size="small">top-left</seed-button></seed-tooltip>
        <seed-tooltip content="上右" placement="top-right"><seed-button size="small">top-right</seed-button></seed-tooltip>
        <seed-tooltip content="下" placement="bottom"><seed-button size="small">bottom</seed-button></seed-tooltip>
        <seed-tooltip content="下左" placement="bottom-left"><seed-button size="small">bottom-left</seed-button></seed-tooltip>
        <seed-tooltip content="下右" placement="bottom-right"><seed-button size="small">bottom-right</seed-button></seed-tooltip>
        <seed-tooltip content="左" placement="left"><seed-button size="small">left</seed-button></seed-tooltip>
        <seed-tooltip content="左上" placement="left-top"><seed-button size="small">left-top</seed-button></seed-tooltip>
        <seed-tooltip content="左下" placement="left-bottom"><seed-button size="small">left-bottom</seed-button></seed-tooltip>
        <seed-tooltip content="右" placement="right"><seed-button size="small">right</seed-button></seed-tooltip>
        <seed-tooltip content="右上" placement="right-top"><seed-button size="small">right-top</seed-button></seed-tooltip>
        <seed-tooltip content="右下" placement="right-bottom"><seed-button size="small">right-bottom</seed-button></seed-tooltip>`

const autoCode_Notices_1_触发与风格 = `<seed-tooltip content="深色（默认）" effect="dark" placement="top"><seed-button size="small">dark</seed-button></seed-tooltip>
        <seed-tooltip content="浅色" effect="light" placement="top"><seed-button size="small">light</seed-button></seed-tooltip>
        <seed-tooltip content="点击触发" trigger="click" placement="top"><seed-button size="small">click</seed-button></seed-tooltip>
        <seed-tooltip content="聚焦触发" trigger="focus" placement="top"><seed-button size="small">focus</seed-button></seed-tooltip>
        <seed-tooltip title="标题行" content="两段式正文说明" placement="top"><seed-button size="small">title</seed-button></seed-tooltip>
        <seed-tooltip content="无箭头" :show-arrow="false" placement="top"><seed-button size="small">no arrow</seed-button></seed-tooltip>
        <seed-tooltip content="禁用" disabled placement="top"><seed-button size="small">disabled</seed-button></seed-tooltip>`

const autoCode_Notices_2_语义类型_type = `<seed-message type="info">信息提示条</seed-message>
        <seed-message type="success">成功</seed-message>
        <seed-message type="warning">警告</seed-message>
        <seed-message type="error">错误</seed-message>`

const autoCode_Notices_3_可关闭 = `<seed-message type="info" closable>可关闭</seed-message>
        <seed-message type="warning" closable close-label="知道了">文字关闭</seed-message>`

const autoCode_Notices_4_语义类型_type = `<seed-button type="primary" size="small" @click="confirmPrimary = true">primary</seed-button>
        <seed-button type="warning" size="small" @click="confirmWarning = true">warning</seed-button>
        <seed-button type="danger" size="small" @click="confirmDanger = true">danger</seed-button>
        <seed-confirm-box v-model="confirmPrimary" type="primary" title="确认操作" text="这是 primary 确认框示例。" />
        <seed-confirm-box v-model="confirmWarning" type="warning" title="警告确认" text="这是 warning 确认框示例。" />
        <seed-confirm-box
          v-model="confirmDanger"
          type="danger"
          title="危险操作"
          text="这是 danger 确认框示例，请谨慎继续。"
          confirm-label="删除"
          cancel-label="取消"
        />`

const autoCode_Notices_6_位置类型 = `<seed-button
          v-for="item in toastPositions"
          :key="item.key"
          size="small"
          type="primary"
          @click="demoToast(item.key, item.label)"
        >
          {{ item.label }}
        </seed-button>`

const autoCode_Notices_7_默认触发 = `<seed-button size="small" @click="notify('复制成功！')">notify 默认右下角</seed-button>`

const autoCode_Notices_8_local_局部 = `<seed-button size="small" @click="showLoadingDemo = !showLoadingDemo">
          {{ showLoadingDemo ? '隐藏' : '显示' }} Loading
        </seed-button>
        <div class="loading-local-box">
          <seed-loading v-if="showLoadingDemo" local site-name="LocalOrator" text="加载中" />
          <span v-else class="loading-local-placeholder">父容器占位（240px）</span>
        </div>`
</script>

<template>
  <div>
    <PreviewSection
      title="Tooltip-文字提示"
      desc="浮层提示。支持 12 向定位、多种触发方式与深浅风格，可配置标题行与箭头。"
    >
      <PreviewGroup label="定位 placement" desc="12 向：四边 + 各边角变体。"
        code-title="定位 placement"
        :code="autoCode_Notices_0_定位_placement"
        :code-tags="['size', 'placement']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tooltip content="上" placement="top"><seed-button size="small">top</seed-button></seed-tooltip>
        <seed-tooltip content="上左" placement="top-left"><seed-button size="small">top-left</seed-button></seed-tooltip>
        <seed-tooltip content="上右" placement="top-right"><seed-button size="small">top-right</seed-button></seed-tooltip>
        <seed-tooltip content="下" placement="bottom"><seed-button size="small">bottom</seed-button></seed-tooltip>
        <seed-tooltip content="下左" placement="bottom-left"><seed-button size="small">bottom-left</seed-button></seed-tooltip>
        <seed-tooltip content="下右" placement="bottom-right"><seed-button size="small">bottom-right</seed-button></seed-tooltip>
        <seed-tooltip content="左" placement="left"><seed-button size="small">left</seed-button></seed-tooltip>
        <seed-tooltip content="左上" placement="left-top"><seed-button size="small">left-top</seed-button></seed-tooltip>
        <seed-tooltip content="左下" placement="left-bottom"><seed-button size="small">left-bottom</seed-button></seed-tooltip>
        <seed-tooltip content="右" placement="right"><seed-button size="small">right</seed-button></seed-tooltip>
        <seed-tooltip content="右上" placement="right-top"><seed-button size="small">right-top</seed-button></seed-tooltip>
        <seed-tooltip content="右下" placement="right-bottom"><seed-button size="small">right-bottom</seed-button></seed-tooltip>
      </PreviewGroup>
      <PreviewGroup label="触发与风格" desc="trigger：hover / click / focus；effect：dark / light；可关箭头或禁用。"
        code-title="触发与风格"
        :code="autoCode_Notices_1_触发与风格"
        :code-tags="['size', 'effect', 'placement', 'trigger']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-tooltip content="深色（默认）" effect="dark" placement="top"><seed-button size="small">dark</seed-button></seed-tooltip>
        <seed-tooltip content="浅色" effect="light" placement="top"><seed-button size="small">light</seed-button></seed-tooltip>
        <seed-tooltip content="点击触发" trigger="click" placement="top"><seed-button size="small">click</seed-button></seed-tooltip>
        <seed-tooltip content="聚焦触发" trigger="focus" placement="top"><seed-button size="small">focus</seed-button></seed-tooltip>
        <seed-tooltip title="标题行" content="两段式正文说明" placement="top"><seed-button size="small">title</seed-button></seed-tooltip>
        <seed-tooltip content="无箭头" :show-arrow="false" placement="top"><seed-button size="small">no arrow</seed-button></seed-tooltip>
        <seed-tooltip content="禁用" disabled placement="top"><seed-button size="small">disabled</seed-button></seed-tooltip>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Message-消息提示"
      desc="行内提示条。四档语义类型，可选关闭按钮或自定义关闭文案。"
    >
      <PreviewGroup label="语义类型 type" desc="info / success / warning / error。"
        code-title="语义类型 type"
        :code="autoCode_Notices_2_语义类型_type"
        :code-tags="['type']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-message type="info">信息提示条</seed-message>
        <seed-message type="success">成功</seed-message>
        <seed-message type="warning">警告</seed-message>
        <seed-message type="error">错误</seed-message>
      </PreviewGroup>
      <PreviewGroup label="可关闭" desc="closable；closeLabel 以文字按钮替代关闭图标。"
        code-title="可关闭"
        :code="autoCode_Notices_3_可关闭"
        :code-tags="['type', 'closable']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-message type="info" closable>可关闭</seed-message>
        <seed-message type="warning" closable close-label="知道了">文字关闭</seed-message>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="ConfirmBox-确认框" desc="确认弹框。三档语义色，适合删除与高风险操作二次确认。">
      <PreviewGroup label="语义类型 type" desc="primary / warning / danger。"
        code-title="语义类型 type"
        :code="autoCode_Notices_4_语义类型_type"
        :code-tags="['type', 'size', 'v-model', 'text']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button type="primary" size="small" @click="confirmPrimary = true">primary</seed-button>
        <seed-button type="warning" size="small" @click="confirmWarning = true">warning</seed-button>
        <seed-button type="danger" size="small" @click="confirmDanger = true">danger</seed-button>
        <seed-confirm-box v-model="confirmPrimary" type="primary" title="确认操作" text="这是 primary 确认框示例。" />
        <seed-confirm-box v-model="confirmWarning" type="warning" title="警告确认" text="这是 warning 确认框示例。" />
        <seed-confirm-box
          v-model="confirmDanger"
          type="danger"
          title="危险操作"
          text="这是 danger 确认框示例，请谨慎继续。"
          confirm-label="删除"
          cancel-label="取消"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Toast-轻提示"
      desc="类型 position：顶部 / 底部 / 左上 / 右上 / 左下 / 右下（默认）/ 水平垂直居中。根组件挂载一次；notify(文案, position?) 可临时覆盖。"
    >
      <PreviewGroup label="位置类型" desc="点击触发；沿用 App 根节点 Toast。"
        code-title="位置类型"
        :code="autoCode_Notices_6_位置类型"
        :code-tags="['type', 'size']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button
          v-for="item in toastPositions"
          :key="item.key"
          size="small"
          type="primary"
          @click="demoToast(item.key, item.label)"
        >
          {{ item.label }}
        </seed-button>
      </PreviewGroup>
      <PreviewGroup label="默认触发" desc="不传 position 时走组件 prop（默认 bottom-right）。"
        code-title="默认触发"
        :code="autoCode_Notices_7_默认触发"
        :code-tags="['size']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="notify('复制成功！')">notify 默认右下角</seed-button>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Loading-加载"
      desc="默认 brand（站名 + 加载中…）；另有 dots / squares / wifi / bar / orbit / bike / heart / keyboard。"
    >
      <PreviewGroup label="brand 默认" desc="图4形态；local 铺满父容器。"
        code-title="Loading · brand"
        :code="autoCode_Notices_8_local_局部"
        :code-tags="['type', 'site-name', 'text', 'local']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="showLoadingDemo = !showLoadingDemo">
          {{ showLoadingDemo ? '隐藏' : '显示' }} Loading
        </seed-button>
        <div class="loading-local-box">
          <seed-loading v-if="showLoadingDemo" local type="brand" site-name="LocalOrator" text="加载中" />
          <span v-else class="loading-local-placeholder">父容器占位（240px）</span>
        </div>
      </PreviewGroup>
      <PreviewGroup label="指示器类型" desc="常用动画形态一览（local）。"
        code-title="Loading · types"
        :code="loadingTypesCode"
        :code-tags="['type', 'local']"
        code-desc="切换 type 预览不同加载动画。"
      >
        <div class="loading-types-grid">
          <div v-for="t in loadingTypes" :key="t" class="loading-type-cell">
            <seed-loading local :type="t" site-name="LocalOrator" :text="t === 'wifi' ? 'Searching' : '加载中'" />
            <span>{{ t }}</span>
          </div>
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="DeviceHint-设备适配提示"
      desc="页面进入移动端（< tablet-min）/ 平板端（[tablet-min, desktop-min)）尺寸时全屏遮罩提示，≥desktop-min 自动撤下；实时监测跨档位切换。"
    >
      <PreviewGroup label="移动端 / 平板端示例" desc="static-kind 指定档位仅渲染提示卡片本身（无全屏遮罩）；生产使用去掉 static-kind，组件按屏幕尺寸实时判定显隐与文案。"
        code-title="DeviceHint · 生产用法"
        :code="deviceHintCode"
        :code-tags="['tablet-min', 'desktop-min']"
        code-desc="开发者无需传参参与判定：组件自行按视口宽度计算档位并显示对应文案。"
      >
        <div class="device-hint-demo">
          <div class="device-hint-demo__cell">
            <span class="device-hint-demo__tag">移动端（&lt; 768px）</span>
            <DeviceHint static-kind="mobile" />
          </div>
          <div class="device-hint-demo__cell">
            <span class="device-hint-demo__tag">平板端（768–1023px）</span>
            <DeviceHint static-kind="tablet" />
          </div>
        </div>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style scoped>
.loading-local-box {
  position: relative;
  width: 100%;
  max-width: 480px;
  height: 240px;
  margin-top: 12px;
  border: 1px dashed var(--border);
  border-radius: 8px;
  overflow: hidden;
}

.loading-types-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
  width: 100%;
}

.loading-type-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-height: 140px;
  padding: 12px 8px 8px;
  border: 1px dashed var(--border);
  border-radius: 8px;
  overflow: hidden;
}

.loading-type-cell :deep(.senro-loading--local) {
  position: relative;
  inset: auto;
  width: 100%;
  height: 110px;
  background: transparent;
  backdrop-filter: none;
}

.loading-type-cell > span {
  font-size: 12px;
  color: var(--secondary-text);
}

.loading-local-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: var(--fs-12, 12px);
  color: var(--muted);
}

/* 设备适配提示演示：双卡并排（移动端 / 平板端静态卡），容器模拟视口 */
.device-hint-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--size-16, 16px);
}

.device-hint-demo__cell {
  display: flex;
  flex-direction: column;
  gap: var(--size-8, 8px);
  padding: var(--size-12, 12px);
  border-radius: var(--radius-md);
  border: var(--border-1, 1px) dashed var(--border);
  background: var(--fill);
}

.device-hint-demo__tag {
  color: var(--secondary-text);
  font-size: var(--fs-12, 12px);
  line-height: var(--lh-20, 20px);
}
</style>
