# simplex-noise · 噪声纹理

> 标签：`noise` · `procedural` · `texture` · `generative`  
> Vue3/TS：优秀（纯函数库，易测）

## 何时使用

- 程序化地形、云雾、有机纹理、粒子扰动、生成艺术输入场
- 需要稳定、可种子复现的连续噪声（非 `Math.random`）

## 何时不用

- 只要一次随机数 → `Math.random` / `crypto.getRandomValues`
- 需要加密安全随机 → Web Crypto，不是噪声库

## 安装

```bash
npm i simplex-noise
```

## Vue3 + TS 最小示例

```ts
import { createNoise2D } from 'simplex-noise'

const noise2D = createNoise2D(() => Math.random())

/** 将噪声映射到 0..1 */
export function fbm(x: number, y: number): number {
  let value = 0
  let amp = 0.5
  let freq = 1
  for (let i = 0; i < 4; i++) {
    value += amp * noise2D(x * freq, y * freq)
    amp *= 0.5
    freq *= 2
  }
  return (value + 1) / 2
}
```

与 p5 / canvas 结合：在像素循环或粒子更新里采样 `noise2D(x * scale, y * scale + t)`。

## Agent 要点

1. API 以版本为准：v4 常用 `createNoise2D` / `createNoise3D` / `createNoise4D`。
2. 需要可复现结果时注入固定 seed 的 PRNG（如 alea），不要直接用无种子 `Math.random`。
3. 频率（scale）与 octaves（fbm）决定「斑块大小」；先调 scale 再堆 octaves。
4. 热路径避免每帧重新 `createNoise2D`。

## 官方

- https://github.com/jwagner/simplex-noise.js
