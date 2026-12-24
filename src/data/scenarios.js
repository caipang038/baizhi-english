export const SCENARIOS = [
  {
    id: 'introduction',
    title: '自我介绍',
    subtitle: '认识新同学',
    goal: '说出姓名、专业和爱好',
    lines: [
      { text: 'Hello! What is your name?', translation: '你好！你叫什么名字？', expected: ['my name', 'i am', "i'm"], hint: 'My name is ...', success: 'Nice to meet you! Where are you from?', successTranslation: '很高兴认识你！你来自哪里？', expectedNext: ['from'], hintNext: 'I am from ...' },
      { text: 'Nice to meet you! Where are you from?', translation: '很高兴认识你！你来自哪里？', expected: ['from'], hint: 'I am from ...', success: 'What do you study at school?', successTranslation: '你在学校学什么专业？', expectedNext: ['study', 'major'], hintNext: 'I study ...' },
      { text: 'What do you study at school?', translation: '你在学校学什么专业？', expected: ['study', 'major'], hint: 'I study ...', success: 'What do you like to do after class?', successTranslation: '下课后你喜欢做什么？', expectedNext: ['like'], hintNext: 'I like ...' },
      { text: 'What do you like to do after class?', translation: '下课后你喜欢做什么？', expected: ['like'], hint: 'I like reading.', success: 'That sounds great! Thank you for sharing.', successTranslation: '听起来很棒！谢谢你的分享。' },
    ],
  },
  {
    id: 'classroom',
    title: '课堂提问',
    subtitle: '听懂并回应老师',
    goal: '练习提问、请求重复',
    lines: [
      { text: 'Do you understand this word?', translation: '你理解这个单词吗？', expected: ['yes', 'no'], hint: 'No, I do not understand.', success: 'That is okay. What can you say to me?', successTranslation: '没关系。你可以对我说什么？', expectedNext: ['repeat', 'again', 'slowly'], hintNext: 'Please say it again.' },
      { text: 'That is okay. What can you say to me?', translation: '没关系。你可以对我说什么？', expected: ['repeat', 'again', 'slowly'], hint: 'Please say it again.', success: 'Sure. Please listen carefully.', successTranslation: '当然，请仔细听。', expectedNext: ['thank', 'thanks'], hintNext: 'Thank you, teacher.' },
      { text: 'Sure. Please listen carefully.', translation: '当然，请仔细听。', expected: ['thank', 'ok', 'yes'], hint: 'Thank you, teacher.', success: 'Now, can you read the sentence?', successTranslation: '现在，你能读这个句子吗？', expectedNext: ['yes', 'can', 'try'], hintNext: 'Yes, I can try.' },
      { text: 'Now, can you read the sentence?', translation: '现在，你能读这个句子吗？', expected: ['yes', 'can', 'try'], hint: 'Yes, I can try.', success: 'Good try! Practice makes perfect.', successTranslation: '很好的尝试！熟能生巧。' },
    ],
  },
  {
    id: 'borrowing',
    title: '借东西',
    subtitle: '礼貌地提出请求',
    goal: '学会借用物品和道谢',
    lines: [
      { text: 'Hi! How can I help you?', translation: '嗨！我能帮你什么？', expected: ['borrow', 'pen', 'pencil', 'book', 'use'], hint: 'May I borrow your pen?', success: 'Sure. Here you are.', successTranslation: '当然，给你。', expectedNext: ['thank'], hintNext: 'Thank you very much.' },
      { text: 'Sure. Here you are.', translation: '当然，给你。', expected: ['thank'], hint: 'Thank you very much.', success: 'You are welcome. When can you return it?', successTranslation: '不客气。你什么时候能还我？', expectedNext: ['after', 'tomorrow', 'today', 'later'], hintNext: 'I can return it after class.' },
      { text: 'You are welcome. When can you return it?', translation: '不客气。你什么时候能还我？', expected: ['after', 'tomorrow', 'today', 'later'], hint: 'I can return it after class.', success: 'No problem.', successTranslation: '没问题。', expectedNext: ['thank', 'thanks'], hintNext: 'Thanks for your help.' },
      { text: 'No problem.', translation: '没问题。', expected: ['thank', 'ok'], hint: 'Thanks for your help.', success: 'You are welcome. See you later!', successTranslation: '不客气，回头见！' },
    ],
  },
  {
    id: 'directions',
    title: '校园问路',
    subtitle: '找到图书馆',
    goal: '听懂地点和方向',
    lines: [
      { text: 'Excuse me, do you need any help?', translation: '打扰一下，你需要帮助吗？', expected: ['where', 'library', 'yes'], hint: 'Where is the library?', success: 'Go straight and turn left.', successTranslation: '直走，然后左转。', expectedNext: ['left', 'straight', 'thank'], hintNext: 'Go straight and turn left. Thank you.' },
      { text: 'Go straight and turn left.', translation: '直走，然后左转。', expected: ['left', 'straight', 'thank', 'where'], hint: 'Turn left. Thank you.', success: 'Yes. It is next to the dining hall.', successTranslation: '对，它就在食堂旁边。', expectedNext: ['next', 'hall', 'thank'], hintNext: 'It is next to the dining hall. Thanks.' },
      { text: 'Yes. It is next to the dining hall.', translation: '对，它就在食堂旁边。', expected: ['next', 'hall', 'thank', 'far'], hint: 'Is it far from here?', success: 'No, it is only five minutes on foot.', successTranslation: '不远，步行只要五分钟。', expectedNext: ['thank'], hintNext: 'Thank you for your help.' },
      { text: 'No, it is only five minutes on foot.', translation: '不远，步行只要五分钟。', expected: ['thank', 'great'], hint: 'Thank you for your help.', success: 'You are welcome. Have a nice day!', successTranslation: '不客气，祝你今天愉快！' },
    ],
  },
]
