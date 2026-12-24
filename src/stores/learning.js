import { computed, reactive, watch } from 'vue'
import { WORDS } from '../data/words'
import { PHONEMES, extractPhonemes, getPhonemePairByKey } from '../data/phonemes'
import { addDays, dateKey, recentDays } from '../utils/date'
import { createDemoLearningState } from '../data/demoLearning'
import { settings } from '../services/settings'
import { normalizeProgressState } from '../utils/persistence'
import {
  KNOWLEDGE_STATE_ORDER, KNOWLEDGE_STATES, createWordState, updateWordState,
} from './knowledge'
import { computeAdaptiveDecision } from '../utils/adaptive'

const STORAGE_KEY = 'baizhi-english-progress-v1'
export const REVIEW_INTERVALS = [1, 3, 7]
const KNOWLEDGE_LABELS = {
  typing: '单词拼写',
  fill: '句子填空',
  sentence: '造句表达',
  pronunciation: '单词跟读',
  review: '间隔复习',
  retry: '错题重练',
  'life-course': '生活词汇',
  'life-task': '现实任务',
  'phoneme-listen': '听音辨音',
  'phoneme-shadow': '相似音跟读',
  'phoneme-blend': '单词拼读',
}
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    return normalizeProgressState(saved?.demoSeedVersion ? saved : createDemoLearningState())
  } catch {
    return normalizeProgressState(createDemoLearningState())
  }
}

const state = reactive(loadState())
watch(state, (value) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}, { deep: true, immediate: true })

export function getLearningWord(wordId) {
  const id = Number(wordId)
  return WORDS.find((word) => word.id === id) || state.customWords.find((word) => word.id === id)
}

const courseWords = computed(() => [...WORDS, ...state.customWords])

function touchActivity() {
  const today = dateKey()
  if (!state.activity.includes(today)) state.activity.push(today)
}

function syncGrowth() {
  const today = dateKey()
  const todayRecords = state.records.filter((item) => item.day === today)
  let entry = state.growth.find((item) => item.day === today)
  if (!entry) {
    entry = { day: today, newWords: 0, totalLearned: state.learnedWordIds.length, accuracy: 0 }
    state.growth.push(entry)
  }
  entry.newWords = Object.values(state.learnedAt).filter((day) => day === today).length
  entry.totalLearned = state.learnedWordIds.length
  if (todayRecords.length) {
    entry.accuracy = Math.round(todayRecords.filter((item) => item.correct).length / todayRecords.length * 100)
  }
  state.growth.sort((a, b) => a.day.localeCompare(b.day))
}

function ensureWordState(wordId) {
  const id = Number(wordId)
  if (!state.wordStates[id]) state.wordStates[id] = createWordState()
  return state.wordStates[id]
}

// 学习一个词：只更新知识状态和复习计划，绝不写入错题本。
function markLearned(wordId) {
  const id = Number(wordId)
  if (!getLearningWord(id)) return false
  const isNew = !state.learnedWordIds.includes(id)
  if (isNew && state.adaptive.intervention) return false
  if (isNew) state.learnedWordIds.push(id)
  if (!state.learnedAt[id]) state.learnedAt[id] = dateKey()
  if (!state.reviews[id]) {
    state.reviews[id] = { stage: 0, due: addDays(1), completed: false }
  }
  const current = ensureWordState(id)
  if (current.state === 'new') {
    state.wordStates[id] = updateWordState(current, {
      correct: true, independent: false, at: new Date().toISOString(),
    })
  }
  touchActivity()
  syncGrowth()
  return true
}

