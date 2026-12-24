import { reactive } from 'vue'

export const coachState = reactive({
  mood: 'idle',
  message: '慢慢来，我陪你开口！',
})
let timer

function setMood(mood, message, duration = 0) {
  clearTimeout(timer)
  coachState.mood = mood
  coachState.message = message
  if (duration) {
    timer = setTimeout(() => {
      coachState.mood = 'idle'
      coachState.message = '每天一点点，你已经在进步！'
    }, duration)
  }
}

export function startCoachSpeech() {
  setMood('speaking', '听我说，再和我一起读！')
}

export function finishCoachSpeech() {
  if (coachState.mood !== 'speaking') return
  setMood('idle', '轮到你了，放心开口吧！')
}

export function celebrate(message = '答对啦！你比昨天又进步了一点！') {
  setMood('happy', message, 2600)
}

export function encourage(message = '没关系，错误也是进步的线索！') {
  setMood('encourage', message, 2800)
}
