# 🧩 coding-ui · 普菲森德开源可复用 UI 组件库

> **普菲森德开源 coding-ui**：**Vue 3.5 + TypeScript 5 + SCSS（Vite 6）/ Nuxt 3** 专属可复用 UI（`<script setup lang="ts">` + `<style lang="scss" scoped>`）；本仓客户端主线 Tauri 2（SQLite）、网页端为开发态预览——版本口径见根 `docs/技术栈支持评估与长期重构方案.md`。  
> **按需加载**：选用组件 → 本 README 速查即可；**改组件实现** → 再载 `COMPONENTS.md` + DESIGN / Token。调度见 `AGENTS.md`。  
> **规则**：`coding-rules/code-rules/Components.md` · **总入口**：`AGENTS.md` · **视觉 / Token**：`coding-rules/code-rules/Design.md` · `coding-rules/ui-variables/`  
> **云协同**：可与腾讯云 CloudBase 业务仓同仓使用；组件本身不绑定云 SDK。  
> **语言**：简体中文。

---

## 📌 在普菲森德开源生态中的位置

| 层级 | 说明 |
|------|------|
| `AGENTS.md` | Vue3+TS+SCSS / Nuxt / CloudBase 专属入口与按需加载调度 |
| `coding-rules/` | 插槽可拔插规则库：代码规则 / 界面变量 / CloudBase / AI 接入 |
| **`coding-ui/`（本库）** | Vue 3 / Nuxt + SCSS 可复用 UI；不写死业务路由与站点品牌 |
| 业务仓 `components/` | 单业务域专属视图 |

---

## 📖 快速上手

### 📖 本仓（Nuxt 自动导入）

组件经 `nuxt.config.ts` 自动导入（`pathPrefix: false`），模板内**直接用文件名调用**：

```vue
<template>
 <Button type="primary" variant="pearl" size="large" @click="handleEnter">进入作品集</Button>
  <SectionTitle title="基本信息" />
  <SectionTitle type="ears" title="软件技能" />
  <SectionTitle type="underline" title="应用特性" subtitle="开箱即用…" />
  <SectionTitle type="exquisite" :level="1" title="主要界面" subtitle="MAIN INTERFACE" index="02" />
  <Input v-model="keyword" placeholder="搜索" clearable />
  <Cards type="media" variant="image" title="图片卡" description="简介" cover-image="..." @action="openDetail" />
  <Cards type="media" variant="cover" title="封面卡" description="简介" cover-image="..." @action="open" />
  <Loading :site-name="pageSet.header.title" />
  <SiteIntro :logo="pageSet.header.logo" :site-name="pageSet.header.title" slogan="一人公司 · AI 与设计" />
</template>
```

本站业务注入示例见 `plugins/coding-ui.client.ts`（Browser 路由）与 `app.vue`（SiteIntro / Loading / 幕布页脚）。

### 🔹 迁到其他项目

1. 拷贝 `coding-rules/` + `coding-ui/`（**缺一不可**）+ 编码入口 `AGENTS.md`
2. `main.ts` 三行接入根入口（组件注册 + ui-variables 五件套样式 + 外观初始化一步完成）：

   ```ts
   import codingUI from '@/coding-ui'

   app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })
   ```

3. 品牌 / 文案 / 二维码等全部经 **props** 传入，勿改组件内默认业务
4. 另开窗口关标签：业务仓调用 `configureBrowser({ routes })`
5. 封面幕布藏页脚：应用根使用 `useCoverCurtainVisible()`
6. Toast：根节点挂载 `<Toast />`，业务调用 `useToast().notify`

类型引用：

```ts
import type { ButtonSize } from '@/coding-ui/Basics/Button/index.vue'
import type { TagType } from '@/coding-ui/Datas/Tag/index.vue'
import { configureBrowser, openBrowser } from '@/coding-ui/Datas/Browser/index.vue'
import { useToast } from '@/coding-ui/Notices/Toast/index.vue'
import { useAppearance } from '@/coding-ui' // 根入口按需引用（外观组合式）
```

### 🔹 按需引入（分类桶导出，element-plus 风格）

不想全量注册时，从**分类桶**只引实际用到的组件（`Seed*` 具名导出 + 该分类的组合式与类型）：

```ts
import { SeedButton, SeedSectionTitle } from 'agent-coding-kit/coding-ui/Basics'
import { SeedTag, SeedTable } from 'agent-coding-kit/coding-ui/Datas'
import { SeedDialog } from 'agent-coding-kit/coding-ui/Others' // 含 configureAppearance/useAppearance
import { useToast } from 'agent-coding-kit/coding-ui/Notices'
```

分类清单：`Animation` / `Basics` / `ConceptualEle` / `Datas` / `FilePreview` / `Forms` / `LargeModel` / `LayoutSuite` / `Navigations` / `Notices` / `Others`（npm 制品经 `agent-coding-kit/coding-ui/<分类>` 子路径解析）。
注意：按需引入不含五件套样式与外观初始化编排，需自行引 `coding-rules/ui-variables` 五件套 CSS（Nuxt 走 `css` 数组）；全量插件接入则无需关心。