function updateAdaptiveAttempt({ type, correct, pairKey, spokenWord }) {
  if (type === 'phoneme-listen' && pairKey) {
    const streak = correct ? 0 : (state.adaptive.confusionStreaks[pairKey] || 0) + 1
    state.adaptive.confusionStreaks[pairKey] = streak
    if (!correct && streak >= 2 && !state.adaptive.intervention && getPhonemePairByKey(pairKey)) {
      state.adaptive.intervention = {
        pairKey,
        startedAt: new Date().toISOString(),
        listeningCorrect: 0,
        listeningTotal: 0,
        speakingPassed: [],
      }
    }
  }
  const intervention = state.adaptive.intervention
  if (!intervention || intervention.pairKey !== pairKey) return
  if (type === 'phoneme-listen') {
    intervention.listeningTotal += 1
    if (correct) intervention.listeningCorrect += 1
  }
  if (type === 'phoneme-shadow' && correct && spokenWord && !intervention.speakingPassed.includes(spokenWord)) {
    intervention.speakingPassed.push(spokenWord)
  }
}

function recordAttempt({
  wordId = null,
  type,
  correct,
  wrongSyllables = [],
  phonemes,
  knowledgePoints,
  pairKey = '',
  spokenWord = '',
  independent = true,
  usedHint = false,
  durationMs = 0,
  reviewStage = undefined,
  reviewCompleted = undefined,
}) {
  const now = new Date()
  const id = wordId === null || wordId === undefined ? null : Number(wordId)
  const word = id === null ? null : getLearningWord(id)
  const relatedPhonemes = phonemes || (word && type === 'pronunciation' ? extractPhonemes(word.phonetic) : [])
  state.records.push({
    id: `${now.getTime()}-${Math.random().toString(16).slice(2)}`,
    wordId: id,
    type,
    correct: Boolean(correct),
    wrongSyllables,
    phonemes: relatedPhonemes,
    knowledgePoints: knowledgePoints || [KNOWLEDGE_LABELS[type] || '综合练习'],
    pairKey,
    independent: Boolean(independent),
    usedHint: Boolean(usedHint),
    durationMs: Math.max(0, Number(durationMs) || 0),
    day: dateKey(now),
    timestamp: now.toISOString(),
  })
  if (state.records.length > 1500) state.records.splice(0, state.records.length - 1500)

  if (id !== null && getLearningWord(id)) {
    const previous = ensureWordState(id)
    state.wordStates[id] = updateWordState(previous, {
      correct: Boolean(correct),
      independent: Boolean(independent),
      usedHint: Boolean(usedHint),
      durationMs,
      at: now.toISOString(),
      reviewStage,
      reviewCompleted,
    })
  }

  updateAdaptiveAttempt({ type, correct: Boolean(correct), pairKey, spokenWord })
  touchActivity()
  syncGrowth()
}

function addMistake({ wordId, type, question, answer, userAnswer, translation = '' }) {
  const id = `${Number(wordId)}-${type}`
  const existing = state.mistakes.find((item) => item.id === id)
  if (existing) {
    existing.userAnswer = userAnswer
    existing.wrongCount += 1
    existing.addedAt = new Date().toISOString()
    return
  }
  state.mistakes.unshift({
    id,
    wordId: Number(wordId),
    type,
    question,
    answer,
    userAnswer,
    translation,
    wrongCount: 1,
    addedAt: new Date().toISOString(),
  })
}

function removeMistake(id) {
  const index = state.mistakes.findIndex((item) => item.id === id)
  if (index !== -1) state.mistakes.splice(index, 1)
}

