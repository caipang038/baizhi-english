<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { Volume2 } from 'lucide-vue-next'
import { speak, stopSpeaking } from '../utils/speech'

const props = defineProps({
  text: { type: String, required: true },
  label: { type: String, default: '慢速朗读' },
  rate: { type: Number, default: 0.7 },
  compact: { type: Boolean, default: false },
})
const emit = defineEmits(['spoken', 'unsupported'])
const active = ref(false)
let timer

function play() {
  if (!speak(props.text, props.rate)) {
    emit('unsupported')
    return
  }
  active.value = true
  emit('spoken')
  clearTimeout(timer)
  timer = setTimeout(() => { active.value = false }, Math.max(1000, props.text.length * 85 / props.rate))
}

onBeforeUnmount(() => {
  clearTimeout(timer)
  stopSpeaking()
})
</script>

<template>
  <button
    type="button"
    class="speaker-button"
    :class="{ compact, active }"
    :aria-label="`${label}：${text}`"
    @click="play"
  >
    <Volume2 :size="compact ? 18 : 21" />
    <span v-if="!compact">{{ label }}</span>
  </button>
</template>
