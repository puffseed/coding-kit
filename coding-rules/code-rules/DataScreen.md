# 📊 数据大屏规范

> **定位**：网页端数据大屏（可视化驾驶舱 / 汇报屏 / 监控墙）的业务规范。
> **何时加载**：任务命中「大屏 / 驾驶舱 / 可视化墙 / 全屏展示页」时。
> **衔接**：渲染层仍遵守 `Vue3.md` / `Nuxt.md`（大屏多为 Vue 3 + Vite SPA）；图表库以仓库既有为准（默认 ECharts），本文件只管大屏特有的适配、性能与数据口径。

---

## 1. 场景识别与加载

| 信号 | 处理 |
|------|------|
| 固定比例全屏页、`transform: scale`、`1920×1080` 设计稿 | 本文件 + `Vue3.md` |
| 含大量图表 / 实时刷新 | 本文件 + 性能节；**禁 watch 实时订阅**（公开数据「进入拉取 + 手动刷新 + storage 信号」，见 cloudbase `ResourceSaving.md`） |
| 大屏组件想复用 coding-ui | 直接按需引入（见 `coding-ui/README.md`），Token 体系通用 |

## 2. 分辨率适配（三选一，全屏统一，禁止混用）

| 方案 | 实现 | 适用 |
|------|------|------|
| **scale 等比缩放（默认）** | 设计稿固定 `1920×1080`，外层容器 `transform: scale(min(w/1920, h/1080))` 居中，`transform-origin: left top`；监听 `resize` + `ResizeObserver` 更新比例 | 汇报屏 / 展厅固定比例大屏 |
| 流式栅格 | 百分比 / `clamp()` / Grid 自适应 | 常规网页里嵌的大数据页（非真大屏） |
| rem 适配 | `html font-size = vw 基准` | 移动优先的展示页 |

硬规则：
- scale 方案下**弹窗 / Tooltip / 下拉**会被一起缩放——浮层挂 `body`（Teleport）时需按缩放比反算尺寸；复杂交互大屏慎用 scale，改流式。
- 字号 / 间距引用 ui-variables Token；设计稿像素差值经缩放系数换算，禁止散落硬编码 px 魔法数。
- 地图 / ECharts 容器尺寸变化必须 `chart.resize()`（ResizeObserver 内），禁只缩放外壳导致图内模糊。

## 3. 图表（默认 ECharts）

- **按需注册**：`echarts/core` + 按用到的 `Chart` / `Component` / `Renderer` 注册（CanvasRenderer 为主），禁止 `import * as echarts from 'echarts'` 全量引入。
- 封装一个 `useChart(el, option)` composable：初始化、`resize` 监听、`setOption(notMerge: false)` 增量更新、组件卸载 `dispose()`——**禁止页面里散落 new echarts**。
- 统一主题：色板引用 ui-variables Token 组装 ECharts `color` / 轴样式，禁图表内另起一套色值；深浅色切换走 Token 重建 option。
- 数据更新：`setOption` 增量合并，禁整图重建；轮询刷新最小间隔 ≥ 30s 且页面不可见时暂停（`visibilitychange`）。

## 4. 性能与资源（大屏特有红线）

- 单屏图表数 ≤ 10；超宽表用虚拟滚动；粒子 / 动画特效在低端机上可关（`prefers-reduced-motion` / 配置开关）。
- 定时器 / `ResizeObserver` / WebSocket 组件卸载必须清理。
- 数据层收敛 `api/`：缓存 + 增量刷新，禁图表组件各自直拉接口；请求失败显示「数据更新于 HH:mm」降级文案而非整屏报错。

## 5. 自检清单（提交前）

- [ ] 适配方案三选一且全屏统一；浮层缩放反算正确
- [ ] ECharts 按需注册 + useChart 收口 + 卸载 dispose
- [ ] 刷新策略合规（≥30s 轮询、不可见暂停、禁 watch 订阅）
- [ ] 图表色板来自 Token；门禁（vue-tsc / ESLint）通过

---

*普菲森德开源 · code-rules 插槽 · 数据大屏 · 2026-12-22*
