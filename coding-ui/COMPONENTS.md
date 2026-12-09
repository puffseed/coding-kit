# coding-ui · 组件库规则（COMPONENTS.md）

> **何时加载**：仅 **新增 / 修改 coding-ui 可复用组件** 时加载本文件。业务页「选用已有组件」优先只读 `README.md` 速查表。  
> **定位**：普菲森德开源 coding-ui 唯一规则入口（归类、命名、尺寸、样式、文档）；**专属 Vue 3 + TypeScript + SCSS / Nuxt.js**。  
> **调度**：`AGENTS.md` 场景表。配套：`README.md` · `coding-rules/code-rules/Design.md` · `coding-rules/ui-variables/`（按需）。  
> **语言**：简体中文 · **品牌**：senro / coding-ui

---

## 1. 库定位与边界

| 判定 | 落点 |
|------|------|
| **可复用型 UI**（普菲森德开源生态内 Vue 3 / Nuxt 3 可拷贝复用） | `coding-ui/<分类>/`（本库） |
| **单页面 / 单业务模块专属**（如 PortfolioCover、ToolsCover） | `components/<业务域>/` |
| **纯业务数据渲染**（绑定业务 json 结构的视图） | `components/<业务域>/` |

**可复用铁律**

1. **不写死站点业务**：禁止 `@/config`、`@/api`、业务路由（如 `/admin`）、站点品牌文案作为组件必选依赖
2. **品牌 / 路由 / 二维码等由调用方注入**：props、`configure*`、或业务仓 `plugins` 注入
3. **业务逻辑单文件自包含**：组件专属逻辑（剪贴板 / 农历 / 验证码底图 / 字体加载 / 组合式 / 状态机）一律内联进组件 SFC——纯函数与实例态放 `<script setup>`，模块级单例与对外组合式 API 放普通 `<script>` 块具名导出（如 SenroFeedbackToast.vue 导出 useFeedbackToast）；不设独立 .ts 文件暴露在目录下，复制单个组件即开箱即用。例外：`Others/Appearances/`（外观业务：组件 + 逻辑 + 统一出口 index.ts 成套维护）
4. **行为型组件只提供能力**：打开窗口、关标签、幕布计数等；站点规则在业务仓配置
5. **Token 依赖 ui-variables**：目标项目需引入 `coding-rules/ui-variables` 五件套（或经 `coding-ui` 根插件自动引入）

**新增组件流程**：优先封装进 coding-ui → 由使用者指定分类目录 → 按本规则编写 → 同步更新 `coding-ui/README.md` 组件速查表。

---

## 2. 目录分类规范（七大类）

