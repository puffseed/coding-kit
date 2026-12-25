<script setup lang="ts">
import { ref } from 'vue'
import Divider from '@coding-ui/Others/Divider/index.vue'
import Timeline from '@coding-ui/Others/Timeline/index.vue'
import Calendar from '@coding-ui/Others/Calendar/index.vue'
import Picture from '@coding-ui/Others/Picture/index.vue'
import Dialog from '@coding-ui/Others/Dialog/index.vue'
import Drawer from '@coding-ui/Others/Drawer/index.vue'
import BackToTop from '@coding-ui/Others/BackToTop/index.vue'
import DeleteConfirm from '@coding-ui/Others/DeleteConfirm/index.vue'
import VisitNotice from '@coding-ui/Others/VisitNotice/index.vue'
import CoverCurtain from '@coding-ui/Others/CoverCurtain/index.vue'
import CaptchaDialog from '@coding-ui/Others/CaptchaDialog/index.vue'
import SlideCaptcha from '@coding-ui/Others/SlideCaptcha/index.vue'
import QrOverlay from '@coding-ui/Others/QrOverlay/index.vue'
import SkillItem from '@coding-ui/Others/SkillItem/index.vue'
import Keyboard from '@coding-ui/Others/Keyboard/index.vue'
import SiteIntro from '@coding-ui/Others/SiteIntro/index.vue'
import Clock from '@coding-ui/Others/Clock/index.vue'
import AppearanceThemeDialog from '@coding-ui/Others/Appearances/AppearanceThemeDialog.vue'
import SplitPane from '@coding-ui/Others/SplitPane/index.vue'
import ZoomSlider from '@coding-ui/Others/ZoomSlider/index.vue'
import Button from '@coding-ui/Basics/Button/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'
import { PREVIEW_DEMO_IMAGE } from './previewDemoImage'

const day = ref('')
const dlg = ref(false)
const dlgBlur = ref(false)
const dlgGlass = ref(false)
const dlgFooter = ref(false)
const drawerRight = ref(false)
const drawerBottom = ref(false)
const scrollBox = ref<HTMLElement | null>(null)
const deleteConfirm = ref(false)
const deleteAnchor = ref<HTMLElement | null>(null)
const visitContinue = ref('')
const curtainDemo = ref(false)
const captchaDlg = ref(false)
const captchaHint = ref('')
const qrOpen = ref(false)
const pressedCodes = ref<string[]>([])
const playIntro = ref(false)
const appearanceOpen = ref(false)
const splitLocked = ref(false)
const splitPreviewWidth = ref(0)
const zoomScale = ref(120)

/* 缩放滑杆示例代码 */
const autoCode_Others_28_ZoomSlider = `<seed-zoom-slider v-model="scale" :min="25" :max="200" :step="5" show-value unit="%" />`

/* 分栏拖拽示例代码 */
const autoCode_Others_27_SplitPane = `<seed-split-pane
  v-model:locked="locked"
  storage-key="my.split"
  :min-a="300"
  :min-b="375"
  @pane-resize="(w) => onPreviewResize(w)"
>
  <template #a>…左栏…</template>
  <template #b>…右栏…</template>
</seed-split-pane>`
const events = {
  '2026-10-20': '会议',
}

function onDeleteClick(event: MouseEvent) {
  deleteAnchor.value = event.currentTarget as HTMLElement
  deleteConfirm.value = true
}

function togglePressed(code: string) {
  const list = pressedCodes.value
  pressedCodes.value = list.includes(code) ? list.filter((c) => c !== code) : [...list, code]
}

function onCurtainLeaveEnd() {
  window.setTimeout(() => {
    curtainDemo.value = false
  }, 400)
}

function startSiteIntro() {
  playIntro.value = true
  window.setTimeout(() => {
    playIntro.value = false
  }, 4000)
}


/** 自动注入的示例源码（代码预览壳） */
const autoCode_Others_0_水平与文案位置 = `<div style="width: 100%">
          <p>上一段</p>
          <seed-divider />
          <p>下一段</p>
          <seed-divider content-position="left">左文案</seed-divider>
          <seed-divider content-position="center">居中文案</seed-divider>
          <seed-divider content-position="right">右文案</seed-divider>
          <seed-divider content="纯文本 content" />
        </div>`

