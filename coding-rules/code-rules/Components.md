# UI 组件接入标准（coding-ui）

> **定位**：`coding-ui/` 全量组件的**接入标准与复用规则**——AI 开发时「选组件、接组件」的唯一依据。  
> **加载时机**：编写 / 修改业务代码需要选用或接入 coding-ui 组件时，按需载入本文件（速查表可整读，禁通读组件源码）。  
> **配套**：组件速查（说明 / props 细节）见 `coding-ui/README.md`；组件实现规范见 `coding-ui/COMPONENTS.md`；视觉 Token 见本插槽 [`Design.md`](./Design.md) + [`../ui-variables/`](../ui-variables/README.md)。  
> **语言**：简体中文。

---

## 一、通用接入标准（总则）

1. **复用优先**：业务中需要 UI 能力时，**先查本标准与 `coding-ui/README.md` 速查表**，已有组件直接复用；确认无适配组件才允许新封装。
2. **自动导入**：采用自动导入的仓库（如 Nuxt `nuxt.config.ts` 配置，`pathPrefix: false`）模板内**直接用文件名调用**，无需 import；类型（如 `SenroViewerImage`、`SenroLayoutMode`）经 `import type { ... } from '.../coding-ui/<目录>/<组件>.vue'` 引入。关闭自动导入的仓库按路径显式 import。
3. **Token 强制**：组件内样式一律走站点 Token（`--title` / `--surface` / `--primary` 系等，权威源 `../ui-variables/`），禁止硬编码色值 / 间距；外观（浅 / 深色 + 特色主题）通过 Token 自动联动。
4. **业务不写死**：组件不得内置业务路由 / 品牌文案；品牌、文案、图源一律经 props / 插槽注入。
5. **无障碍**：交互组件保留 `aria-label` / `role` / 键盘可达；图标按钮必须有语义标签。
6. **新组件同步（强制）**：每次封装新组件（或能力重大变更），**必须同步更新本文件的对应目录接入标准条目**，并同步 `coding-ui/README.md` 速查表与（实现层面的）`coding-ui/COMPONENTS.md` 登记目录。漏登记视为未完成。

---

## 二、悬停提示标准（强制）

业务中一切「鼠标悬停显示提示文字」的场景，**统一使用 `coding-ui/Notices/SenroTooltip.vue`**：

1. **禁用原生 `title` 属性**：原生元素（`span` / `div` / `button` / `code` / `h*` 等）上的 `title` / `:title` 悬停显示的是浏览器原生气泡（样式不可控、深浅色不联动），**一律改用 SenroTooltip 包裹触发元素**。
2. **组件 attr 透传同样算原生 title**：`SenroButton` / `SenroSelect` 等 coding-ui 组件无 `title` prop，写 `:title` 会透传到内部原生元素产生同款原生气泡——同样禁止，改用 SenroTooltip 包裹。
3. **条件提示传空串**：SenroTooltip `content` 为空串或 `disabled` 时**不弹泡**（`hasContent` 守卫），条件提示直接 `:content="cond ? '提示文案' : ''"`，无需 `v-if` 分支复制按钮。
4. **弹窗内使用**：SenroTooltip 浮层默认 `zIndex: 1500`，低于弹窗遮罩（3100）——在弹窗内使用必须传 `:z-index="3200"`（低于 SenroConfirmBox 3300），否则气泡被遮罩遮挡。
5. **截断文本提示**：表格单元格 / 标题栏等做了单行省略（ellipsis）的文本，用 SenroTooltip 包裹展示完整内容；SenroTooltip 包裹层经 class 透传转块级（如 `display: block`）以保持内部省略号截断宽度。
6. **内置 SenroTooltip 的组件无需重复包裹**：`SenroHelpIcon` / `SenroRefreshIcon` / `SenroFilter` / `SenroLayoutSwitch` / `SenroSkillItem` 等组件内部已集成 SenroTooltip，业务直接传提示文案 prop 即可。

```vue
<!-- 标准：条件提示 + 禁用按钮解释 -->
<SenroTooltip :content="isBuiltinAdmin(row) ? '内置管理员不可删除' : ''">
  <SenroButton type="danger" size="small" round :disabled="isBuiltinAdmin(row)" @click="del(row)">删除</SenroButton>
</SenroTooltip>

<!-- 标准：截断文本完整提示 -->
<SenroTooltip :content="row.url" class="cell-clip"><!-- cell-clip: display:block -->
  <code class="res-code">{{ row.url }}</code>
</SenroTooltip>
```

---

## 三、组件接入标准清单

