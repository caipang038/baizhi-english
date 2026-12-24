import { reactive } from 'vue'
import { speak, stopSpeaking } from '../utils/speech'

export const DEMO_STEPS = [
  { id: 'lesson', path: '/', title: '今日小课', subtitle: '先看今天的学习目标。零基础学生第 1 天学 5 个词，之后每天稳稳学习 10 个词。' },
  { id: 'read', path: '/pronunciation', title: '单词带读', subtitle: '小蛙会用慢速英语示范，把单词拆成容易模仿的小音节。' },
  { id: 'follow', path: '/pronunciation', title: '跟读纠音', subtitle: '跟读后显示发音分数和识别结果；真实使用中，读错的音节会被单独标出。' },
  { id: 'question', path: '/practice', title: 'AI 出题', subtitle: '系统结合已学词和错题本出题，没有 API Key 时也能使用内置题库。' },
  { id: 'dialogue', path: '/dialogue', title: '情景对话', subtitle: '把单词带进校园场景。每句都有中文，可以听、跟读，再打字或语音回复。' },
  { id: 'report', path: '/progress', title: '学习画像', subtitle: '最后看看成长曲线：每日新学、正确率和薄弱音节都会持续更新。' },
]

export const demoState = reactive({ active: false, step: 0 })
let routerInstance
let timer
let speechTimer

function clearTimers() {
  clearTimeout(timer)
  clearTimeout(speechTimer)
}

async function showStep(index) {
  clearTimers()
  demoState.step = index
  const step = DEMO_STEPS[index]
  await routerInstance.push({ path: step.path, query: { demoStep: step.id } })
  if (!demoState.active || demoState.step !== index) return
  if (step.id === 'read') speechTimer = setTimeout(() => speak('I', 0.7), 350)
  timer = setTimeout(() => {
    if (index < DEMO_STEPS.length - 1) showStep(index + 1)
    else finishDemo()
  }, 3000)
}

export function startDemo(router) {
  routerInstance = router
  clearTimers()
  demoState.active = true
  showStep(0)
}

export function nextDemoStep() {
  if (!demoState.active) return
  if (demoState.step >= DEMO_STEPS.length - 1) finishDemo()
  else showStep(demoState.step + 1)
}

export function finishDemo() {
  clearTimers()
  demoState.active = false
  stopSpeaking()
  routerInstance?.replace({ path: '/progress', query: { tab: 'progress' } })
}

export function stopDemo() {
  clearTimers()
  demoState.active = false
  stopSpeaking()
  if (routerInstance) {
    routerInstance.replace({ path: routerInstance.currentRoute.value.path, query: {} })
  }
}
