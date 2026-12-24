<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowRight, BookOpenCheck, BrainCircuit, Check, CircleAlert, Lightbulb, LoaderCircle, RotateCcw, Sparkles, Target, X } from 'lucide-vue-next'
import SpeakerButton from '../components/SpeakerButton.vue'
import { hasApiKey } from '../services/settings'
import { generateAIQuestion, getAIFeedback } from '../services/ai'
import { useLearning } from '../stores/learning'
import { celebrate, encourage } from '../stores/coach'
import { buildLocalQuestion, chooseWeightedWord, evaluateLocally } from '../utils/practice'

const route = useRoute()
const { state, courseWords, learnedCount, adaptiveDecision, recordAttempt, addMistake, markLearned } = useLearning()
const mode = ref('mixed')
const question = ref(null)
const answer = ref('')
const result = ref(null)
const loading = ref(false)
const evaluating = ref(false)
const showHint = ref(false)
const notice = ref('')
const questionNumber = ref(0)
const answeredCount = ref(0)
const correctCount = ref(0)
const answerInput = ref(null)
let questionStartedAt = Date.now()

const typeLabels = { typing: '看中文打英文', fill: '句子填空', sentence: '简单造句' }
const sessionAccuracy = computed(() => answeredCount.value ? Math.round(correctCount.value / answeredCount.value * 100) : 0)
const sourceText = computed(() => question.value?.ai ? '大模型生成' : state.mistakes.some((item) => item.wordId === question.value?.wordId) ? '错题优先 · 内置题库' : '内置题库')

async function loadQuestion() {
  loading.value = true
  notice.value = ''
  result.value = null
  answer.value = ''
  showHint.value = false
  questionNumber.value += 1
  const types = ['typing', 'fill', 'sentence']
  const type = mode.value === 'mixed' ? types[(questionNumber.value - 1) % types.length] : mode.value
  const word = chooseWeightedWord(courseWords.value, state.mistakes, state.learnedWordIds)
  try {
    question.value = hasApiKey.value && route.query.demoStep !== 'question'
      ? await generateAIQuestion(word, type)
      : buildLocalQuestion(word, type)
  } catch (error) {
    question.value = buildLocalQuestion(word, type)
    notice.value = `AI 暂时不可用，已切换内置题库。${error.message || ''}`
  } finally {
    loading.value = false
    questionStartedAt = Date.now()
    await nextTick()
    answerInput.value?.focus()
  }
}

function changeMode(value) {
  if (mode.value === value) return
  mode.value = value
  loadQuestion()
}

async function submitAnswer() {
  if (!answer.value.trim() || !question.value || evaluating.value) return
  evaluating.value = true
  const current = question.value
  const local = evaluateLocally(current, answer.value)
  let feedback = local
  if (hasApiKey.value) {
    try {
      const ai = await getAIFeedback(current, answer.value)
      feedback = {
        correct: current.type === 'sentence' ? ai.correct : local.correct,
        comment: ai.comment,
      }
    } catch (error) {
      notice.value = `AI 点评暂不可用，本次使用本地规则。${error.message || ''}`
    }
  }
  result.value = feedback
  if (feedback.correct) celebrate('答对啦！小蛙为你开心，继续保持！')
  else encourage('别灰心，看清正确答案再试一次！')
  answeredCount.value += 1
  if (feedback.correct) {
    correctCount.value += 1
    const learned = markLearned(current.wordId)
    if (!learned && adaptiveDecision.value.mode === 'intervention') {
      notice.value = '答案已记录。AI 相似音专项尚未通过，通过后才会把新词计入今日课程。'
    }
  } else {
    addMistake({
      wordId: current.wordId,
      type: current.type,
      question: current.sentence || current.prompt,
      answer: current.answer,
      userAnswer: answer.value,
      translation: current.translation,
    })
  }
  recordAttempt({
    wordId: current.wordId,
    type: current.type,
    correct: feedback.correct,
    independent: !showHint.value,
    usedHint: showHint.value,
    durationMs: Date.now() - questionStartedAt,
  })
  evaluating.value = false
}

onMounted(loadQuestion)
</script>

