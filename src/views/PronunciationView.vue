<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Mic2, RotateCcw, Search, Sparkles, Volume2 } from 'lucide-vue-next'
import SpeakerButton from '../components/SpeakerButton.vue'
import { useLearning } from '../stores/learning'
import { celebrate, encourage } from '../stores/coach'
import { createRecognition, recognitionSupported, speak, stopSpeaking } from '../utils/speech'
import { findWeakSyllables, similarityScore } from '../utils/practice'

const route = useRoute()
const { state, courseWords, learnedCount, adaptiveDecision, markLearned, recordAttempt } = useLearning()
const firstUnlearned = courseWords.value.find((word) => !state.learnedWordIds.includes(word.id)) || courseWords.value[0]
const selectedId = ref(Number(route.query.word) || firstUnlearned.id)
const query = ref('')
const isListening = ref(false)
const recognizedText = ref('')
const result = ref(null)
const degraded = ref(!recognitionSupported)
const notice = ref('')
let recognition
let followStartedAt = Date.now()

const selectedWord = computed(() => courseWords.value.find((word) => word.id === selectedId.value) || courseWords.value[0])
const filteredWords = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return courseWords.value.filter((word) => !keyword || word.word.toLowerCase().includes(keyword) || word.meaning.includes(keyword))
})
const learnedPercent = computed(() => Math.round(learnedCount.value / courseWords.value.length * 100))
const scoreStyle = computed(() => result.value
  ? { background: `conic-gradient(${result.value.score >= 60 ? '#22c55e' : '#f59e0b'} ${result.value.score * 3.6}deg, #e9efe7 0deg)` }
  : {})

watch(selectedId, () => {
  result.value = null
  recognizedText.value = ''
  notice.value = ''
  recognition?.stop()
  stopSpeaking()
})

watch(() => route.query.word, (id) => {
  if (id && courseWords.value.some((word) => word.id === Number(id))) selectedId.value = Number(id)
})

watch(() => route.query.demoStep, async (step) => {
  if (step !== 'read' && step !== 'follow') return
  const demoWord = courseWords.value.find((word) => word.word === 'I')
  if (selectedId.value !== demoWord.id) selectedId.value = demoWord.id
  await nextTick()
  if (step === 'follow') {
    recognizedText.value = demoWord.word
    result.value = { score: 88, wrongSyllables: [] }
    notice.value = '演示评分：识别到 “I”（我），发音清楚，可以进入下一句练习。'
  }
}, { immediate: true })

function selectWord(id) {
  selectedId.value = id
}

function showPronunciationResult(word, transcript, selfScore = null, meta = {}) {
  const score = selfScore ?? similarityScore(word.word, transcript)
  const wrongSyllables = findWeakSyllables(word, transcript, score)
  recognizedText.value = transcript
  result.value = { score, wrongSyllables }
  recordAttempt({
    wordId: word.id,
    type: 'pronunciation',
    correct: score >= 60,
    wrongSyllables,
    independent: meta.independent !== false,
    usedHint: Boolean(meta.usedHint),
    durationMs: meta.durationMs || 0,
  })
  if (score >= 60) {
    const learned = markLearned(word.id)
    if (!learned && adaptiveDecision.value.mode === 'intervention') {
      notice.value = '发音成绩已记录。请先通过相似音专项测试，再恢复新词学习。'
    }
    celebrate('读得很棒！你的声音越来越清楚啦！')
  } else {
    encourage('别着急，跟着小蛙分音节再读一次！')
  }
}

function startFollow() {
  notice.value = ''
  result.value = null
  if (!recognitionSupported) {
    degraded.value = true
    notice.value = '当前浏览器不支持语音识别。你仍可听读，并使用下方的发音自评。'
    return
  }
  recognition = createRecognition({
    onResult: (transcript) => showPronunciationResult(selectedWord.value, transcript, null, {
      independent: true,
      durationMs: Date.now() - followStartedAt,
    }),
    onError: (error) => {
      degraded.value = true
      notice.value = error === 'not-allowed'
        ? '麦克风权限未开启。请允许访问，或先使用发音自评完成练习。'
        : '这次没有听清，请靠近麦克风再试一次；也可以使用发音自评。'
    },
    onEnd: () => { isListening.value = false },
  })
  if (!recognition) return
  followStartedAt = Date.now()
  try {
    isListening.value = true
    degraded.value = false
    recognition.start()
  } catch {
    isListening.value = false
    notice.value = '录音暂时无法启动，请稍后再试。'
  }
}

