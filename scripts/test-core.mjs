// 可重复执行的核心逻辑测试：状态流转、决策阈值、任务判定、旧数据迁移。
import { updateWordState, createWordState, deriveWordState } from '../src/stores/knowledge.js'
import { computeAdaptiveDecision, MIN_SAMPLE_SIZE } from '../src/utils/adaptive.js'
import { evaluateTaskAnswer, buildTaskFromCourse } from '../src/utils/task.js'
import { normalizeProgressState } from '../src/utils/persistence.js'
import { PHONEMES, getPhonemePair, extractPhonemes } from '../src/data/phonemes.js'

let passed = 0
const failures = []

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1
    return
  }
  failures.push(`${name}${detail ? ` → ${detail}` : ''}`)
}

function attempt(overrides = {}) {
  return { correct: true, independent: true, usedHint: false, durationMs: 6000, ...overrides }
}

// 1. 知识状态机
let word = createWordState()
check('新词初始为待学习', word.state === 'new')

word = updateWordState(word, attempt({ correct: true, independent: false }))
check('仅学习未测试 → 学习中', word.state === 'learning', word.state)

word = updateWordState(word, attempt({ correct: false, independent: true }))
check('答错 → 待巩固', word.state === 'consolidating', word.state)
check('答错累计 wrongCount', word.wrongCount === 1)

word = updateWordState(word, attempt())
check('1 次独立答对仍为学习中', word.state === 'learning', word.state)
word = updateWordState(word, attempt())
check('2 次独立答对 → 初步掌握', word.state === 'mastered', word.state)

word = updateWordState(word, attempt({ correct: true, independent: false, usedHint: true }))
check('初步掌握后使用提示不升级', word.state === 'mastered', word.state)

word = updateWordState(word, attempt({ correct: true, reviewCompleted: true, reviewStage: 3 }))
check('完成全部复习 → 长期掌握', word.state === 'longterm', word.state)

word = updateWordState(word, attempt({ correct: false }))
check('长期掌握答错可回退到待巩固', word.state === 'consolidating', word.state)

const hintOnly = updateWordState(createWordState({ state: 'learning' }), attempt({ usedHint: true }))
check('使用提示答对不算独立掌握', hintOnly.state === 'learning', hintOnly.state)

const legacy = deriveWordState({
  learned: true,
  records: [
    { correct: true, timestamp: '2026-12-01T10:00:00Z' },
    { correct: true, timestamp: '2026-12-01T10:01:00Z' },
  ],
})
check('旧记录迁移为初步掌握', legacy.state === 'mastered', legacy.state)

// 2. 自适应决策
const none = computeAdaptiveDecision({ records: [] })
check('无样本时进入摸底模式', none.mode === 'calibrating', none.mode)
check('无样本时新词不超过 8', none.newWords <= 8, String(none.newWords))

const sixWrong = computeAdaptiveDecision({
  records: Array.from({ length: 6 }, () => attempt({ correct: false })),
})
check('样本不足 8 次不触发减速', sixWrong.mode === 'calibrating', sixWrong.mode)
check('最小样本量为 8', MIN_SAMPLE_SIZE === 8)

const eightWrong = computeAdaptiveDecision({
  records: Array.from({ length: 8 }, () => attempt({ correct: false })),
})
check('8 次独立答错 → 减速', eightWrong.mode === 'slow', eightWrong.mode)
check('减速时新词为 5', eightWrong.newWords === 5, String(eightWrong.newWords))

const highWithHints = computeAdaptiveDecision({
  records: Array.from({ length: 12 }, (_, index) => attempt({ usedHint: index < 4, independent: index >= 4 })),
})
check('提示依赖高时不加速', highWithHints.mode !== 'fast', highWithHints.mode)

const fastRecords = Array.from({ length: 12 }, () => attempt({ durationMs: 8000 }))
const fast = computeAdaptiveDecision({ records: fastRecords, availableMinutes: 20, level: 'sentence' })
check('12 次高质量独立作答 → 加速', fast.mode === 'fast', fast.mode)
check('加速时新词为 15', fast.newWords === 15, String(fast.newWords))

const fastShort = computeAdaptiveDecision({ records: fastRecords, availableMinutes: 10, level: 'sentence' })
check('可用 10 分钟时加速上限为 8', fastShort.newWords === 8, String(fastShort.newWords))

