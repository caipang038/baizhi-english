<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, ArrowRight, Check, Hand, Lightbulb as LightbulbIcon, MapPin, MessageCircleQuestion, Mic2, Send, Sparkles, UserRound } from 'lucide-vue-next'
import SpeakerButton from '../components/SpeakerButton.vue'
import { SCENARIOS } from '../data/scenarios'
import { getAIDialogueTurn } from '../services/ai'
import { hasApiKey } from '../services/settings'
import { useLearning } from '../stores/learning'
import { createRecognition, recognitionSupported, stopSpeaking } from '../utils/speech'
import { normalizeAnswer, similarityScore } from '../utils/practice'

const icons = [UserRound, MessageCircleQuestion, Hand, MapPin]
const scenarioCards = SCENARIOS.map((item, index) => ({ ...item, icon: icons[index] }))
const route = useRoute()
const { recordAttempt } = useLearning()
const activeScenario = ref(null)
const messages = ref([])
const input = ref('')
const lineIndex = ref(0)
const feedback = ref('')
const sending = ref(false)
const finished = ref(false)
const notice = ref('')
const listeningMode = ref(null)
const followResults = ref({})
const chatBody = ref(null)
let recognition

const currentLine = computed(() => activeScenario.value?.lines[lineIndex.value])
const userTurns = computed(() => messages.value.filter((item) => item.role === 'user').length)

async function scrollToBottom() {
  await nextTick()
  chatBody.value?.scrollTo({ top: chatBody.value.scrollHeight, behavior: 'smooth' })
}

function startScenario(scenario) {
  activeScenario.value = scenario
  lineIndex.value = 0
  feedback.value = ''
  finished.value = false
  notice.value = ''
  followResults.value = {}
  messages.value = [{ id: `ai-${Date.now()}`, role: 'assistant', text: scenario.lines[0].text, translation: scenario.lines[0].translation }]
  scrollToBottom()
}

function exitScenario() {
  recognition?.stop()
  stopSpeaking()
  activeScenario.value = null
  messages.value = []
  feedback.value = ''
  input.value = ''
}

function offlineReply(text, track = true) {
  const line = currentLine.value
  const normalized = normalizeAnswer(text)
  const correct = line.expected.some((keyword) => normalized.includes(keyword))
  feedback.value = correct
    ? '表达很清楚，关键词也用对了！继续保持，不必纠结复杂语法。'
    : `意思可以更简单一些。试试使用 “${line.hint}”（跟着提示替换即可）。`
  if (track) recordAttempt({ type: 'dialogue', correct })
  if (lineIndex.value < activeScenario.value.lines.length - 1) {
    lineIndex.value += 1
    const next = activeScenario.value.lines[lineIndex.value]
    messages.value.push({ id: `ai-${Date.now()}`, role: 'assistant', text: next.text, translation: next.translation })
  } else {
    messages.value.push({ id: `ai-${Date.now()}`, role: 'assistant', text: line.success, translation: line.successTranslation })
    finished.value = true
  }
}

async function sendMessage() {
  const text = input.value.trim()
  if (!text || sending.value || finished.value) return
  input.value = ''
  feedback.value = ''
  notice.value = ''
  messages.value.push({ id: `user-${Date.now()}`, role: 'user', text })
  await scrollToBottom()
  if (!hasApiKey.value) {
    offlineReply(text)
    await scrollToBottom()
    return
  }

  sending.value = true
  const normalized = normalizeAnswer(text)
  const correct = currentLine.value?.expected.some((keyword) => normalized.includes(keyword)) ?? normalized.split(' ').length >= 2
  recordAttempt({ type: 'dialogue', correct })
  try {
    const reply = await getAIDialogueTurn(activeScenario.value, messages.value, text)
    feedback.value = reply.feedback
    messages.value.push({ id: `ai-${Date.now()}`, role: 'assistant', text: reply.reply, translation: reply.translation })
    if (userTurns.value >= 4) finished.value = true
  } catch (error) {
    notice.value = `AI 回应暂时不可用，已继续内置情景。${error.message || ''}`
    offlineReply(text, false)
  } finally {
    sending.value = false
    await scrollToBottom()
  }
}

function useHint() {
  if (currentLine.value?.hint) input.value = currentLine.value.hint
}

function startVoice(mode, message = null) {
  notice.value = ''
  if (!recognitionSupported) {
    notice.value = '当前浏览器不支持语音识别。可以打字回复；跟读时先听示范，再自行朗读。'
    return
  }
  recognition = createRecognition({
    onResult: (transcript) => {
      if (mode === 'reply') {
        input.value = transcript
      } else if (message) {
        const score = similarityScore(message.text, transcript)
        followResults.value[message.id] = { score, transcript }
        recordAttempt({ type: 'dialogue-follow', correct: score >= 60 })
      }
    },
    onError: (error) => {
      notice.value = error === 'not-allowed' ? '请允许浏览器使用麦克风，或改用打字回复。' : '没有听清，请再试一次或直接打字。'
    },
    onEnd: () => { listeningMode.value = null },
  })
  try {
    listeningMode.value = mode
    recognition.start()
  } catch {
    listeningMode.value = null
    notice.value = '录音暂时无法启动，请稍后再试。'
  }
}