---

## 📁 目录结构

```
coding-ui/
├── index.ts         ★ 根入口（Vue 插件：app.use 一步完成组件注册 + 五件套样式 + 外观初始化）
├── Basics/          基础元素（按钮 · 标题 · 图标原子件）
├── ConceptualEle/   概念元素（可配置 IP 装饰）
├── Datas/           数据展示（卡片 · 标签 · 分页 · 进度 · 音视频播放器 · CodeBlock · Browser）
├── FilePreview/     文件预览（图片 · PDF · Office · 音视频 · 字体 · 文本）
├── Forms/           表单录入（一切带 v-model 的输入型组件）
├── Navigations/     导航类（Tabbar · Breadcrumb · SidebarMenu · NavMenu · BackButton · Dropdown）
├── Notices/         反馈提示（浮层 · 加载 · Toast · DeviceHint 设备适配提示；Toast 组合式内联于 Toast/index.vue）
├── Others/          组合交互件（弹窗 · 抽屉 · 幕布 · 验证码 · 开场 · SplitPane 分栏拖拽等；查看器归 FilePre）
│   └── Appearances/ ★ 外观业务（主题弹窗 + useAppearance 共享状态；依赖 coding-rules/ui-variables 五件套）
├── LargeModel/      大模型对话（回答加载 · 提问条 · 点赞点踩 · 历史记录 · 模型管理）
├── LayoutSuite/     布局套件（页头 · 页脚 · 侧边栏 · 设置壳——开箱即用页面骨架）
├── Animation/       过渡动画件（全屏模糊扫过等，行为型 play API）
├── COMPONENTS.md    ★ 组件库规则（唯一规则入口）
└── README.md        本文件
```

---

## 🧩 组件速查表

### 🔹 Basics · 基础元素

| 组件 | 说明 |
|------|------|
| `Button` | 按钮。分类 rounded/circle · 风格 basic / pearl / plain · 可选 `pulse` 外圈闪动 · 六语义色 · 尺寸三档（36/30/24） |
| `Link` | 文字链接。default/primary/success/warning/danger/info · 禁用 · 下划线悬停展开 · `#prefix` / `#suffix` 图标 |
| `UsedFun` | 常用功能图标六合一（业务类型内置于组件）：`type=filter`（漏斗+下拉单选，`v-model`）/ `close` / `copy`（clipboard + 可选 Toast）/ `help` / `refresh` / `delete`——各类型支持对应业务逻辑；尺寸两档 default 30×30 / small 24×24 |
| `SectionTitle/` | 章节标题目录。经典族（classic/ears/underline）在 `index.vue`；精美套件 `Exquisite.vue`；`level` 1/2/3；`align`；字号 20/16/14 |
| `Logo` | 品牌标识。`mode=basic`（默认）/ `fancy`（悬停徽标连续旋转 + 文字渐变扫光）；徽标来源 `logo-type=default`（内置 favicon）/ `svg` / `png`（`src`）/ `icon`（iconfont 类名）；`text` 默认「普菲森德」；`size` / `text-size`；`text-color` 自定义文字颜色（缺省 `var(--title)`，fancy 扫光同样生效） |
| `Eyedropper` | 吸管取色图标（尺寸两档 default 30×30 / small 24×24；`@pick` 回抛 hex） |
| `ClickPop` | 核心价值观点击彩蛋件 |
| `Scrollbar` | 浏览器滚动条。包裹内容区滚动，原生滚动条换肤为细圆角浅灰样式（webkit + Firefox 双通道）；`height` / `size` / `thumb` / `thumb-hover` / `track` 可覆盖 |

### 🔹 Forms · 表单录入

| 组件 | 说明 |
|------|------|
| `Input` | 输入框。尺寸 `default` 30px / `small` 24px；单行 / 密码 / 复合型（`#prepend` · `#append`）· 输入长度限制 · 清空（多行用 Textarea） |
| `Textarea` | 多行文本域（原 Input 文本域样式）。基础（清空在字数左）· 字数与自适应 · 禁用 |
| `Select` | 选择器。尺寸 `default` 30px / `small` 24px；自绘下拉（Teleport）· 分组 / 键盘导航 / 清空；`placement="top"` 向上展开 |
| `Search` | 搜索框。尺寸 default 30px / small 24px；折叠图标芯片 ↔ 展开搜索框，展开宽度可用 `--senro-search-expand` 覆盖 |
| `Slider` | 滑块。进度填充轨道 + 圆形拇指 |
| `Counter/` | 计数器目录。尺寸 `default` 30px / `small` 24px；`[-] 输入 [+]` 步进器，min/max/step 钳制 |
| `ColorPicker` | 颜色选择器（目录 `Forms/ColorPicker/`，色值类型 `types.ts` 同目录；`ColorGroupValue` 等经根入口导出） |
| `Datetime/` | 日期时间选择目录。`type`：datetime / date / month |
| `Upload/` | 上传目录。`index.vue` 入口；`type`：`image`（`variant` dropzone → `ImageDrop.vue` / button → `ImageButton.vue`，`preview-shape` rounded/circle）· `file` → `FileBag.vue`；v-model `File[]`；`@error` |
| `Switch/` | 开关目录。经典 Pearl 在 `index.vue`；精美套件 `Exquisite.vue`；尺寸 default 20px / small 16px |
| `Rate` | 评分。星标悬停预览 · 半星 · 区分/不区分颜色 · 辅助文字 texts · 只读/禁用 |
| `Transfer` | 穿梭框。左右互传 · 全选 · `filterable` 搜索过滤 · 单项禁用；`v-model` 为右侧 key 数组 |
| `Form/` | 表单目录：`index.vue`（容器）+ `FormItem.vue`（表单项）。典型/行内 · 标签右对齐/顶部对齐 · rules 校验 · `validate` / `clearValidate` |

