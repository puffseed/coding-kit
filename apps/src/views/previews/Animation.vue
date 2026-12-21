<script setup lang="ts">
import { ref } from 'vue'
import BlurWipe from '@coding-ui/Animation/BlurWipe/index.vue'
import Button from '@coding-ui/Basics/Button/index.vue'
import PreviewSection from './PreviewSection.vue'
import PreviewGroup from './PreviewGroup.vue'

const wipeRef = ref<InstanceType<typeof BlurWipe> | null>(null)
const label = ref('内容 A')

async function play(direction: 'ltr' | 'rtl' = 'ltr') {
  label.value = label.value === '内容 A' ? '内容 B' : '内容 A'
  await wipeRef.value?.play?.(direction)
}


/** 自动注入的示例源码（代码预览壳） */
const autoCode_Animation_0_扫过方向_direction = `<div class="demo-panel">
          <p>{{ label }}</p>
          <div class="demo-actions">
            <seed-button type="primary" size="small" @click="play('ltr')">ltr 左→右</seed-button>
            <seed-button type="secondary" size="small" @click="play('rtl')">rtl 右→左</seed-button>
          </div>
        </div>`
</script>

<template>
  <div>
    <PreviewSection
      title="BlurWipe-模糊擦除"
      desc="全屏磨砂过渡带扫过。direction：ltr（左→右，默认）/ rtl（右→左）；可配置 duration / blur / bandWidth。"
    >
      <PreviewGroup label="扫过方向 direction" desc="play('ltr') / play('rtl')"
        code-title="扫过方向 direction"
        :code="autoCode_Animation_0_扫过方向_direction"
        :code-tags="['type', 'size', 'direction']"
        code-desc="属性来查看本示例写法。"
      >
        <div class="demo-panel">
          <p>{{ label }}</p>
          <div class="demo-actions">
            <seed-button type="primary" size="small" @click="play('ltr')">ltr 左→右</seed-button>
            <seed-button type="secondary" size="small" @click="play('rtl')">rtl 右→左</seed-button>
          </div>
        </div>
      </PreviewGroup>
      <seed-blur-wipe ref="wipeRef" :duration="1200" :blur="12" band-width="100vw" />
    </PreviewSection>
  </div>
</template>

<style scoped>
.demo-panel {
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  min-width: 220px;
}

.demo-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}
</style>