onMounted(() => {
  if (route.query.demoStep === 'dialogue' && !activeScenario.value) startScenario(scenarioCards[0])
})

onBeforeUnmount(() => {
  recognition?.stop()
  stopSpeaking()
})
</script>

<template>
  <div class="page dialogue-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">SPEAK IN REAL LIFE</p>
        <h1>AI 情景对话</h1>
        <p class="page-intro">把英语放进真实场景。每句都有中文，随时可以听、跟读，再慢慢组织自己的回答。</p>
      </div>
      <span class="mode-badge"><span />{{ hasApiKey ? 'AI 自由对话' : '内置场景陪练' }}</span>
    </header>

    <template v-if="!activeScenario">
      <section class="scenario-intro">
        <h2>今天想练习哪个场景？</h2>
        <p>每个场景约 4 轮，不会回答时可以点一下参考表达。</p>
      </section>
      <section class="scenario-grid">
        <button v-for="(scenario, index) in scenarioCards" :key="scenario.id" type="button" class="scenario-card" @click="startScenario(scenario)">
          <span class="scenario-number">0{{ index + 1 }}</span>
          <span class="scenario-icon"><component :is="scenario.icon" :size="28" /></span>
          <span class="scenario-content"><small>{{ scenario.subtitle }}</small><strong>{{ scenario.title }}</strong><p>{{ scenario.goal }}</p></span>
          <span class="scenario-start">开始练习 <ArrowRight :size="18" /></span>
        </button>
      </section>
      <section class="card dialogue-tip"><Sparkles :size="23" /><div><strong>零基础开口小约定</strong><p>先说简单的，再说完整的。你可以用 “I ...” 开头，也可以点参考表达，读完再换成自己的内容。</p></div></section>
    </template>

    <section v-else class="card chat-card">
      <header class="chat-header">
        <button type="button" class="icon-button" aria-label="返回场景列表" @click="exitScenario"><ArrowLeft :size="21" /></button>
        <span class="chat-scenario-icon"><component :is="activeScenario.icon" :size="23" /></span>
        <div><h2>{{ activeScenario.title }}</h2><p>{{ activeScenario.goal }}</p></div>
        <span class="chat-round">{{ Math.min(userTurns + 1, 4) }} / 4 轮</span>
      </header>

      <div ref="chatBody" class="chat-body">
        <div class="chat-warm-tip">先读中文理解场景，再听英文。点击麦克风可以跟读。</div>
        <div v-for="message in messages" :key="message.id" class="message-row" :class="message.role">
          <span v-if="message.role === 'assistant'" class="chat-avatar">AI</span>
          <div class="message-content">
            <div class="message-bubble">
              <p>{{ message.text }}</p>
              <small v-if="message.translation">{{ message.translation }}</small>
              <div v-if="message.role === 'assistant'" class="message-tools">
                <SpeakerButton :text="message.text" compact />
                <button type="button" :class="{ listening: listeningMode === 'follow' }" @click="startVoice('follow', message)"><Mic2 :size="17" /> 跟读</button>
              </div>
            </div>
            <div v-if="followResults[message.id]" class="follow-result">
              跟读 {{ followResults[message.id].score }} 分 · {{ followResults[message.id].score >= 60 ? '读得很清楚' : '再听一遍，慢慢读' }}
            </div>
          </div>
        </div>
        <div v-if="sending" class="message-row assistant"><span class="chat-avatar">AI</span><div class="typing-indicator"><span /><span /><span /></div></div>
        <div v-if="feedback" class="dialogue-feedback"><Sparkles :size="18" /><div><strong>陪练建议</strong><p>{{ feedback }}</p></div></div>
        <div v-if="finished" class="dialogue-finished"><Check :size="25" /><h3>这个场景练完了！</h3><p>你已经完成 4 轮开口练习。可以再来一次，或挑战新的场景。</p><button type="button" class="button button-secondary" @click="startScenario(activeScenario)">再练一次</button></div>
      </div>

      <div v-if="notice" class="inline-notice chat-notice" role="status">{{ notice }}</div>
      <footer class="chat-input-area">
        <div v-if="currentLine?.hint && !finished" class="reply-hint"><LightbulbIcon /><span>没思路？</span><button type="button" @click="useHint">使用参考：{{ currentLine.hint }}</button></div>
        <form @submit.prevent="sendMessage">
          <textarea v-model="input" rows="2" :placeholder="finished ? '本场景已完成，选择再练一次吧' : '用简单英文回复，例如：My name is ...'" :disabled="sending || finished" @keydown.enter.exact.prevent="sendMessage" />
          <button type="button" class="voice-reply" :class="{ listening: listeningMode === 'reply' }" :disabled="finished" aria-label="语音回复" @click="startVoice('reply')"><Mic2 :size="21" /></button>
          <button type="submit" class="send-reply" :disabled="!input.trim() || sending || finished" aria-label="发送回复"><Send :size="20" /></button>
        </form>
        <p>Enter 发送 · 语音识别会把内容填入输入框，确认后再发送</p>
      </footer>
    </section>
  </div>
</template>

