// 知识状态机：与界面解耦，便于单元测试和迁移旧数据。
export const KNOWLEDGE_STATE_ORDER = ['new', 'learning', 'consolidating', 'mastered', 'longterm']

export const KNOWLEDGE_STATES = {
  new: { key: 'new', label: '待学习', short: '待学', tone: 'gray' },
  learning: { key: 'learning', label: '学习中', short: '学习中', tone: 'blue' },
  consolidating: { key: 'consolidating', label: '待巩固', short: '待巩固', tone: 'orange' },
  mastered: { key: 'mastered', label: '初步掌握', short: '初掌握', tone: 'green' },
  longterm: { key: 'longterm', label: '长期掌握', short: '长期', tone: 'deep' },
}

export function knowledgeStateLabel(key) {
  return KNOWLEDGE_STATES[key]?.label || KNOWLEDGE_STATES.new.label
}

export function createWordState(overrides = {}) {
  return {
    state: 'new',
    attempts: 0,
    correctCount: 0,
    wrongCount: 0,
    independentCorrect: 0,
    consecutiveWrong: 0,
    hintUsed: 0,
    totalDurationMs: 0,
    reviewStage: 0,
    reviewCompleted: false,
    lastAttemptAt: '',
    lastErrorAt: '',
    updatedAt: '',
    ...overrides,
  }
}

// 一次作答只改变一个词的状态；状态允许回退。
export function updateWordState(previous, attempt = {}) {
  const base = previous ? { ...createWordState(), ...previous } : createWordState()
  const at = attempt.at || new Date().toISOString()
  const next = {
    ...base,
    attempts: base.attempts + 1,
    lastAttemptAt: at,
    updatedAt: at,
    totalDurationMs: base.totalDurationMs + Math.max(0, Number(attempt.durationMs) || 0),
  }
  if (attempt.usedHint) next.hintUsed = base.hintUsed + 1

  if (attempt.reviewStage !== undefined && attempt.reviewStage !== null) {
    next.reviewStage = attempt.reviewStage
  }
  if (attempt.reviewCompleted !== undefined) next.reviewCompleted = Boolean(attempt.reviewCompleted)

  if (!attempt.correct) {
    next.wrongCount = base.wrongCount + 1
    next.consecutiveWrong = base.consecutiveWrong + 1
    next.independentCorrect = 0
    next.state = 'consolidating'
    next.lastErrorAt = at
    return next
  }

  next.correctCount = base.correctCount + 1
  next.consecutiveWrong = 0

  // 完成全部间隔复习且本次答对，进入长期掌握。
  if (attempt.reviewCompleted) {
    next.state = 'longterm'
    next.independentCorrect = Math.max(base.independentCorrect, 2)
    return next
  }

  // 借助提示或自评答对：只能回到“学习中”，不能直接算掌握。
  if (attempt.independent === false || attempt.usedHint) {
    next.state = base.state === 'mastered' || base.state === 'longterm' ? base.state : 'learning'
    return next
  }

  next.independentCorrect = base.independentCorrect + 1
  next.state = next.independentCorrect >= 2 ? 'mastered' : 'learning'
  return next
}

// 旧数据迁移：只根据真实作答与复习记录反推状态，不凭空生成错题。
export function deriveWordState({ records = [], learned = false, review = null } = {}) {
  let state = createWordState({ state: learned ? 'learning' : 'new' })
  const ordered = [...records].sort((a, b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')))
  ordered.forEach((record) => {
    state = updateWordState(state, {
      correct: Boolean(record.correct),
      independent: record.independent !== false,
      usedHint: Boolean(record.usedHint),
      durationMs: Number(record.durationMs) || 0,
      at: record.timestamp,
      reviewCompleted: Boolean(record.type === 'review' && record.correct && review?.completed),
      reviewStage: record.type === 'review' ? review?.stage : undefined,
    })
  })
  if (review?.completed) {
    state.state = 'longterm'
    state.reviewCompleted = true
  }
  state.reviewStage = review?.stage ?? state.reviewStage
  return state
}

export function countKnowledgeStates(wordStates = {}) {
  const counts = Object.fromEntries(KNOWLEDGE_STATE_ORDER.map((key) => [key, 0]))
  Object.values(wordStates).forEach((item) => {
    const key = KNOWLEDGE_STATES[item?.state] ? item.state : 'new'
    counts[key] += 1
  })
  return counts
}
