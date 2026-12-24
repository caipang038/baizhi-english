<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight, BookOpen, Check, ClipboardCheck, Ear, RotateCcw, Sparkles, Type, Volume2,
} from 'lucide-vue-next'
import { useLearning } from '../stores/learning'
import { speak } from '../utils/speech'

const router = useRouter()
const { state, saveOnboarding, resetOnboarding } = useLearning()
const started = ref(false)
const index = ref(0)
const answers = ref({})
const finished = ref(false)

const questions = [
  { id: 'letter-1', group: '字母', icon: Type, prompt: '下面哪一个是英文字母？', options: ['A', '中', 'ㄱ', '#'], answer: 'A' },
  { id: 'letter-2', group: '字母', icon: Type, prompt: '字母 b 后面是哪一个字母？', options: ['c', 'd', 'a', 'e'], answer: 'c' },
  { id: 'sound-1', group: '音标听辨', icon: Ear, prompt: '点击播放，选出你听到的词', speak: 'ship', options: ['sheep', 'ship'], answer: 'ship' },
  { id: 'sound-2', group: '音标听辨', icon: Ear, prompt: '点击播放，选出你听到的词', speak: 'cup', options: ['cap', 'cup'], answer: 'cup' },
  { id: 'word-1', group: '基础词汇', icon: BookOpen, prompt: 'apple 是什么意思？', options: ['苹果', '桌子', '老师'], answer: '苹果' },
  { id: 'word-2', group: '基础词汇', icon: BookOpen, prompt: '“水”的英文是哪一个？', options: ['water', 'window', 'wood'], answer: 'water' },
  { id: 'sentence-1', group: '基础句型', icon: ClipboardCheck, prompt: 'I am a student. 是什么意思？', options: ['我是一名学生', '我是一名老师', '这是我的学校'], answer: '我是一名学生' },
  { id: 'sentence-2', group: '基础句型', icon: ClipboardCheck, prompt: '别人说 How are you? 你可以回答：', options: ['I am fine, thank you.', 'My name is Li.', 'I am from China.'], answer: 'I am fine, thank you.' },
]

const current = computed(() => questions[index.value])
const answeredCount = computed(() => Object.keys(answers.value).length)
const score = computed(() => questions.filter((item) => answers.value[item.id] === item.answer).length)

const result = computed(() => {
  const value = score.value
  if (value <= 2) {
    return {
      level: 'zero',
      title: '从零开始，先学声音',
      desc: '先认识 48 个音标和基础字母，再进入单词。第一天的词量会控制在 6 个以内。',
      route: '/phonetics',
      action: '从第一个音标开始',
    }
  }
  if (value <= 4) {
    return {
      level: 'letter',
      title: '认识字母，音标需要补',
      desc: '先做音标听辨和拆音节拼读，再进入每日 8 个词的小课。',
      route: '/phonetics',
      action: '先补音标基础',
    }
  }
  if (value <= 6) {
    return {
      level: 'sound',
      title: '有基础，但词汇和句型不稳',
      desc: '从生活词汇和简单句开始，每天约 10 个词，答错会自动进入巩固。',
      route: '/life-course',
      action: '从生活场景开始',
    }
  }
  return {
    level: value === 8 ? 'sentence' : 'word',
    title: value === 8 ? '已具备入门基础' : '认识单词，句子还需练习',
    desc: '可以直接进入每日小课与动态出题，系统会根据独立正确率继续调整难度。',
    route: '/pronunciation',
    action: '进入今日小课',
  }
})

function startDiagnostic() {
  started.value = true
  finished.value = false
  index.value = 0
  answers.value = {}
}

function choose(option) {
  if (answers.value[current.value.id]) return
  answers.value = { ...answers.value, [current.value.id]: option }
  if (index.value < questions.length - 1) {
    setTimeout(() => { index.value += 1 }, 260)
  } else {
    setTimeout(() => { finished.value = true }, 260)
  }
}

function skipAsZero() {
  resetOnboarding()
  saveOnboarding({ level: 'zero', score: 0, total: questions.length, skipped: true })
  router.push('/phonetics')
}