function importLifeCourse(course) {
  const usedIds = new Set(courseWords.value.map((word) => word.id))
  let nextId = 1001
  const words = course.words.map((item) => {
    const existing = courseWords.value.find((word) => word.word.toLowerCase() === item.word.toLowerCase())
    let word = existing
    if (!word) {
      while (usedIds.has(nextId)) nextId += 1
      word = { ...item, id: nextId, source: '随手学' }
      usedIds.add(nextId)
      state.customWords.push(word)
    } else if (word.source === '随手学') {
      Object.assign(word, item)
    }
    if (!state.wordStates[word.id]) state.wordStates[word.id] = createWordState()
    return word
  })
  const exercises = course.exercises.map((item, index) => {
    const answer = item.answer.trim().toLowerCase()
    const wordIndex = words.findIndex((word) => word.word.toLowerCase() === answer)
    return { ...item, id: item.id || `${Date.now()}-${index}`, wordId: words[wordIndex >= 0 ? wordIndex : index % words.length].id }
  })
  const savedCourse = {
    ...course,
    id: `${course.id || 'life-course'}-${Date.now()}`,
    words,
    exercises,
    createdAt: new Date().toISOString(),
  }
  state.lifeCourses.unshift({
    id: savedCourse.id,
    title: savedCourse.title,
    scene: savedCourse.scene || '',
    recognizedText: savedCourse.recognizedText,
    wordIds: words.map((word) => word.id),
    source: savedCourse.source || '图片识别',
    createdAt: savedCourse.createdAt,
  })
  if (state.lifeCourses.length > 20) state.lifeCourses.length = 20
  touchActivity()
  return savedCourse
}

function completeReview(wordId, remembered) {
  const review = state.reviews[wordId]
  const word = getLearningWord(wordId)
  if (!review || !word) return
  const nextStage = remembered ? review.stage + 1 : 0
  const completed = remembered && nextStage >= REVIEW_INTERVALS.length
  recordAttempt({
    wordId,
    type: 'review',
    correct: remembered,
    phonemes: extractPhonemes(word.phonetic),
    reviewStage: remembered ? nextStage : 0,
    reviewCompleted: completed,
    independent: true,
  })
  if (remembered) {
    markLearned(word.id)
    if (completed) {
      review.stage = nextStage
      review.completed = true
      review.due = null
    } else {
      review.stage = nextStage
      review.due = addDays(REVIEW_INTERVALS[nextStage])
    }
    const reviewMistake = state.mistakes.find((item) => item.wordId === Number(wordId) && item.type === 'review')
    if (reviewMistake) removeMistake(reviewMistake.id)
  } else {
    review.stage = 0
    review.completed = false
    review.due = addDays(1)
    addMistake({
      wordId,
      type: 'review',
      question: `复习：${word.meaning}`,
      answer: word.word,
      userAnswer: '还陌生',
      translation: word.translation,
    })
  }
}

function resolveIntervention() {
  const intervention = state.adaptive.intervention
  if (!intervention) return false
  const listeningPassed = intervention.listeningTotal >= 4
    && intervention.listeningCorrect >= 3
    && intervention.listeningCorrect / intervention.listeningTotal >= 0.75
  const speakingPassed = intervention.speakingPassed.length >= 2
  if (!listeningPassed || !speakingPassed) return false
  state.adaptive.resolved.unshift({ ...intervention, resolvedAt: new Date().toISOString() })
  state.adaptive.confusionStreaks[intervention.pairKey] = 0
  state.adaptive.intervention = null
  return true
}

function markPhonemeLearned(symbol) {
  if (PHONEMES.some((item) => item.symbol === symbol) && !state.learnedPhonemes.includes(symbol)) {
    state.learnedPhonemes.push(symbol)
    touchActivity()
  }
}

function saveOnboarding(result = {}) {
  state.onboarding = {
    completed: true,
    level: result.level || 'zero',
    score: Number(result.score) || 0,
    total: Number(result.total) || 8,
    skipped: Boolean(result.skipped),
    completedAt: new Date().toISOString(),
  }
  touchActivity()
}

function resetOnboarding() {
  state.onboarding = null
}

function setAvailableMinutes(minutes) {
  settings.availableMinutes = Number(minutes) || 20
}

const learnedCount = computed(() => state.learnedWordIds.length)
const todayLearnedCount = computed(() => Object.values(state.learnedAt).filter((day) => day === dateKey()).length)
const accuracy = computed(() => state.records.length
  ? Math.round(state.records.filter((item) => item.correct).length / state.records.length * 100)
  : 0)
