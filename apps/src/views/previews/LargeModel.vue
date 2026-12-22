<script setup lang="ts">
import { ref } from 'vue'
import AnswerLoading from '@coding-ui/LargeModel/AnswerLoading/index.vue'
import LikeUnlike from '@coding-ui/LargeModel/LikeUnlike/index.vue'
import HistoryRecords from '@coding-ui/LargeModel/HistoryRecords/index.vue'
import PromptBar from '@coding-ui/LargeModel/PromptBar/index.vue'
import ModelManager from '@coding-ui/LargeModel/ModelManager/index.vue'
import type { HistoryRecordItem } from '@coding-ui/LargeModel/HistoryRecords/types'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

/** LikeUnlike 示例：互斥反馈 */
const feedback = ref<'' | 'like' | 'unlike'>('')

/** HistoryRecords 示例：历史稿件清单 */
const historyCurrent = ref('a1')
const historyItems = ref<HistoryRecordItem[]>([
  { id: 'a1', title: '[公司名称]年度颁奖晚会主持稿', time: '2026-12-22 18:36', pinned: true },
  { id: 'a2', title: '[晚会名称]文艺晚会开场白', time: '2026-12-22 18:32' },
  { id: 'a3', title: '青春正好，欢迎你来到普菲森德', time: '2026-12-22 18:31' },
  { id: 'a4', title: '2026[公司名称]年会致辞稿件', time: '2026-12-22 17:58' },
])

function onHistoryLog(action: string, detail: unknown) {
  /* 演示占位：真实业务（删除确认 / 批量面板等）由调用方接管 */
  console.info('[HistoryRecords]', action, detail)
}

/** HistoryRecords 具名处理函数（示例代码与演示绑定一致） */
function onSelect(item: HistoryRecordItem) {
  historyCurrent.value = item.id
  onHistoryLog('select', item.id)
}

function onPin(item: HistoryRecordItem, pinned: boolean) {
  item.pinned = pinned
  onHistoryLog('pin', item.id)
}

function onRename(id: string, title: string) {
  const target = historyItems.value.find((x) => x.id === id)
  if (target) target.title = title
  onHistoryLog('rename', id)
}

function onRemove(item: HistoryRecordItem) {
  historyItems.value = historyItems.value.filter((x) => x.id !== item.id)
  onHistoryLog('remove', item.id)
}

function onBatchRemove(targets: HistoryRecordItem[]) {
  const ids = targets.map((x) => x.id)
  historyItems.value = historyItems.value.filter((x) => !ids.includes(x.id))
  onHistoryLog('batch-remove', ids)
}

/** PromptBar 示例 */
const promptValue = ref('')

function onSend() {
  onHistoryLog('send', promptValue.value)
}

function onAttach(files: File[]) {
  onHistoryLog('attach', files)
}

/** ModelManager 示例 */
const modelManagerVisible = ref(false)

function onOpenGuide() {
  onHistoryLog('open-guide', null)
}


const answerLoadingCode = `<seed-answer-loading />
<seed-answer-loading text="回答中" :size="16" />`

const likeUnlikeCode = `<seed-like-unlike v-model="feedback" />
<seed-like-unlike v-model="feedback" like-label="有帮助" unlike-label="没帮助" />`

const historyRecordsCode = `<seed-history-records
  :items="historyItems"
  :current="historyCurrent"
  @select="onSelect"
  @pin="onPin"
  @rename="onRename"
  @remove="onRemove"
  @batch-remove="onBatchRemove"
/>`

const promptBarCode = `<seed-prompt-bar
  v-model="promptValue"
  placeholder="输入你的问题…"
  @send="onSend"
  @attach="onAttach"
  @manage-key="modelManagerVisible = true"
/>`

const modelManagerCode = `<seed-button @click="modelManagerVisible = true">打开模型管理</seed-button>
<seed-model-manager v-model="modelManagerVisible" @open-guide="onOpenGuide" />`
</script>