### 🔹 Datas · 数据展示

| 组件 | 说明 |
|------|------|
| `Cards/` | 卡片目录：`index.vue` 入口 + `Text/`（article/go · icon 图标+文字：渐变图标芯片 + 标题 + 描述，`icon` 类名 / `#icon` 插槽，悬停上浮 + 顶部渐变描线 · index 序号+文字：mono 渐变描边序号 + 标题 + 描述，`index` 文案 / `#index` 插槽）+ `Teletext/`（image 封面图卡：上图区封面/占位图标 + 单行标题 + 三行摘要，悬停上浮 · cover 封面卡：封面图/渐变底正面，悬停白色内容板淡入盖满整卡）。`type=text|media`；`@action` 业务接管（icon / index 展示型不派发）；新增模板按目录扩展 |
| `Tag` | 标签。高度统一 24px · 五语义色 × light/dark/plain；closable 删除 / editable+v-model 编辑 / addable+@add 新增；`options`+v-model 下拉单选标签（玻璃浮层，`@change`） |
| `SocialMedia` | 社交媒体图标组。默认微信 / CNB / UUMit / 小红书；`items` 自定义；图标：`#icon` 插槽 / `item.svg` / `item.icon`（阿里 iconfont）/ `item.path`（SVG path）；hover 品牌色升起 + Tooltip |
| `Pagination/` | 分页目录。`type`：`default` 总数+翻页文案+每页档位 / `simple` 精简翻页一体框 / `background` 页码方块（当前页主色）；`hide-on-single-page` 仅一页隐藏 |
| `Skeleton/` | 骨架屏。`type`：`table` 表格行条（缺省）/ `card` 卡片；`animated` 脉冲（默认开） |
| `AudioPlayer/` | 音频播放器（两行胶囊）。上排 播放/暂停 + 波形条；下排 播放进度条（点击跳转）+ 时间（已播 / 总时长）；`src`；`@play` / `@pause` / `@ended` |
| `VideoPlayer` | 视频播放器（自绘控制条）。播放 / 暂停、快进 / 快退（`seek-step` 缺省 ±10s）、进度条点击跳转、封面（`poster` 缺省取视频首帧）、静音切换、下载（`download` 可关，文件名 `download-name` 缺省取 `title` 或地址文件名）；`height` 控视频区高度（传 auto 按 16:9 自适应、视频完整无黑边）；含全屏按钮（Full screen API，Esc 退出）；`@play` / `@pause` / `@ended` |
| `MusicPlayer` | 黑色播放卡音乐播放器（参考 Apple Music 风格）。渐变封面 + 曲名/歌手 + 跳动音量条 + m:ss 计时 + 渐变进度条；`title` / `artist` / `duration`；`v-model:playing` 播放态（暂停冻结动效与计时）；`@prev` / `@next` / `@radar` 业务接管；封面/强调渐变经组件 Token 换肤 |
| `ProgressBar` | 进度条。`type`：line / circle / dashboard；线形支持外置百分比 / `text-inside` 内显、`striped`、`color`、`status` |
| `Statistic/` | 数值统计目录。`type`：`basic` / `chart`；模块 Basic / Chart；图标 `icon` 或 `#icon`；`accent` / `tint`；插槽 `#label` / `#value` / `#hint` / `#chart` |
| `Table` | 数据表。`type`：`bordered` 带边框（默认）/ `zebra` 斑马纹（仅表体行，表头不着色）；行悬停高亮；可选 `selectable` 多选（`v-model:selected`）；单元格插槽；`dense`；可选 `sortable`（`@row-drop`） |
| `LayoutSwitch` | 布局切换。表格 / 卡片小图标组 + Tooltip，`v-model` 绑定 `table` \| `card`（默认表格）；仅 ≥1025px 显示，窄屏业务强制卡片 |
| `Empty` | 缺省页。暂无数据空态（图标插画 + 描述文案 + 附加内容插槽）；`compact` 紧凑态用于表格单元格 / 卡片内嵌 |
| `LazyLoad` | 数据懒加载。首批 batchSize（建议约一屏数量）+ 滚动触底自动续载（loadAhead 预载 / cooldown 节流 / delay 过渡态 / nextTick 复测定时续载）+「加载更多」兜底按钮与到底提示；数据源引用变更自动重置，卡片/列表经作用域插槽 `{ items }` 自渲染 |
| `Browser` | 浏览器窗口（可复用）。`<Browser to>` 另开标签；业务仓 `configureBrowser({ routes })` 注入返回关标签路径。API：`openBrowser` / `closeBrowser` / `isBrowserRoute` / `handleBrowserBack` |
| `CodeBlock` | 语雀风格代码块（`Datas/CodeBlock/`）。`mode=edit` 全功能 / `preview` 标题只读、不可切语言、无「更多」；语法高亮 + 行号；`maxRows=0` 随内容撑满 |
| `CornerMark/` | 卡片角标目录。`type`：`basic` / `ribbon` / `hang`；模块 Basic / Ribbon / Hang；`color` / `corner`；basic 支持 `radius` 传宿主圆角同值（贴角外侧随圆角轮廓裁圆，修复圆角卡片缺角；缺省直角贴齐方角卡片） |
| `Marquee` | 跑马灯双形态。`type=bar`（默认）横向滚动公告屏：版心 1024px、高 48px；消息自动轮播无缝循环（时长按内容宽度与 `speed` 动态计算）、悬停暂停；`type=board` 公告海报：多彩描边 + 活页纸 + 手绘眼睛装饰；`closable` 手动关闭后**当日不再显示**（localStorage 按日期归档，跨天自动恢复）；`prefers-reduced-motion` 降级静态；走字色 / 海报艺术色经组件 Token 接入外观换肤（特色主题已按主题色覆写） |
| `Tree` | 树形控件。展开折叠 · 复选 · `accordion` 手风琴（同级仅展开一个）；`disabled` 整树禁用 / `node.disabled` 单节点禁用；`plain` 嵌入态 / `showIcon` 控图标；图标：`node.icon`（阿里 iconfont 类名 或 内联 SVG 字符串——<svg 开头自动按 SVG 渲染、16px 方盒垂直居中）/ `#icon` 插槽；标签名称 `node.tag` / `#tag` 可选且仅一级（默认不展示）；递归见 `TreeBranch.vue` |
| `Badge` | 标记。数字角标 · `max` 封顶 · 自定义 `content` · 小红点 `is-dot` · 可选 `pulse` |
| `Banner` | 横幅。标题 + 可选描述 / 按钮 / 图标；`icon` 支持阿里 iconfont 或 png/jpeg/webp/svg；`icon-position` 默认 right；`items`（≥2）轮播（`autoplay` / `interval` / `show-dots` / `show-arrows` 悬停显隐 / `pause-on-hover` / `v-model:index`）；`#icon` / `#action` 插槽优先 |
| `ColorCard` | 颜色卡预览。横向色块条 · 悬停放大（邻项联动）· 点击复制色值；`colors` 可传色值、渐变串（含 `gradient(` 自动识别）或 `{ color, gradient, label }`；内置渐变色板常量 `SENRO_COLOR_CARD_GRADIENTS`（8 组双色渐变）随组件导出；`copied-tip` 自定义复制成功文案（缺省 ✅Copy） |
| `Terminal` | 终端设备框。`type`：`mobile`（仅竖版）/ `tablet`（竖·横）/ `web`（仅横版）；`orientation` 控制平板方向；默认插槽为屏幕内容；网页端 `animate` 开合动画（默认关） |
| `Avatar` | 头像。circle/square · size default(--size-30)/large(--size-100) · 图片/字符/图标 · 失败 fallback · `fit`；editable 上传/更换 · closable 清除 · `@change(File)`；预览含叠放头像组（+N） |
| `Category` | 分类管理（`Datas/Category/`）。入口图标默认打开内置 CRUD 弹窗（增 / 改名称·可选标识 / 删确认 / 拖拽排序 / 保存）；`v-model:categories` + `@save` 落库；`trigger-only` 时仅派发 `@click` |
| `DragSort` | 拖拽排序（`Datas/DragSort/`）。`mode`：handle / armed / gate；默认主题色插入线（间隙中点）；`axis` y/x/xy；表格行传 `:indicator="false"` 保留 contents；`indicator-target` 可测内层卡片 |
| `ActionBar` | 吸底批量操作栏。默认标题「批量操作」；`#title` 自定义标题区；`#actions` 自定义功能（有内容才出竖线）+ 取消 / 确认 |
| `ClientDownload` | 客户端下载卡片。圆形图标 + 平台标题 + 版本行 + 系统要求行 + 通栏下载按钮；`current` 命中项主色描边 +「当前系统」绶带 + 实色按钮；`columns` 锁定列数（缺省 auto-fit）；图标 `#icon` 插槽 / `item.icon` 图片 / `item.platform`（内置 windows / mac / linux 品牌单色 SVG） / 首字符兜底；`@download` 业务接管（`item.href` 存在时同步触发直链） |