const autoCode_Others_1_竖直 = `<div style="display: flex; align-items: center; gap: 4px">
          链接
          <seed-divider direction="vertical" />
          操作
          <seed-divider direction="vertical" />
          更多
        </div>`

const autoCode_Others_2_基础状态 = `<div style="width: 360px">
          <seed-timeline
            :items="[
              { title: '下单', timestamp: '05-28 10:24', status: 'completed' },
              { title: '处理中', timestamp: '05-29 14:15', status: 'active' },
              { title: '发货', timestamp: '预计 05-30', status: 'pending' },
            ]"
          />
        </div>`

const autoCode_Others_3_自定义节点 = `<div style="width: 360px">
          <seed-timeline
            :items="[
              {
                title: '设计评审',
                timestamp: '09:00',
                status: 'completed',
                color: 'var(--success)',
              },
              { title: '开发联调', timestamp: '14:00', status: 'active', color: 'var(--primary)' },
            ]"
          >
            <template #node-0>✓</template>
          </seed-timeline>
        </div>`

const autoCode_Others_4_倒序_reverse = `<div style="width: 360px">
          <seed-timeline
            reverse
            :items="[
              { title: '最新', timestamp: '今天', status: 'active', content: '倒序示例' },
              { title: '更早', timestamp: '昨天', status: 'completed' },
            ]"
          />
        </div>`

const autoCode_Others_5_时间戳侧旁 = `<div style="width: 360px">
          <seed-timeline
            timestamp-position="side"
            :items="[
              { title: '设计评审', timestamp: '09:00', status: 'completed' },
              { title: '开发联调', timestamp: '14:00', status: 'active' },
            ]"
          />
        </div>`

const autoCode_Others_6_基础 = `<seed-calendar v-model="day" month="2026-10" :events="events" />`

const autoCode_Others_7_适应方式_fit = `<seed-picture :src="PREVIEW_DEMO_IMAGE" fit="cover" width="100px" height="72px" preview />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="contain" width="100px" height="72px" />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="fill" width="100px" height="72px" />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="none" width="100px" height="72px" />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="scale-down" width="100px" height="72px" />`

const autoCode_Others_8_失败_懒加载 = `<seed-picture src="data:,invalid-image" width="100px" height="72px">
          <template #error>自定义失败</template>
        </seed-picture>
        <seed-picture :src="PREVIEW_DEMO_IMAGE" lazy width="100px" height="72px" />`

const autoCode_Others_9_遮罩_mask = `<seed-button size="small" @click="dlg = true">dim 遮罩</seed-button>
        <seed-button size="small" @click="dlgBlur = true">blur 遮罩</seed-button>
        <seed-dialog v-model="dlg" title="示例弹窗" width="420px" mask="dim">弹窗内容区域</seed-dialog>
        <seed-dialog v-model="dlgBlur" title="模糊遮罩" width="420px" mask="blur" :show-close="true">
          blur 遮罩示例
        </seed-dialog>`

const autoCode_Others_10_玻璃与页脚 = `<seed-button size="small" @click="dlgGlass = true">glass</seed-button>
        <seed-button size="small" @click="dlgFooter = true">show-footer</seed-button>
        <seed-dialog v-model="dlgGlass" title="毛玻璃弹窗" width="420px" glass mask="blur">
          glass 卡片示例
        </seed-dialog>
        <seed-dialog
          v-model="dlgFooter"
          title="缺省页脚"
          width="420px"
          show-footer
          @confirm="dlgFooter = false"
        >
          确定后由业务关闭
        </seed-dialog>`

const autoCode_Others_11_placement = `<seed-button size="small" @click="drawerRight = true">右侧抽屉</seed-button>
        <seed-button size="small" @click="drawerBottom = true">底部抽屉</seed-button>
        <seed-drawer v-model="drawerRight" title="右侧示例" placement="right" size="320px">
          抽屉正文区域
        </seed-drawer>
        <seed-drawer v-model="drawerBottom" title="底部示例" placement="bottom" mask="blur">
          底滑面板示例
          <template #footer>
            <seed-button size="small" @click="drawerBottom = false">完成</seed-button>
          </template>
        </seed-drawer>`

const autoCode_Others_12_容器内滚动 = `<div ref="scrollBox" class="back-top-scroll">
          <p v-for="n in 12" :key="n">滚动内容行 {{ n }}</p>
          <seed-back-to-top :target="scrollBox" right="12px" inline />
        </div>`

