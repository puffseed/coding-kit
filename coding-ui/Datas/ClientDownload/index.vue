<!--
  业务说明：coding-ui · 数据展示【ClientDownload】客户端下载卡片
  - 卡片：居中圆形图标 + 平台标题 + 版本行 + 系统要求行 + 通栏下载按钮（参考客户端下载业务版式）
  - current 传入命中的 item.key：卡片主色描边 + 右上角「当前系统」绶带 + 主按钮实色；其余卡片朴素按钮
  - 图标：item.icon 图片地址优先，其次 #icon 作用域插槽，缺省取标题首字符占位
  - 下载：@download 派发单项由业务接管；item.href 存在时组件同时经隐藏锚点触发直链
  - 布局：默认 auto-fit 自适应列数；columns 可锁定列数；不自带外边距

  ========== 使用示例 ==========
  <SeedClientDownload :items="items" current="windows" @download="onDownload" />
  <SeedClientDownload :items="items" :columns="3">
    <template #icon="{ item }">…</template>
  </SeedClientDownload>
-->
<script setup lang="ts">
import SeedButton from '../../Basics/Button/index.vue'
import SeedCornerMark from '../CornerMark/index.vue'
import type { ClientDownloadItem } from './types'

defineOptions({ name: 'SeedClientDownload' })

const props = withDefaults(
  defineProps<{
    /** 下载卡单项集合 */
    items: ClientDownloadItem[]
    /** 「当前系统」单项的 key（主色描边 + 绶带 + 实色按钮） */
    current?: string
    /** 锁定列数；缺省 auto-fit 自适应（≥240px 换行） */
    columns?: number
  }>(),
  {
    current: '',
    columns: 0,
  },
)

/** 点击下载按钮（item.href 存在时组件已同步触发直链） */
const emit = defineEmits(['download'])

function isPrimary(item: ClientDownloadItem): boolean {
  return !!props.current && item.key === props.current
}

function buttonLabel(item: ClientDownloadItem): string {
  return item.buttonLabel || `下载 ${item.title} 版`
}

function fallbackChar(item: ClientDownloadItem): string {
  return item.title.charAt(0).toUpperCase()
}

function handleDownload(item: ClientDownloadItem) {
  if (item.disabled || item.loading) return
  emit('download', item)
  if (item.href) {
    const a = document.createElement('a')
    a.href = item.href
    a.rel = 'noopener noreferrer'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
}
</script>

<template>
  <div
    class="senro-client-download"
    :style="columns > 0 ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : {}"
  >
    <article
      v-for="item in items"
      :key="item.key"
      class="senro-client-download__card"
      :class="{ 'senro-client-download__card--current': isPrimary(item) }"
    >
      <SeedCornerMark
        v-if="isPrimary(item)"
        type="ribbon"
        text="当前系统"
        color="var(--primary)"
        class="senro-client-download__mark"
      />

      <div class="senro-client-download__icon-wrap" aria-hidden="true">
        <span class="senro-client-download__icon">
          <img v-if="item.icon" class="senro-client-download__icon-img" :src="item.icon" alt="" />
          <slot v-else name="icon" :item="item">
            <!-- 内置操作系统品牌图标（monochrome 随文字色） -->
            <svg
              v-if="item.platform === 'windows'"
              class="senro-client-download__icon-svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M0 3.449 9.75 2.1v9.451H0Zm10.971-9.605L24 0v11.4H10.971ZM0 12.6h9.75v9.451L0 20.699Zm10.971-.09L24 12.9v11.1l-13.029-1.812Z" />
            </svg>
            <svg
              v-else-if="item.platform === 'mac'"
              class="senro-client-download__icon-svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
            </svg>
            <svg
              v-else-if="item.platform === 'linux'"
              class="senro-client-download__icon-svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              fill-rule="evenodd"
              aria-hidden="true"
            >
              <path d="M12 1.8c2.4 0 3.6 1.7 3.6 4 0 1.2-.2 2.2.3 3.4.8 1.9 2.4 3.6 2.9 5.6.4 1.8-.3 3.2-1.4 3.6-.6.2-1 .7-1.2 1.3-.3.9-1.1 1.8-2.6 1.8h-3.2c-1.5 0-2.3-.9-2.6-1.8-.2-.6-.6-1.1-1.2-1.3-1.1-.4-1.8-1.8-1.4-3.6.5-2 2.1-3.7 2.9-5.6.5-1.2.3-2.2.3-3.4 0-2.3 1.2-4 3.6-4Zm0 5.4c1.9 0 2.9 1.3 2.9 3.1 0 1.7-.8 2.9-.8 4.6 0 .9-.7 1.6-2.1 1.6s-2.1-.7-2.1-1.6c0-1.7-.8-2.9-.8-4.6 0-1.8 1-3.1 2.9-3.1Zm-1.5-3a.72.72 0 1 0 0 1.44.72.72 0 0 0 0-1.44Zm3 0a.72.72 0 1 0 0 1.44.72.72 0 0 0 0-1.44Z" />
            </svg>
            <template v-else>{{ fallbackChar(item) }}</template>
          </slot>
        </span>
      </div>

      <h3 class="senro-client-download__title">{{ item.title }}</h3>
      <p v-if="item.version" class="senro-client-download__version">{{ item.version }}</p>

      <p v-if="item.requirements?.length" class="senro-client-download__req">
        <span v-for="(line, i) in item.requirements" :key="i" class="senro-client-download__req-line">
          <template v-if="i === 0">{{ line }}</template>
          <template v-else>· {{ line }}</template>
        </span>
      </p>

      <div class="senro-client-download__cta">
        <SeedButton
          block
          size="large"
          :type="isPrimary(item) ? 'primary' : 'secondary'"
          :variant="isPrimary(item) ? 'pearl' : 'plain'"
          :disabled="item.disabled"
          :loading="item.loading"
          @click="handleDownload(item)"
        >
          {{ buttonLabel(item) }}
        </SeedButton>
      </div>
    </article>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