### 📁 FilePre · 文件预览

| 组件 | 说明 |
|------|------|
| `FilePre` | 统一入口。按 `type` / 扩展名分发 PDF、Word 或 PPT；不支持类型走 Empty 缺省 |
| `PdfPre` | PDF 内嵌预览（浏览器原生 iframe）。工具栏新窗口 / 下载；默认高度 `clamp(360px, 70dvh, 800px)`，平板 / 移动工具栏自适应 |
| `WordPre` | Word / PPT / Excel 内嵌预览（Office Online embed · **opt-in**：`office-viewer` 显式开启，文档 URL 会外发给微软服务器；缺省零外发，工具栏新窗口 / 下载走原始地址兜底）。**远程预览须 src 公网 HTTPS**；三端响应式同 PdfPre |
| `ImagePre` | 图片查看器（全屏灯箱：上下张 / 比例裁剪 / 旋转 / 缩放 / 导出下载） |
| `MediaPre` | 音频 / 视频预览（原生 audio / video，移动端手势与全屏原生支持）；失败缺省 + 新窗口兜底 |
| `FontPre` | 字体预览（FontFace；默认中英文 pangram，可用 `sampleLines` 注入品牌样张）；失败缺省 |
| `TextPre` | 文本预览（txt / csv / rtf 等宽换行展示；上限 2MB） |
| `MarkdownPre` | Markdown 渲染预览（同源手写 renderMarkdown；深浅色跟随站点 CSS 变量；上限 5MB） |
| `HtmlPre` | HTML 网页在线预览（fetch 拉取 → 相对资源改写绝对地址 → Blob URL 经 iframe 加载；**沙箱安全缺省**不含 allow-same-origin，帧内脚本无法触碰宿主页存储 / DOM，可信内容经 `sandbox-same-origin` 显式开启；失败兜底新窗口在线打开，不触发下载；上限 5MB） |

