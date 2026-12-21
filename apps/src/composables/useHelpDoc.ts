/**
 * 业务说明：文档选中态组合式函数（路由驱动：/doc?doc=<key>）
 * - ?doc= 直达解析；按文档键推断帮助 / 开发大区
 * - 须在组件 setup 上下文调用
 */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { renderMarkdown } from '@/utils/markdown'
import {
  HELP_CATEGORIES,
  HELP_DOC_INDEX,
  DEFAULT_HELP_DOC_KEY,
  defaultDocKeyForMode,
  resolveHelpMode,
  type HelpDocMeta,
  type HelpDocMode,
} from '@/docs'

/** 当前文档键（模块级单例） */
const currentDocKey = ref<string>(DEFAULT_HELP_DOC_KEY)

/** query 值 → 合法文档键（非法回默认） */
function normalizeDocKey(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_HELP_DOC_KEY
  let key = value
  try {
    key = decodeURIComponent(value)
  } catch {
    key = value
  }
  return HELP_DOC_INDEX.has(key) ? key : DEFAULT_HELP_DOC_KEY
}

/** 文档选中态组合式 */
export function useHelpDoc() {
  const route = useRoute()
  const router = useRouter()

  /* 路由 query 驱动选中态（含首次进入） */
  watch(
    () => route.query.doc,
    (value) => {
      currentDocKey.value = normalizeDocKey(value)
    },
    { immediate: true },
  )

  /** 选中文档：组件分类推组件路由页，其余推回文档路由页（无效键回默认） */
  function selectDoc(key: string) {
    const next = HELP_DOC_INDEX.has(key) ? key : DEFAULT_HELP_DOC_KEY
    currentDocKey.value = next
    if (next.startsWith('components/')) {
      const category = next.replace(/^components\//, '')
      void router.push(`/component/${encodeURIComponent(category)}`)
      return
    }
    void router.push({ path: '/doc', query: { doc: next } })
  }

  /** 切换帮助 / 开发大区（预留） */
  function setMode(next: HelpDocMode) {
    selectDoc(defaultDocKeyForMode(next))
  }

  const currentDoc = computed<HelpDocMeta | undefined>(() => HELP_DOC_INDEX.get(currentDocKey.value))
  const mode = computed<HelpDocMode>(() => resolveHelpMode(currentDocKey.value))

  const renderedContent = computed(() => {
    const doc = currentDoc.value
    if (!doc) return ''
    if ((doc.format || 'md') !== 'md') return ''
    /* 相对 .md / 目录链按当前文档键解析为站内 doc，与侧栏跳转一致 */
    return renderMarkdown(doc.content, {
      docKey: doc.key,
      isHelpDoc: (key) => HELP_DOC_INDEX.has(key),
    })
  })

  const docSiblings = computed<{ prev?: HelpDocMeta; next?: HelpDocMeta }>(() => {
    const category = HELP_CATEGORIES.find((item) => item.docs.some((doc) => doc.key === currentDocKey.value))
    if (!category) return {}
    const index = category.docs.findIndex((doc) => doc.key === currentDocKey.value)
    return {
      prev: index > 0 ? category.docs[index - 1] : undefined,
      next: index >= 0 && index < category.docs.length - 1 ? category.docs[index + 1] : undefined,
    }
  })

  return {
    currentDocKey,
    currentDoc,
    renderedContent,
    docSiblings,
    mode,
    selectDoc,
    setMode,
  }
}
