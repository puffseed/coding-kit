# Theatre.js · 可视化动作编排

> 标签：`animation` · `timeline` · `studio` · `three`  
> Vue3/TS：可用（常与 Three/Tres 联用）

## 何时使用

- 需要「像剪辑软件一样」调关键帧的 Web 动画，尤其 3D/复合场景
- 设计与开发共享同一时间轴资产

## 何时不用

- 简单 UI 补间 → Anime / Motion / CSS
- 生产包不想带 studio → 仅用 core，studio 限开发态

## 安装

```bash
npm i @theatre/core @theatre/studio
```

开发环境再 `studio.initialize()`；生产勿打包 studio。

## Agent 要点

1. **core / studio 分离**：studio 仅 dev。
2. 对象绑定与 Vue 组件生命周期对齐，卸载取消订阅。
3. 与 TresJS/Three 场景共享同一 clock 意识，避免双 rAF 打架。
4. 版本与序列化 JSON 进 Git，便于回放。

## 官方

- https://www.theatrejs.com/  
- https://github.com/theatre-js/theatre
