# canvas-confetti · 庆祝彩带

> 标签：`animation` · `confetti` · `celebration` · `fx`  
> Vue3/TS：优秀

## 何时使用

- 完成任务、首次保存成功、节日彩蛋的短促庆祝特效

## 何时不用

- 作为常驻背景 → tsParticles
- 减动效或严肃后台默认关闭

## 安装

```bash
npm i canvas-confetti
npm i -D @types/canvas-confetti
```

```ts
import confetti from 'canvas-confetti'

export function handleCelebrate() {
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 } })
}
```

## Agent 要点

1. 触发频率设冷却，避免连点卡顿。
2. `prefers-reduced-motion` 直接 return。
3. 自定义 canvas 时注意 z-index 盖住对话框。

## 官方

- https://github.com/catdad/canvas-confetti
