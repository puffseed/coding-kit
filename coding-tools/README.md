# 普菲森德开源 · coding-tools（AI 编码工具手册）

> **定位**：面向 **Vue 3 + TypeScript + SCSS · Nuxt.js**（及同生态 Web/Electron）的**开源工具速查库**，与 **腾讯云 CloudBase** 业务仓配套使用。  
> 供 Agent 在命中具体技术场景时**按需打开单份手册**，避免凭记忆选错库或通读依赖文档。  
> **不是**业务依赖清单：收录 ≠ 本仓已安装；引入前先看「何时使用 / 何时不用」，并与 `coding-ui` / 现有工具对齐。  
> **不做**：React / 非 Vue 生态工具主推。

协作语言：`zh-CN`。调度入口：根目录 [`AGENTS.md`](../AGENTS.md)（Vue3+TS+SCSS / Nuxt / CloudBase 专属）。

---

## 1. 使用说明（Agent / 开发者）

### 1.1 硬约束

1. **先定场景，再打开一份 md**：禁止一次性把本目录全部文件读进上下文。  
2. **先读本 README 索引表** → 只打开命中的工具文件；同任务最多叠加 **2～3** 份强相关手册。  
3. **优先复用本仓已有能力**（如 `src/api/aiClient.ts`、`src/utils/markdown.ts`、导出/HTMLRender、`coding-ui`），工具手册用于「缺能力时选型」，不是平行造轮子。  
4. **样式与组件**：视觉层仍走 `coding-rules/ui-variables` + `coding-ui`；本库多数是能力引擎，不替代设计 Token。  
5. **密钥 / CloudBase / 提交规范**：仍以 `AGENTS.md` 既有插槽为准；工具文档不覆盖这些硬规则。

### 1.2 推荐工作流

```
任务描述 → 对照下方「场景 → 工具」表
        → 打开 1 个（必要时 2～3 个）md
        → 按「安装 / 最小示例 / Agent 要点」落地
        → 卸载与性能要点写进实现（尤其 canvas / wasm / audio / worker）
```

### 1.3 文档统一结构

每个工具文件包含：

| 段落 | 用途 |
|------|------|
| 标签 / Vue3·TS 适配 | 快速过滤 |
| 何时使用 / 何时不用 | 选型边界 |
| 安装 | npm 包名 |
| 示例或概念 | 可粘贴的最小路径 |
| Agent 要点 | 生命周期、包体、无障碍、与生态冲突 |
| 官方链接 | 细节以官网为准（API 随版本变） |

### 1.4 新增工具（维护约定）

1. 放入对应分类目录，文件名 `kebab-case.md`。  
2. 在本 README 索引表登记一行（场景关键词要能被搜到）。  
3. 若出现新**大类场景**，同步改 `AGENTS.md` 场景矩阵一行（仍保持按需加载）。  
4. 不写长篇教程；够 Agent 选型与避坑即可。

---

## 2. 分类目录

| 目录 | 覆盖 |
|------|------|
| [`animation/`](./animation/) | **前端动画效果库**：内置 Transition、Anime、Animate.css、滚动/粒子/Rive/打字机等（分类说明见该目录 README） |
| [`creative/`](./creative/) | 生成艺术、GSAP 编排、物理、噪声、声音合成、代码动画、浏览器剪辑 |
| [`vue-core/`](./vue-core/) | Vue3 核心生态：组合式工具、状态、路由、请求缓存、表单、i18n |
| [`ui-interaction/`](./ui-interaction/) | 列表动效、声明式 Motion、拖拽、浮层、无障碍原语、新手引导 |
| [`data-viz/`](./data-viz/) | 图表、3D、2D WebGL、地图、关系图 |
| [`media/`](./media/) | 音视频播放、Lottie、截图导出 |
| [`editor/`](./editor/) | 富文本、代码编辑、画布设计 |
| [`util/`](./util/) | Schema、日期、搜索、存储、Worker、表格、协作、虚拟列表、HTTP |
| [`ai-ml/`](./ai-ml/) | 端侧 ML、OCR、视觉感知 |

---

## 3. 场景 → 工具索引（先查这里）

### 3.0 前端动画效果库（`animation/`）