function selfAssess(passed) {
  const word = selectedWord.value
  showPronunciationResult(word, passed ? word.word : '需要再练习', passed ? 88 : 45, { independent: false, usedHint: true })
  notice.value = passed ? '已按你的自评记录。建议再听一遍，对照音节确认发音。' : '没关系，先听慢速示范，再分音节练习。'
}

function previousWord() {
  const index = courseWords.value.findIndex((word) => word.id === selectedId.value)
  selectedId.value = courseWords.value[(index - 1 + courseWords.value.length) % courseWords.value.length].id
}

function nextWord(mark = false) {
  if (mark && !markLearned(selectedWord.value.id)) {
    notice.value = 'AI 已暂停新词。请先完成相似音专项训练，通过后再恢复课程。'
    return
  }
  const index = courseWords.value.findIndex((word) => word.id === selectedId.value)
  selectedId.value = courseWords.value[(index + 1) % courseWords.value.length].id
}

onBeforeUnmount(() => {
  recognition?.stop()
  stopSpeaking()
})
</script>

<template>
  <div class="page pronunciation-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">LISTEN · SPLIT · SPEAK</p>
        <h1>AI 带读纠音</h1>
        <p class="page-intro">先听清楚，再拆成小音节，最后放心开口。不要求完美，只要求敢读。</p>
      </div>
      <div class="header-progress">
        <span><strong>{{ learnedCount }}</strong> / {{ courseWords.length }} 已学</span>
        <div class="progress-track"><span :style="{ width: `${learnedPercent}%` }" /></div>
      </div>
    </header>

    <RouterLink v-if="adaptiveDecision.mode === 'intervention'" to="/sound-training" class="adaptive-inline-banner">
      <Mic2 :size="20" /><span><strong>AI 已暂停新词：{{ adaptiveDecision.focus }}</strong>完成听音选词与跟读对比，测试通过后自动恢复。</span><ArrowRight :size="17" />
    </RouterLink>
    <RouterLink v-else to="/phonetics" class="foundation-first-banner">
      <Sparkles :size="20" /><span><strong>零基础先学音标，再背单词</strong>不认识音标也没关系，48 个音都有中文提示、口型和慢速点读。</span><ArrowRight :size="17" />
    </RouterLink>

    <div class="pronunciation-layout">
      <aside class="card word-bank">
        <div class="word-bank-heading"><h2>我的课程词库</h2><span>{{ courseWords.length }} 词</span></div>
        <label class="search-box">
          <Search :size="18" />
          <input v-model="query" type="search" placeholder="搜索英文或中文" aria-label="搜索单词" />
        </label>
        <div class="word-list">
          <button
            v-for="word in filteredWords"
            :key="word.id"
            class="word-list-item"
            :class="{ selected: selectedId === word.id }"
            @click="selectWord(word.id)"
          >
            <span class="word-number">{{ String(word.id).padStart(2, '0') }}</span>
            <span><strong>{{ word.word }}</strong><small>{{ word.meaning }}</small></span>
            <Check v-if="state.learnedWordIds.includes(word.id)" :size="16" class="word-check" />
            <ChevronRight v-else :size="16" />
          </button>
          <p v-if="!filteredWords.length" class="empty-list">没有找到这个词，换个关键词试试。</p>
        </div>
      </aside>

      <section class="pronunciation-main">
        <article class="card pronunciation-card">
          <div class="word-card-top">
            <span class="soft-tag">{{ selectedWord.source || '基础词库' }} · WORD {{ String(selectedWord.id).padStart(2, '0') }}</span>
            <span v-if="state.learnedWordIds.includes(selectedWord.id)" class="learned-badge"><Check :size="14" /> 已学会</span>
            <span v-else class="unlearned-badge">待学习</span>
          </div>

          <div class="focus-word">
            <p class="word-pos">{{ selectedWord.pos }}</p>
            <h2>{{ selectedWord.word }}</h2>
            <p class="phonetic">{{ selectedWord.phonetic }}</p>
            <strong class="focus-meaning">{{ selectedWord.meaning }}</strong>
          </div>

          <div class="syllable-section">
            <p><Sparkles :size="16" /> 拆音节读法</p>
            <div class="syllable-parts">
              <template v-for="(part, index) in selectedWord.syllables" :key="`${part}-${index}`">
                <button type="button" :title="`慢读音节 ${part}`" @click="speak(part, 0.55)">{{ part }}</button>
                <span v-if="index < selectedWord.syllables.length - 1">·</span>
              </template>
            </div>
            <small>一小段一小段读，再连起来读成完整单词</small>
          </div>

          <div class="speaking-actions">
            <SpeakerButton :text="selectedWord.word" class="button button-secondary" @unsupported="notice = '当前浏览器不支持语音朗读，请根据音标和拆音节练习。'" />
            <button type="button" class="button button-primary mic-button" :class="{ listening: isListening }" @click="startFollow">
              <Mic2 :size="21" /> {{ isListening ? '正在听，请读单词…' : '跟读并评分' }}
            </button>
            <button v-if="isListening" type="button" class="button button-ghost" @click="recognition?.stop()">结束录音</button>
          </div>
          <p class="mic-tip">点击跟读后，清楚读出 “{{ selectedWord.word }}”（{{ selectedWord.meaning }}）</p>
          <p class="speech-disclaimer">评分说明：浏览器语音识别先把整词转成文字，再与目标词计算相似度，属于整词识别对比，不是音素级发音评估；自评只记为“学习中”，不算独立掌握。</p>

          <div v-if="notice" class="inline-notice" role="status"><Volume2 :size="18" /><span>{{ notice }}</span></div>

          <div v-if="result" class="pronunciation-result">
            <div class="score-ring" :style="scoreStyle"><div><strong>{{ result.score }}</strong><small>分</small></div></div>
            <div class="result-copy">
              <span class="soft-tag">{{ result.score >= 90 ? '发音很棒' : result.score >= 60 ? '已经读通' : '再练一次会更好' }}</span>
              <h3>{{ result.score >= 60 ? '很好，保持这个节奏！' : '别着急，我们分音节再来。' }}</h3>
              <p v-if="recognizedText">识别结果：{{ recognizedText }}</p>
              <p v-if="result.wrongSyllables.length">
                重点练习：
                <span v-for="part in result.wrongSyllables" :key="part" class="error-syllable">{{ part }}</span>
                先慢读，再连读。
              </p>
              <p v-else>每个音节都读到了，试着再自然地说一次。</p>
            </div>
          </div>

          <div v-if="degraded && !isListening" class="self-assess">
            <span>无法使用语音识别？完成听读后按实际感受自评：</span>
            <button type="button" class="button button-secondary" @click="selfAssess(true)"><Check :size="17" /> 我读清楚了</button>
            <button type="button" class="button button-ghost" @click="selfAssess(false)"><RotateCcw :size="17" /> 还需练习</button>
          </div>
        </article>

        <article class="card example-card">
          <div class="example-heading"><span>放进句子里</span><SpeakerButton :text="selectedWord.example" compact /></div>
          <p class="english-example">{{ selectedWord.example }}</p>
          <p class="chinese-translation">{{ selectedWord.translation }}</p>
          <div class="word-navigation">
            <button type="button" class="button button-ghost" @click="previousWord"><ChevronLeft :size="18" /> 上一个</button>
            <button type="button" class="button button-dark" @click="nextWord(true)">学会，下一个 <ChevronRight :size="18" /></button>
          </div>
        </article>
      </section>
    </div>
  </div>
</template>
