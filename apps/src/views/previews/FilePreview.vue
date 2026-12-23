<script setup lang="ts">
import FilePre from '@coding-ui/FilePreview/FilePre/index.vue'
import MediaPre from '@coding-ui/FilePreview/MediaPre/index.vue'
import FontPre from '@coding-ui/FilePreview/FontPre/index.vue'
import TextPre from '@coding-ui/FilePreview/TextPre/index.vue'
import MarkdownPre from '@coding-ui/FilePreview/MarkdownPre/index.vue'
import HtmlPre from '@coding-ui/FilePreview/HtmlPre/index.vue'
import WordPre from '@coding-ui/FilePreview/WordPre/index.vue'
import AudioPlayer from '@coding-ui/Datas/AudioPlayer/index.vue'
import VideoPlayer from '@coding-ui/Datas/VideoPlayer/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

/* 文件预览演示资源：本地 public 同源托管（同源无 CORS 限制，fetch / FontFace / iframe 全部可用）；
   Office（docx / pptx）走 Office Online 服务端拉取，须保留公网 COS 地址 */
const COS_BASE = 'https://zblogphp-serverless-code-ap-beijing-1304983928.cos.ap-beijing.myqcloud.com/file-preview'
const DEMO_PDF = '/file-preview/论语节选.pdf'
const DEMO_FONT = '/file-preview/楷体_GB2312.ttf'
const DEMO_HTML = '/file-preview/端午节习俗.html'
const DEMO_MD = '/file-preview/二十四节气.md'
const DEMO_AUDIO = '/file-preview/旗帜上的中国.mp3'
const DEMO_VIDEO = '/file-preview/非遗剪纸技艺视频介绍.mp4'
const DEMO_TXT = '/file-preview/唐诗精选.txt'
const DEMO_IMAGE = '/file-preview/水墨山水图.png'
const DEMO_DOCX = `${COS_BASE}/%E4%BC%A0%E7%BB%9F%E8%8A%82%E6%97%A5%E4%BB%8B%E7%BB%8D.docx`
const DEMO_PPTX = `${COS_BASE}/%E6%B1%89%E6%9C%8D-%E5%8D%8E%E5%A4%8F%E8%A1%A3%E5%86%A0.pptx`

const filePrePdfCode = `<seed-file-pre src="${DEMO_PDF}" title="论语节选" />`
const imagePreCode = `<seed-file-pre src="${DEMO_IMAGE}" title="图片预览" />`
const mediaAudioCode = `<seed-audio-player src="${DEMO_AUDIO}" />`
const mediaVideoCode = `<seed-video-player
  src="${DEMO_VIDEO}"
  title="非遗剪纸技艺介绍"
  download-name="非遗剪纸技艺介绍"
  height="420px"
/>`
const fontPreCode = `<seed-font-pre src="${DEMO_FONT}" title="楷体 GB2312" />`
const textPreCode = `<seed-text-pre src="${DEMO_TXT}" title="唐诗精选" />`
const markdownPreCode = `<seed-markdown-pre src="${DEMO_MD}" title="二十四节气" />`
const htmlPreCode = `<seed-html-pre src="${DEMO_HTML}" title="端午节习俗" />`
const wordDocxCode = `<seed-word-pre src="${DEMO_DOCX}" title="传统节日介绍" />`
const wordPptxCode = `<seed-word-pre src="${DEMO_PPTX}" title="汉服-华夏衣冠" />`
</script>

