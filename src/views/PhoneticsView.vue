<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  ArrowRight, AudioLines, Check, ChevronRight, Ear, GraduationCap, Mic2,
  Pause, Play, RotateCcw, Sparkles, Volume2,
} from 'lucide-vue-next'
import SpeakerButton from '../components/SpeakerButton.vue'
import { CONFUSION_PAIRS, PHONEMES, getPhonemePair } from '../data/phonemes'
import { useLearning } from '../stores/learning'
import { celebrate, encourage } from '../stores/coach'
import { createRecognition, recognitionSupported, speak, stopSpeaking } from '../utils/speech'
import { similarityScore } from '../utils/practice'

const { state, phonemeStats, recordAttempt, markPhonemeLearned } = useLearning()
const selectedSymbol = ref('iː')
const category = ref('全部')
const questionRound = ref(0)
const quiz = ref(null)
const quizResult = ref(null)
const notice = ref('')
const blendStep = ref(-1)
const followTarget = ref(null)
const followResult = ref(null)
const isListening = ref(false)
let recognition
let followStartedAt = Date.now()

const categories = ['全部', '单元音', '双元音', '清辅音', '浊辅音']
const selected = computed(() => PHONEMES.find((item) => item.symbol === selectedSymbol.value) || PHONEMES[0])
const filteredPhonemes = computed(() => category.value === '全部'
  ? PHONEMES
  : PHONEMES.filter((item) => item.category.startsWith(category.value)))
const statsBySymbol = computed(() => Object.fromEntries(phonemeStats.value.map((item) => [item.symbol, item])))
const currentPair = computed(() => {
  const pairs = selected.value.similar
    .map((similar) => getPhonemePair(selected.value.symbol, similar))
    .filter(Boolean)
  const examplePair = pairs.find((pair) => pair.words.some((word) => word.word === selected.value.word))
  return examplePair || pairs[0] || CONFUSION_PAIRS.find((pair) => pair.symbols.includes(selected.value.symbol)) || null
})
const currentStat = computed(() => statsBySymbol.value[selected.value.symbol] || { total: 0, errors: 0, errorRate: 0 })
const blendFinished = computed(() => blendStep.value >= selected.value.syllables.length)

function newQuestion(shouldPlay = false) {
  const pair = currentPair.value
  if (!pair) return
  const targetIndex = questionRound.value % 2
  const options = Math.floor(questionRound.value / 2) % 2 ? [...pair.words].reverse() : [...pair.words]
  quiz.value = { target: pair.words[targetIndex], targetSymbol: pair.symbols[targetIndex], options }
  quizResult.value = null
  if (shouldPlay) speak(quiz.value.target.word, 0.55)
}

function selectPhoneme(symbol) {
  selectedSymbol.value = symbol
  questionRound.value = 0
  blendStep.value = -1
  followResult.value = null
  followTarget.value = null
  notice.value = ''
  recognition?.stop()
  stopSpeaking()
  newQuestion()
}

function changeCategory(value) {
  category.value = value
  const first = filteredPhonemes.value[0]
  if (first && !filteredPhonemes.value.some((item) => item.symbol === selectedSymbol.value)) selectPhoneme(first.symbol)
}

function answerSound(option) {
  if (quizResult.value || !quiz.value || !currentPair.value) return
  const correct = option.word === quiz.value.target.word
  quizResult.value = { correct, selected: option.word, answer: quiz.value.target.word }
  recordAttempt({
    type: 'phoneme-listen',
    correct,
    independent: true,
    phonemes: currentPair.value.symbols,
    pairKey: currentPair.value.key,
    knowledgePoints: ['相似音辨别', '听音选词'],
  })
  if (correct) {
    celebrate('听辨正确！这两个音的区别越来越清楚啦！')
  } else {
    encourage('很像的一组音，再听一次口型和发音对比！')
  }
  if (state.adaptive.intervention?.pairKey === currentPair.value.key) {
    notice.value = `检测到连续混淆 /${currentPair.value.symbols[0]}/ 与 /${currentPair.value.symbols[1]}/，AI 已暂停新词并生成专项训练。`
  } else {
    notice.value = correct ? '听对了！可以下一题，或先跟读两个词加深对比。' : `你选的是 ${option.word}，本次播放的是 ${quiz.value.target.word}。再听一遍，注意目标音。`
  }
}

function nextQuestion() {
  questionRound.value += 1
  notice.value = ''
  newQuestion(true)
}

function finishFollow(word, transcript, selfScore = null, meta = {}) {
  const score = selfScore ?? similarityScore(word.word, transcript)
  const correct = score >= 60
  followResult.value = { word: word.word, transcript, score, correct }
  recordAttempt({
    type: 'phoneme-shadow',
    correct,
    independent: meta.independent !== false,
    usedHint: Boolean(meta.usedHint),
    durationMs: meta.durationMs || 0,
    phonemes: currentPair.value?.symbols || [selected.value.symbol],
    pairKey: currentPair.value?.key || '',
    spokenWord: word.word,
    knowledgePoints: ['相似音跟读'],
  })
  if (correct) celebrate('跟读通过！嘴型和声音都记住了！')
  else encourage('再听一遍慢读，对照口型慢慢读。')
}