> 「接入标准」= 何时必须复用该组件 + 接入注意点；实现细节见各组件文档头与 `coding-ui/README.md`。

### Basics · 基础元素

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroButton` | 一切按钮动作（页面 / 弹窗 / 卡片操作列） | 主操作 primary、次操作 secondary、危险 danger；Pearl 质感随主题；禁用态解释见悬停提示标准 |
| `SenroCategory` | 分类 / 模式切换（chip 胶囊或分段） | 带计数徽标；`v-model` 绑定选中值；segmented 选中态滑块 = SenroButton 圆角主要按钮同款 Pearl 质感（主题色底 + 内嵌光影 + 顶部光斑/光泽，白字），颜色走 `--primary` 随外观联动 |
| `SenroFilter` | 列表筛选（漏斗 + 下拉单选） | 空串 = 全部；与搜索关键词叠加过滤 |
| `SenroSectionTitle` | 区块标题（四级 L1–L4 + 变体） | 标题文字是 prop（非原生 title） |
| `SenroCopyIcon` | 一键复制场景 | 库内 clipboard；可选 `notify` 抛 Toast |
| `SenroDeleteIcon` / `SenroRemoveIcon` / `SenroCloseIcon` | 删除 / 移除 / 关闭图标原子件 | 必须传 `label`（无障碍）；`SenroCloseIcon` 默认不弹悬停气泡（关闭叉号语义自明，label 仅作 aria-label），个别场景确需气泡可显式传 `tooltip` 并配 `tooltip-z-index` 高于所在遮罩层级 |
| `SenroHelpIcon` | 字段 / 标题旁的帮助提示 | 内置 SenroTooltip，传文案即可 |
| `SenroRefreshIcon` | 列表 / 数据刷新入口 | 内置 SenroTooltip；`disabled` 联动加载态 |
| `SenroEyedropper` | 从屏幕取色（EyeDropper API） | `@pick` 回抛 hex；不支持的浏览器自行降级 |
| `SenroClickPop` | 首页彩蛋装饰 | 不承载业务语义 |
| `SenroGrid` | 卡片 / 列表响应式栅格 | `:mobile/:tablet/:desktop/:wide` 四档列数 |

### Forms · 表单录入

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroInput` | 一切单行输入（含 password / number / tel / email 等原生类型） | 占位 12px / 输入 14px 统一已内置；**「文本框 + 密码框」组合必须 `guard-autofill`**（防浏览器灌入已存凭据）；悬停提示见悬停提示标准 |
| `SenroTextarea` | 多行文本（描述 / 简介 / 逐行清单） | 支持字数统计、autosize、mono 变体 |
| `SenroSelect` | 下拉单选（自绘下拉，Teleport 到 body） | 分组 / 键盘导航 / 清空；弹窗内层级无需处理（下拉自持 z-index）；贴近视口底部时 `placement="top"` 向上展开防遮挡（分页条已内置） |
| `SenroSearch` | 搜索框（折叠图标芯片 ↔ 展开输入） | 展开宽度可用 `--senro-search-expand` 覆盖；Pearl 主色质感随主题 |
| `SenroSlider` | 数值滑杆（百分比 / 范围） | 三档尺寸；`unit` 后缀展示 |
| `SenroCounter` | 步进计数（min / max / step） | 与 SenroSlider 二选一，小空间用 SenroCounter |
| `SenroColorPicker` | 取色（disc / square / gradient 变体） | 表单内直出（inline）或触发弹层 |
| `SenroDatetime` | 日期 / 月份 / 时间选择 | 清空表示「至今」等语义由业务解释 |
| `SenroImageUpload` | 单 / 多图片上传（dropzone / button / inline 三形态） | 体积超限内置提示；删除联动云文件由业务接管 |
| `SenroSwitch` | 布尔开关（显隐 / 启停） | 46×24 滑轨；选中态 `--primary` 随主题；`type="exquisite"` 精美样式：success 绿实色胶囊 + 纯白圆点滑块（无图标）+ 左侧状态圆点（与开关左右间距 12px，颜色随状态联动） |
| `SenroFilesUpload` | 文件上传（涂鸦文件袋；音视频 / 字体 / 图片 / 文档 / 视频常用格式） | `maxCount` / `maxSizeMB` 校验；重复文件与超限经 `@error` 抛文案；点击走 label 原生转发（勿改回 JS `input.click()`）；预览链路见 SenroFilePreview |
| `SenroCheckbox` / `SenroRadio` | 多选 / 单选原子件 | 表单分组时配合 label |

