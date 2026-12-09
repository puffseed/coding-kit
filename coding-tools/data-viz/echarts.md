# Apache ECharts + vue-echarts · 业务图表

> 标签：`charts` · `dashboard` · `vue3`  
> Vue3/TS：优秀（多数业务图表首选）

## 何时使用

- 折线/柱/饼/雷达/地图等常见分析图
- 需要主题、大数据采样、官方交互开箱

## 何时不用

- 极度定制 SVG 艺术图 → D3
- 生成艺术 → p5

## 安装

```bash
npm i echarts vue-echarts
```

## 示例

```vue
<script setup lang="ts">
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent])

const option = {
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', data: [120, 200, 150] }],
}
</script>

<template>
  <v-chart :option="option" autoresize style="height: 280px" />
</template>
```

## Agent 要点

1. **按需注册** series/component，避免全量 `import * as echarts`。
2. 主题色对齐 CSS Token，勿写死与产品无关的默认蓝紫。
3. 销毁/路由离开注意实例释放（vue-echarts 通常已处理）。

## 官方

- https://echarts.apache.org/  
- https://github.com/ecomfe/vue-echarts
