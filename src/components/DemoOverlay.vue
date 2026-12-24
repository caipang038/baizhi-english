<script setup>
import { computed } from 'vue'
import { ArrowRight, Play, X } from 'lucide-vue-next'
import { DEMO_STEPS, demoState, nextDemoStep, stopDemo } from '../stores/demo'

const current = computed(() => DEMO_STEPS[demoState.step])
</script>

<template>
  <section v-if="demoState.active" class="demo-overlay" aria-label="自动演示解说" aria-live="polite">
    <div class="demo-caption-icon"><Play :size="20" fill="currentColor" /></div>
    <div class="demo-caption-content">
      <div class="demo-caption-meta"><span>自动演示</span><strong>{{ demoState.step + 1 }} / {{ DEMO_STEPS.length }}</strong><small>每步 3 秒</small></div>
      <h2>{{ current.title }}</h2>
      <p>{{ current.subtitle }}</p>
      <div class="demo-step-track">
        <span v-for="(step, index) in DEMO_STEPS" :key="step.id" :class="{ active: index <= demoState.step }" />
      </div>
    </div>
    <div class="demo-caption-actions">
      <button type="button" class="demo-next" @click="nextDemoStep">{{ demoState.step === DEMO_STEPS.length - 1 ? '完成' : '下一步' }} <ArrowRight :size="16" /></button>
      <button type="button" class="demo-exit" @click="stopDemo"><X :size="16" /> 退出演示</button>
    </div>
  </section>
</template>

<style>
.demo-overlay { position: fixed; left: 50%; bottom: 22px; z-index: 90; transform: translateX(-50%); width: min(690px, calc(100vw - 330px)); display: grid; grid-template-columns: auto 1fr auto; gap: 15px; align-items: center; padding: 17px 18px; border: 1px solid rgba(255,255,255,.16); border-radius: 20px; color: #fff; background: rgba(20,54,35,.96); box-shadow: 0 18px 50px rgba(18,52,31,.25); backdrop-filter: blur(16px); animation: demo-caption-in .25s ease-out; }
.demo-caption-icon { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 13px; color: #17452b; background: #74de91; }
.demo-caption-meta { display: flex; align-items: center; gap: 8px; color: #a9cbb3; font-size: 9px; }
.demo-caption-meta strong { color: #8ee7a6; }
.demo-caption-meta small { margin-left: auto; font-size: 9px; }
.demo-caption-content h2 { margin: 4px 0 3px; font-size: 17px; }
.demo-caption-content p { margin: 0; color: #d5e7d9; font-size: 11px; line-height: 1.55; }
.demo-step-track { display: flex; gap: 4px; margin-top: 10px; }
.demo-step-track span { flex: 1; height: 3px; border-radius: 99px; background: rgba(255,255,255,.16); }
.demo-step-track span.active { background: #62da85; }
.demo-caption-actions { display: grid; gap: 6px; }
.demo-caption-actions button { display: flex; align-items: center; justify-content: center; gap: 4px; border: 0; border-radius: 9px; cursor: pointer; white-space: nowrap; font-size: 10px; }
.demo-next { min-height: 34px; padding: 0 11px; color: #17452b; background: #80e399; font-weight: 700; }
.demo-exit { padding: 5px; color: #b9cec0; background: transparent; }
.demo-running .frog-coach { bottom: 166px; }
@keyframes demo-caption-in { from { opacity: 0; transform: translate(-50%, 12px); } }
@media (max-width: 960px) {
  .demo-overlay { width: calc(100vw - 36px); bottom: 84px; }
  .demo-running .frog-coach { bottom: 235px; }
}
@media (max-width: 600px) {
  .demo-overlay { grid-template-columns: 1fr auto; gap: 9px; padding: 13px; border-radius: 16px; }
  .demo-caption-icon { display: none; }
  .demo-caption-content h2 { font-size: 15px; }
  .demo-caption-content p { font-size: 10px; }
  .demo-caption-meta small { display: none; }
  .demo-caption-actions { align-self: stretch; }
  .demo-running .frog-coach { bottom: 238px; }
  .demo-running .coach-bubble { display: none; }
}
</style>
