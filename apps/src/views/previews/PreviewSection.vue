<!--
  业务说明：组件预览分区块（二级标题 + 说明 + 示例槽；id 供本页目录锚点）
  - 标题约定：组件名-中文名（如 Button-按钮），文案原样保留
  - 标题形态：精美套件 exquisite · 二级 · 居左
  - 锚点 id 取「-」前英文名，保证链接稳定
-->
<script setup lang="ts">
import { computed, inject, provide, ref, type Ref } from 'vue'
import { slugifyHeading } from '@/utils/markdown'
import SectionTitle from '@coding-ui/Basics/SectionTitle/index.vue'
import Table from '@coding-ui/Datas/Table/index.vue'
import type { ComponentApiAttribute, ComponentApiEvent } from '@/docs/componentApi'

const props = defineProps<{
  /** 标题：组件名-中文名（如 Button-按钮） */
  title: string
  /** 组件说明（提示条） */
  desc?: string
}>()

/** 当前选中分节 id（空 = 全部展示）；ComponentPreview 经 provide 下发 */
const activeSection = inject<Ref<string>>('cp-active-section', ref(''))

/** 锚点：取「-」前英文段 */
const sectionId = computed(() => {
  const base = props.title.split('-')[0]?.trim() || props.title
  return slugifyHeading(base) || 'section'
})

/** Element 风格分节过滤：选中分节时仅渲染对应区块 */
const visible = computed(() => !activeSection.value || activeSection.value === sectionId.value)

/** 向组内下发分节锚点 id（PreviewGroup 组装组级锚点用） */
provide('cp-section-id', sectionId)

/* ===== 组件 API 参数表（json 数据源；无数据的分节不渲染） ===== */

const apiMap = inject<Ref<Record<string, { title?: string; attributes?: ComponentApiAttribute[]; events?: ComponentApiEvent[] }> | undefined>>(
  'cp-api-map',
  ref(undefined),
)

const apiEntry = computed(() => apiMap.value?.[sectionId.value])

/** 空占位符展示为双连字符「--」 */
function withDashPlaceholder(value: unknown): string {
  return value === '—' ? '--' : String(value ?? '')
}

/** 参数类型 → 标签语义色档位（number / boolean / string / slot / func / mixed） */
function typeKind(type: string): string {
  const t = type.toLowerCase()
  if (t.includes('boolean')) return 'bool'
  if (t.includes('number')) return 'num'
  if (t.includes('slot')) return 'slot'
  if (t.includes('=>') || t.includes('function') || t.includes('callback')) return 'func'
  if (t.includes('string')) return 'str'
  return 'mixed'
}

const attributesRows = computed(() =>
  (apiEntry.value?.attributes || []).map((row) => ({
    name: withDashPlaceholder(row.name),
    desc: withDashPlaceholder(row.desc),
    type: withDashPlaceholder(row.type),
    options: withDashPlaceholder(row.options ?? '—'),
    default: withDashPlaceholder(row.default ?? '—'),
  })),
)

const eventsRows = computed(() =>
  (apiEntry.value?.events || []).map((row) => ({
    name: withDashPlaceholder(row.name),
    desc: withDashPlaceholder(row.desc),
    callback: withDashPlaceholder(row.callback ?? '—'),
  })),
)

/* 全列允许换行（长内容折行显示，避免横向滚动条） */
const attributeColumns = [
  { key: 'name', label: '参数', width: '130px', wrap: true },
  { key: 'desc', label: '说明', wrap: true },
  { key: 'type', label: '类型', width: '120px', wrap: true },
  { key: 'options', label: '可选值', wrap: true },
  { key: 'default', label: '默认值', width: '90px', wrap: true },
]

const eventColumns = [
  { key: 'name', label: '事件名称', width: '130px', wrap: true },
  { key: 'desc', label: '说明', wrap: true },
  { key: 'callback', label: '回调参数', wrap: true },
]
</script>

