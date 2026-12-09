# ffmpeg.wasm · 浏览器剪辑

> 标签：`video` · `audio` · `transcode` · `wasm` · `editing`  
> Vue3/TS：可用（注意包体、COOP/COEP、Worker 与内存）

## 何时使用

- 浏览器内转码、裁剪、拼接、抽帧、加字幕、导出 gif/webm/mp4
- 不想把用户媒体上传到服务器处理（隐私/成本）

## 何时不用

- 超大文件 / 长视频 → 服务端或桌面（Electron + 原生 ffmpeg）更稳
- 仅播放 → `<video>` / Plyr / Video.js
- 程序化生成讲解片脚本 → Motion Canvas

## 安装

```bash
npm i @ffmpeg/ffmpeg @ffmpeg/util
```

## Vue3 + TS 最小示例

```ts
import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile, toBlobURL } from '@ffmpeg/util'

const ffmpeg = new FFmpeg()

export async function loadFfmpeg(baseURL: string) {
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  })
}

export async function trimToWebm(input: File, ss: number, t: number): Promise<Blob> {
  const name = 'in.mp4'
  await ffmpeg.writeFile(name, await fetchFile(input))
  await ffmpeg.exec(['-ss', String(ss), '-i', name, '-t', String(t), '-c', 'copy', 'out.webm'])
  const data = await ffmpeg.readFile('out.webm')
  return new Blob([data], { type: 'video/webm' })
}
```

## Agent 要点

1. **SharedArrayBuffer** 多线程核心需要 COOP/COEP 头；静态托管/Vite 中间件需配置，否则退回单线程或加载失败。
2. 包体大：按需加载、给进度 UI（`ffmpeg.on('progress')`）。
3. 处理完 `deleteFile` 释放虚拟 FS；组件卸载注意中止任务。
4. Electron 场景可评估原生 ffmpeg 子进程，wasm 作 Web 版降级方案。
5. 编解码能力受 core 构建与浏览器内存限制；先小样验证再承诺格式。

## 官方

- https://ffmpegwasm.netlify.app/  
- https://github.com/ffmpegwasm/ffmpeg.wasm