```vue
<ClientOnly>
  <FilePre src="https://cdn.example.com/resume.docx" title="个人简历" @error="notify" />
</ClientOnly>
```

### 🔹 Navigations · 导航

| 组件 | 说明 |
|------|------|
| `Tabbar` | 苹果玻璃风格悬浮胶囊导航（毛玻璃底 + 顶部高光 + 选中玻璃药丸）。默认仅图标；可选 `label` 呈上图标、下文字；`featured` 中心凸起玻璃钮；选中经 `@change`；桌面 ≥1025px 自动隐藏 |
| `Breadcrumb` | 面包屑。`items`（label / href / icon / dropdown）；仅图标项用圆形按钮；`separator` 默认 `/` 可设 `>`；末项当前页；兼容 `module`/`current`；`divided` 前置竖线 |
| `Dropdown` | 下拉菜单。基础悬停展开；`trigger=hover\|click`；`items` 或 `#dropdown`；`@command` |
| `SidebarMenu` | 侧栏菜单容器。头部标题 + 内置展开 / 收起切换钮（`defineModel` 绑定 collapsed，默认展开），`#header-actions` / `#footer` 插槽；收起态头部居中，菜单体常与 NavMenu 组合 |
| `NavMenu` | 导航菜单。`variant=top` 顶部胶囊横排；`variant=side` 侧边分组手风琴（收起态图标栏 + Tooltip / 首字徽标悬浮）+ 激活态；`#icon` 插槽，`@select` 交业务接管 |
| `BackButton` | 返回。返回 + 分隔 + 标题；`@back` |
| `Tabs/` | 统一切换目录。尺寸 `default` 30px / `small` 24px；`variant=basic` / `slider` / `chip` / `exquisite` / `rail`；`rail` 位置 `placement=left`（默认）/ `right`；`v-model` 绑定 name |
| `Steps` | 步骤条（≥2 步）。水平/竖直 · 状态 wait/process/finish/error · 自定义图标插槽 · 进度连线 |

### 🔹 Notices · 反馈提示

| 组件 | 说明 |
|------|------|
| `Tooltip` | 气泡提示（Teleport + fixed；12 向定位：上/下/左/右 × 左中右或上中下；视口边界自适应） |
| `Toast` | 全局操作反馈吐司。位置类型 `position`：`top` / `bottom` / `top-left` / `top-right` / `bottom-left` / `bottom-right`（默认）/ `center`；`notify(文案, position?)` 可临时覆盖；组合式内联导出 `useToast` |
| `Loading` | 加载层（`Notices/Loading/`）。默认 `type=brand`（站名 + 加载中…）；另有 dots / squares / wifi / bar / orbit / bike / heart / keyboard；`local` 铺满父容器；时效函数 `resolveLoadingTiming` 经 barrel 导出 |
| `Message` | 页内静态消息提示条（成功 / 信息 / 警告 / 错误四类语义色；`closable` 可关闭，支持 `close-label` 文字关闭按钮） |
| `DeviceHint` | 设备适配提示（页面进入移动端 / 平板端尺寸时全屏遮罩提示，参考 LocalOrator ViewportHint）。断点 `tablet-min`（缺省 768，< 为移动端「小屏设备」）与 `desktop-min`（缺省 1024，≥ 不提示）；matchMedia + resize rAF 实时监测，跨档位即时切换 / 撤下；文案 / 标题经 `mobile-title` / `tablet-title` / `mobile-text` / `tablet-text` 覆盖，`z-index` 缺省 9999，`force-show` 供预览测试强制展示；渐变底 + 漂浮光斑 + 图标呼吸光晕，prefers-reduced-motion 全静默；缺省不可关闭（遮罩语义）；`static-kind`（mobile / tablet）静态卡形态仅渲染提示卡片本身（预览 / 文档用，无遮罩、不参与档位判定） |

