const sampleWords = [
  { word: 'menu', phonetic: '/ˈmenjuː/', pos: 'n.', meaning: '菜单', syllables: ['me', 'nu'], example: 'May I see the menu?', translation: '我可以看看菜单吗？' },
  { word: 'tomato', phonetic: '/təˈmɑːtəʊ/', pos: 'n.', meaning: '西红柿', syllables: ['to', 'ma', 'to'], example: 'The tomato is red.', translation: '这个西红柿是红色的。' },
  { word: 'soup', phonetic: '/suːp/', pos: 'n.', meaning: '汤', syllables: ['soup'], example: 'The soup is hot.', translation: '这汤很热。' },
  { word: 'salad', phonetic: '/ˈsæləd/', pos: 'n.', meaning: '沙拉', syllables: ['sa', 'lad'], example: 'I like this salad.', translation: '我喜欢这份沙拉。' },
  { word: 'fresh', phonetic: '/freʃ/', pos: 'adj.', meaning: '新鲜的', syllables: ['fresh'], example: 'The salad is fresh.', translation: '这份沙拉很新鲜。' },
  { word: 'juice', phonetic: '/dʒuːs/', pos: 'n.', meaning: '果汁', syllables: ['juice'], example: 'I want orange juice.', translation: '我想要橙汁。' },
  { word: 'chicken', phonetic: '/ˈtʃɪkɪn/', pos: 'n.', meaning: '鸡肉；鸡', syllables: ['chi', 'cken'], example: 'The chicken is good.', translation: '这鸡肉很好吃。' },
  { word: 'rice', phonetic: '/raɪs/', pos: 'n.', meaning: '米饭', syllables: ['rice'], example: 'I eat rice every day.', translation: '我每天吃米饭。' },
]

export const SAMPLE_LIFE_COURSE = {
  id: 'sample-english-menu',
  title: '一张英文菜单，学会点餐基础词',
  scene: '餐厅点餐',
  goal: '能看懂菜单，并用一句英文点一份汤',
  keySentence: 'I would like a tomato soup, please.',
  keySentenceTranslation: '我想要一份番茄汤，谢谢。',
  task: {
    goal: '能在餐厅用一句英文点餐，并说出价格',
    keySentence: 'I would like a tomato soup, please.',
    keySentenceTranslation: '我想要一份番茄汤，谢谢。',
    steps: [
      {
        type: 'understand',
        prompt: '看图片，一杯橙汁多少钱？',
        options: ['$5', '$6', '$12'],
        answer: '$5',
      },
      {
        type: 'apply',
        prompt: '不看提示，用英文点一份番茄汤。记得加 please。',
        answer: 'I would like a tomato soup, please.',
        translation: '我想要一份番茄汤，谢谢。',
        requirePlease: true,
      },
    ],
  },
  recognizedText: "TODAY'S MENU\nTOMATO SOUP\nFRESH SALAD\nORANGE JUICE\nCHICKEN & RICE",
  words: sampleWords,
  exercises: [
    {
      id: 'sample-typing', type: 'typing', prompt: '看中文写英文：西红柿', sentence: '',
      answer: 'tomato', meaning: '西红柿', hint: '共 6 个字母，以 to 开头。',
      example: 'The tomato is red.', translation: '这个西红柿是红色的。',
    },
    {
      id: 'sample-fill', type: 'fill', prompt: '根据中文补全句子：这汤很热。', sentence: 'The _____ is hot.',
      answer: 'soup', meaning: '汤', hint: '菜单里的 TOMATO SOUP 会给你答案。',
      example: 'The soup is hot.', translation: '这汤很热。',
    },
    {
      id: 'sample-sentence', type: 'sentence', prompt: '用 juice 写一个简单英文句子', sentence: '',
      answer: 'juice', meaning: '果汁', hint: '可以模仿：I want orange juice.',
      example: 'I want orange juice.', translation: '我想要橙汁。',
    },
  ],
}

const sampleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
  <rect width="960" height="640" rx="36" fill="#f4ead5"/>
  <rect x="110" y="45" width="740" height="550" rx="12" fill="#fffdf5" stroke="#b9a27b" stroke-width="4"/>
  <path d="M390 100h180" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/>
  <text x="480" y="150" text-anchor="middle" font-family="Georgia,serif" font-size="28" letter-spacing="8" fill="#65745c">TODAY'S</text>
  <text x="480" y="210" text-anchor="middle" font-family="Georgia,serif" font-size="58" letter-spacing="10" fill="#243d2b">MENU</text>
  <path d="M220 245h520" stroke="#d7c7a7" stroke-width="2"/>
  <g font-family="Arial,sans-serif" font-size="30" fill="#314b37">
    <text x="250" y="310">TOMATO SOUP</text><text x="710" y="310" text-anchor="end">$6</text>
    <text x="250" y="370">FRESH SALAD</text><text x="710" y="370" text-anchor="end">$8</text>
    <text x="250" y="430">ORANGE JUICE</text><text x="710" y="430" text-anchor="end">$5</text>
    <text x="250" y="490">CHICKEN &amp; RICE</text><text x="710" y="490" text-anchor="end">$12</text>
  </g>
  <text x="480" y="550" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" letter-spacing="3" fill="#8b937e">FRESH FOOD · GOOD DAY</text>
</svg>`

export const SAMPLE_MENU_IMAGE = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(sampleSvg)}`

export function createSampleLifeCourse() {
  return JSON.parse(JSON.stringify(SAMPLE_LIFE_COURSE))
}
