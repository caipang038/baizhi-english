import { WORDS } from './words.js'
import { addDays, recentDays } from '../utils/date.js'

export function createDemoLearningState() {
  const days = recentDays(6)
  const firstDayNames = ['I', 'you', 'he', 'she', 'we']
  const firstDayWords = firstDayNames.map((name) => WORDS.find((word) => word.word.toLowerCase() === name.toLowerCase())).filter(Boolean)
  const remainingWords = WORDS.filter((word) => !firstDayWords.includes(word))
  const groups = [firstDayWords, ...Array.from({ length: 5 }, (_, index) => remainingWords.slice(index * 10, index * 10 + 10))]
  const totals = [7, 12, 18, 22, 26, 30]
  const accuracies = [43, 50, 61, 68, 77, 83]
  const learnedWordIds = []
  const learnedAt = {}
  const reviews = {}
  const records = []
  const growth = []

  groups.forEach((words, dayIndex) => {
    const day = days[dayIndex]
    words.forEach((word) => {
      learnedWordIds.push(word.id)
      learnedAt[word.id] = day
      reviews[word.id] = dayIndex < 3
        ? { stage: 3, due: null, completed: true }
        : { stage: dayIndex === 3 ? 2 : 1, due: addDays(dayIndex === 3 ? 0 : dayIndex - 2), completed: false }
    })

    const total = totals[dayIndex]
    const correctTotal = Math.round(total * accuracies[dayIndex] / 100)
    const wrongTotal = total - correctTotal
    const wrongPositions = new Set(Array.from({ length: wrongTotal }, (_, index) => Math.floor((index + 1) * total / (wrongTotal + 1))))
    const types = ['typing', 'pronunciation', 'fill', 'sentence']

    for (let index = 0; index < total; index += 1) {
      const word = words[index % words.length]
      const type = types[index % types.length]
      const correct = !wrongPositions.has(index)
      const timestamp = new Date(`${day}T09:30:00`)
      timestamp.setMinutes(timestamp.getMinutes() + index * 4)
      records.push({
        id: `demo-record-${dayIndex + 1}-${index + 1}`,
        wordId: word.id,
        type,
        correct,
        wrongSyllables: !correct && type === 'pronunciation' ? [word.syllables[index % word.syllables.length]] : [],
        day,
        timestamp: timestamp.toISOString(),
      })
    }
    growth.push({
      day,
      newWords: words.length,
      totalLearned: learnedWordIds.length,
      accuracy: accuracies[dayIndex],
    })
  })

  const mistakes = records
    .filter((record) => !record.correct && record.day >= days[4] && record.type !== 'pronunciation')
    .slice(-4)
    .reverse()
    .map((record, index) => {
      const word = WORDS.find((item) => item.id === record.wordId)
      const question = record.type === 'fill'
        ? word.example.replace(new RegExp(word.word, 'i'), '_____')
        : record.type === 'sentence'
          ? `请用 “${word.word}” 写一个简单的英文句子`
          : `请写出“${word.meaning}”对应的英文单词`
      return {
        id: `${word.id}-${record.type}`,
        wordId: word.id,
        type: record.type,
        question,
        answer: word.word,
        userAnswer: record.type === 'sentence' ? 'I ...' : word.word.slice(0, -1),
        translation: word.translation,
        wrongCount: index % 2 + 1,
        addedAt: record.timestamp,
      }
    })

  return {
    demoSeedVersion: 1,
    profile: {
      name: '小纸',
      label: '真实用户学习记录',
      startedAt: days[0],
      description: '零基础大学生 · 从人称词开始',
    },
    learnedWordIds,
    learnedAt,
    records,
    mistakes,
    reviews,
    activity: days,
    growth,
  }
}