### Datas · 数据展示

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroCard` | 封面媒体卡片（作品集 / 资源 / 工具入口） | 16:9 封面三级兜底；`@action` 业务接管 |
| `SenroTag` | 状态 / 分类标签（格式徽标、语义状态） | 五语义色 × light/dark/plain × 三尺寸 |
| `SenroPagination` | 列表分页（总数 + 每页档位） | 配合分页 composable 切片 |
| `SenroProgressBar` | 进度展示 | — |
| `SenroTable` | 数据表格（columns 配置 + 插槽单元格） | 长文本列省略方案：列设百分比 `width` + 插槽内块级元素 `contain: inline-size` + ellipsis + SenroTooltip；`sortable` 行拖拽经 `@row-drop`；`wrap` 仅用于需换行列 |
| `SenroLayoutSwitch` | 表格 / 卡片布局切换 | 仅 ≥1025px 显示；偏好持久化由业务接管（后端白名单需同步） |
| `SenroEmpty` | 空态（整页 / 卡片 / 单元格内嵌 compact） | — |
| `SenroLazyLoad` | 大列表懒加载 | 首批建议约一屏；触底续载参数见组件文档头 |
| `SenroActionBar` | 批量操作吸底栏（默认批量删除；`#actions` 自定义操作 + 有内容才显示竖线） | `title` 是 prop（非原生 title） |
| `SenroBrowserWindow` | 另开窗口页 | 业务仓先 `configureBrowserWindow({ routes })` |
| `SenroCodeBlock` | 代码 / JSON 展示与编辑 | `maxHeightPx` 封顶滚动 |
| `SenroDragSort` | 拖拽排序（armed / gate 模式） | 排序确认后落库由业务接管 |
| `SenroCategoryManage` | 分类管理弹窗骨架 | 新增分类管理弹窗优先复用 |
| `SenroMarkdownEditor` | Markdown 编辑 | — |

### SenroFilePreview · 文件预览

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroFilePreview` | **文件预览统一入口**（业务只接这一个即可，auto 按扩展名分发） | 覆盖图片 / PDF / Word / PPT / Excel / 音视频 / 字体 / 文本；Office 系需公网 HTTPS；SSR 建议 ClientOnly |
| `SenroImageViewer` | 图片全屏灯箱（缩放 / 旋转 / 裁剪导出）；业务遇到图片预览可直接开灯箱 | `v-model:visible` + `v-model:index` + `:images`；弹窗场景 `:z-index="3200"` |
| `SenroPdfPreview` | PDF 内嵌（iframe 原生） | 移动端受限时工具栏新窗口兜底 |
| `SenroWordPreview` | Word / PPT / Excel（Office Online embed） | **src 必须公网 HTTPS** |
| `SenroMediaPreview` | 音频 / 视频内嵌（原生 media） | `kind` 缺省按扩展名推断 |
| `SenroFontPreview` | 字体样张（FontFace；`sampleLines` 可注入） | 卸载自动移除注册 |
| `SenroTextPreview` | 文本 / 网页（fetch / iframe sandbox） | src 须可跨域拉取；2MB 上限 |

### Notices · 反馈提示

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroTooltip` | **一切悬停提示（强制，见第二节）** | 空内容不弹泡；弹窗内传 `:z-index="3200"`；触发元素经默认插槽；`placement` 支持 12 向（`top` / `top-left` / `top-right` / `bottom*` / `left*` / `right*`） |
| `SenroFeedbackToast` + `useFeedbackToast` | 一切操作结果反馈（成功 / 失败 / 校验提示） | 根节点挂 `<SenroFeedbackToast />`；业务 `notify(文案)` |
| `SenroConfirmBox` | 危险 / 重要操作二次确认 | 破坏性操作 `type="danger"`；弹窗内 `:z-index="3300"` |
| `SenroLoading` | 全屏加载 | `siteName` 业务注入 |
| `SenroSegmented` | 轻量分段切换 | — |
| `SenroMessageAlert` | 页内静态提示条（四类语义色） | 不自动消失（区别于 Toast） |

### Navigations · 导航

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroTabbar` | 移动端底部标签栏 | 桌面自动隐藏；选中态业务接管 |
| `SenroQuickSwitch` | 快捷切换（Teleport 下拉面板） | featured 突出项 + `#icon` 作用域插槽 |
| `SenroNavDropdown` | 导航分类下拉 | — |