<template>
  <section v-show="visible" class="cp-section" :id="sectionId">
    <header class="cp-section__head">
      <!-- cp-section__title：本页目录抓取文案；内嵌二级 SectionTitle -->
      <div class="cp-section__title">
        <seed-section-title type="exquisite" :level="2" align="left" :title="title" :spacing="false" />
      </div>
      <p v-if="desc" class="cp-section__desc">{{ desc }}</p>
    </header>
    <div class="cp-section__body">
      <slot />
    </div>

    <!-- 组件 API 参数表（参数说明 / 事件；json 数据驱动；锚点供右侧本页目录联动） -->
    <div v-if="apiEntry" class="cp-section__api">
      <div v-if="attributesRows.length" :id="`${sectionId}--api-attributes`" class="cp-api-block">
        <h4 class="cp-section__api-title">参数说明</h4>
        <SeedTable :columns="attributeColumns" :data="attributesRows">
          <!-- 类型列：语义色标签（number=橙 · boolean=绿 · string=蓝 · slot=紫 · 函数=红；-- 空占位不渲染） -->
          <template #type="{ row }">
            <span v-if="row.type !== '--'" class="cp-api-type-tag" :class="`cp-api-type-tag--${typeKind(row.type)}`">{{ row.type }}</span>
            <span v-else>{{ row.type }}</span>
          </template>
        </SeedTable>
      </div>
      <div v-if="eventsRows.length" :id="`${sectionId}--api-events`" class="cp-api-block">
        <h4 class="cp-section__api-title">事件</h4>
        <SeedTable :columns="eventColumns" :data="eventsRows" />
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.cp-section {
  margin-bottom: var(--size-28, 28px);
  padding-bottom: var(--size-20, 20px);
  border-bottom: 1px solid var(--separator, var(--border));
  scroll-margin-top: 24px;

  &:last-child {
    margin-bottom: 0;
    padding-bottom: 0;
    border-bottom: 0;
  }

  &__head {
    margin-bottom: var(--size-4, 4px);
  }

  &__title {
    margin: 0 0 4px;
  }

  &__desc {
    margin: 10px 0 16px;
    padding: 12px 16px;
    border-radius: var(--radius-sm, 4px);
    border-left: 4px solid var(--primary, #409eff);
    background: var(--primary-bg, color-mix(in srgb, var(--primary, #409eff) 10%, transparent));
    font-size: var(--fs-13, 13px);
    line-height: var(--lh-22, 22px);
    color: var(--secondary-text, var(--muted, #5e6d82));
  }

  &__body {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: flex-start;
  }

  /* 组件 API 参数表区 */
  &__api {
    width: 100%;
    margin-top: var(--size-16, 16px);
    padding-top: var(--size-16, 16px);
    border-top: 1px dashed var(--separator, var(--border));

    /* 参数表自适应内容区：禁横向滚动，长内容折行 */
    :deep(.senro-table) {
      max-width: 100%;
      overflow-x: hidden;
    }

    :deep(.senro-table__inner) {
      table-layout: fixed;
    }

    :deep(.senro-table__inner th),
    :deep(.senro-table__inner td) {
      white-space: normal;
      overflow-wrap: anywhere;
      word-break: break-word;
      vertical-align: top;
    }
  }

  /* 参数说明 / 事件子块：锚点定位贴顶留 12px 余量 */
  .cp-api-block {
    scroll-margin-top: 12px;

    & + .cp-api-block {
      margin-top: var(--size-20, 20px);
    }
  }

  /* 参数类型标签：小号圆角 chip（按类型语义色分档），空占位 -- 不渲染 */
  .cp-api-type-tag {
    display: inline-block;
    padding: 0 var(--size-6, 6px);
    border-radius: var(--radius-sm, 6px);
    font-size: var(--fs-12, 12px);
    line-height: 20px;
    font-variant-numeric: tabular-nums;
    word-break: break-all;

    &--num {
      background: var(--warning-bg);
      color: var(--warning);
    }

    &--bool {
      background: var(--success-bg);
      color: var(--success);
    }

    &--str {
      background: var(--info-bg);
      color: var(--info);
    }

    &--slot {
      background: var(--primary-bg);
      color: var(--primary);
    }

    &--func {
      background: var(--error-bg);
      color: var(--error);
    }

    &--mixed {
      background: var(--fill);
      color: var(--secondary-text);
    }
  }

  &__api-title {
    margin: 0 0 var(--size-8, 8px);
    color: var(--title);
    font-size: var(--fs-14, 14px);
    font-weight: bold;
    line-height: var(--lh-22, 22px);
  }
}
</style>