### 🔹 Others · 组合交互件

| 组件 | 说明 |
|------|------|
| `Dialog` | 通用弹窗（模态对话框统一基座）。页头（标题 + 关闭小图标）+ 内容区（超高内部滚动）+ 页脚（footer 插槽或缺省 取消/确定）；`v-model` 显隐，Teleport 挂 body；默认仅关闭 / 取消 / Esc 可关（点遮罩需显式 `maskClosable`），打开锁页面滚动；`zIndex` 对齐全站弹层档位（前台 1000 / 后台 3100 / 叠层 3200）；遮罩 dim / blur 双风格、glass 毛玻璃卡片 |
| `AppearanceThemeDialog` | **全部主题选择弹窗**（`Others/Appearances/` 外观业务）。八档主题（浅色 / 深色 / 自动 / 森林 / 普菲森德开源 / 蝉鸣 / 枫叶 / 冰雪）卡片选择，右上角径向放大切换动效 + 温馨文案驻留；配套 `useAppearance`（`initFromStorage` 启动恢复 / `setMode` 切换 / `calibrate` auto 校准）与 `configureAppearance`（自定义 localStorage 存储键）；⚠️ 须与 coding-rules/ui-variables 五件套一同引入（特色主题 Token 在 AppearanceVariable.css） |
| `Drawer` | 通用抽屉（侧滑 / 底滑）。`placement`：left 从左往右 / right 从右往左 / top 从上往下 / bottom 从下往上；页头 + 内容区 + footer 插槽；`v-model` 显隐，Teleport 挂 body；`size` 控宽/高；`zIndex` 对齐全站弹层档位 |
| `CoverCurtain` | 封面幕布。壁纸 + 标题 + 进入；`syncFooter` + `useCoverCurtainVisible` 藏页脚（跨项目可关） |
| `CaptchaDialog` + `SlideCaptcha` | 滑块验证码；底图**缺省程序化绘制（零外发请求）**，`remote-wallpaper` / `wallpaper-url` 显式开启远程底图（会向所配地址外发请求）或自定义图 |
| `DeleteConfirm` | 删除确认气泡 |
| `BackToTop` | 返回顶部。滚动超 300px 显示；`target` 监听滚动容器；`inline` 锚定容器内右下角（默认 Teleport 视口右下） |
| `SiteIntro` | 进站开场。`logo` / `siteName` / `slogan` / `skip` / `routeName` / `skipRouteNames` 由业务注入（不强制 vue-router） |
| `SkillItem` | 软件技能图标项。`icon` 支持阿里 iconfont 与 jpeg/png/webp/svg 地址；`#icon` 插槽传内联 SVG；内置 Tooltip 全名 |
| `QrOverlay` | 二维码弹窗。自建 Teleport 壳；`src` / `tip` 由业务传入 |
| `Clock` | 模拟时钟。刻度表盘 + 时 / 分 / 秒三针，JS 每秒走时；`size` 控制直径 |
| `SplitPane` | 分栏拖拽（左右两栏 + 居中把手列，形态对齐 LocalOrator 工作台分栏）。拖动把手调整左栏宽度（`min-a` / `min-b` 双向最小宽约束），双击恢复均分；`v-model:locked` 锁定（把手隐藏、线体原位）；`storage-key` 组件内持久化左栏宽度与锁定态；列宽直写 DOM + rAF 节流（拖动不卡顿）；≤ `wide-min`（缺省 1024）单列堆叠；`lock-hotkey`（缺省 alt+l）快捷键切换锁定态（空串关闭，输入区不触发）；`#a` / `#b` 双插槽，`@pane-resize` 拖动中回抛右栏实时宽度 |
| `Keyboard` | Mac 键盘概念元素（六行键位数据驱动渲染；`pressedCodes` 外部键位联动高亮） |
| `Timeline` | 时间线。按时间戳排列 activity · completed/active/pending · 自定义节点色/尺寸/图标 · 时间戳侧旁或置顶 |
| `Divider` | 分割线。水平/垂直 · 线上文案与左/中/右对齐 |
| `Calendar` | 日历。月视图 · 今日/事件高亮 · 可折叠网格 · 底部事件摘要；`v-model` 选中日；艺术色经组件 Token 接入外观换肤 |
| `Picture` | 图片。object-fit · 占位/失败插槽 · 懒加载 · 点击大图预览（多图切换） |
| `ZoomSlider` | 缩放滑杆。「缩小 − / 滑杆 / 放大 +」三段一体（± 为 SeedButton pearl 玻璃圆形按钮 16×16px，按 `step` 步进，到边界自动禁用 + 进度填充轨道）；`v-model` 数值绑定，`min` / `max` / `step`，`show-value` + `unit` 可选展示当前值；适用于图片缩放 / 画布比例 / 视图调节，纯数值滑杆用 Forms `Slider` |

