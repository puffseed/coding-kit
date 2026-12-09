# coding-kit · 森罗开源三件套 + 编码入口

独立维护的规范与组件资产库。业务仓（如 `OratorBuddy`）内同名路径为使用副本；**在业务仓改动下列任一资产后，须同步回本目录**（见 `open/.cursor/rules/sync-coding-kit.mdc`）。

| 路径 | 说明 |
|------|------|
| `coding-rules/` | 规则与 ui-variables Token 底座 |
| `coding-tools/` | 开源工具选型手册 |
| `coding-ui/` | 组件库（根入口 `index.ts`） |
| `AGENTS.md` | 编码入口与按需加载调度表 |

协作语言：`zh-CN`。品牌：`senro` / `coding-ui` / 森罗开源。

---

## 新手指引：从零用起来

### 1. 先搞清四件东西各干什么

| 资产 | 一句话 | 你什么时候碰它 |
|------|--------|----------------|
| **`AGENTS.md`** | **唯一入口**：告诉 AI「这个任务该读哪些规范」 | 每次改代码前扫一眼场景表；不要通读整库 |
| **`coding-rules/`** | 怎么写代码、怎么用 Token、CloudBase / API Key 约定 | 改业务逻辑、样式、云能力时按场景打开对应文件 |
| **`coding-ui/`** | 可复用 Vue 组件 + 自动挂上 Token 样式 | 页面里用按钮/弹窗/表单等；`main.ts` 一次 `app.use` |
| **`coding-tools/`** | 「缺能力时」查开源库怎么选、怎么接 | 需要动画 / 图表 / 编辑器等新能力时才打开；默认不读 |

**硬原则**：三件套必须**整套携带**；只拷其中一个无法开箱使用。`coding-tools` 随仓携带，但 **Agent 未命中工具场景时禁止通读**。

---

### 2. 拷进新项目（5 分钟）

1. 从本目录（或已同步的业务仓）复制这四项到目标仓库根目录（或约定路径）：
   - `coding-rules/`
   - `coding-tools/`
   - `coding-ui/`
   - `AGENTS.md`
2. Vue 3 业务仓在 `main.ts` 接入组件库（会自动引入 `ui-variables` 五件套样式与外观初始化）：

```ts
import codingUI from '@/coding-ui' // 路径按你仓内实际位置调整

app.use(codingUI, {
  appearanceStorageKey: 'senro:<project>:appearance-mode',
})
```

3. 确认仓库根（或 AI 能发现的位置）有 `AGENTS.md`，作为 Agent 的调度入口。  
4. 样式与 Token 不要在业务里重复定义核心变量；改色 / 间距先改 `coding-rules/ui-variables/VariableRegistry.md`，再在业务仓执行 `npm run sync:vars`（若该仓已接入同步脚本）。

更细的组件清单与示例见 [`coding-ui/README.md`](./coding-ui/README.md)。

---

### 3. 和 AI 一起写代码时怎么「按需加载」

不要把整个 `coding-kit` 塞进上下文。正确流程：

```
定任务场景
  → 打开 AGENTS.md，对照「场景 → 最小加载矩阵」
  → 只读「必载」列里的文件（通常 1～4 个）
  → 写代码 / 改 UI
  → 未命中的插槽、PreView HTML、整本 coding-tools 一律不读
```

**最常见起步组合**（任意改代码）：

1. `AGENTS.md`（扫场景表）  
2. `coding-rules/code-rules/CodeConduct.md`  
3. 再按技术栈叠加其一：`Vanilla.md` / `Vue3.md` / `Nuxt.md`  
4. 若写业务逻辑：再叠 `QualityBaseline.md`

**只改 UI / Token**：`Design.md` + `ui-variables/VariableRegistry.md` 对应节（改完跑 `sync:vars`）。  
**查组件怎么用**：`coding-ui/README.md` + `coding-rules/code-rules/Components.md`。  
**要接新开源库**：先 `coding-tools/README.md` 索引 → 只开命中的 1～3 个工具 md。

完整矩阵与禁载列表以 [`AGENTS.md`](./AGENTS.md) 为准，本 README 不重复全文。

---

### 4. 各目录里新手先认这些文件

#### `AGENTS.md`

- 场景表：任务类型 → 必载 / 禁载  
- 技术识别表：看仓库信号选框架规范  
- 极简共性：Token、注释、CloudBase、API Key 等摘要  

#### `coding-rules/`

| 插槽 | 目录 | 新手何时打开 |
|------|------|--------------|
| 代码规则 | `code-rules/` | 写/改代码必相关 |
| 界面变量 | `ui-variables/` | 改色、间距、字号、动效、外观 |
| CloudBase | `cloudbase/` | 云函数 / 文档库 / PG / 存储 / Auth |
| 接入 AI | `ai-integration/` | API Key 录入与调用 |
| 预览 | `PreView/` | **只在浏览器打开验收**，勿喂给 AI |

插槽说明见 [`coding-rules/README.md`](./coding-rules/README.md)。

#### `coding-ui/`

| 文件 | 用途 |
|------|------|
| `index.ts` | Vue 插件：注册组件 + 引入 Token + 外观 |
| `README.md` | 组件速查 / 用法 |
| `COMPONENTS.md` | 改组件实现时的规范 |
| `Others/Appearances/` | 主题切换弹窗与外观状态 |

#### `coding-tools/`

| 步骤 | 做什么 |
|------|--------|
| 1 | 读本目录 `README.md` 的场景 → 工具索引 |
| 2 | 只打开命中的单份工具 md（如 `animation/animejs.md`） |
| 3 | 优先复用仓内已有工具 / `coding-ui`，手册用于补缺而非平行造轮子 |

---

### 5. 第一条业务页建议路径（Vue 3）

1. `app.use(codingUI, …)` 已接入。  
2. 在页面里直接使用已注册组件（如 `SenroButton`、`SenroInput`、`SenroDialog` 等，以 `coding-ui/README.md` 为准）。  
3. 样式只用 Token：`var(--*)`；字号档位同时配行高（`--fs-*` + `--lh-*`）。  
4. 弹窗正文自带四边内边距（`SenroDialog` 正文区默认贴边，细节见 `Components.md`）。  
5. 深浅色视觉：浏览器打开 `coding-rules/PreView/*.html` 人眼验收。

---

### 6. 维护与同步（本 kit ↔ 业务仓）

| 动作 | 约定 |
|------|------|
| 在本目录演进规范 / 组件 | 这是独立维护源；合并进业务仓时整套覆盖同名路径 |
| 在 `OratorBuddy` 改了三件套或 `AGENTS.md` | 必须镜像同步回本目录 |
| Issue 修复 | 默认**不要**为修业务 Issue 改三件套 / `AGENTS.md`（见 OratorBuddy 侧规则） |

---

### 7. 新手自检清单

- [ ] 四项齐全：`coding-rules` + `coding-tools` + `coding-ui` + `AGENTS.md`  
- [ ] Vue 项目已 `app.use(codingUI, { appearanceStorageKey })`  
- [ ] 改代码前先看 `AGENTS.md` 场景表，未通读全库  
- [ ] 改 Token 走 `VariableRegistry.md` → `sync:vars`  
- [ ] 新开源能力先查 `coding-tools` 索引，且未与现有组件重复造轮子  
- [ ] PreView 只在浏览器验收，未把 HTML 全文塞给 AI  

更细的调度与硬约束：**始终以 [`AGENTS.md`](./AGENTS.md) 为唯一权威入口。**
