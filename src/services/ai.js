import { settings } from './settings'

function parseJSON(content) {
  const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  return JSON.parse(cleaned)
}

export async function requestChat(messages, options = {}) {
  const baseURL = settings.baseURL.trim().replace(/\/+$/, '')
  if (!baseURL || !settings.apiKey.trim() || !settings.model.trim()) {
    throw new Error('请先在设置页完整填写 baseURL、API Key 和模型名。')
  }
  if (!/^https?:\/\//i.test(baseURL)) {
    throw new Error('Base URL 必须是 http:// 或 https:// 开头的地址。')
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 45000)
  const isDeepSeek = /deepseek/i.test(settings.model) || /deepseek/i.test(baseURL)
  let response
  try {
    response = await fetch(`${baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: settings.model.trim(),
        messages,
        temperature: options.temperature ?? 0.7,
        ...(options.maxTokens ? { max_tokens: options.maxTokens } : {}),
        ...(isDeepSeek ? { thinking: { type: 'disabled' } } : {}),
      }),
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('接口响应超时，请检查网络或稍后重试。')
    throw new Error('网络请求失败，可能是服务商未允许浏览器跨域访问（CORS）。')
  } finally {
    clearTimeout(timeout)
  }
  if (!response.ok) {
    let detail = ''
    try {
      const data = await response.json()
      detail = data.error?.message || data.message || ''
    } catch {
      detail = ''
    }
    throw new Error(detail || `连接失败（HTTP ${response.status}）`)
  }
  const data = await response.json()
  if (data.error) throw new Error(data.error.message || '接口返回错误。')
  const content = data.choices?.[0]?.message?.content
  if (!content) {
    const finishReason = data.choices?.[0]?.finish_reason || 'unknown'
    if (options.allowEmpty && data.choices?.length) return ''
    throw new Error(`模型没有返回有效内容（finish_reason: ${finishReason}），请增大输出长度或关闭思考模式。`)
  }
  return content
}

export async function testConnection() {
  await requestChat([
    { role: 'system', content: 'You are a connection tester. Reply only OK.' },
    { role: 'user', content: 'Test connection.' },
  ], { maxTokens: 32, temperature: 0, allowEmpty: true })
  return true
}

export async function generateAIQuestion(word, type) {
  const typeDescription = {
    typing: '看中文写英文单词',
    fill: '英文例句填空，目标词替换为 _____',
    sentence: '使用目标词写一个简单英文句子',
  }[type]
  const content = await requestChat([
    { role: 'system', content: '你是英语零基础老师。只返回严格 JSON，不要 Markdown。题目必须简单，适合词汇量不足100词的大学生。' },
    { role: 'user', content: `围绕单词 ${word.word}（${word.meaning}）生成“${typeDescription}”练习。返回格式：{"prompt":"中文题干","sentence":"填空题必填，其他题型为空字符串","hint":"中文提示","answer":"${word.word}","example":"包含目标词的简单英文例句","translation":"例句中文翻译"}。` },
  ], { temperature: 0.8 })
  const result = parseJSON(content)
  if (!result.prompt || !result.example || !result.translation) throw new Error('AI 题目格式不完整')
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    wordId: word.id,
    type,
    prompt: result.prompt,
    sentence: result.sentence || '',
    hint: result.hint || word.meaning,
    answer: word.word,
    example: result.example,
    translation: result.translation,
    meaning: word.meaning,
    ai: true,
  }
}

export async function getAIFeedback(question, answer) {
  const content = await requestChat([
    { role: 'system', content: '你是耐心、鼓励式的英语零基础老师。只返回严格 JSON，不要 Markdown。' },
    { role: 'user', content: `题型：${question.type}；目标词：${question.answer}（${question.meaning}）；参考例句：${question.example}；学生答案：${answer}。判断答案是否正确。typing/fill 必须准确拼出目标词；sentence 需正确使用目标词且是简单完整句子。返回 {"correct":true,"comment":"80字以内中文点评，指出一个具体优点或修改建议"}。` },
  ], { temperature: 0.3 })
  const result = parseJSON(content)
  if (typeof result.correct !== 'boolean' || !result.comment) throw new Error('AI 点评格式不完整')
  return result
}

export async function generateLifeCourse(imageData) {
  const content = await requestChat([
    {
      role: 'system',
      content: '你是英语零基础老师，擅长把真实生活图片变成小课。只返回严格 JSON，不要 Markdown。所有讲解使用中文，英文例句不超过12个单词。',
    },
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: '识别这张现实物品、商品包装、菜单或软件界面截图中的英文。先判断画面属于什么现实场景（如咖啡店点餐、超市购物、软件界面），再挑选最适合零基础学生的5至8个生词，出3道练习，并设计一个可验证的现实任务。返回格式：{"title":"中文课程名","scene":"现实场景中文名","recognizedText":"识别到的英文原文，保留换行","words":[{"word":"英文单词","phonetic":"/音标/","pos":"词性缩写","meaning":"中文释义","syllables":["拆","音节"],"example":"简单英文例句","translation":"例句中文译文"}],"exercises":[{"type":"typing或fill或sentence","prompt":"中文题干","sentence":"填空题填写含_____的英文句子，其他题型为空字符串","answer":"目标英文单词","meaning":"目标词中文","hint":"中文提示","example":"包含目标词的简单英文例句","translation":"例句中文译文"}],"task":{"goal":"一句话说明要完成的现实任务","keySentence":"任务核心英文句","keySentenceTranslation":"中文翻译","steps":[{"type":"understand","prompt":"根据图片信息回答的中文问题","options":["三个英文或数字选项"],"answer":"正确选项"},{"type":"apply","prompt":"要求用户不看提示写出的英文任务句","answer":"参考英文答案","translation":"中文翻译","requirePlease":true}]}}。练习必须恰好3道，三种题型各一道；typing看中文写英文，fill为句子填空，sentence用目标词造句。现实任务必须基于图片真实内容，不得编造图片中不存在的商品或价格。',
        },
        { type: 'image_url', image_url: { url: imageData, detail: 'high' } },
      ],
    },
  ], { temperature: 0.4, maxTokens: 4000 })
  const result = parseJSON(content)
  if (!result.title || !result.recognizedText || !Array.isArray(result.words) || !Array.isArray(result.exercises)) {
    throw new Error('AI 课程格式不完整，请重试或使用内置示例。')
  }
  const words = result.words.slice(0, 8).map((word) => ({
    word: String(word.word || '').trim(),
    phonetic: String(word.phonetic || '').trim(),
    pos: String(word.pos || 'n.').trim(),
    meaning: String(word.meaning || '').trim(),
    syllables: Array.isArray(word.syllables) ? word.syllables.map(String).filter(Boolean) : [word.word],
    example: String(word.example || '').trim(),
    translation: String(word.translation || '').trim(),
  })).filter((word) => word.word && word.phonetic && word.meaning && word.example && word.translation)
  const exercises = result.exercises.slice(0, 3).map((item, index) => ({
    id: `${Date.now()}-${index}`,
    type: ['typing', 'fill', 'sentence'].includes(item.type) ? item.type : ['typing', 'fill', 'sentence'][index],
    prompt: String(item.prompt || '').trim(),
    sentence: String(item.sentence || '').trim(),
    answer: String(item.answer || '').trim(),
    meaning: String(item.meaning || '').trim(),
    hint: String(item.hint || '').trim(),
    example: String(item.example || '').trim(),
    translation: String(item.translation || '').trim(),
  })).filter((item) => item.prompt && item.answer && item.example && item.translation)
  if (words.length < 5 || exercises.length !== 3) throw new Error('AI 返回的生词或练习数量不足，请重试。')
  const rawSteps = Array.isArray(result.task?.steps) ? result.task.steps : []
  const steps = rawSteps.slice(0, 3).map((item, index) => ({
    type: ['understand', 'apply'].includes(item.type) ? item.type : 'understand',
    prompt: String(item.prompt || '').trim(),
    options: Array.isArray(item.options) ? item.options.map(String).filter(Boolean).slice(0, 4) : [],
    answer: String(item.answer || '').trim(),
    translation: String(item.translation || '').trim(),
    requirePlease: Boolean(item.requirePlease) || index > 0,
  })).filter((item) => item.prompt && item.answer)
  const task = result.task && steps.length
    ? {
      scene: String(result.task.scene || result.scene || '真实场景').trim(),
      goal: String(result.task.goal || '').trim(),
      keySentence: String(result.task.keySentence || '').trim(),
      keySentenceTranslation: String(result.task.keySentenceTranslation || '').trim(),
      steps,
    }
    : null
  return {
    title: result.title,
    scene: String(result.scene || result.task?.scene || '').trim(),
    recognizedText: result.recognizedText,
    words,
    exercises,
    task,
  }
}

export async function getAIDialogueTurn(scenario, history, answer) {
  const transcript = history.slice(-8).map((item) => `${item.role}: ${item.text}`).join('\n')
  const content = await requestChat([
    { role: 'system', content: '你是大学英语口语陪练，学生几乎零基础。只返回严格 JSON，不要 Markdown。每次只说一个简短问题或回应，不超过18个英文单词。' },
    { role: 'user', content: `场景：${scenario.title}，目标：${scenario.goal}。对话：\n${transcript}\n学生最新回复：${answer}。返回 {"feedback":"60字以内中文纠正或鼓励；有语法问题就用中文说明并给出正确英文","reply":"下一句简单英文","translation":"reply 的准确中文翻译"}。` },
  ], { temperature: 0.7 })
  const result = parseJSON(content)
  if (!result.feedback || !result.reply || !result.translation) throw new Error('AI 对话格式不完整')
  return result
}