<template>
  <div class="page practice-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">PRACTICE WHAT MATTERS</p>
        <h1>AI 动态出题</h1>
        <p class="page-intro">错题多练，新词巧练。每道题都只比你现在的水平难一点点。</p>
      </div>
      <span class="mode-badge"><span />{{ hasApiKey ? '大模型动态生成' : '错题权重抽题' }}</span>
    </header>

    <RouterLink v-if="adaptiveDecision.mode === 'intervention'" to="/sound-training" class="adaptive-inline-banner">
      <CircleAlert :size="20" /><span><strong>新词学习已暂停，练习记录仍会保留</strong>完成相似音专项后，答对的新词才会计入课程。</span><ArrowRight :size="17" />
    </RouterLink>

    <div class="practice-mode-tabs" role="tablist" aria-label="练习题型">
      <button v-for="item in [{ value: 'mixed', label: '混合练习' }, { value: 'typing', label: '看中文打英文' }, { value: 'fill', label: '句子填空' }, { value: 'sentence', label: '简单造句' }]" :key="item.value" type="button" :class="{ active: mode === item.value }" @click="changeMode(item.value)">{{ item.label }}</button>
    </div>

    <div class="practice-layout">
      <section class="card question-card">
        <div v-if="loading" class="question-loading">
          <span><LoaderCircle :size="34" class="spin" /></span>
          <h2>{{ hasApiKey ? 'AI 正在为你出题…' : '正在挑选适合你的题…' }}</h2>
          <p>会优先照顾错题本里的小伙伴</p>
        </div>

        <template v-else-if="question">
          <div class="question-top">
            <span class="question-number">QUESTION {{ String(questionNumber).padStart(2, '0') }}</span>
            <span class="soft-tag"><Sparkles v-if="question.ai" :size="14" /><BrainCircuit v-else :size="14" /> {{ sourceText }}</span>
          </div>
          <div class="question-body">
            <span class="question-type">{{ typeLabels[question.type] }}</span>
            <h2>{{ question.prompt }}</h2>
            <p v-if="question.sentence" class="fill-sentence">{{ question.sentence }}</p>
            <p v-if="question.sentence" class="chinese-translation">{{ question.translation }}</p>

            <form class="answer-form" @submit.prevent="submitAnswer">
              <label :for="question.type === 'sentence' ? 'sentence-answer' : 'word-answer'">你的答案</label>
              <textarea
                v-if="question.type === 'sentence'"
                id="sentence-answer"
                ref="answerInput"
                v-model="answer"
                rows="3"
                placeholder="写一个简单句子就好，例如：I like English."
                :disabled="Boolean(result)"
                @keydown.ctrl.enter.prevent="submitAnswer"
              />
              <input
                v-else
                id="word-answer"
                ref="answerInput"
                v-model="answer"
                type="text"
                placeholder="在这里输入英文，注意拼写"
                autocomplete="off"
                autocapitalize="off"
                :disabled="Boolean(result)"
              />
              <div class="answer-tools">
                <button type="button" class="hint-button" @click="showHint = !showHint"><Lightbulb :size="17" /> {{ showHint ? '收起提示' : '给我一点提示' }}</button>
                <span v-if="question.type === 'sentence'">Ctrl + Enter 提交</span>
              </div>
              <p v-if="showHint" class="question-hint">{{ question.hint }}</p>
              <button v-if="!result" type="submit" class="button button-primary submit-answer" :disabled="!answer.trim() || evaluating">
                <LoaderCircle v-if="evaluating" :size="19" class="spin" /><Check v-else :size="19" />
                {{ evaluating ? 'AI 正在点评…' : '提交答案' }}
              </button>
            </form>
          </div>

          <div v-if="notice" class="inline-notice" role="status">{{ notice }}</div>

          <div v-if="result" class="answer-result" :class="{ wrong: !result.correct }">
            <div class="answer-result-heading">
              <span><Check v-if="result.correct" :size="24" /><X v-else :size="24" /></span>
              <div><h3>{{ result.correct ? '回答正确，继续保持！' : '这题已收入错题本' }}</h3><p>{{ result.comment }}</p></div>
            </div>
            <div v-if="!result.correct" class="correct-answer">正确答案：<strong>{{ question.answer }}</strong><span>{{ question.meaning }}</span><SpeakerButton :text="question.answer" compact /></div>
            <div class="reference-example">
              <div><span>参考例句</span><SpeakerButton :text="question.example" compact /></div>
              <p>{{ question.example }}</p>
              <small>{{ question.translation }}</small>
            </div>
            <button type="button" class="button button-dark next-question" @click="loadQuestion">下一题 <ArrowRight :size="18" /></button>
          </div>
        </template>
      </section>

      <aside class="practice-aside">
        <article class="card session-card">
          <p class="section-kicker">THIS SESSION</p>
          <h2>本次练习</h2>
          <div class="session-stats">
            <div><strong>{{ answeredCount }}</strong><span>已答题</span></div>
            <div><strong>{{ correctCount }}</strong><span>答对</span></div>
            <div><strong>{{ sessionAccuracy }}<small>%</small></strong><span>正确率</span></div>
          </div>
          <div class="progress-track"><span :style="{ width: `${sessionAccuracy}%` }" /></div>
          <p>答错不用怕，错题本会替你记住。</p>
        </article>

        <article class="card question-strategy">
          <div class="card-heading"><h2>出题小策略</h2><Target :size="22" class="muted-icon" /></div>
          <div class="strategy-item"><span class="strategy-icon"><RotateCcw :size="19" /></span><div><strong>错题优先</strong><p>当前 {{ state.mistakes.length }} 道错题，权重提升至 5 倍</p></div></div>
          <div class="strategy-item"><span class="strategy-icon"><BookOpenCheck :size="19" /></span><div><strong>已学巩固</strong><p>已学 {{ learnedCount }} 词，在新语境里再次遇见</p></div></div>
          <div class="strategy-item"><span class="strategy-icon"><Sparkles :size="19" /></span><div><strong>循序渐进</strong><p>混合题型依次轮换，先认词，再会用</p></div></div>
          <RouterLink to="/progress" class="text-link">查看我的错题本 <ArrowRight :size="16" /></RouterLink>
        </article>
      </aside>
    </div>
  </div>
</template>