### 🔹 Animation · 过渡动画

| 组件 | 说明 |
|------|------|
| `BlurWipe` | 全屏模糊扫过。垂直磨砂帘横向扫过（`backdrop-filter` + mask 羽化）；`play('ltr'\|'rtl')` 触发左→右 / 右→左；默认约 1.7s，`duration` / `blur` / `bandWidth` / `zIndex` 可配；`@start` / `@end`；`prefers-reduced-motion` 降级短促淡雾 |

### 🔹 ConceptualEle · 概念元素

| 组件 | 说明 |
|------|------|
| `Robot` | **可选 IP 装饰件**（概念元素；跨项目可不引入）。`moods` / `ariaLabel` / 偏移由业务注入；单击气泡 / 双击变形 |
| `Time` | **可选时间云卡**（概念元素）。`day` / `date` / `time`；`icon` 阿里 iconfont 或 `#icon` SVG；悬停展开；`@action` 业务接管 |
| `Background` | **可选背景纹**（`type=grid` 细密网格首页同款 / `type=checker` 棋盘格）。父级相对定位；`opacity` / `masked` 顶部径向渐隐 |

### 🔹 LargeModel · 大模型对话

| 组件 | 说明 |
|------|------|
| `AnswerLoading` | 回答加载指示。文字扫光（字色 `--title`，光斑 `color-mix(--primary, --bg)` 随外观联动）；`text` / `size`（默认 16） |
| `PromptBar` | 问答输入框。多行输入 + 模型徽章（下拉列出当前模式可用模型，向上弹出；**模式切换开关仅客户端显示**——网页端仅密钥模型）+ `#style-entry` 插槽（业务自绘回复风格入口）+ 联网搜索（`v-model:webSearch`）+ 图片附件 + 发送/停止；`loading` 时发送位变停止 |
| `LikeUnlike` | 点赞 / 点踩。`v-model`：`like` / `unlike` / `''`；`like-label` / `unlike-label` 可覆写 |
| `HistoryRecords` | 历史记录卡片。标题省略号截断 + 置顶图钉角标 + 时间行；`current` 命中项高亮描边；「···」圆钮仅悬停卡片浮现（菜单打开中保持），悬停圆钮弹出菜单（置顶 / 重命名 / 删除（菜单内二次确认后派发）/ 批量操作（组件内置：卡片复选 + 操作条「全选 / 已选计数 / 取消 / 删除选中」，删除二次确认后 `@batch-remove` 派发选中项，Esc 逐级退出），Teleport fixed 贴边翻转，移入菜单保持、移出延迟关闭，Esc / 点击外部兜底）；重命名就地编辑（Enter / 失焦确认，Esc 取消）；`@select` / `@pin` / `@rename` / `@remove` / `@batch` 业务接管；图标内联 SVG 不依赖宿主图标体系 |
| `ModelManager` | 模型管理弹窗。密钥列表（使用中标记 + 编辑 / 删除，二次确认）/ 新增密钥（服务商推荐徽标 / base_url / model / api_key + 连接测试）/ 清除全部；`v-model` 显隐；宿主经 `#offline` 插槽注入本机离线面板成 API Key + 离线双页签（插槽注入即启用；网页端宿主注入引导内容——离线仅客户端可用，`offline-downloading` 传入下载态拦截关闭）；接入教程经 `open-guide` 事件由宿主承接；嵌套子弹层 z-index 3300 / 3400 |

### 🔹 LayoutSuite · 布局套件