function finish() {
  saveOnboarding({ level: result.value.level, score: score.value, total: questions.length })
  router.push(result.value.route)
}

function restart() {
  started.value = false
  finished.value = false
  index.value = 0
  answers.value = {}
}
</script>

<template>
  <div class="page diagnostic-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">START FROM WHERE YOU ARE</p>
        <h1>零基础入学诊断</h1>
        <p class="page-intro">8 道小题，约 3 分钟。它只用来决定你的起点，不是考试，答错不会进入错题本。</p>
      </div>
      <span class="mode-badge"><span />{{ state.onboarding ? `当前起点：${state.onboarding.level === 'zero' ? '完全不会' : state.onboarding.score + ' / 8'}` : '尚未诊断' }}</span>
    </header>

    <section v-if="!started" class="card diagnostic-intro">
      <span class="diagnostic-icon"><ClipboardCheck :size="38" /></span>
      <h2>先确认你会什么，再决定教什么</h2>
      <p>诊断覆盖字母、音标听辨、基础词汇和基础句型。结果会直接决定第一天的学习内容和新词上限；之后仍会由学习数据动态调整。</p>
      <div class="diagnostic-scope">
        <span><Type :size="17" />字母识别</span>
        <span><Ear :size="17" />音标听辨</span>
        <span><BookOpen :size="17" />基础词汇</span>
        <span><ClipboardCheck :size="17" />基础句型</span>
      </div>
      <div class="diagnostic-actions">
        <button type="button" class="button button-primary" @click="startDiagnostic"><Sparkles :size="18" />开始 8 题诊断</button>
        <button type="button" class="button button-secondary" @click="skipAsZero"><RotateCcw :size="18" />完全不会，直接开始</button>
      </div>
      <p class="diagnostic-hint">选择“完全不会”后，系统会把你当作零起点：先音标、字母，再少量单词，不会一上来就安排 10 个词。</p>
    </section>

    <section v-else-if="!finished" class="card diagnostic-question">
      <div class="diagnostic-progress">
        <span>第 {{ index + 1 }} / {{ questions.length }} 题 · {{ current.group }}</span>
        <div class="progress-track"><span :style="{ width: `${(index + 1) / questions.length * 100}%` }" /></div>
      </div>
      <div class="diagnostic-question-body">
        <span class="diagnostic-group"><component :is="current.icon" :size="16" />{{ current.group }}</span>
        <h2>{{ current.prompt }}</h2>
        <button v-if="current.speak" type="button" class="diagnostic-play" @click="speak(current.speak, 0.6)">
          <Volume2 :size="22" />播放发音
        </button>
        <div class="diagnostic-options">
          <button
            v-for="option in current.options"
            :key="option"
            type="button"
            :class="{ chosen: answers[current.id] === option }"
            :disabled="Boolean(answers[current.id])"
            @click="choose(option)"
          >
            <Check v-if="answers[current.id] === option" :size="17" />{{ option }}
          </button>
        </div>
      </div>
      <p class="diagnostic-note">不确定也可以随便选，诊断结果只影响学习安排。已答 {{ answeredCount }} / {{ questions.length }}。</p>
    </section>

    <section v-else class="card diagnostic-result">
      <span class="diagnostic-icon"><Check :size="34" /></span>
      <p class="eyebrow">DIAGNOSIS COMPLETE</p>
      <h2>{{ result.title }}</h2>
      <p class="diagnostic-score">答对 <strong>{{ score }}</strong> / {{ questions.length }} 题</p>
      <p>{{ result.desc }}</p>
      <div class="diagnostic-actions">
        <button type="button" class="button button-primary" @click="finish">{{ result.action }} <ArrowRight :size="17" /></button>
        <button type="button" class="button button-secondary" @click="restart"><RotateCcw :size="17" />重新诊断</button>
      </div>
      <p class="diagnostic-hint">诊断结果保存在本机，可在下方随时重新测试；学习数据不会因重新诊断而清空。</p>
    </section>
  </div>
</template>