### Others · 组合交互件

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroDialog` | **一切标准弹窗（强制）**：页头标题 + 可滚动内容 + 页脚操作的模态业务（后台表单弹窗、查看弹窗、提示弹窗） | `v-model` 显隐；页脚传 footer 插槽或 `show-footer` 缺省【取消/确定】（confirm 不自动关闭，保存成功后业务自行关闭）；`zIndex` 档位：前台缺省 1000、后台业务 3100、弹窗之上叠层 3200（叠层之上的 SenroConfirmBox 传 3300、弹窗内 SenroTooltip 3400+）；宽度经 `width`、超长内容经 `maxHeight` 内部滚动；默认仅右上角关闭 / 页脚取消 / Esc 可关（点遮罩需显式 `maskClosable`）；遮罩 dim / blur、卡片 glass 毛玻璃；**弹窗正文必须自带包裹层提供内边距，且 padding 四边齐备**（SenroDialog 仅提供头部/底部内边距，正文区默认贴边；上下边距严禁写 0，底部必须留 `var(--size-16)` 级间距与页脚隔开——全出血海报 / 满宽卡片类内容同样经正文容器留出底部间距，不允许以「视觉满宽」为由把底边距写 0；多次返工教训，新增弹窗一律按四边齐备起手） |
| `SenroDrawer` | **侧滑 / 底滑面板**（管理抽屉、类型 CRUD、辅助配置） | `placement`：`left` / `right`（默认）/ `top` / `bottom`；`size` 控宽或高；`v-model` 显隐；页头 + 默认插槽 + `#footer`；叠在弹窗之上时 `:z-index="3300"`；点遮罩 / Esc 可关 |
| `SenroCoverCurtain` | 频道封面幕布（壁纸 + 进入） | 藏页脚用 `useCoverCurtainVisible` |
| `SenroCaptchaDialog` + `SenroSlideCaptcha` | 滑块验证码 | — |
| `SenroDeleteConfirm` | 轻量删除确认气泡 | 重量级确认用 SenroConfirmBox |
| `SenroBackToTop` | 返回顶部 | — |
| `SenroSiteIntro` | 进站开场动画 | props 业务注入 |
| `SenroSkillItem` | 软件技能图标项 | 内置 SenroTooltip 全名 |
| `SenroQrOverlay` | 二维码弹窗 | 自建 Teleport 壳 |
| `SenroVisitNotice` | 外链访问提示缺省页（跳转第三方链接前的安全提示层） | 整页缺省态；`targetUrl` 仅放行 http(s)，非法时按钮禁用；`continue` 事件由宿主页决定跳转方式 |
| `SenroClock` / `SenroKeyboard` | 概念装饰元素 | 不承载业务语义 |

### ConceptualEle · 概念元素

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroRobot` | IP 形象装饰（单击气泡 / 双击变形） | 不承载业务语义 |

### utils · 库内纯工具

| 工具 | 接入标准 |
|------|---------|
| `clipboard` | 复制能力（SenroCopyIcon 内部依赖） |
| `lunar` | 农历换算 |
| `captchaBackground` / `captchaBingWallpaper` | 验证码底图 |
| `loadFontFace` | 字体预览辅助（SenroFontPreview 内部依赖） |

### LargeModel · 大模型对话

| 组件 | 接入标准（何时复用） | 注意点 |
|------|---------------------|--------|
| `SenroAnswerLoading` | 对话流式生成中的「回答中」指示（贴在 AI 内容末尾） | `text` / `size`（默认 16）；字色 `--title`，扫光斑 `color-mix(--primary, --bg)` 随外观主题联动；支持 `prefers-reduced-motion` |
| `SenroAiPromptBar` | 创作空间等对话底栏（输入 + 模型徽章 + 附件 + 发送/停止） | 发送中 `loading` 时发送位变停止；模型探测与上传由业务接管 |
| `SenroEditor` | Markdown 长文编辑 / 只读预览（LargeModel） | `v-model:content` 为 Markdown 源；插槽 `#toolbar-extra` / `#ai` / `#footer` 预留 AI；保存 / 插图由业务事件接管 |

---

## 四、新组件同步规则（强制）

每次封装新组件 / 组件能力重大变更时，**同一批次内**完成三处同步，缺一视为未完成：

1. **本文件**：在对应目录的接入标准清单中新增 / 修订条目（组件名 + 接入标准 + 注意点）；
2. **`coding-ui/README.md`**：同步组件速查表与目录树注释；
3. **`coding-ui/COMPONENTS.md`**：同步登记目录（实现规范视角）。

同时自检：是否命中「悬停提示标准」（组件内置 SenroTooltip 则在注意点注明）；样式是否全 Token（外观联动）；有无写死业务。

---

*普菲森德开源 · code-rules 插槽 · 2026-11-29*