const autoCode_Others_13_锚定弹出 = `<seed-button size="small" type="danger" @click="onDeleteClick">删除此项</seed-button>
        <seed-delete-confirm
          v-model="deleteConfirm"
          text="确认删除预览项？"
          :anchor="deleteAnchor"
          @confirm="deleteConfirm = false"
        />`

const autoCode_Others_14_目标非法 = `<div class="visit-notice-preview">
          <seed-visit-notice site-name="LocalOrator" target-url="not-a-url" />
        </div>`

const autoCode_Others_15_目标合法 = `<div class="visit-notice-preview">
          <seed-visit-notice
            site-name="LocalOrator"
            target-url="https://example.com"
            @continue="visitContinue = '已触发 continue（预览不跳转）'"
          />
        </div>
        <p v-if="visitContinue" class="preview-hint">{{ visitContinue }}</p>`

const autoCode_Others_16_全屏幕布 = `<seed-button size="small" @click="curtainDemo = true">展示 CoverCurtain</seed-button>
        <seed-cover-curtain
          v-if="curtainDemo"
          :cover="PREVIEW_DEMO_IMAGE"
          title="组件预览"
          slogan="点击进入"
          credit="LocalOrator"
          :sync-footer="false"
          @leave-end="onCurtainLeaveEnd"
        />`

const autoCode_Others_17_CaptchaDialog = `<seed-button size="small" @click="captchaDlg = true">打开验证弹窗</seed-button>
        <p v-if="captchaHint" class="preview-hint">{{ captchaHint }}</p>
        <seed-captcha-dialog
          v-model="captchaDlg"
          title="完成拼图验证"
          @success="captchaHint = '验证通过'"
          @close="captchaHint = ''"
        />`

const autoCode_Others_18_SlideCaptcha_内嵌 = `<div class="captcha-inline">
          <seed-slide-captcha
            :remote-wallpaper="false"
            @success="captchaHint = 'SlideCaptcha 验证通过'"
          />
        </div>`

const autoCode_Others_19_弹窗展示 = `<seed-button size="small" @click="qrOpen = true">显示二维码</seed-button>
        <seed-qr-overlay v-model="qrOpen" :src="PREVIEW_DEMO_IMAGE" tip="扫码关注（示例图）" />`

const autoCode_Others_20_图片地址 = `<seed-skill-item :icon="PREVIEW_DEMO_IMAGE" name="Vue" label="Vue" href="https://vuejs.org" />
        <seed-skill-item :icon="PREVIEW_DEMO_IMAGE" name="TypeScript" label="TS" />`

const autoCode_Others_21_SVG_插槽 = `<seed-skill-item name="自定义 SVG" label="SVG">
          <template #icon>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M12 3 4 8v8l8 5 8-5V8l-8-5Z" stroke-linejoin="round" />
              <path d="M12 12v9M12 12 4.5 7.5M12 12l7.5-4.5" stroke-linecap="round" />
            </svg>
          </template>
        </seed-skill-item>`

const autoCode_Others_22_键位高亮 = `<div class="keyboard-actions">
          <seed-button size="small" @click="togglePressed('KeyA')">A</seed-button>
          <seed-button size="small" @click="togglePressed('ShiftLeft')">Shift</seed-button>
          <seed-button size="small" @click="togglePressed('Enter')">Enter</seed-button>
          <seed-button size="small" type="secondary" @click="pressedCodes = []">清空</seed-button>
        </div>
        <seed-keyboard :pressed-codes="pressedCodes" />`

const autoCode_Others_23_skip = `<p class="preview-hint">下方组件 skip=true，无可视输出。</p>
        <seed-site-intro logo="OB" site-name="LocalOrator" slogan="开箱即用" :skip="true" />`

const autoCode_Others_24_播放开场 = `<seed-button size="small" :disabled="playIntro" @click="startSiteIntro">播放 SiteIntro</seed-button>
        <seed-site-intro
          v-if="playIntro"
          logo="OB"
          site-name="Preview"
          slogan="组件预览开场"
        />`

const autoCode_Others_25_尺寸与秒针 = `<seed-clock />
        <seed-clock size="140px" :show-second="false" />`

