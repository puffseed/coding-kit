# 插槽一 · 代码规则（code-rules）

> **定位**：本插槽是 **原生（HTML / CSS / CSS3 / JavaScript）· Vue 3 · Nuxt.js** 项目的 AI 编码规则层——怎么写代码、怎么分层、怎么自检。
> **适用对象**：独立开发者 / 企业级 FDE。**不包含**：后端语言（Java / Go / Rust / C++ / C#）、容器编排、桌面壳（Electron）、React / Next 等非 Vue 生态内容（不在本规则库范围内）。
> **协作语言**：简体中文。品牌：**森罗开源 / senro / coding-ui**。
> **冲突**：以目标业务仓库已定稿实现为准。

---

## 1. 本插槽文件清单

| 文件 | 职责 | 何时加载 |
|------|------|----------|
| [`CodeConduct.md`](./CodeConduct.md) | AI 编码行为准则（先思考、简洁、精准修改） | 任意**改代码**任务前（**必载**） |
| [`QualityBaseline.md`](./QualityBaseline.md) | 规范 / 质量 / 可维护性基线 | 编写 / 修改业务代码 |
| [`Vanilla.md`](./Vanilla.md) | 原生 HTML5 / CSS3 / JavaScript 规范 | 仓库无框架信号（`index.html` + 原生 JS） |
| [`Vue3.md`](./Vue3.md) | Vue 3 + TypeScript + SCSS 规范 | 仓库含 `*.vue` / `<script setup>` |
| [`Nuxt.md`](./Nuxt.md) | Nuxt.js 规范（SSR / SEO / 环境变量） | 仓库含 `nuxt.config.*` |
| [`Design.md`](./Design.md) | 界面设计规范（布局 / 样式 / 主题 / 响应式） | UI / 布局 / 主题 / 响应式任务 |
| [`Components.md`](./Components.md) | coding-ui 组件接入标准 | 选用 / 接入可复用组件 |

---

## 2. 框架识别（开发前 30 秒）

| 仓库信号 | 加载文件 |
|----------|----------|
| `index.html` + 原生 JS（无框架依赖） | `Vanilla.md` |
| `*.vue` · `<script setup>` | `Vue3.md` |
| `nuxt.config.*` · `pages/` 或 `app/` | `Nuxt.md`（覆盖 Vue3 通用约定） |

**禁载**：与本仓技术栈无关的框架文件（如 Vue 仓不载 `Vanilla.md` 全文；原生仓不载 `Vue3.md` / `Nuxt.md`）。

---

## 3. 共性约定（所有技术栈通用）

- **语言**：TypeScript 优先；原生 HTML 项目可用 JavaScript，公共 API 建议 JSDoc / TS 声明。
- **样式**：SCSS 或 CSS；颜色 / 间距 / 字号引用 **ui-variables 插槽** Token（`var(--*)`），禁止业务内硬编码整套色板。
- **字阶 + 行高**：`--fs-*` 必须成对 `--lh-*`（见 `ui-variables/VariableRegistry.md`）。
- **事件**：业务处理函数 `handle` 前缀；Vue 对外事件 kebab-case。
- **注释**：**默认不写**；仅安全 / 权限、非直观业务规则、兼容 workaround、技术债四类关键处（权威定义见 `CodeConduct.md` §5 注释策略），`senro：` 前缀仅顺带使用。
- **包管理 / 构建**：以仓库 `package.json` / lockfile / `engines` 为准。

### 前端目录与质量落点

```
pages|views|app/     # 页面
components/          # 业务组件
composables/         # 逻辑复用（Vue3 / Nuxt：useXxx.ts）
api/                 # 请求封装
stores/              # 状态（Pinia 等）
utils/ · types/ · config/
coding-ui/     # 可复用 UI（若本仓采用）
```

| 维度 | 要求 |
|------|------|
| 门禁 | ESLint + Prettier + `tsc` / `vue-tsc`；提交钩子强制 |
| 接口 | 统一请求封装与错误处理；与后端信封对齐 |
| 性能 | 条件渲染得当；列表稳定 key；卸载清理定时器 / 监听 / 请求 |
| 安全 | 不信任 URL / 用户输入；防 XSS |

---

## 4. 自检清单（提交前）

- [ ] 已遵守 `CodeConduct.md` · `QualityBaseline.md`
- [ ] 已识别技术栈并只加载对应框架文件
- [ ] 门禁通过；目录落点正确；无未登记技术债
- [ ] 注释仅覆盖关键处（无显而易见解释性注释 / 逐区块模板注释）
- [ ] Token 合法；`--fs-*` / `--lh-*` 成对；副作用已清理
- [ ] Nuxt 已确认 SSR / 客户端边界（`<ClientOnly>`）
- [ ] 使用 coding-ui 时符合 `Components.md`

---

*森罗开源 · code-rules 插槽 · 2026-11-29*
