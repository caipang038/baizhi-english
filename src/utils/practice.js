export function normalizeAnswer(value = '') {
  return value.toLowerCase().trim().replace(/[.,!?;:'"’‘“”]/g, '').replace(/\s+/g, ' ')
}

export function buildLocalQuestion(word, type) {
  const base = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    wordId: word.id,
    type,
    answer: word.word,
    example: word.example,
    translation: word.translation,
    meaning: word.meaning,
    ai: false,
  }
  if (type === 'typing') {
    return { ...base, prompt: `请写出“${word.meaning}”对应的英文单词`, hint: `共 ${word.word.length} 个字母，以 ${word.word[0].toUpperCase()} 开头` }
  }
  if (type === 'fill') {
    const expression = new RegExp(word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    return {
      ...base,
      prompt: '根据中文提示，补全下面的句子',
      sentence: word.example.replace(expression, '_____'),
      hint: `提示：${word.meaning}`,
    }
  }
  return {
    ...base,
    prompt: `请用 “${word.word}” 写一个简单的英文句子`,
    hint: `${word.word}：${word.meaning}。句子至少包含 3 个单词，并使用目标词。`,
  }
}

export function chooseWeightedWord(words, mistakes, learnedIds) {
  const mistakeIds = new Set(mistakes.map((item) => item.wordId))
  const priority = words.filter((word) => mistakeIds.has(word.id) || learnedIds.includes(word.id))
  const pool = priority.length ? priority : words.slice(0, 16)
  const weighted = pool.flatMap((word) => {
    const weight = mistakeIds.has(word.id) ? 5 : learnedIds.includes(word.id) ? 2 : 1
    return Array.from({ length: weight }, () => word)
  })
  return weighted[Math.floor(Math.random() * weighted.length)]
}

export function evaluateLocally(question, answer) {
  const normalized = normalizeAnswer(answer)
  if (question.type === 'sentence') {
    const words = normalized.split(' ').filter(Boolean)
    const target = normalizeAnswer(question.answer)
    const usedTarget = words.includes(target) || normalized.includes(`${target} `) || normalized.endsWith(` ${target}`)
    return {
      correct: usedTarget && words.length >= 3,
      comment: usedTarget && words.length >= 3
        ? '很好！句子包含目标词，长度也合适。可以继续尝试加入时间或地点。'
        : `请使用 “${question.answer}”，并写出至少包含 3 个单词的完整句子。`,
    }
  }
  const correct = normalized === normalizeAnswer(question.answer)
  return {
    correct,
    comment: correct ? '回答正确！注意把这个词放到句子里再读一遍。' : `还差一点，正确答案是 “${question.answer}”（${question.meaning}）。`,
  }
}

export function similarityScore(target, recognized) {
  const a = normalizeAnswer(target)
  const b = normalizeAnswer(recognized)
  if (!b) return 0
  if (a === b || b.split(' ').includes(a)) return 100
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i])
  for (let j = 0; j <= a.length; j += 1) matrix[0][j] = j
  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      matrix[i][j] = b[i - 1] === a[j - 1]
        ? matrix[i - 1][j - 1]
        : Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
    }
  }
  const distance = matrix[b.length][a.length]
  return Math.max(0, Math.round((1 - distance / Math.max(a.length, b.length)) * 100))
}

export function findWeakSyllables(word, recognized, score) {
  if (score >= 90) return []
  const normalized = normalizeAnswer(recognized)
  const missed = word.syllables.filter((part) => part.length > 1 && !normalized.includes(normalizeAnswer(part)))
  return missed.length ? missed : [word.syllables[word.syllables.length - 1]]
}