function startFollow(word) {
  followTarget.value = word
  followResult.value = null
  notice.value = ''
  if (!recognitionSupported) {
    notice.value = '当前浏览器不支持语音识别。请先慢读模仿，再按实际表现自评。'
    return
  }
  recognition = createRecognition({
    onResult: (transcript) => finishFollow(word, transcript, null, {      independent: true,
      durationMs: Date.now() - followStartedAt,
    }),
    onError: (error) => {
      notice.value = error === 'not-allowed' ? '麦克风权限未开启，可使用下方自评。' : '没有听清，请再试一次或使用自评。'
    },
    onEnd: () => { isListening.value = false },
  })
  followStartedAt = Date.now()
  try {
    isListening.value = true
    recognition.start()
  } catch {
    isListening.value = false
    notice.value = '录音暂时无法启动，请使用下方自评。'
  }
}

function selfAssess(passed) {
  if (!followTarget.value) return
  finishFollow(followTarget.value, passed ? followTarget.value.word : '还需练习', passed ? 88 : 45, {
    independent: false,
    usedHint: true,
  })
}

function startBlending() {
  blendStep.value = 0
  speak(selected.value.syllables[0], 0.45)
}

function nextBlendStep() {
  if (blendStep.value < 0) {
    startBlending()
    return
  }
  const next = blendStep.value + 1
  blendStep.value = next
  if (next < selected.value.syllables.length) {
    speak(selected.value.syllables[next], 0.45)
  } else {
    speak(selected.value.word, 0.55)
    recordAttempt({
      type: 'phoneme-blend', correct: true, phonemes: [selected.value.symbol], knowledgePoints: ['单词拼读'],
    })
    markPhonemeLearned(selected.value.symbol)
    celebrate('从音节到单词，你完成了一次完整拼读！')
  }
}

newQuestion()

onBeforeUnmount(() => {
  recognition?.stop()
  stopSpeaking()
})
</script>