> 分类速览：[`animation/README.md`](./animation/README.md)。**先 Vue Transition，再按复杂度升级第三方。**

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 路由/显隐 CSS 过渡（优先） | **Vue Transition** | [`animation/vue-transition.md`](./animation/vue-transition.md) |
| 轻量 DOM/SVG 补间、stagger | **Anime.js** | [`animation/animejs.md`](./animation/animejs.md) |
| CSS 预设类名进出场 | **Animate.css** | [`animation/animate-css.md`](./animation/animate-css.md) |
| 丝滑惯性滚动 | **Lenis** | [`animation/lenis.md`](./animation/lenis.md) |
| 滚入视口 fade/slide | **AOS** | [`animation/aos.md`](./animation/aos.md) |
| 交互状态机 / 设计师矢量动画 | **Rive** | [`animation/rive.md`](./animation/rive.md) |
| 粒子背景、节日特效 | **tsParticles** | [`animation/tsparticles.md`](./animation/tsparticles.md) |
| 数字从 0 滚到目标 | **CountUp.js** | [`animation/countup.md`](./animation/countup.md) |
| 打字机标题 | **Typed.js** | [`animation/typed-js.md`](./animation/typed-js.md) |
| 可视化关键帧工作室（常配 3D） | **Theatre.js** | [`animation/theatrejs.md`](./animation/theatrejs.md) |
| 多页 PJAX 换场（SPA 慎用） | **Swup** | [`animation/swup.md`](./animation/swup.md) |
| 手绘圈画/下划线标注 | **Rough Notation** | [`animation/rough-notation.md`](./animation/rough-notation.md) |
| 成功庆祝彩带 | **canvas-confetti** | [`animation/canvas-confetti.md`](./animation/canvas-confetti.md) |
| 自研动效底层 spring | **Popmotion** | [`animation/popmotion.md`](./animation/popmotion.md) |
| 时间轴/ScrollTrigger 大片 | **GSAP**（见 creative） | [`creative/gsap.md`](./creative/gsap.md) |
| 声明式弹簧手势 | **Motion for Vue** | [`ui-interaction/motion-v.md`](./ui-interaction/motion-v.md) |
| 列表增删零配置 | **AutoAnimate** | [`ui-interaction/auto-animate.md`](./ui-interaction/auto-animate.md) |
| AE/Lottie 插画播放 | **vue3-lottie** | [`media/vue3-lottie.md`](./media/vue3-lottie.md) |

### 3.1 创意媒体（用户点名收录）

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 生成艺术、素描、粒子创意 | **p5.js** | [`creative/p5js.md`](./creative/p5js.md) |
| 时间轴动画、ScrollTrigger、编排 | **GSAP** | [`creative/gsap.md`](./creative/gsap.md) |
| 定制数据图形、比例尺、非常规图 | **D3.js** | [`creative/d3.md`](./creative/d3.md) |
| 2D 物理碰撞、重力刚体 | **Matter.js** | [`creative/matterjs.md`](./creative/matterjs.md) |
| 程序噪声、有机纹理、可复现随机场 | **simplex-noise** | [`creative/simplex-noise.md`](./creative/simplex-noise.md) |
| 声音合成、音序、Web Audio 图 | **Tone.js** | [`creative/tonejs.md`](./creative/tonejs.md) |
| 代码生成讲解动画/程序化视频 | **Motion Canvas** | [`creative/motion-canvas.md`](./creative/motion-canvas.md) |
| 浏览器内转码裁剪拼接 | **ffmpeg.wasm** | [`creative/ffmpeg-wasm.md`](./creative/ffmpeg-wasm.md) |

### 3.2 Vue3 应用骨架

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 浏览器 API 组合式、防抖存储 | **VueUse** | [`vue-core/vueuse.md`](./vue-core/vueuse.md) |
| 全局/跨页状态 | **Pinia** | [`vue-core/pinia.md`](./vue-core/pinia.md) |
| SPA 路由 | **Vue Router** | [`vue-core/vue-router.md`](./vue-core/vue-router.md) |
| 服务端列表缓存、重试、失效 | **TanStack Vue Query** | [`vue-core/tanstack-vue-query.md`](./vue-core/tanstack-vue-query.md) |
| 表单 + Schema 校验 | **VeeValidate + Zod** | [`vue-core/vee-validate-zod.md`](./vue-core/vee-validate-zod.md) |
| 多语言 | **Vue I18n** | [`vue-core/vue-i18n.md`](./vue-core/vue-i18n.md) |

### 3.3 界面交互与动效

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 列表增删自动过渡 | **AutoAnimate** | [`ui-interaction/auto-animate.md`](./ui-interaction/auto-animate.md) |
| 声明式弹簧/手势动效 | **Motion for Vue** | [`ui-interaction/motion-v.md`](./ui-interaction/motion-v.md) |
| 拖拽排序、看板 | **SortableJS** | [`ui-interaction/sortablejs.md`](./ui-interaction/sortablejs.md) |
| Tooltip/下拉定位 | **Floating UI** | [`ui-interaction/floating-ui.md`](./ui-interaction/floating-ui.md) |
| 无样式无障碍原语 | **Reka UI** | [`ui-interaction/reka-ui.md`](./ui-interaction/reka-ui.md) |
| 新手引导高亮 | **Driver.js** | [`ui-interaction/driverjs.md`](./ui-interaction/driverjs.md) |

### 3.4 数据可视化与图形

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 业务看板图表（首选） | **ECharts** | [`data-viz/echarts.md`](./data-viz/echarts.md) |
| 轻量 Canvas 图表 | **Chart.js** | [`data-viz/chartjs.md`](./data-viz/chartjs.md) |
| Vue 声明式 3D | **TresJS** | [`data-viz/tresjs.md`](./data-viz/tresjs.md) |
| 大量 2D 精灵/舞台 | **PixiJS** | [`data-viz/pixijs.md`](./data-viz/pixijs.md) |
| 地图标注 | **Leaflet** | [`data-viz/leaflet.md`](./data-viz/leaflet.md) |
| 关系/拓扑图 | **Cytoscape.js** | [`data-viz/cytoscape.md`](./data-viz/cytoscape.md) |

