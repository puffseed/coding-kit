# Tone.js · 声音合成

> 标签：`audio` · `synth` · `web-audio` · `music`  
> Vue3/TS：可用（注意浏览器自动播放策略与用户手势）

## 何时使用

- 合成器、音序器、效果器链、互动声景、音乐可视化联动
- 需要比 HTMLAudio 更细的 Web Audio 图编排

## 何时不用

- 仅播放 mp3/音效 → `Howler.js` 或原生 `Audio` 更轻
- 视频音轨剪辑主导 → `ffmpeg.wasm` / 媒体元素

## 安装

```bash
npm i tone
```

## Vue3 + TS 最小示例

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import * as Tone from 'tone'

const started = ref(false)
let synth: Tone.Synth | null = null

async function handleStart() {
  await Tone.start()
  if (!synth) synth = new Tone.Synth().toDestination()
  started.value = true
  synth.triggerAttackRelease('C4', '8n')
}

onBeforeUnmount(() => {
  synth?.dispose()
  synth = null
})
</script>

<template>
  <button type="button" @click="handleStart">
    {{ started ? '再弹 C4' : '点击启用音频' }}
  </button>
</template>
```

## Agent 要点

1. **必须**在用户手势后 `await Tone.start()`，否则静音。
2. 组件卸载 `dispose()` 节点，避免音频图泄漏。
3. 调度用 `Tone.Transport`；UI 按钮只改 schedule，不要用 `setInterval` 打拍。
4. 移动端注意静音开关与中断（来电）；页面隐藏时可 `Tone.Transport.pause()`。

## 官方

- https://tonejs.github.io/  
- https://github.com/Tonejs/Tone.js