const autoCode_Others_26_AppearanceThemeDialog = `<seed-button size="small" @click="appearanceOpen = true">打开主题选择</seed-button>
        <seed-appearance-theme-dialog v-model="appearanceOpen" />`
</script>

<template>
  <div>
    <PreviewSection title="Divider-分割线" desc="分割线。支持水平/竖直方向，以及带文案的左/中/右排布。">
      <PreviewGroup label="水平与文案位置" desc="contentPosition：left / center / right；也可传 content 纯文本。"
        code-title="水平与文案位置"
        :code="autoCode_Others_0_水平与文案位置"
        :code-tags="['position', 'width', 'content-position']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 100%">
          <p>上一段</p>
          <seed-divider />
          <p>下一段</p>
          <seed-divider content-position="left">左文案</seed-divider>
          <seed-divider content-position="center">居中文案</seed-divider>
          <seed-divider content-position="right">右文案</seed-divider>
          <seed-divider content="纯文本 content" />
        </div>
      </PreviewGroup>
      <PreviewGroup label="竖直" desc="direction=&quot;vertical&quot;，常用于行内分隔。"
        code-title="竖直"
        :code="autoCode_Others_1_竖直"
        :code-tags="['direction', 'align', 'gap']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="display: flex; align-items: center; gap: 4px">
          链接
          <seed-divider direction="vertical" />
          操作
          <seed-divider direction="vertical" />
          更多
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Timeline-时间线"
      desc="时间线。默认「时间戳置顶」：时间在上，下方「标题 | 状态徽标」同行（与竖式 Steps 同构）。可选 side 将时间与标题左右排布。"
    >
      <PreviewGroup
        label="基础状态"
        desc="completed / active / pending。默认结构：时间置顶 → 标题 | 状态徽标。"
      
        code-title="基础状态"
        :code="autoCode_Others_2_基础状态"
        :code-tags="['title', 'width', 'status', 'active']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 360px">
          <seed-timeline
            :items="[
              { title: '下单', timestamp: '05-28 10:24', status: 'completed' },
              { title: '处理中', timestamp: '05-29 14:15', status: 'active' },
              { title: '发货', timestamp: '预计 05-30', status: 'pending' },
            ]"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="自定义节点"
        desc="同样为时间置顶结构；通过 #node-n 插槽替换节点内容，节点尺寸与默认一致（24px）。"
      
        code-title="自定义节点"
        :code="autoCode_Others_3_自定义节点"
        :code-tags="['title', 'width', 'status', 'active']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 360px">
          <seed-timeline
            :items="[
              {
                title: '设计评审',
                timestamp: '09:00',
                status: 'completed',
                color: 'var(--success)',
              },
              { title: '开发联调', timestamp: '14:00', status: 'active', color: 'var(--primary)' },
            ]"
          >
            <template #node-0>✓</template>
          </seed-timeline>
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="倒序 reverse"
        desc="自新到旧倒序；结构仍为时间置顶 → 标题 | 状态徽标。"
      
        code-title="倒序 reverse"
        :code="autoCode_Others_4_倒序_reverse"
        :code-tags="['title', 'width', 'status', 'active']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 360px">
          <seed-timeline
            reverse
            :items="[
              { title: '最新', timestamp: '今天', status: 'active', content: '倒序示例' },
              { title: '更早', timestamp: '昨天', status: 'completed' },
            ]"
          />
        </div>
      </PreviewGroup>
      <PreviewGroup
        label="时间戳侧旁"
        desc="timestampPosition=&quot;side&quot;：标题与时间左右排布，状态徽标仍在右侧。"
      
        code-title="时间戳侧旁"
        :code="autoCode_Others_5_时间戳侧旁"
        :code-tags="['title', 'position', 'width', 'status']"
        code-desc="属性来查看本示例写法。"
      >
        <div style="width: 360px">
          <seed-timeline
            timestamp-position="side"
            :items="[
              { title: '设计评审', timestamp: '09:00', status: 'completed' },
              { title: '开发联调', timestamp: '14:00', status: 'active' },
            ]"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Calendar-日历"
      desc="月历卡片。默认折叠，点击标题展开月网格；支持事件标记与底部摘要。艺术色接入外观（主题色描边 / notch / 今日高亮）。"
    >
      <PreviewGroup label="基础" desc="默认收起；点击标题展开月网格。"
        code-title="基础"
        :code="autoCode_Others_6_基础"
        :code-tags="['v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-calendar v-model="day" month="2026-10" :events="events" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Picture-图片"
      desc="图片展示。支持五种 object-fit、失败插槽、懒加载与点击预览。"
    >
      <PreviewGroup label="适应方式 fit" desc="cover / contain / fill / none / scale-down。"
        code-title="适应方式 fit"
        :code="autoCode_Others_7_适应方式_fit"
        :code-tags="['fit', 'preview', 'src', 'width']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="cover" width="100px" height="72px" preview />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="contain" width="100px" height="72px" />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="fill" width="100px" height="72px" />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="none" width="100px" height="72px" />
        <seed-picture :src="PREVIEW_DEMO_IMAGE" fit="scale-down" width="100px" height="72px" />
      </PreviewGroup>
      <PreviewGroup label="失败 / 懒加载" desc="error 插槽；lazy 进入视口再加载。"
        code-title="失败 / 懒加载"
        :code="autoCode_Others_8_失败_懒加载"
        :code-tags="['lazy', 'src', 'width', 'height']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-picture src="data:,invalid-image" width="100px" height="72px">
          <template #error>自定义失败</template>
        </seed-picture>
        <seed-picture :src="PREVIEW_DEMO_IMAGE" lazy width="100px" height="72px" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Dialog-对话框"
      desc="对话框。遮罩 dim / blur；卡片可 glass；缺省页脚 show-footer；正文区默认四边 16px 内边距。"
    >
      <PreviewGroup label="遮罩 mask" desc="dim / blur。"
        code-title="遮罩 mask"
        :code="autoCode_Others_9_遮罩_mask"
        :code-tags="['size', 'v-model', 'mask', 'title']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="dlg = true">dim 遮罩</seed-button>
        <seed-button size="small" @click="dlgBlur = true">blur 遮罩</seed-button>
        <seed-dialog v-model="dlg" title="示例弹窗" width="420px" mask="dim">弹窗内容区域</seed-dialog>
        <seed-dialog v-model="dlgBlur" title="模糊遮罩" width="420px" mask="blur" :show-close="true">
          blur 遮罩示例
        </seed-dialog>
      </PreviewGroup>
      <PreviewGroup label="玻璃与页脚" desc="glass 毛玻璃卡片；show-footer 缺省取消 / 确定。"
        code-title="玻璃与页脚"
        :code="autoCode_Others_10_玻璃与页脚"
        :code-tags="['size', 'v-model', 'mask', 'glass']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="dlgGlass = true">glass</seed-button>
        <seed-button size="small" @click="dlgFooter = true">show-footer</seed-button>
        <seed-dialog v-model="dlgGlass" title="毛玻璃弹窗" width="420px" glass mask="blur">
          glass 卡片示例
        </seed-dialog>
        <seed-dialog
          v-model="dlgFooter"
          title="缺省页脚"
          width="420px"
          show-footer
          @confirm="dlgFooter = false"
        >
          确定后由业务关闭
        </seed-dialog>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Drawer-抽屉"
      desc="侧滑 / 底滑抽屉。placement 四向；遮罩 dim / blur；v-model 控制显隐，可选 footer 插槽。"
    >
      <PreviewGroup label="placement" desc="right（默认）/ bottom 等。"
        code-title="placement"
        :code="autoCode_Others_11_placement"
        :code-tags="['size', 'placement', 'v-model', 'mask']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="drawerRight = true">右侧抽屉</seed-button>
        <seed-button size="small" @click="drawerBottom = true">底部抽屉</seed-button>
        <seed-drawer v-model="drawerRight" title="右侧示例" placement="right" size="320px">
          抽屉正文区域
        </seed-drawer>
        <seed-drawer v-model="drawerBottom" title="底部示例" placement="bottom" mask="blur">
          底滑面板示例
          <template #footer>
            <seed-button size="small" @click="drawerBottom = false">完成</seed-button>
          </template>
        </seed-drawer>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="BackToTop-回到顶部"
      desc="滚动超过 300px 显示返回顶部钮；target 传入滚动容器时监听容器内滚动；inline 锚定在容器内右下角。"
    >
      <PreviewGroup label="容器内滚动" desc="inline 锚定容器内右下角；悬停切换「置顶」文案。"
        code-title="容器内滚动"
        :code="autoCode_Others_12_容器内滚动"
        :code-tags="['demo']"
        code-desc="属性来查看本示例写法。"
      >
        <div ref="scrollBox" class="back-top-scroll">
          <p v-for="n in 12" :key="n">滚动内容行 {{ n }}</p>
          <seed-back-to-top :target="scrollBox" right="12px" inline />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="DeleteConfirm-删除确认"
      desc="锚定在触发元素附近的二次删除确认；v-model + anchor（HTMLElement）。"
    >
      <PreviewGroup label="锚定弹出" desc="confirm / cancel 后自动关闭。"
        code-title="锚定弹出"
        :code="autoCode_Others_13_锚定弹出"
        :code-tags="['type', 'size', 'v-model', 'text']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" type="danger" @click="onDeleteClick">删除此项</seed-button>
        <seed-delete-confirm
          v-model="deleteConfirm"
          text="确认删除预览项？"
          :anchor="deleteAnchor"
          @confirm="deleteConfirm = false"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="VisitNotice-访问须知"
      desc="外链前置整页提示：targetUrl（仅 http(s)）+ siteName；合法链接触发 3s 自动访问倒计时，emit continue。"
    >
      <PreviewGroup label="目标非法" desc="按钮禁用，不计时。"
        code-title="目标非法"
        :code="autoCode_Others_14_目标非法"
        :code-tags="['preview']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="visit-notice-preview">
          <seed-visit-notice site-name="LocalOrator" target-url="not-a-url" />
        </div>
      </PreviewGroup>
      <PreviewGroup label="目标合法" desc="点击继续或倒计时结束 emit continue（预览不跳转）。"
        code-title="目标合法"
        :code="autoCode_Others_15_目标合法"
        :code-tags="['preview']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="visit-notice-preview">
          <seed-visit-notice
            site-name="LocalOrator"
            target-url="https://example.com"
            @continue="visitContinue = '已触发 continue（预览不跳转）'"
          />
        </div>
        <p v-if="visitContinue" class="preview-hint">{{ visitContinue }}</p>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="CoverCurtain-封面帘"
      desc="开幕幕布：cover 壁纸、title / slogan、点击进入拉开；预览请 syncFooter=false 避免联动页脚。"
    >
      <PreviewGroup label="全屏幕布" desc="点击「进入」拉开动画后自动结束演示。"
        code-title="全屏幕布"
        :code="autoCode_Others_16_全屏幕布"
        :code-tags="['size', 'title']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="curtainDemo = true">展示 CoverCurtain</seed-button>
        <seed-cover-curtain
          v-if="curtainDemo"
          :cover="PREVIEW_DEMO_IMAGE"
          title="组件预览"
          slogan="点击进入"
          credit="LocalOrator"
          :sync-footer="false"
          @leave-end="onCurtainLeaveEnd"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="SlideCaptcha-滑动验证码"
      desc="滑块拼图人机校验；CaptchaDialog 为弹窗封装，SlideCaptcha 可内嵌。remoteWallpaper=false 仅用程序化底图（轻量）。"
    >
      <PreviewGroup label="CaptchaDialog" desc="v-model + success / close。"
        code-title="CaptchaDialog"
        :code="autoCode_Others_17_CaptchaDialog"
        :code-tags="['size', 'v-model', 'preview', 'title']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="captchaDlg = true">打开验证弹窗</seed-button>
        <p v-if="captchaHint" class="preview-hint">{{ captchaHint }}</p>
        <seed-captcha-dialog
          v-model="captchaDlg"
          title="完成拼图验证"
          @success="captchaHint = '验证通过'"
          @close="captchaHint = ''"
        />
      </PreviewGroup>
      <PreviewGroup label="SlideCaptcha 内嵌" desc="remote-wallpaper=false 离线底图。"
        code-title="SlideCaptcha 内嵌"
        :code="autoCode_Others_18_SlideCaptcha_内嵌"
        :code-tags="['text']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="captcha-inline">
          <seed-slide-captcha
            :remote-wallpaper="false"
            @success="captchaHint = 'SlideCaptcha 验证通过'"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="QrOverlay-二维码浮层" desc="二维码浮层；v-model 控制显隐，src / tip 由业务传入。">
      <PreviewGroup label="弹窗展示" desc="Esc / 遮罩 / 关闭按钮可关。"
        code-title="弹窗展示"
        :code="autoCode_Others_19_弹窗展示"
        :code-tags="['size', 'v-model', 'src']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="qrOpen = true">显示二维码</seed-button>
        <seed-qr-overlay v-model="qrOpen" :src="PREVIEW_DEMO_IMAGE" tip="扫码关注（示例图）" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="SkillItem-技能项"
      desc="技能 / 工具图标块。icon 支持阿里 iconfont 类名与 jpeg/png/webp/svg 地址；#icon 插槽传内联 SVG。"
    >
      <PreviewGroup label="图片地址" desc="jpeg / png / webp 等；show-tip 悬浮展示 name。"
        code-title="图片地址"
        :code="autoCode_Others_20_图片地址"
        :code-tags="['demo']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-skill-item :icon="PREVIEW_DEMO_IMAGE" name="Vue" label="Vue" href="https://vuejs.org" />
        <seed-skill-item :icon="PREVIEW_DEMO_IMAGE" name="TypeScript" label="TS" />
      </PreviewGroup>
      <PreviewGroup label="SVG 插槽" desc="#icon 优先于 icon prop。"
        code-title="SVG 插槽"
        :code="autoCode_Others_21_SVG_插槽"
        :code-tags="['round', 'width']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-skill-item name="自定义 SVG" label="SVG">
          <template #icon>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M12 3 4 8v8l8 5 8-5V8l-8-5Z" stroke-linejoin="round" />
              <path d="M12 12v9M12 12 4.5 7.5M12 12l7.5-4.5" stroke-linecap="round" />
            </svg>
          </template>
        </seed-skill-item>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Keyboard-键盘"
      desc="Mac 键盘装饰；pressedCodes 传入 KeyboardEvent.code 列表高亮对应键帽。"
    >
      <PreviewGroup label="键位高亮" desc="点击下方键名切换 pressedCodes。"
        code-title="键位高亮"
        :code="autoCode_Others_22_键位高亮"
        :code-tags="['type', 'size']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="keyboard-actions">
          <seed-button size="small" @click="togglePressed('KeyA')">A</seed-button>
          <seed-button size="small" @click="togglePressed('ShiftLeft')">Shift</seed-button>
          <seed-button size="small" @click="togglePressed('Enter')">Enter</seed-button>
          <seed-button size="small" type="secondary" @click="pressedCodes = []">清空</seed-button>
        </div>
        <seed-keyboard :pressed-codes="pressedCodes" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="SiteIntro-站点介绍"
      desc="站点开场全屏动画（logo / siteName / slogan）；skip 或 skipRouteNames 可跳过。约 3.6s 自动结束。"
    >
      <PreviewGroup label="skip" desc="skip=true 时不渲染（生产挂 App 根）。"
        code-title="skip"
        :code="autoCode_Others_23_skip"
        :code-tags="['preview']"
        code-desc="属性来查看本示例写法。"
      >
        <p class="preview-hint">下方组件 skip=true，无可视输出。</p>
        <seed-site-intro logo="OB" site-name="LocalOrator" slogan="开箱即用" :skip="true" />
      </PreviewGroup>
      <PreviewGroup label="播放开场" desc="将全屏遮罩约 3.6s，请勿重复点击。"
        code-title="播放开场"
        :code="autoCode_Others_24_播放开场"
        :code-tags="['size', 'disabled', 'preview']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" :disabled="playIntro" @click="startSiteIntro">播放 SiteIntro</seed-button>
        <seed-site-intro
          v-if="playIntro"
          logo="OB"
          site-name="Preview"
          slogan="组件预览开场"
        />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="Clock-时钟" desc="拟物钟表；size 控制宽度，showSecond 控制秒针。">
      <PreviewGroup label="尺寸与秒针" desc="默认 200px，实时走针。"
        code-title="尺寸与秒针"
        :code="autoCode_Others_25_尺寸与秒针"
        :code-tags="['size']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-clock />
        <seed-clock size="140px" :show-second="false" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="Appearances-外观"
      desc="主题外观模块（Others/Appearances）：appearance.ts 主题清单 + useAppearance 持久化；AppearanceThemeDialog 为全局主题选择弹窗（右上角径向放大切换动效）。"
    >
      <PreviewGroup label="AppearanceThemeDialog" desc="v-model 打开；读写当前外观 mode。"
        code-title="AppearanceThemeDialog"
        :code="autoCode_Others_26_AppearanceThemeDialog"
        :code-tags="['size', 'v-model']"
        code-desc="属性来查看本示例写法。"
      >
        <seed-button size="small" @click="appearanceOpen = true">打开主题选择</seed-button>
        <seed-appearance-theme-dialog v-model="appearanceOpen" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="SplitPane-分栏拖拽"
      desc="左右两栏 + 居中把手列：拖动调整左栏宽度（双向最小宽约束），双击恢复均分；锁定后把手隐藏；storage-key 持久化，pane-resize 回抛右栏实时宽度。"
    >
      <PreviewGroup label="分栏拖拽" desc="拖动把手调整左栏宽度（双向最小宽约束），双击恢复均分；锁定后把手隐藏。pane-resize 回抛右栏实时宽度。"
        code-title="SplitPane · 分栏拖拽"
        :code="autoCode_Others_27_SplitPane"
        :code-tags="['storage-key', 'v-model:locked']"
        code-desc="storage-key 传入时左栏宽度与锁定态组件内持久化。"
      >
        <div class="split-pane-demo">
          <SplitPane
            v-model:locked="splitLocked"
            storage-key=""
            :min-a="200"
            :min-b="220"
            @pane-resize="(w: number) => (splitPreviewWidth = w)"
          >
            <template #a>
              <div class="split-pane-demo__pane">
                <span class="split-pane-demo__card">左栏容器（拖动中间把手调整宽度）</span>
              </div>
            </template>
            <template #b>
              <div class="split-pane-demo__pane">
                <span class="split-pane-demo__card">右栏容器{{ splitPreviewWidth ? ` · 宽 ${Math.round(splitPreviewWidth)}px` : '' }}</span>
              </div>
            </template>
          </SplitPane>
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ZoomSlider-缩放滑杆"
      desc="缩放滑杆。「缩小 − / 滑杆 / 放大 +」三段一体：± 按钮按 step 步进（到边界自动禁用），拖动滑杆连续调节；适用于图片缩放 / 画布比例 / 视图调节。"
    >
      <PreviewGroup label="基础缩放" desc="v-model 数值绑定；min / max / step 控制范围与步长，show-value + unit 展示当前值。"
        code-title="ZoomSlider · 缩放滑杆"
        :code="autoCode_Others_28_ZoomSlider"
        :code-tags="['v-model', 'min', 'max', 'step']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="zoom-slider-demo">
          <ZoomSlider v-model="zoomScale" :min="25" :max="200" :step="5" show-value unit="%" />
        </div>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style scoped>
