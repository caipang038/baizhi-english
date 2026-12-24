<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  ArrowRight, Check, CircleCheck, Ear, Mic2, Pause, Play, RotateCcw,
  ShieldCheck, Sparkles, Volume2, X,
} from 'lucide-vue-next'
import SpeakerButton from '../components/SpeakerButton.vue'
import { getPhonemePairByKey } from '../data/phonemes'
import { useLearning } from '../stores/learning'
import { celebrate, encourage } from '../stores/coach'
import { createRecognition, recognitionSupported, speak, stopSpeaking } from '../utils/speech'
import { similarityScore } from '../utils/practice'

const { state, adaptiveDecision, recordAttempt, resolveIntervention } = useLearning()
const questionSeed = ref(0)
const selectedAnswer = ref('')
const answerResult = ref(null)
const notice = ref('至少完成 4 题，且听辨正确率达到 75%，再完成两个词的跟读对比。')
const followWord = ref(null)
const followResult = ref(null)
const isListening = ref(false)
const completedPair = ref(null)
let recognition
let followStartedAt = Date.now()

const intervention = computed(() => state.adaptive.intervention)
const pair = computed(() => getPhonemePairByKey(intervention.value?.pairKey || completedPair.value?.key))
const listeningPassed = computed(() => {
  const current = intervention.value
  return Boolean(current && current.listeningTotal >= 4 && current.listeningCorrect >= 3 && current.listeningCorrect / current.listeningTotal >= 0.75)
})
const listeningAccuracy = computed(() => intervention.value?.listeningTotal
  ? Math.round(intervention.value.listeningCorrect / intervention.value.listeningTotal * 100)
  : 0)
const speakingPassed = computed(() => intervention.value?.speakingPassed || [])
const allPassed = computed(() => listeningPassed.value && speakingPassed.value.length >= 2)
const quiz = computed(() => {
  if (!pair.value) return null
  const targetIndex = questionSeed.value % 2
  const options = Math.floor(questionSeed.value / 2) % 2 ? [...pair.value.words].reverse() : [...pair.value.words]
  return { target: pair.value.words[targetIndex], options }
})

watch(() => intervention.value?.pairKey, () => {
  questionSeed.value = 0
  selectedAnswer.value = ''
  answerResult.value = null
  followWord.value = null
  followResult.value = null
})

function chooseWord(word) {
  if (answerResult.value || !quiz.value || !pair.value) return
  const correct = word.word === quiz.value.target.word
  selectedAnswer.value = word.word
  answerResult.value = { correct, answer: quiz.value.target.word }
  recordAttempt({
    type: 'phoneme-listen',
    correct,
    independent: true,
    pairKey: pair.value.key,
    phonemes: pair.value.symbols,
    knowledgePoints: ['专项辨音', '听音选词'],
  })
  if (correct) celebrate('专项听辨答对啦，继续保持！')
  else encourage('这组音很容易混淆，慢下来再听一次！')
  notice.value = listeningPassed.value
    ? '听辨测试已通过！接下来完成两个词的跟读对比。'
    : `当前 ${intervention.value?.listeningCorrect || 0} / ${intervention.value?.listeningTotal || 0} 答对，达到 75% 即可进入跟读。`
}

function nextQuestion() {
  questionSeed.value += 1
  selectedAnswer.value = ''
  answerResult.value = null
  notice.value = ''
  speak(quiz.value.target.word, 0.5)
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
    pairKey: pair.value.key,
    phonemes: pair.value.symbols,
    spokenWord: word.word,
    knowledgePoints: ['专项辨音', '相似音跟读'],
  })
  if (correct) celebrate('这个词跟读通过，两个音都读出来就能恢复课程！')
  else encourage('先听慢读，再对照口型读一次，不着急。')
  notice.value = correct ? `“${word.word}” 跟读通过。` : `“${word.word}” 还没有读稳，再试一次。`
}

function startFollow(word) {
  followWord.value = word
  followResult.value = null
  notice.value = ''
  if (!recognitionSupported) {
    notice.value = '当前浏览器不支持语音识别，请听读后使用下方自评。'
    return
  }
  recognition = createRecognition({
    onResult: (transcript) => finishFollow(word, transcript, null, {
      independent: true,
      durationMs: Date.now() - followStartedAt,
    }),
    onError: (error) => {
      notice.value = error === 'not-allowed' ? '麦克风权限未开启，可使用下方自评完成。' : '没有听清，请重试或使用下方自评。'
    },
    onEnd: () => { isListening.value = false },
  })
  followStartedAt = Date.now()
  try {
    isListening.value = true
    recognition.start()
  } catch {
    isListening.value = false
    notice.value = '录音暂时无法启动，可使用下方自评。'
  }
}