### 3.5 媒体

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 音效 BGM 播放 | **Howler.js** | [`media/howler.md`](./media/howler.md) |
| Lottie 插画 | **vue3-lottie** | [`media/vue3-lottie.md`](./media/vue3-lottie.md) |
| 音视频播放器 UI | **Plyr** | [`media/plyr.md`](./media/plyr.md) |
| DOM 导出图片 | **modern-screenshot** | [`media/html2canvas.md`](./media/html2canvas.md) |

### 3.6 编辑器

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 富文本 | **Tiptap** | [`editor/tiptap.md`](./editor/tiptap.md) |
| 轻量代码/Markdown 编辑 | **CodeMirror 6** | [`editor/codemirror.md`](./editor/codemirror.md) |
| 重型 IDE/Diff | **Monaco** | [`editor/monaco-editor.md`](./editor/monaco-editor.md) |
| 2D 海报/贴纸画布 | **Konva** | [`editor/konva.md`](./editor/konva.md) |

### 3.7 通用工具

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 运行时校验与类型推导 | **Zod** | [`util/zod.md`](./util/zod.md) |
| 日期时间 | **Day.js** | [`util/dayjs.md`](./util/dayjs.md) |
| 本地模糊搜索 | **Fuse.js** | [`util/fusejs.md`](./util/fusejs.md) |
| Markdown 渲染与高亮 | **marked + Shiki** | [`util/marked-shiki.md`](./util/marked-shiki.md) |
| IndexedDB 键值 | **idb-keyval** | [`util/idb-keyval.md`](./util/idb-keyval.md) |
| Web Worker RPC | **Comlink** | [`util/comlink.md`](./util/comlink.md) |
| CSV | **Papa Parse** | [`util/papaparse.md`](./util/papaparse.md) |
| Excel | **ExcelJS** | [`util/exceljs.md`](./util/exceljs.md) |
| 多人协作 CRDT | **Yjs** | [`util/yjs.md`](./util/yjs.md) |
| 虚拟列表 | **TanStack Virtual** | [`util/tanstack-vue-virtual.md`](./util/tanstack-vue-virtual.md) |
| HTTP 客户端 | **ofetch** | [`util/ofetch.md`](./util/ofetch.md) |

### 3.8 端侧 AI / 视觉

| 场景关键词 | 工具 | 文件 |
|------------|------|------|
| 浏览器本地小模型 | **Transformers.js** | [`ai-ml/transformersjs.md`](./ai-ml/transformersjs.md) |
| 图片 OCR | **Tesseract.js** | [`ai-ml/tesseractjs.md`](./ai-ml/tesseractjs.md) |
| 手势/姿态摄像头 | **MediaPipe** | [`ai-ml/mediapipe.md`](./ai-ml/mediapipe.md) |

---

## 4. 选型速查（易混）

| 你想… | 优先 | 备选 |
|-------|------|------|
| 路由/显隐过渡 | Vue `<Transition>` | Animate.css class |
| 列表增删动画 | AutoAnimate | TransitionGroup |
| 轻量可编程补间 | Anime.js | Motion for Vue |
| 声明式弹簧/手势 | Motion for Vue | Popmotion（底层） |
| 广告级时间轴 / 滚动大片 | GSAP | Theatre.js（可视化）/ Motion Canvas（导出） |
| CSS 预设动效 | Animate.css | — |
| 丝滑滚动落地页 | Lenis | AOS（仅 reveal） |
| 设计师交互动效 | Rive | Lottie（偏一次性播放） |
| 粒子/彩带彩蛋 | tsParticles / confetti | — |
| 业务折线/柱状图 | ECharts | Chart.js |
| 高度定制可视化 | D3 | ECharts 自定义系列 |
| 播放音效 | Howler | Tone（要合成时） |
| 浏览器剪视频 | ffmpeg.wasm | 原生/Electron ffmpeg |
| 富文本 | Tiptap | — |
| 嵌代码编辑 | CodeMirror | Monaco（更重） |
| 云端 LLM 对话 | 本仓 `aiClient` / API-Key 规范 | 勿用 Transformers 硬扛大模型 |

---

## 5. 与其它资产关系

本目录属于 **三件套**成员（与 `coding-rules`、`coding-ui` 一同随仓携带）；**编码入口**为根目录 `AGENTS.md`。

| 资产 | 关系 |
|------|------|
| `AGENTS.md` | 编码入口；场景命中时指向本目录；按需加载单份手册 |
| `coding-rules/` | 编码规范与 Token；工具不替代规范 |
| `coding-ui/` | 可复用组件优先于裸引第三方 UI |

---

*普菲森德开源 · senro · coding-tools · 三件套之一 · Vue3/TS 工具手册 · 按需加载 · 2026-12-09*
