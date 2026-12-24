<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  Home, Mic2, BrainCircuit, MessagesSquare, CalendarClock, AudioLines, ScanText, ClipboardCheck,
  ChartNoAxesCombined, Settings, Leaf, Wifi, WifiOff,
} from 'lucide-vue-next'
import { hasApiKey } from './services/settings'
import FrogCoach from './components/FrogCoach.vue'
import DemoOverlay from './components/DemoOverlay.vue'
import { demoState } from './stores/demo'

const route = useRoute()
const navItems = [
  { to: '/', label: '首页', icon: Home },
  { to: '/diagnostic', label: '入学诊断', icon: ClipboardCheck },
  { to: '/life-course', label: '随手学', icon: ScanText },
  { to: '/phonetics', label: '音标专项', icon: AudioLines },
  { to: '/pronunciation', label: '带读纠音', icon: Mic2 },
  { to: '/practice', label: '动态出题', icon: BrainCircuit },
  { to: '/dialogue', label: '情景对话', icon: MessagesSquare },
  { to: '/review', label: '间隔复习', icon: CalendarClock },
  { to: '/progress', label: '错题进度', icon: ChartNoAxesCombined },
  { to: '/settings', label: '设置', icon: Settings },
]
const modeText = computed(() => hasApiKey.value ? 'AI 增强已开启' : '离线学习模式')
</script>

<template>
  <div class="app-shell" :class="{ 'demo-running': demoState.active }">
    <aside class="sidebar">
      <RouterLink to="/" class="brand" aria-label="白纸英语首页">
        <span class="brand-mark"><Leaf :size="25" stroke-width="2.4" /></span>
        <span>
          <strong>白纸英语</strong>
          <small>AI 零基础陪练</small>
        </span>
      </RouterLink>

      <nav class="side-nav" aria-label="主导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ active: route.path === item.to }"
        >
          <component :is="item.icon" :size="20" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-note">
        <span class="mode-icon"><Wifi v-if="hasApiKey" :size="18" /><WifiOff v-else :size="18" /></span>
        <div>
          <strong>{{ modeText }}</strong>
          <p>进度已自动保存在本机</p>
        </div>
      </div>
      <p class="sidebar-motto">不怕起点低，只怕不开始。</p>
    </aside>

    <header class="mobile-header">
      <RouterLink to="/" class="brand">
        <span class="brand-mark"><Leaf :size="22" /></span>
        <span><strong>白纸英语</strong><small>AI 零基础陪练</small></span>
      </RouterLink>
      <span class="connection-dot" :class="{ online: hasApiKey }" :title="modeText" />
    </header>

    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <nav class="mobile-nav" aria-label="移动端主导航">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="mobile-nav-link"
        :class="{ active: route.path === item.to }"
      >
        <component :is="item.icon" :size="20" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>

    <FrogCoach />
    <DemoOverlay />
  </div>
</template>
