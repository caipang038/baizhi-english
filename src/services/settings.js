import { computed, reactive, watch } from 'vue'

const SETTINGS_KEY = 'baizhi-english-settings-v1'
const defaults = {
  baseURL: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
  availableMinutes: 20,
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
    const minutes = Number(saved.availableMinutes)
    return {
      ...defaults,
      ...saved,
      availableMinutes: [10, 20, 30, 45].includes(minutes) ? minutes : defaults.availableMinutes,
    }
  } catch {
    return { ...defaults }
  }
}

export const settings = reactive(loadSettings())
export const hasApiKey = computed(() => Boolean(settings.apiKey.trim() && settings.baseURL.trim() && settings.model.trim()))

watch(settings, (value) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(value))
}, { deep: true })

export function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings }))
}