/* 分栏拖拽演示：限定高度模拟视口；根容器撑满（行 1fr 随之充满） */
.split-pane-demo {
  height: 260px;
  border-radius: var(--radius-md);
  border: var(--solid);
  overflow: hidden;

  :deep(.senro-split-pane) {
    height: 100%;
  }
}

.split-pane-demo__pane {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: var(--size-12, 12px);
  box-sizing: border-box;
}

/* 左右演示容器：内容卡片形态 */
.split-pane-demo__card {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: var(--size-12, 12px);
  border: var(--border-1, 1px) solid var(--border);
  border-radius: var(--radius-md, 8px);
  background: var(--surface);
  color: var(--secondary-text);
  font-size: var(--fs-12, 12px);
  text-align: center;
  box-sizing: border-box;
}

.back-top-scroll {
  position: relative;
  width: 100%;
  max-width: 360px;
  height: 200px;
  overflow: auto;
  padding: 12px;
  border-radius: 8px;
  background: var(--surface-muted);
  line-height: 1.8;
}

.visit-notice-preview {
  width: 100%;
  max-width: 480px;
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid var(--separator);
}

.visit-notice-preview :deep(.visit-notice) {
  min-height: auto;
  padding: var(--size-24) var(--size-16);
}

.preview-hint {
  margin: 8px 0 0;
  font-size: var(--fs-13);
  color: var(--secondary-text);
}

.captcha-inline {
  width: 100%;
  max-width: 360px;
}

.keyboard-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.zoom-slider-demo {
  width: 100%;
  max-width: 420px;
}
</style>
