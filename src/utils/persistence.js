import { deriveWordState } from '../stores/knowledge.js'
import { createDemoLearningState } from '../data/demoLearning.js'

export const PROGRESS_DEFAULTS = {
  learnedWordIds: [],
  learnedAt: {},
  records: [],
  mistakes: [],
  reviews: {},
  wordStates: {},
  activity: [],
  growth: [],
  profile: null,
  customWords: [],
  lifeCourses: [],
  learnedPhonemes: [],
  onboarding: null,
  adaptive: { intervention: null, confusionStreaks: {}, resolved: [] },
}

// 旧版本曾把“随手学生词”直接写成错题，迁移时清理这类占位记录。
export function dropPlaceholderMistakes(mistakes) {
  return (Array.isArray(mistakes) ? mistakes : [])
    .filter((item) => !(item.type === 'life-course' && item.userAnswer === '新词待巩固'))
}

export function buildWordStates(source = {}) {
  const wordStates = source.wordStates && typeof source.wordStates === 'object' ? { ...source.wordStates } : {}
  const ids = new Set([
    ...(source.learnedWordIds || []),
    ...(source.records || []).map((item) => item.wordId).filter(Boolean),
    ...Object.keys(source.reviews || {}).map(Number),
  ])
  ids.forEach((rawId) => {
    const id = Number(rawId)
    if (!id || wordStates[id]) return
    const records = (source.records || []).filter((item) => Number(item.wordId) === id)
    const learned = (source.learnedWordIds || []).map(Number).includes(id)
    wordStates[id] = deriveWordState({ records, learned, review: source.reviews?.[id] || null })
  })
  return wordStates
}

export function normalizeProgressState(saved) {
  const source = saved || {}
  return {
    ...PROGRESS_DEFAULTS,
    ...source,
    learnedWordIds: Array.isArray(source.learnedWordIds) ? source.learnedWordIds.map(Number) : [],
    learnedAt: source.learnedAt || {},
    records: Array.isArray(source.records) ? source.records : [],
    mistakes: dropPlaceholderMistakes(source.mistakes),
    activity: Array.isArray(source.activity) ? source.activity : [],
    growth: Array.isArray(source.growth) ? source.growth : [],
    customWords: Array.isArray(source.customWords) ? source.customWords : [],
    lifeCourses: Array.isArray(source.lifeCourses) ? source.lifeCourses : [],
    learnedPhonemes: Array.isArray(source.learnedPhonemes) ? source.learnedPhonemes : [],
    onboarding: source.onboarding?.completed ? source.onboarding : null,
    wordStates: buildWordStates(source),
    adaptive: {
      intervention: source.adaptive?.intervention || null,
      confusionStreaks: source.adaptive?.confusionStreaks || {},
      resolved: Array.isArray(source.adaptive?.resolved) ? source.adaptive.resolved : [],
    },
  }
}

export function createInitialProgressState() {
  return normalizeProgressState(createDemoLearningState())
}