| 组件 | 说明 |
|------|------|
| `PageHeader` | 页眉（56px，形态对齐 LocalOrator AppHeader）。品牌区：Logo 精美动效（默认显示）+ `@brand-click`；中部 NavMenu 顶部导航（可选显示，`nav-items` / `nav-active` / `nav-shape`）；右侧动作区：主 CTA（`action-label`，`@action`）+ `#actions` 自定义功能小图标 + 外观主题入口（默认显示）；`sticky` 吸顶；`plain` 素净态 |
| `PageFooter` | 页脚（48px）。版权默认水平垂直居中；`show-beian` 开启后版权居左、备案居右（`beian` 缺省内置模拟备案号，项支持 `{ text, href }` 新窗口跳转）；`#beian` 插槽完全自定义备案区 |
| `Sidebar` | 侧边栏双类型分发壳（`variant`：`model` 模型应用类缺省 / `admin` 后台管理类），两类均支持展开 / 收起（`v-model:collapsed`），属性 / 事件 / 插槽全量透传。**model（模型应用类，大模型问答形态，展开 234px / 收起 46px）**：页签区（`tabs` / `v-model:tab`，可选；`tab-icons` 页签图标 label→组件（缺省内置 经典 / 演说 图标），图标+文字铺满侧栏宽；收起态顶部模式钮展示「将切往」模式图标、点击切换模式（保持收起态）；`#tabs` 插槽自定义）+ 新建（`create-label`，`@create`）+ `#actions` 自定义功能行（浏览器等，`actions` 数据收起态转图标）+ 历史记录搜索行（形态对齐 LocalOrator：「图标+文字」标签绝对定位常驻，SeedSearch 24×24 芯片常驻右侧，聚焦 / 有关键词时铺满整行、标签淡出让位；按标题内置过滤）+ HistoryRecords 卡片（事件全量透传）+ 底栏 `#bottom` 自定义（上传等）与展开 / 收起钮；置顶记录固定列表顶部；收起态悬停「历史」出浮层（搜索 + 卡片列表，可移入保持）。**admin（后台管理类，展开 234px / 收起 48px，形态对齐 agent-coding-kit 文档侧栏）**：`items` 传 `AdminSidebarNode` 分组树（`{ key, label, icon?, tag?, children? }`，icon 内联 SVG 仅收起态图标列用）+ `current-key` 高亮 + `@node-click` 全量回抛；展开态 SeedTree 手风琴树形；收起态一级分类图标列，悬停弹出树形子菜单浮层（顶部与图标行对齐，树内滚动定位当前项）；`storage-key` 传入时收起态组件内 localStorage 持久化；右缘骑缝圆形切换钮 |
| `SettingsShell` | 设置壳（聚合设置弹窗统一基座，形态对齐 LocalOrator SettingsDialog）。SeedDialog 宽幅弹窗（缺省 `min(860px, 100%)` / z-index 3200）+ 左侧分组导航（`panes` 缺省内置：基础「系统外观」、状态「资源监控 / 存储监控」、功能「接入密钥 / 离线模型」，项 `{ key, label, group?, icon? }`）+ 危险操作「清空缓存」贴底（`show-clear-cache` 可关，`@clear-cache` 业务接管二次确认）+ 右侧内容区 `#pane-<key>` 插槽优先承接业务面板，**缺省内置面板**——resource 资源监控（`resource-sample` 桌面采样回调（返回 SettingsResourceSample：系统 / 应用内存三段占比条 + CPU + 模块表）/ JS 堆降级采样，`resource-interval` 缺省 2s）· storage 存储监控（localStorage 占用 / 配额 / 条目统计 + `storage-prefix` / `storage-group-of` 分组柱状图 + 近 7 日趋势折线面积图，每日快照自动记录）· api-key 接入密钥（内嵌 SeedModelManager 密钥管理）· offline 离线模型（桌面能力引导，业务经插槽注入面板），插槽未传即渲染内置、已传则覆盖；`v-model` 显隐、`v-model:pane` 当前页签（打开直落）、`@pane-change` 切换回抛 key |

---

## 📌 尺寸体系

| 档位 | 高度 | 字号 |
|------|------|------|
| `large` | 36px（`--size-36`） | 输入 14px · 占位 12px |
| `default` | 30px（`--size-30`） | 输入 14px · 占位 12px |
| `small` | 24px（`--size-24`） | **12px（强制）** |

## 🧩 新增组件流程

1. 判定边界：跨业务通用 → coding-ui；单业务专属 → `components/<业务域>/`
2. 由使用者指定分类目录（Basics / Forms / Datas / FilePre / Notices / Others / Navigations / ConceptualEle / LargeModel / Animation）
3. 按 `COMPONENTS.md` 规则编写（文档头 + Token 样式 + senro- 前缀 + 无障碍）
4. 全局搜重名 → 注册即生效（自动导入）→ **同步更新本文件速查表**

## 🧪 自动化测试（Vitest + @vue/test-utils）

- 运行：`pnpm test`（单次）/ `pnpm test:watch`（监听）；配置 `vitest.config.ts`（jsdom 环境，LargeModel 族 `~` 垫片与预览站同口径）
- 用例目录 `tests/`：
  - `exports.test.ts` — 制品出口完整性：11 个分类桶 + 根入口全量导出可解析、`Seed*` 组件形态合法、全量插件 `install` 可安装
  - `basics.test.ts` — Button / Logo / Scrollbar / Checkbox
  - `datas.test.ts` — Badge / ClientDownload（平台图标 · 当前系统绶带 · download / disabled）
  - `large-model.test.ts` — LikeUnlike / HistoryRecords（菜单悬停 · 批量态勾选与删除二次确认 · 重命名 · 单条删除二次确认）
  - `layouts.test.ts` — PageHeader（页眉）/ PageFooter / Sidebar（展开收起 · 搜索过滤 · 事件回抛）/ SettingsShell（设置壳：分组导航 · 插槽页签 · 清空缓存）
- 约定：Teleport 浮层（菜单 / 确认面板）断言走 `document.body`；新增 / 修改组件须同步补测试
