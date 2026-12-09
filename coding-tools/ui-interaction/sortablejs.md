# SortableJS + vue.draggable.next · 拖拽排序

> 标签：`dnd` · `sortable` · `list` · `vue3`  
> Vue3/TS：常用

## 何时使用

- 列表/看板拖拽排序、跨列表拖放

## 何时不用

- 画布自由拖拽变形 → Interact / Konva
- 物理抛掷 → Matter.js

## 安装

```bash
npm i sortablejs vuedraggable@next
```

## 示例

```vue
<script setup lang="ts">
import draggable from 'vuedraggable'
import { ref } from 'vue'
const list = ref([{ id: 1, name: 'A' }, { id: 2, name: 'B' }])
</script>

<template>
  <draggable v-model="list" item-key="id">
    <template #item="{ element }">
      <div>{{ element.name }}</div>
    </template>
  </draggable>
</template>
```

## Agent 要点

1. `item-key` 必填且稳定。
2. 移动端加 `delay`/`touchStartThreshold` 减少误触。
3. 与虚拟列表结合时需验证兼容性。

## 官方

- https://sortablejs.github.io/Sortable/  
- https://github.com/SortableJS/vue.draggable.next