<template>
  <div class="page phonetics-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">SOUND FIRST · WORDS NEXT</p>
        <h1>零基础音标专项</h1>
        <p class="page-intro">先学会 48 个声音，再开始背单词。音标与示例词采用英式（DJ / 牛津）体系；中文近似只作入门辅助，最终要对照口型和英文示范。</p>
      </div>
      <div class="header-progress">
        <span><strong>{{ state.learnedPhonemes.length }}</strong> / 48 已练会</span>
        <div class="progress-track"><span :style="{ width: `${state.learnedPhonemes.length / 48 * 100}%` }" /></div>
      </div>
    </header>

    <div v-if="state.adaptive.intervention" class="phoneme-intervention-banner">
      <Pause :size="22" />
      <div><strong>AI 已暂停新词，优先修复相似音混淆</strong><p>完成专项听辨与跟读测试后，会自动恢复原课程。</p></div>
      <RouterLink to="/sound-training" class="button button-dark">继续专项训练 <ArrowRight :size="16" /></RouterLink>
    </div>

    <section class="phoneme-library card">
      <div class="phoneme-library-heading">
        <div><p class="section-kicker">48 SOUNDS</p><h2>音标学习地图</h2></div>
        <div class="phoneme-filters">
          <button v-for="item in categories" :key="item" type="button" :class="{ active: category === item }" @click="changeCategory(item)">{{ item }}</button>
        </div>
      </div>
      <div class="phoneme-grid">
        <button
          v-for="item in filteredPhonemes"
          :key="item.symbol"
          type="button"
          class="phoneme-cell"
          :class="{ selected: selectedSymbol === item.symbol, mastered: state.learnedPhonemes.includes(item.symbol) }"
          @click="selectPhoneme(item.symbol)"
        >
          <span v-if="state.learnedPhonemes.includes(item.symbol)" class="phoneme-check"><Check :size="11" /></span>
          <strong>/{{ item.symbol }}/</strong>
          <small>{{ item.word }} · {{ item.meaning }}</small>
          <em v-if="statsBySymbol[item.symbol]?.errors">错误率 {{ statsBySymbol[item.symbol].errorRate }}%</em>
        </button>
      </div>
    </section>

    <section class="phoneme-learning-layout">
      <article class="card phoneme-detail-card">
        <div class="phoneme-detail-top">
          <span class="soft-tag">{{ selected.category }}</span>
          <span v-if="currentStat.total">练习 {{ currentStat.total }} 次 · 错误率 {{ currentStat.errorRate }}%</span>
        </div>
        <div class="phoneme-symbol-focus">/{{ selected.symbol }}/</div>
        <h2>{{ selected.approx }}</h2>
        <div class="mouth-guide"><span><GraduationCap :size="20" /></span><div><strong>口型与发音方法</strong><p>{{ selected.mouth }}</p></div></div>
        <div class="phoneme-example">
          <div><span>示例词慢速点读</span><h3>{{ selected.word }}</h3><p>{{ selected.wordPhonetic }} · {{ selected.meaning }}</p></div>
          <SpeakerButton :text="selected.word" :rate="0.5" />
        </div>
        <button type="button" class="button button-secondary master-phoneme" @click="markPhonemeLearned(selected.symbol)">
          <Check :size="17" />{{ state.learnedPhonemes.includes(selected.symbol) ? '已标记掌握' : '我已掌握这个音' }}
        </button>
      </article>

      <article class="card sound-quiz-card">
        <div class="card-heading"><div><p class="section-kicker">LISTEN & CHOOSE</p><h2>相似音辨别</h2></div><Ear :size="23" class="muted-icon" /></div>
        <template v-if="currentPair && quiz">
          <div class="sound-pair-title">
            <strong>/{{ currentPair.symbols[0] }}/</strong><span>对比</span><strong>/{{ currentPair.symbols[1] }}/</strong>
          </div>
          <p class="sound-pair-tip">{{ currentPair.tip }}</p>
          <button type="button" class="listen-target-button" @click="speak(quiz.target.word, 0.5)"><Volume2 :size="23" />播放发音<small>慢速</small></button>
          <p class="listen-instruction">听清楚后，选出你听到的单词（最小对立词听辨）</p>
          <p class="speech-disclaimer">说明：跟读评分由浏览器语音识别把整词转成文字后与目标词比对，属于整词相似度，不是音素级发音评估。</p>
          <div class="sound-options">
            <button
              v-for="option in quiz.options"
              :key="option.word"
              type="button"
              :disabled="Boolean(quizResult)"
              :class="{ correct: quizResult && option.word === quiz.answer, wrong: quizResult && option.word === quizResult.selected && !quizResult.correct }"
              @click="answerSound(option)"
            >{{ option.word }}<small>{{ option.meaning }}</small></button>
          </div>
          <div v-if="quizResult" class="sound-quiz-result" :class="{ wrong: !quizResult.correct }">
            <strong>{{ quizResult.correct ? '听辨正确！' : `本次是 ${quizResult.answer}` }}</strong>
            <p>{{ quizResult.correct ? '你抓住了两个音的区别。' : '别靠猜，再听两个词的慢读对比。' }}</p>
            <button type="button" class="button button-dark" @click="nextQuestion">下一题 <ChevronRight :size="16" /></button>
          </div>
          <div class="sound-compare-list">
            <div v-for="(word, index) in currentPair.words" :key="word.word">
              <div><strong>{{ word.word }}</strong><span>{{ word.phonetic }} · {{ word.meaning }}</span></div>
              <SpeakerButton :text="word.word" :rate="0.5" compact />
              <button type="button" class="compare-mic" :class="{ listening: isListening && followTarget?.word === word.word }" @click="startFollow(word)"><Mic2 :size="15" />跟读对比</button>
            </div>
          </div>
          <div v-if="followTarget" class="sound-self-assess">
            <p>正在练 <strong>{{ followTarget.word }}</strong>{{ followResult ? `：${followResult.score} 分，${followResult.correct ? '通过' : '再练一次'}` : '' }}</p>
            <span>语音识别不准时，可按实际表现自评：</span>
            <button type="button" @click="selfAssess(true)"><Check :size="14" />我读清楚了</button>
            <button type="button" @click="selfAssess(false)"><RotateCcw :size="14" />还需练习</button>
          </div>
          <p v-if="notice" class="sound-notice" role="status">{{ notice }}</p>
          <RouterLink v-if="state.adaptive.intervention?.pairKey === currentPair.key" to="/sound-training" class="button button-primary sound-training-link">进入 AI 专项训练 <ArrowRight :size="16" /></RouterLink>
        </template>
      </article>
    </section>

    <section class="card blending-card">
      <div class="blending-copy">
        <span class="blending-icon"><AudioLines :size="26" /></span>
        <div><p class="section-kicker">BLEND STEP BY STEP</p><h2>单词拼读训练：{{ selected.word }}</h2><p>从 /{{ selected.symbol }}/ 出发，一小段一小段读，最后连起来。</p></div>
      </div>
      <div class="blending-steps">
        <template v-for="(part, index) in selected.syllables" :key="`${part}-${index}`">
          <button type="button" :class="{ active: blendStep === index, done: blendStep > index }" @click="blendStep = index; speak(part, 0.45)">{{ part }}</button>
          <ChevronRight v-if="index < selected.syllables.length - 1" :size="19" />
        </template>
        <ChevronRight :size="19" />
        <button type="button" class="blend-whole-word" :class="{ done: blendFinished }" @click="speak(selected.word, 0.5)">{{ selected.word }}</button>
      </div>
      <div class="blending-actions">
        <button v-if="!blendFinished" type="button" class="button button-primary" @click="nextBlendStep"><Play :size="17" />{{ blendStep < 0 ? '开始逐步拼读' : blendStep === selected.syllables.length - 1 ? '连起来读完整单词' : '读下一音节' }}</button>
        <button v-else type="button" class="button button-secondary" @click="startBlending"><RotateCcw :size="17" />再拼读一遍</button>
        <span v-if="blendFinished"><Sparkles :size="16" />完整拼读已记录，这个音标已标记为练会。</span>
      </div>
    </section>
  </div>
</template>
