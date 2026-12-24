// 可解释的自适应规则引擎：不依赖 Vue，不调用大模型，便于测试与复盘。
export const MIN_SAMPLE_SIZE = 8
export const MIN_SAMPLE_FOR_FAST = 12
export const MIN_INDEPENDENT_FOR_FAST = 8
export const AVAILABLE_MINUTE_OPTIONS = [10, 20, 30, 45]
export const DEFAULT_AVAILABLE_MINUTES = 20

const LEVEL_LABELS = {
  zero: '完全不会',
  letter: '认识字母',
  sound: '能辨部分音标',
  word: '认识少量单词',
  sentence: '能读简单句',
}

const LEVEL_CAPS = { zero: 6, letter: 8, sound: 10, word: 10, sentence: 12 }

function timeBase(minutes) {
  if (minutes <= 10) return 6
  if (minutes <= 20) return 10
  if (minutes <= 30) return 12
  return 14
}

export function summarizeAttempts(records = [], sampleLimit = 20) {
  const recent = records.slice(-sampleLimit)
  const independent = recent.filter((item) => item.independent !== false)
  const independentCorrect = independent.filter((item) => item.correct).length
  const hinted = recent.filter((item) => item.usedHint || item.independent === false).length
  const timed = recent.filter((item) => Number(item.durationMs) > 0)
  let consecutiveErrors = 0
  for (let index = recent.length - 1; index >= 0; index -= 1) {
    if (recent[index].correct) break
    consecutiveErrors += 1
  }
  return {
    sampleSize: independent.length,
    recentTotal: recent.length,
    independentAccuracy: independent.length ? Math.round(independentCorrect / independent.length * 100) : 0,
    hintRate: recent.length ? Math.round(hinted / recent.length * 100) : 0,
    avgSeconds: timed.length
      ? Math.round(timed.reduce((total, item) => total + Number(item.durationMs), 0) / timed.length / 100) / 10
      : 0,
    consecutiveErrors,
  }
}

export function computeAdaptiveDecision({
  records = [],
  dueCount = 0,
  overdueCount = 0,
  daysSinceLastStudy = 0,
  availableMinutes = DEFAULT_AVAILABLE_MINUTES,
  intervention = null,
  level = '',
  focusPhoneme = '',
  focusKnowledge = '',
} = {}) {
  const metrics = summarizeAttempts(records)
  const cap = LEVEL_CAPS[level] || LEVEL_CAPS.word
  const forgettingRisk = overdueCount >= 8 || daysSinceLastStudy >= 5
    ? '高'
    : overdueCount >= 3 || daysSinceLastStudy >= 3 ? '中' : '低'
  const focus = focusPhoneme
    ? `重点音标 /${focusPhoneme}/`
    : focusKnowledge || (level === 'zero' ? '先建立音标与字母基础' : '保持当前节奏')

  const finish = (mode, badge, title, reason, rawNewWords, action, actionText) => ({
    mode,
    badge,
    title,
    reason,
    newWords: Math.max(0, Math.min(rawNewWords, 20)),
    reviewTarget: dueCount,
    focus,
    action,
    actionText,
    level,
    levelLabel: LEVEL_LABELS[level] || '未诊断',
    availableMinutes,
    metrics: { ...metrics, overdueCount, daysSinceLastStudy, forgettingRisk },
  })

  if (intervention) {
    return finish(
      'intervention',
      '暂停新词 · 专项纠音',
      `先分清这组相似音，再继续学新词`,
      '系统检测到连续混淆同一组相似音。新词已暂停，专项听辨与跟读测试通过后自动恢复。',
      0,
      '/sound-training',
      '进入专项辨音训练',
    )
  }

  if (metrics.sampleSize < MIN_SAMPLE_SIZE) {
    const target = Math.min(timeBase(availableMinutes), cap, 8)
    return finish(
      'calibrating',
      '样本不足 · 先摸底',
      `先完成 ${MIN_SAMPLE_SIZE - metrics.sampleSize} 次独立作答，再调整难度`,
      `目前只有 ${metrics.sampleSize} 次独立作答，样本不足时大幅调整难度容易误判。今天按诊断水平和可用时间安排 ${target} 个新词，并保留复习。`,
      target,
      '/practice',
      '先做一组独立练习',
    )
  }

  const slow = metrics.consecutiveErrors >= 3
    || metrics.independentAccuracy < 60
    || metrics.hintRate >= 50
  if (slow) {
    const target = Math.min(availableMinutes <= 10 ? 4 : 5, cap)
    const cause = metrics.consecutiveErrors >= 3
      ? `连续答错 ${metrics.consecutiveErrors} 次`
      : metrics.hintRate >= 50
        ? `提示依赖达到 ${metrics.hintRate}%`
        : `独立作答正确率仅 ${metrics.independentAccuracy}%`
    return finish(
      'slow',
      '减速巩固',
      '今天少学新词，先把会错的练稳',
      `${cause}，且已完成 ${metrics.sampleSize} 次独立作答。新词减为 ${target} 个，并优先复习到期词；掌握度回升后再加速。`,
      target,
      '/review',
      '先完成复习',
    )
  }

  const fast = metrics.sampleSize >= MIN_SAMPLE_FOR_FAST
    && metrics.independentAccuracy >= 85
    && metrics.hintRate <= 20
    && metrics.consecutiveErrors === 0
    && overdueCount === 0
    && metrics.avgSeconds > 0
    && metrics.avgSeconds <= 25
  if (fast) {
    const baseFast = availableMinutes <= 10 ? 8 : 15
    const target = level === 'zero' ? Math.min(baseFast, 8) : baseFast
    return finish(
      'fast',
      '独立掌握良好 · 加快进度',
      '状态很好，今天可以多走一小步',
      `最近 ${metrics.sampleSize} 次独立作答正确率 ${metrics.independentAccuracy}%，提示依赖 ${metrics.hintRate}%，平均 ${metrics.avgSeconds} 秒/题，且没有到期复习积压。新词提高到 ${target} 个。`,
      target,
      '/pronunciation',
      '开始加速小课',
    )
  }

  const target = Math.max(4, Math.min(timeBase(availableMinutes), cap))
  const sampleNote = metrics.sampleSize >= MIN_SAMPLE_SIZE
    ? `独立正确率 ${metrics.independentAccuracy}%，提示依赖 ${metrics.hintRate}%`
    : '练习样本仍在积累'
  return finish(
    'steady',
    '标准节奏',
    `今天学习 ${target} 个新词，边学边复习`,
    `${sampleNote}；可用时间约 ${availableMinutes} 分钟。系统会继续观察独立正确率、提示依赖、作答耗时和遗忘风险，再动态调整。`,
    target,
    level === 'zero' ? '/phonetics' : '/pronunciation',
    level === 'zero' ? '先学零基础音标' : '开始今日小课',
  )
}