| 目录 | 职责 | 组件 |
|------|------|------|
| `Basics/` | 基础元素：按钮、标题、分类选择、筛选、图标类原子件 | SenroButton · SenroCategory · SenroFilter · SenroSectionTitle · SenroCloseIcon · SenroCopyIcon · SenroDeleteIcon · SenroRemoveIcon · SenroHelpIcon · SenroRefreshIcon · SenroEyedropper · SenroClickPop |
| `Forms/` | 表单录入：一切带 v-model 的输入型组件 | SenroInput · SenroTextarea · SenroSelect · SenroSearch · SenroSlider · SenroCounter · SenroColorPicker · SenroDatetime · SenroImageUpload · SenroSwitch · SenroFilesUpload |
| `Datas/` | 数据展示：卡片、标签、分页、进度、表格、缺省页等数据承载件 | SenroCard · SenroTag · SenroCornerRibbon · SenroPagination · SenroProgressBar · SenroStatCard · SenroTable · SenroLayoutSwitch · SenroEmpty · SenroLazyLoad · SenroDragSort · SenroMarkdownEditor · SenroCodeBlock · SenroActionBar · SenroBrowserWindow · SenroMarquee |
| `Navigations/` | 导航类：底部标签栏、快捷切换选择器、分类下拉、面包屑、侧栏菜单、分组手风琴导航菜单 | SenroTabbar · SenroQuickSwitch · SenroNavDropdown · SenroBreadcrumb · SenroSidebarMenu · SenroNavMenu |
| `Notices/` | 反馈提示：浮层提示、加载、轻切换 | SenroTooltip · SenroFeedbackToast（内联导出 useFeedbackToast） · **SenroLoading/**（组件 + senroLoadingTiming，同 Appearances 子目录模式） · SenroSegmented · SenroMessageAlert · SenroNoticeBoard · SenroConfirmBox |
| `Others/` | 组合交互件：弹窗、抽屉、幕布、验证码、外观业务等复杂组件 | SenroDialog · SenroDrawer · SenroCoverCurtain（内联幕布计数） · SenroCaptchaDialog · SenroSlideCaptcha（`remoteWallpaper` / `wallpaperUrl`） · SenroDeleteConfirm · SenroBackToTop · SenroSiteIntro（`skip` / `routeName`，弱化 vue-router） · SenroSkillItem · SenroQrOverlay · SenroClock · SenroKeyboard · SenroVisitNotice · Others/Appearances（SenroAppearanceThemeDialog · useAppearance · appearance） |
| `FilePreview/` | 文件预览：图片 / PDF / Office / 音视频 / 字体 / 文本 / Markdown / 网页内嵌预览（网页 · 平板 · 移动） | SenroFilePreview · SenroPdfPreview · SenroWordPreview · SenroImageViewer · SenroMediaPreview · SenroFontPreview（`sampleLines` 可注入样张） · SenroTextPreview · SenroMarkdownPreview · SenroHtmlPreview |
| `ConceptualEle/` | 概念元素：**可选**品牌 IP 装饰件（不承载表单/数据语义；跨项目可不引入） | SenroRobot |
| `Forms/SenroColorPicker/` | 取色器 + 色值类型同目录 | `SenroColorPicker.vue` · `colors.types.ts` · `index.ts`（`ColorGroupValue` 等；根入口再导出） |
| `Forms/SenroColorGroup/` | 方块/渐变面板（供 ColorPicker） | `SenroColorGroup.vue` · `index.ts`（类型从 ColorPicker 目录引用） |
| `LargeModel/` | 大模型对话：回答加载指示、提问输入条、Markdown 编辑器 | SenroAnswerLoading · SenroAiPromptBar · SenroEditor |
| `Animation/` | 过渡动画件：全屏 / 区域切换动效（行为型 `play()` API） | SenroBlurWipe |

归类原则：**按职责归类，不按使用页面归类**。一个组件只属于一个目录；拿不准时归 `Others/` 并在使用者确认后调整。

---

## 3. 命名规范

- **文件名**：`PascalCase.vue`，通用语义名（`SenroButton.vue`、`SenroCard.vue`），禁带业务前缀（✗ `PortfolioButton.vue`）
- **组件名（自动导入名）**：`coding-ui` 在 `nuxt.config.ts` 中以 `pathPrefix: false` 注册 → 模板内**直接用文件名**调用（`<SenroButton>`、`<SenroCard>`、`<SenroSectionTitle>`），无需 import；文件名即全局命名空间，**新增前必须先全局搜重名**
- **类型导出**：对外类型统一 `Senro` 前缀（`SenroButtonSize`、`SenroTagType`），并在 `<script setup>` 顶层 `export type`
- **样式类**：`senro-` 前缀 + BEM：块 `senro-button`、元素 `senro-button__text`、修饰 `senro-button--primary`；同一组件内禁出现第二前缀
- **事件**：业务语义事件用具名词（`change` / `enter` / `clear` / `close` / `action` / `detail`），动作回调函数 `handle` 前缀

---

## 4. 尺寸体系（强制）

| 档位 | 高度 | 字号 | 适用 |
|------|------|------|------|
| `large` | `--size-36`（36px） | `--fs-14` / `--lh-22` | 页面主操作、封面进入按钮 |
| `default` | `--size-32`（32px） | `--fs-12`~`14` | 常规表单与操作 |
| `small` | `--size-24`（24px） | **`--fs-12`（强制 12px）** | 密集工具页、卡片行内操作 |

- 尺寸枚举统一 `'large' | 'default' | 'small'`（仅两档的组件允许省略 `large`，禁止新增第四档）
- **small 档文字一律 12px**；同排布局的控件必须同档位对齐
- 尺寸只走 `--size-*` 档位 Token，禁止档位外裸写 px（如 `height: 28px`）；一次性大值须先在 `ui-variables/VariableRegistry.md` 登记档位

---

## 5. 样式规范（强制）

1. **Token 唯一来源**：颜色 / 文字 / 间距 / 圆角 / 阴影 / 动效一律引用 `coding-rules/ui-variables/` 的 CSS 变量（`--primary`、`--title`、`--size-*`、`--radius-*`、`--dur-*`、`--ease-apple`…），**禁止硬编码整套色板**；语义未知色（如遮罩 `rgba`）允许字面量但需注释；改值先改 `VariableRegistry.md` 再 `npm run sync:vars` 同步
2. **1:1 作用域**：样式写在本组件 `<style lang="scss" scoped>` 内，全局 Token / reset / 动画只在 ui-variables 维护，组件内不重复定义
3. **深色外观**：只用语义 Token（`--title` / `--surface`…），**禁止自行覆盖主题 Token**；`[data-theme='dark']` 适配由 Token 层自动完成，组件不需要写深色分支
4. **动效**：过渡用 `--dur-fast` / `--dur-base` + `--ease-apple`；入场复用全局 `anim` 工具类；`@keyframes` 用 `senro-` 前缀命名；复杂动效需响应 `prefers-reduced-motion`
5. **浮层规范**：任何弹层（下拉 / 气泡 / 弹窗 / 预览）必须 `Teleport to="body"` + `fixed` 定位 + 主动计算视口边界（参照 SenroTooltip / SenroSelect / SenroCard 描述浮层）；层级档位：SenroTooltip/下拉 `200~1400`，弹窗类参照 SenroDialog
6. **外观业务约定（2026-11）**：
   - 基础双外观（浅 / 深）Token 维护在 `ThemeVariable.css`；特色主题（森林 / 普菲森德开源AI生态 / 蝉鸣 / 枫叶 / 冰雪）维护在 `AppearanceVariable.css`——组件一律不感知具体主题，只引用 Token
   - **遮罩层**统一走 `--overlay`（弹窗全屏遮罩）/ `--overlay-thin`（毛玻璃轻遮罩），禁止各自字面量
   - **主色光晕 / 发光**用 `color-mix(in srgb, var(--primary…) N%, transparent)` 生成，随主题联动，禁止写死品牌蓝 `rgba`
   - 功能固定色（验证码 canvas 风景、取色器色板、代码高亮语法色、时钟 / 机器人拟物、沉浸式查看器黑底白 UI 等「组件内容实体」）允许固定，但须注释说明刻意不随主题
   - `var(--token, #fallback)` 形式的 fallback 值应对齐站点默认主题取值（如主色 fallback 用 `#0071e3`）

---

## 6. 组件编写规范（强制）

1. **文档头**：每个 `.vue` 顶部必须有 `<!-- 业务说明 -->` 块：职责、能力清单、约定，附 **使用示例**（含必填 props 与事件）
2. **Props**：必填项前置、可选项集中；布尔默认 `false`；所有 props 带单行注释；复杂结构用接口导出（如 `SenroSelectOption`）
3. **v-model**：输入型组件用 `defineModel` / `update:modelValue` + `change` 事件组合（参照 SenroInput / SenroSelect / SenroSlider）；行为型组件用显式事件（如 SenroCard 的 `@action`）
4. **副作用**：`window` / `document` 访问必须在 `onMounted` 之后（SSR 安全），监听器在 `onBeforeUnmount` / 浮层关闭时成对移除
5. **无障碍**：可交互元素提供 `aria-label`、`:focus-visible` 焦点环（`outline: 2px solid var(--primary)`）、键盘可达（Enter/Space/方向键参照 SenroSelect / SenroDeleteConfirm）
6. **图标**：内联 SVG（`currentColor` 描边、`aria-hidden="true"`）或 iconfont 类；独立图标封装为 `*Icon.vue` 原子件放 `Basics/`
7. **禁止事项**：✗ 业务文案 / 业务路由 / 业务数据结构写死为必选依赖 ✗ 从 `@/config`·`@/api`·业务 `components/` 硬导入 ✗ 在组件内请求业务接口
8. **库内组合**：允许相对 / `@/coding-ui/...` 引用同库组件与 utils（Nuxt 亦可依赖 pathPrefix 自动导入）；跨库禁止倒依赖业务仓

---

## 7. 使用规则（业务侧）

1. **直接调用**：模板内写全局名即可（`<SenroButton type="primary" round size="large">`），无需 import；如需类型引用：`import type { SenroButtonSize } from '@/coding-ui/Basics/SenroButton.vue'`
2. **业务接管行为**：展示型组件（如 SenroCard）只派发语义事件（`@action`），跳转 / 弹窗等业务行为由调用方决定，禁止组件内写死路由
3. **样式覆盖**：优先用 props / CSS 变量（如 SenroSearch 的 `--senro-search-expand`）；确需穿透时用 `:deep()` 并注释原因，禁止全局污染
4. **间距与布局**：组件不自带外边距（Block 间距由父级布局负责）；确需内置节奏的（如 SenroSectionTitle 的 `spacing`）以 props 开关暴露

---

## 8. 维护约定

- 新增 / 修改组件后**必须同步** `coding-ui/README.md` 的速查表
- 破坏性 props / 事件变更需在文档头标注「历史」说明迁移方式
- 废弃组件：先确认全项目零引用再物理删除，不留空壳文件
- AI 协作时先读 `AGENTS.md` → `CodeConduct` → 本文件 → `DESIGN` / WebVariable

---

*普菲森德开源 coding-ui · 与 AGENTS.md / coding-rules 配套 · 2026-11-18*
