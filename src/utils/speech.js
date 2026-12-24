import { finishCoachSpeech, startCoachSpeech } from '../stores/coach'

export const recognitionSupported = typeof window !== 'undefined'
  && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)

export function speak(text, rate = 0.7) {
  if (!('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = rate
  utterance.pitch = 1
  const voices = window.speechSynthesis.getVoices()
  const voice = voices.find((item) => item.lang === 'en-US') || voices.find((item) => item.lang.startsWith('en'))
  if (voice) utterance.voice = voice
  utterance.onend = finishCoachSpeech
  utterance.onerror = finishCoachSpeech
  startCoachSpeech()
  window.speechSynthesis.speak(utterance)
  return true
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  finishCoachSpeech()
}

export function createRecognition({ onResult, onError, onEnd }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!Recognition) return null
  const recognition = new Recognition()
  recognition.lang = 'en-US'
  recognition.interimResults = false
  recognition.maxAlternatives = 1
  recognition.continuous = false
  recognition.onresult = (event) => onResult(event.results[0][0].transcript)
  recognition.onerror = (event) => onError?.(event.error)
  recognition.onend = () => onEnd?.()
  return recognition
}