const streak = computed(() => {
  const days = new Set(state.activity)
  if (!days.size) return 0
  let cursor = new Date()
  if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let count = 0
  while (days.has(dateKey(cursor))) {
    count += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
})
const weakSyllables = computed(() => {
  const counts = {}
  state.records.forEach((record) => {
    record.wrongSyllables?.forEach((syllable) => {
      counts[syllable] = (counts[syllable] || 0) + 1
    })
  })
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
})
const phonemeStats = computed(() => {
  const stats = Object.fromEntries(PHONEMES.map((item) => [item.symbol, { symbol: item.symbol, total: 0, errors: 0, errorRate: 0 }]))
  state.records.forEach((record) => {
    let symbols = record.phonemes
    if (!symbols && record.type === 'pronunciation') {
      const word = getLearningWord(record.wordId)
      symbols = word ? extractPhonemes(word.phonetic) : []
    }
    new Set(symbols || []).forEach((symbol) => {
      if (!stats[symbol]) return
      stats[symbol].total += 1
      if (!record.correct) stats[symbol].errors += 1
    })
  })
  return Object.values(stats).map((item) => ({
    ...item,
    errorRate: item.total ? Math.round(item.errors / item.total * 100) : 0,
  }))
})
const knowledgeStats = computed(() => {
  const stats = {}
  state.records.forEach((record) => {
    const points = record.knowledgePoints || [KNOWLEDGE_LABELS[record.type] || '综合练习']
    points.forEach((point) => {
      if (!stats[point]) stats[point] = { name: point, total: 0, errors: 0, errorRate: 0 }
      stats[point].total += 1
      if (!record.correct) stats[point].errors += 1
    })
  })
  return Object.values(stats).map((item) => ({
    ...item,
    errorRate: item.total ? Math.round(item.errors / item.total * 100) : 0,
  })).sort((a, b) => b.errorRate - a.errorRate || b.total - a.total)
})
const dueReviews = computed(() => {
  const entries = Object.entries(state.reviews)
    .map(([id, review]) => ({ ...review, word: getLearningWord(id) }))
    .filter((item) => item.word && !item.completed && item.due)
  const due = entries.filter((item) => item.due <= dateKey())
  const recent = state.records.slice(-20)
  const recentAccuracy = recent.length ? recent.filter((item) => item.correct).length / recent.length * 100 : 100
  if (recent.length >= 8 && recentAccuracy < 60) {
    const extra = entries
      .filter((item) => item.due > dateKey())
      .sort((a, b) => a.due.localeCompare(b.due))
      .slice(0, 5)
      .map((item) => ({ ...item, boosted: true }))
    due.push(...extra)
  }
  return due.sort((a, b) => a.due.localeCompare(b.due))
})
const upcomingReviews = computed(() => {
  const dueIds = new Set(dueReviews.value.map((item) => item.word.id))
  return Object.entries(state.reviews)
    .filter(([id, review]) => !review.completed && review.due && review.due > dateKey() && !dueIds.has(Number(id)))
    .map(([id, review]) => ({ ...review, word: getLearningWord(id) }))
    .filter((item) => item.word)
    .sort((a, b) => a.due.localeCompare(b.due))
})
const weeklyStats = computed(() => recentDays(7).map((day) => {
  const records = state.records.filter((item) => item.day === day)
  return {
    day,
    total: records.length,
    correct: records.filter((item) => item.correct).length,
    accuracy: records.length ? Math.round(records.filter((item) => item.correct).length / records.length * 100) : 0,
  }
}))
const growthStats = computed(() => state.growth)

const knowledgeCounts = computed(() => {
  const counts = Object.fromEntries(KNOWLEDGE_STATE_ORDER.map((key) => [key, 0]))
  courseWords.value.forEach((word) => {
    const key = state.wordStates[word.id]?.state || 'new'
    counts[KNOWLEDGE_STATES[key] ? key : 'new'] += 1
  })
  counts.total = courseWords.value.length
  return counts
})

const wordStateList = computed(() => {
  const order = { consolidating: 0, learning: 1, new: 2, mastered: 3, longterm: 4 }
  return courseWords.value
    .map((word) => ({ word, ...(state.wordStates[word.id] || createWordState()) }))
    .filter((item) => item.state !== 'new')
    .sort((a, b) => order[a.state] - order[b.state] || String(b.updatedAt).localeCompare(String(a.updatedAt)))
})

function wordState(wordId) {
  return state.wordStates[Number(wordId)] || createWordState()
}

const overdueReviewCount = computed(() => Object.values(state.reviews)
  .filter((review) => !review.completed && review.due && review.due < dateKey()).length)

const daysSinceLastStudy = computed(() => {
  if (!state.activity.length) return 0
  const last = [...state.activity].sort().at(-1)
  const diff = Math.floor((new Date(dateKey()) - new Date(last)) / 86400000)
  return Math.max(0, diff)
})

const adaptiveDecision = computed(() => {
  const topPhoneme = phonemeStats.value
    .filter((item) => item.errors > 0 && item.total >= 2)
    .sort((a, b) => b.errorRate - a.errorRate || b.errors - a.errors)[0]
  const topKnowledge = knowledgeStats.value.find((item) => item.errors > 0)
  const decision = computeAdaptiveDecision({
    records: state.records,
    dueCount: Object.values(state.reviews).filter((review) => !review.completed && review.due && review.due <= dateKey()).length,
    overdueCount: overdueReviewCount.value,
    daysSinceLastStudy: daysSinceLastStudy.value,
    availableMinutes: Number(settings.availableMinutes) || 20,
    intervention: state.adaptive.intervention,
    level: state.onboarding?.level || '',
    focusPhoneme: topPhoneme ? topPhoneme.symbol : '',
    focusKnowledge: topKnowledge ? `${topKnowledge.name}（错误率 ${topKnowledge.errorRate}%）` : '',
  })
  if (decision.mode === 'intervention') {
    const pair = getPhonemePairByKey(state.adaptive.intervention?.pairKey)
    const intervention = state.adaptive.intervention
    if (pair) {
      decision.title = `先分清 /${pair.symbols[0]}/ 与 /${pair.symbols[1]}/，再继续学新词`
      decision.focus = `/${pair.symbols[0]}/ 与 /${pair.symbols[1]}/`
      decision.reason = `你连续混淆了 /${pair.symbols[0]}/ 与 /${pair.symbols[1]}/。听辨 ${intervention.listeningCorrect}/${intervention.listeningTotal} 对，跟读通过 ${intervention.speakingPassed.length}/2 词；两项达标后自动恢复课程。`
    }
  }
  return decision
})

const todayLesson = computed(() => {
  const goal = adaptiveDecision.value.newWords
  const learnedToday = courseWords.value.filter((word) => state.learnedAt[word.id] === dateKey())
  const customUnlearned = state.customWords.filter((word) => !state.learnedWordIds.includes(word.id))
  const unlearned = WORDS.filter((word) => !state.learnedWordIds.includes(word.id))
  return [...learnedToday, ...customUnlearned, ...unlearned].slice(0, Math.max(goal, learnedToday.length))
})

export function useLearning() {
  return {
    state,
    courseWords,
    learnedCount,
    todayLearnedCount,
    accuracy,
    streak,
    weakSyllables,
    phonemeStats,
    knowledgeStats,
    dueReviews,
    upcomingReviews,
    weeklyStats,
    growthStats,
    knowledgeCounts,
    wordStateList,
    wordState,
    overdueReviewCount,
    daysSinceLastStudy,
    adaptiveDecision,
    todayLesson,
    getLearningWord,
    markLearned,
    recordAttempt,
    addMistake,
    removeMistake,
    importLifeCourse,
    completeReview,
    resolveIntervention,
    markPhonemeLearned,
    saveOnboarding,
    resetOnboarding,
    setAvailableMinutes,
  }
}
