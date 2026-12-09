# Leaflet + vue-leaflet · 地图

> 标签：`map` · `geo` · `tiles` · `vue3`  
> Vue3/TS：常用

## 何时使用

- Web 地图标注、路线、简单地理可视化

## 何时不用

- 三维地球/海量矢量 → Mapbox GL / deck.gl 等另评
- 纯图表地理热力且无底图 → ECharts geo

## 安装

```bash
npm i leaflet @vue-leaflet/vue-leaflet
npm i -D @types/leaflet
```

## Agent 要点

1. 引入 Leaflet CSS；图标默认资源路径常需修。
2. 瓦片源遵守服务商 ToS 与密钥规范（勿提交 Key）。
3. 地图容器需明确高度。

## 官方

- https://leafletjs.com/