function selfAssess(passed) {
  if (!followWord.value) return
  finishFollow(followWord.value, passed ? followWord.value.word : '还需练习', passed ? 88 : 45, {
    independent: false,
    usedHint: true,
  })
}

function finishTraining() {
  if (!allPassed.value || !pair.value) return
  completedPair.value = pair.value
  if (resolveIntervention()) {
    celebrate('专项测试通过！新词课程已经恢复，为你骄傲！')
  }
}

onBeforeUnmount(() => {
  recognition?.stop()
  stopSpeaking()
})
</script>

<template>
  <div class="page sound-training-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">ADAPTIVE PRONUNCIATION INTERVENTION</p>
        <h1>AI 相似音专项训练</h1>
        <p class="page-intro">不是多学几个词，而是先解决正在挡住你的发音问题。听辨和跟读都通过，系统自动恢复课程。</p>
      </div>
      <span v-if="intervention" class="mode-badge training-paused"><Pause :size="14" />新词学习已暂停</span>
      <span v-else class="mode-badge"><span />原课程可正常学习</span>
    </header>

    <section v-if="!intervention" class="card training-empty">
      <span class="training-empty-icon"><CircleCheck :size="42" /></span>
      <p class="eyebrow">READY TO MOVE FORWARD</p>
      <h2>{{ completedPair ? '专项测试通过，课程已恢复' : '现在没有需要攻克的相似音' }}</h2>
      <p v-if="completedPair">你已经完成 /{{ completedPair.symbols[0] }}/ 与 /{{ completedPair.symbols[1] }}/ 的听辨和跟读对比。{{ adaptiveDecision.reason }}</p>
      <p v-else>当系统发现你连续两次混淆同一组音，会自动暂停新词并在这里生成训练。也可以先到音标页主动练习。</p>
      <div>
        <RouterLink to="/pronunciation" class="button button-primary">回到今日小课 <ArrowRight :size="17" /></RouterLink>
        <RouterLink to="/phonetics" class="button button-secondary">主动练一组音标</RouterLink>
      </div>
    </section>

    <template v-else-if="pair">
      <section class="card training-overview">
        <div>
          <span class="soft-tag"><Sparkles :size="14" />AI 根据连续混淆自动生成</span>
          <h2>分清 /{{ pair.symbols[0] }}/ 与 /{{ pair.symbols[1] }}/</h2>
          <p>{{ pair.tip }}</p>
        </div>
        <div class="training-word-pair">
          <span v-for="word in pair.words" :key="word.word"><strong>{{ word.word }}</strong><small>{{ word.phonetic }} · {{ word.meaning }}</small></span>
        </div>
      </section>

      <section class="training-stage-bar card">
        <div :class="{ active: !listeningPassed, done: listeningPassed }"><span><Check v-if="listeningPassed" :size="17" /><Ear v-else :size="17" /></span><div><strong>第一阶段 · 听音选词</strong><p>至少 4 题，正确率达到 75%</p></div></div>
        <ArrowRight :size="20" />
        <div :class="{ active: listeningPassed && speakingPassed.length < 2, done: speakingPassed.length >= 2 }"><span><Check v-if="speakingPassed.length >= 2" :size="17" /><Mic2 v-else :size="17" /></span><div><strong>第二阶段 · 跟读对比</strong><p>两个目标词分别读通过</p></div></div>
      </section>

      <section v-if="!listeningPassed" class="training-layout">
        <article class="card training-listen-card">
          <div class="training-progress-line"><span>听辨测试</span><strong>{{ intervention.listeningCorrect }} 对 / {{ intervention.listeningTotal }} 题</strong></div>
          <div class="progress-track"><span :style="{ width: `${listeningAccuracy}%` }" /></div>
          <button type="button" class="training-play-button" @click="speak(quiz.target.word, 0.5)"><Volume2 :size="31" /><strong>播放一个单词</strong><small>听音后选择，不会提前显示答案</small></button>
          <div class="training-options">
            <button
              v-for="option in quiz.options"
              :key="option.word"
              type="button"
              :disabled="Boolean(answerResult)"
              :class="{ correct: answerResult && option.word === answerResult.answer, wrong: answerResult && option.word === selectedAnswer && !answerResult.correct }"
              @click="chooseWord(option)"
            ><strong>{{ option.word }}</strong><small>{{ option.meaning }}</small><Check v-if="answerResult && option.word === answerResult.answer" :size="19" /><X v-else-if="answerResult && option.word === selectedAnswer" :size="19" /></button>
          </div>
          <div v-if="answerResult" class="training-answer-feedback" :class="{ wrong: !answerResult.correct }">
            <strong>{{ answerResult.correct ? '回答正确' : `正确答案：${answerResult.answer}` }}</strong>
            <p>{{ answerResult.correct ? '这次听清了，下一题继续保持。' : '先分别听两个词，再进入下一题。' }}</p>
            <div><SpeakerButton v-for="word in pair.words" :key="word.word" :text="word.word" :label="`慢读 ${word.word}`" :rate="0.5" /></div>
            <button type="button" class="button button-dark" @click="nextQuestion">{{ listeningPassed ? '进入跟读对比' : '下一题' }} <ArrowRight :size="16" /></button>
          </div>
        </article>
        <aside class="card training-rule-card">
          <ShieldCheck :size="28" />
          <h2>为什么要暂停新词？</h2>
          <p>相似音没分清时继续堆新词，容易把错误发音一起记住。先用一组短训练修复问题，反而学得更快。</p>
          <ul><li>听音选词：确认耳朵能分清</li><li>跟读对比：确认嘴巴能读对</li><li>测试通过：自动恢复原课程</li></ul>
          <span>当前正确率 {{ listeningAccuracy }}%</span>
        </aside>
      </section>

      <section v-else class="training-speaking-section">
        <article class="card training-speaking-card">
          <div class="card-heading"><div><p class="section-kicker">SPEAK & COMPARE</p><h2>跟读对比测试</h2></div><Mic2 :size="24" class="muted-icon" /></div>
          <p>先听慢读，再读同一个词。两个词都达到 60 分即可通过；语音识别不可用时可以自评。</p>
          <div class="training-speaking-grid">
            <div v-for="word in pair.words" :key="word.word" :class="{ passed: speakingPassed.includes(word.word) }">
              <span v-if="speakingPassed.includes(word.word)" class="speaking-passed"><Check :size="15" />已通过</span>
              <h3>{{ word.word }}</h3>
              <p>{{ word.phonetic }}</p><strong>{{ word.meaning }}</strong>
              <SpeakerButton :text="word.word" :rate="0.5" />
              <button type="button" class="button button-primary" :class="{ listening: isListening && followWord?.word === word.word }" @click="startFollow(word)"><Mic2 :size="17" />{{ isListening && followWord?.word === word.word ? '正在听…' : '跟读这个词' }}</button>
            </div>
          </div>
          <div v-if="followWord" class="training-self-assess">
            <p>当前跟读：<strong>{{ followWord.word }}</strong><span v-if="followResult"> · {{ followResult.score }} 分 · {{ followResult.correct ? '通过' : '再试一次' }}</span></p>
            <span>识别不准或无法使用麦克风时：</span>
            <button type="button" class="button button-secondary" @click="selfAssess(true)"><Check :size="15" />我已读清楚</button>
            <button type="button" class="button button-ghost" @click="selfAssess(false)"><RotateCcw :size="15" />还需练习</button>
          </div>
        </article>
        <div class="training-finish-bar" :class="{ ready: allPassed }">
          <span><CircleCheck :size="26" /></span>
          <div><h2>{{ allPassed ? '两项测试都已通过' : '还差两个词的跟读对比' }}</h2><p>{{ allPassed ? '点击恢复后，首页会重新根据正确率安排新词。' : '已经通过的词会保留记录，不需要重复测试。' }}</p></div>
          <button type="button" class="button button-primary" :disabled="!allPassed" @click="finishTraining"><Play :size="17" />通过测试，恢复原课程</button>
        </div>
      </section>

      <p v-if="notice" class="inline-notice training-notice" role="status">{{ notice }}</p>
    </template>
  </div>
</template>
