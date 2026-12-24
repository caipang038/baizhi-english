// 现实任务判定：只看关键词与礼貌用语，不做语义级评分，避免夸大能力。
export function normalizeSentence(value = '') {
  return String(value).toLowerCase().replace(/[.,!?;:'"’‘“”]/g, '').replace(/\s+/g, ' ').trim()
}

export function evaluateTaskAnswer(answer, expected, { requirePlease = false } = {}) {
  const actual = normalizeSentence(answer)
  const target = normalizeSentence(expected)
  if (!actual) return { correct: false, matched: 0, total: 0, comment: '请先写下你的英文，再检查。' }
  if (actual === target) {
    return { correct: true, matched: 1, total: 1, comment: '完全正确，可以直接在真实场景中使用。' }
  }
  const tokens = [...new Set(target.split(' ').filter((word) => word.length > 2))]
  const actualTokens = actual.split(' ')
  const matched = tokens.filter((word) => actualTokens.includes(word)).length
  const required = Math.max(1, Math.ceil(tokens.length * 0.6))
  const hasPlease = !requirePlease || actualTokens.includes('please')
  const correct = matched >= required && hasPlease
  return {
    correct,
    matched,
    total: tokens.length,
    comment: correct
      ? '关键信息齐全，可以再检查一下冠词和语序。'
      : !hasPlease
        ? '别忘了礼貌用语 please，英文点餐时很常用。'
        : `还缺关键词，参考：${expected}`,
  }
}

function articleFor(word = '') {
  return /^[aeiou]/i.test(word) ? 'an' : 'a'
}

// 当模型未返回任务时，用已识别的真实词生成可验证的小任务，不编造图片内容。
export function buildTaskFromCourse(course = {}) {
  const words = (course.words || []).filter((word) => word.word && word.meaning)
  if (!words.length) return null
  const target = words[0]
  const distractors = words.slice(1, 4).map((word) => word.word)
  const options = [target.word, ...distractors]
  while (options.length < 4) options.push(['menu', 'price', 'please', 'order'][options.length % 4])
  const uniqueOptions = [...new Set(options)].slice(0, 4)
  if (!uniqueOptions.includes(target.word)) uniqueOptions[0] = target.word
  const sentence = `I would like ${articleFor(target.word)} ${target.word}, please.`
  return {
    scene: course.scene || '把图片里的英文用起来',
    goal: `能在真实场景中说出“我想要${target.meaning}”`,
    keySentence: sentence,
    keySentenceTranslation: `我想要${target.meaning}，谢谢。`,
    steps: [
      {
        type: 'understand',
        prompt: `图中的“${target.meaning}”，对应哪个英文单词？`,
        options: uniqueOptions,
        answer: target.word,
      },
      {
        type: 'apply',
        prompt: `不看提示，用英文说一句：我想要${target.meaning}，谢谢。`,
        answer: sentence,
        translation: `我想要${target.meaning}，谢谢。`,
        requirePlease: true,
      },
    ],
  }
}