<template>
  <div>
    <PreviewSection
      title="AnswerLoading-回答加载"
      desc="AI 回答加载指示：径向渐变光斑在文案上左右往返扫光；字色 / 光斑随主题联动。"
    >
      <PreviewGroup label="基础" desc="text 缺省「思考中」；size 控制字号。"
        code-title="AnswerLoading · 基础"
        :code="answerLoadingCode"
        :code-tags="['text', 'size']"
        code-desc="属性来自定义加载文案与字号。"
      >
        <seed-answer-loading />
        <seed-answer-loading text="回答中" :size="16" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="LikeUnlike-点赞点踩"
      desc="互斥单选反馈：like / unlike；选中主色高亮 + 轻量缩放动画。"
    >
      <PreviewGroup label="基础" desc="v-model 绑定取值（空串为未选）；文案可覆盖。"
        code-title="LikeUnlike · 基础"
        :code="likeUnlikeCode"
        :code-tags="['v-model']"
        code-desc="属性来自定义反馈文案。"
      >
        <seed-like-unlike v-model="feedback" />
        <seed-like-unlike v-model="feedback" like-label="有帮助" unlike-label="没帮助" />
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="HistoryRecords-历史记录"
      desc="历史记录卡片：标题省略号截断 + 置顶图钉角标 + 时间行；current 命中项高亮描边；「···」圆钮悬停浮现并弹出菜单（置顶 / 重命名 / 删除二次确认 / 批量操作内置），重命名就地编辑。"
    >
      <PreviewGroup label="基础 · 当前项 · 菜单" desc="「···」圆钮仅悬停卡片浮现；悬停圆钮弹出菜单，删除经菜单内二次确认；批量操作组件内置（复选 + 操作条 + 删除二次确认）。"
        code-title="HistoryRecords · 基础"
        :code="historyRecordsCode"
        :code-tags="['items', 'current']"
        code-desc="属性来定义历史清单与当前项；点击「···」体验菜单。"
      >
        <div class="history-demo">
          <seed-history-records
            :items="historyItems"
            :current="historyCurrent"
            @select="onSelect"
            @pin="onPin"
            @rename="onRename"
            @remove="onRemove"
            @batch-remove="onBatchRemove"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="PromptBar-问答输入框"
      desc="AI 提问输入条：自动增高多行输入 + 模型徽章 / 联网搜索 / 附件 / 发送；Enter 发送、Shift+Enter 换行。"
    >
      <PreviewGroup label="基础" desc="v-model 绑定输入；模型徽章走宿主能力（本仓为垫片演示）。"
        code-title="PromptBar · 基础"
        :code="promptBarCode"
        :code-tags="['v-model', 'placeholder']"
        code-desc="属性来自定义输入条。"
      >
        <div class="prompt-bar-demo">
          <seed-prompt-bar
            v-model="promptValue"
            placeholder="输入你的问题…"
            @send="onSend"
            @attach="onAttach"
            @manage-key="modelManagerVisible = true"
          />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection
      title="ModelManager-模型管理"
      desc="模型管理弹窗：API Key 页（密钥增删清 / 连接测试）+ 桌面端本机离线模型页签（宿主 #offline 插槽注入）。"
    >
      <PreviewGroup label="独立弹窗" desc="v-model 显隐；open-guide 事件交由宿主处理。"
        code-title="ModelManager · 独立弹窗"
        :code="modelManagerCode"
        :code-tags="['v-model']"
        code-desc="属性来控制弹窗显隐。"
      >
        <seed-button @click="modelManagerVisible = true">打开模型管理</seed-button>
        <seed-model-manager v-model="modelManagerVisible" @open-guide="onOpenGuide" />
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style scoped>
.history-demo {
  width: 220px;
  padding: var(--size-12);
  border-radius: var(--radius-md);
  background: var(--surface);
  border: var(--solid);
}

.prompt-bar-demo {
  width: 100%;
  max-width: 640px;
}
</style>
