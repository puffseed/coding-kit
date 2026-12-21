/**
 * 业务说明：帮助文档配图 URL 解析
 * - 图片放在 src/docs/images/<分类>/ 下，构建期经 Vite import.meta.glob 打包
 * - md 中写法：![说明](images/api_key/01-register.png)（相对 src/docs/）
 * - 文件尚未放入时 resolveDocImage 返回 undefined，渲染器展示「配图待补充」占位
 */

const DOC_IMAGE_MODULES = import.meta.glob('./images/**/*.{png,jpg,jpeg,webp,gif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

/** 将 md 中的相对配图路径解析为构建后的静态资源 URL */
export function resolveDocImage(src: string): string | undefined {
  const normalized = src.trim().replace(/^\.\//, '')
  if (!normalized.startsWith('images/')) return undefined
  return DOC_IMAGE_MODULES[`./${normalized}`]
}