<template>
  <div>
    <PreviewSection
      title="FilePre-文件预览"
      desc="统一文件预览入口：按扩展名自动分发 PDF / Office / 图片 / 音视频 / 字体 / 文本 / Markdown / HTML；公网附件需可访问的 HTTPS 地址。"
    >
      <PreviewGroup
        label="统一入口 · PDF"
        desc="src 按扩展名自动识别并分发对应预览器（此处命中内嵌 PDF 预览）。"
        code-title="FilePre · 统一入口"
        :code="filePrePdfCode"
        :code-tags="['src']"
        code-desc="公网附件传入可访问的 HTTPS 地址即挂载真实预览。"
      >
        <div class="file-pre-demo">
          <FilePre :src="DEMO_PDF" title="论语节选" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="ImagePre-图片预览" desc="全屏灯箱：上下张 / 比例裁剪 / 旋转 / 缩放 / 导出下载。">
      <PreviewGroup label="图片预览" desc="点击大图预览；预览器内多图切换、旋转、缩放。"
        code-title="ImagePre · 图片预览" :code="imagePreCode" :code-tags="['src']" code-desc="公网图片地址。"
      >
        <div class="file-pre-demo">
          <FilePre :src="DEMO_IMAGE" title="图片预览" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="MediaPre-音视频预览" desc="音频走 AudioPlayer 音频播放器（播放 / 暂停 + 波形条 + 已播时长）；视频走 VideoPlayer 视频播放器（播放 / 暂停、快进、快退、封面、进度跳转、静音、下载）。">
      <PreviewGroup label="音频预览（AudioPlayer）" desc="紧凑音频播放器：播放 / 暂停 + 波形条 + 已播时长。"
        code-title="AudioPlayer · 音频" :code="mediaAudioCode" :code-tags="['src']" code-desc="本地演示音频地址（同源）。"
      >
        <div class="file-pre-demo file-pre-demo--auto">
          <AudioPlayer :src="DEMO_AUDIO" aria-label="旗帜上的中国" />
        </div>
      </PreviewGroup>
      <PreviewGroup label="视频预览（VideoPlayer）" desc="自绘控制条：播放 / 暂停、快进（+10s）、快退（−10s）、进度条跳转、封面（缺省取首帧）、静音与下载。"
        code-title="VideoPlayer · 视频" :code="mediaVideoCode" :code-tags="['src', 'poster', 'download']" code-desc="本地演示视频地址（同源）；封面可经 poster 传入，缺省取视频首帧。"
      >
        <div class="file-pre-demo file-pre-demo--auto">
          <VideoPlayer :src="DEMO_VIDEO" title="非遗剪纸技艺介绍" download-name="非遗剪纸技艺介绍" height="auto" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="FontPre-字体预览" desc="FontFace 加载字体并渲染中英文 pangram 样张（可用 sampleLines 注入品牌样张）；失败缺省。">
      <PreviewGroup label="字体预览" desc="楷体 GB2312 在线加载渲染。"
        code-title="FontPre · 字体" :code="fontPreCode" :code-tags="['src']" code-desc="公网字体文件地址。"
      >
        <div class="file-pre-demo">
          <FontPre :src="DEMO_FONT" title="楷体 GB2312" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="TextPre-文本预览" desc="txt / csv / rtf 等宽换行展示（上限 2MB）。">
      <PreviewGroup label="文本预览" desc="txt 文本等宽换行渲染。"
        code-title="TextPre · 文本" :code="textPreCode" :code-tags="['src']" code-desc="公网文本地址。"
      >
        <div class="file-pre-demo">
          <TextPre :src="DEMO_TXT" title="唐诗精选" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="MarkdownPre-文档预览" desc="Markdown 渲染预览（同源手写 renderMarkdown；深浅色跟随站点 CSS 变量；上限 5MB）。">
      <PreviewGroup label="Markdown 预览" desc="md 渲染排版（标题 / 列表 / 表格 / 代码块 / 引用）。"
        code-title="MarkdownPre · Markdown" :code="markdownPreCode" :code-tags="['src']" code-desc="公网 Markdown 地址（允许跨域拉取）。"
      >
        <div class="file-pre-demo">
          <MarkdownPre :src="DEMO_MD" title="二十四节气" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="HtmlPre-网页预览" desc="HTML 在线预览：fetch 拉取 → 相对资源改写绝对地址 → Blob URL 经 iframe 加载（页内交互 / 锚点 / 重载可用；上限 5MB）。">
      <PreviewGroup label="HTML 预览" desc="在线网页页内渲染；失败兜底新窗口在线打开。"
        code-title="HtmlPre · HTML" :code="htmlPreCode" :code-tags="['src']" code-desc="公网 HTML 地址（允许跨域拉取）。"
      >
        <div class="file-pre-demo file-pre-demo--tall">
          <HtmlPre :src="DEMO_HTML" title="端午节习俗" />
        </div>
      </PreviewGroup>
    </PreviewSection>

    <PreviewSection title="WordPre-Office 预览" desc="Word / PPT / Excel 内嵌预览（Office Online embed）；src 须公网 HTTPS；三端响应式。">
      <PreviewGroup label="Word 文档（docx）" desc="Office Online 内嵌预览；工具栏新窗口 / 下载。"
        code-title="WordPre · docx" :code="wordDocxCode" :code-tags="['src']" code-desc="公网 docx 地址。"
      >
        <div class="file-pre-demo file-pre-demo--tall">
          <WordPre :src="DEMO_DOCX" title="传统节日介绍" />
        </div>
      </PreviewGroup>
      <PreviewGroup label="演示文稿（pptx）" desc="Office Online 内嵌预览；翻页工具栏。"
        code-title="WordPre · pptx" :code="wordPptxCode" :code-tags="['src']" code-desc="公网 pptx 地址。"
      >
        <div class="file-pre-demo file-pre-demo--tall">
          <WordPre :src="DEMO_PPTX" title="汉服-华夏衣冠" />
        </div>
      </PreviewGroup>
    </PreviewSection>
  </div>
</template>

<style scoped>
/* 文件预览演示容器：限定高度并充满宽度（外层 showcase 为 flex 行，需显式拉宽），预览器铺满 */
.file-pre-demo {
  width: 100%;
  height: 420px;
  display: flex;
  flex-direction: column;
}

.file-pre-demo--tall {
  height: 560px;
}

/* 音频演示容器：高度随内容（播放器宽度铺满容器） */
.file-pre-demo--auto {
  height: auto;
}

/* 各预览器宽度充满演示容器（音频播放器缺省 max-width 460px 放开） */
.file-pre-demo :deep(.senro-media-preview__audio) {
  max-width: 100%;
}

.file-pre-demo :deep(.senro-media-preview),
.file-pre-demo :deep(.senro-text-preview),
.file-pre-demo :deep(.senro-markdown-preview),
.file-pre-demo :deep(.senro-md-preview),
.file-pre-demo :deep(.senro-font-preview),
.file-pre-demo :deep(.senro-html-preview),
.file-pre-demo :deep(.senro-pdf-preview),
.file-pre-demo :deep(.senro-word-preview),
.file-pre-demo :deep(.senro-file-preview) {
  width: 100%;
}
</style>