const fastZero = computeAdaptiveDecision({ records: fastRecords, availableMinutes: 20, level: 'zero' })
check('完全不会等级加速仍不超过 8', fastZero.newWords <= 8, String(fastZero.newWords))

const zeroLevel = computeAdaptiveDecision({
  records: Array.from({ length: 10 }, () => attempt()),
  level: 'zero',
})
check('完全不会等级新词不超过 6', zeroLevel.newWords <= 6, String(zeroLevel.newWords))

const intervention = computeAdaptiveDecision({
  records: fastRecords,
  intervention: { pairKey: 'æ-ʌ', listeningCorrect: 0, listeningTotal: 2, speakingPassed: [] },
})
check('专项干预时暂停新词', intervention.mode === 'intervention' && intervention.newWords === 0)

const overdue = computeAdaptiveDecision({ records: fastRecords, overdueCount: 5 })
check('存在积压复习时不加速', overdue.mode !== 'fast', overdue.mode)

// 3. 现实任务判定
check('完整表达通过', evaluateTaskAnswer('I would like a tomato soup, please.', 'I would like a tomato soup, please.').correct)
check('缺少 please 不通过', !evaluateTaskAnswer('I would like a tomato soup.', 'I would like a tomato soup, please.', { requirePlease: true }).correct)
check('关键词不足不通过', !evaluateTaskAnswer('soup', 'I would like a tomato soup, please.', { requirePlease: true }).correct)

const task = buildTaskFromCourse({
  words: [
    { word: 'coffee', meaning: '咖啡' },
    { word: 'milk', meaning: '牛奶' },
    { word: 'tea', meaning: '茶' },
    { word: 'juice', meaning: '果汁' },
  ],
  recognizedText: 'COFFEE MILK TEA',
})
check('任务包含理解与表达两步', task.steps.length === 2)
check('理解题选项包含正确答案', task.steps[0].options.includes(task.steps[0].answer))
check('表达题要求 please', task.steps[1].requirePlease === true)

// 4. 迁移兼容
const migrated = normalizeProgressState({
  demoSeedVersion: 1,
  learnedWordIds: [1, 2, 3],
  learnedAt: { 1: '2026-12-01', 2: '2026-12-01', 3: '2026-12-02' },
  records: [
    { wordId: 1, type: 'typing', correct: true, timestamp: '2026-12-01T10:00:00Z' },
    { wordId: 1, type: 'typing', correct: true, timestamp: '2026-12-01T10:01:00Z' },
    { wordId: 2, type: 'pronunciation', correct: false, timestamp: '2026-12-01T10:02:00Z' },
  ],
  mistakes: [
    { id: '3-life-course', wordId: 3, type: 'life-course', userAnswer: '新词待巩固' },
    { id: '2-typing', wordId: 2, type: 'typing', userAnswer: '印刷错误' },
  ],
  reviews: { 3: { stage: 0, due: '2026-12-25', completed: false } },
})
check('迁移清理生词占位错题', migrated.mistakes.length === 1, String(migrated.mistakes.length))
check('迁移保留真实错题', migrated.mistakes[0]?.wordId === 2)
check('迁移反推初步掌握', migrated.wordStates[1]?.state === 'mastered', migrated.wordStates[1]?.state)
check('迁移反推待巩固', migrated.wordStates[2]?.state === 'consolidating', migrated.wordStates[2]?.state)
check('未测试词为学习中', migrated.wordStates[3]?.state === 'learning', migrated.wordStates[3]?.state)
check('迁移后新词仍待学习', createWordState().state === 'new')

// 5. 音标数据
check('48 音标完整', PHONEMES.length === 48, String(PHONEMES.length))
check('bag/cup 混淆对存在', getPhonemePair('æ', 'ʌ')?.words.map((item) => item.word).join(',') === 'bag,cup')
check('最长音标匹配', extractPhonemes('/tʃɪkɪn/').join(',') === 'tʃ,ɪ,k,n')

const total = passed + failures.length
if (failures.length) {
  console.error(`\n核心逻辑测试：${passed}/${total} 通过，${failures.length} 失败`)
  failures.forEach((item) => console.error(`- ${item}`))
  process.exit(1)
}
console.log(`核心逻辑测试：${passed}/${total} 全部通过`)
