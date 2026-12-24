<script setup>
import { ref } from 'vue'
import { Check, Cloud, Clock, Eye, EyeOff, KeyRound, LoaderCircle, Save, Server, ShieldCheck, Sparkles, WifiOff } from 'lucide-vue-next'
import { saveSettings, settings } from '../services/settings'
import { testConnection } from '../services/ai'

const showKey = ref(false)
const saving = ref(false)
const testing = ref(false)
const saved = ref(false)
const testResult = ref(null)

function submit() {
  saving.value = true
  saved.value = false
  saveSettings()
  setTimeout(() => {
    saving.value = false
    saved.value = true
  }, 350)
}

async function connect() {
  saveSettings()
  testing.value = true
  testResult.value = null
  try {
    await testConnection()
    testResult.value = { success: true, message: '连接成功！动态出题和情景对话将优先使用你的大模型。' }
  } catch (error) {
    testResult.value = { success: false, message: error.message || '连接失败，请检查配置。离线功能不受影响。' }
  } finally {
    testing.value = false
  }
}
</script>

<template>
  <div class="page settings-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">YOUR AI, YOUR CHOICE</p>
        <h1>AI 设置</h1>
        <p class="page-intro">接入任意 OpenAI 兼容接口。没有 API Key 也能使用全部内置课程与规则。</p>
      </div>
      <span class="mode-badge"><span />配置仅保存在本机</span>
    </header>

    <div class="settings-layout">
      <form class="card settings-form" @submit.prevent="submit">
        <div class="card-heading">
          <div><p class="section-kicker">OPENAI COMPATIBLE</p><h2>大模型连接</h2></div>
          <Cloud :size="25" class="muted-icon" />
        </div>

        <label class="form-field">
          <span><Server :size="17" /> Base URL <small>接口地址</small></span>
          <input v-model="settings.baseURL" type="url" placeholder="https://api.openai.com/v1" autocomplete="url" />
          <small>填写到 /v1 即可，应用会自动请求 /chat/completions。</small>
        </label>

        <label class="form-field">
          <span><KeyRound :size="17" /> API Key <small>接口密钥</small></span>
          <div class="password-input">
            <input v-model="settings.apiKey" :type="showKey ? 'text' : 'password'" placeholder="sk-..." autocomplete="off" />
            <button type="button" :aria-label="showKey ? '隐藏密钥' : '显示密钥'" @click="showKey = !showKey">
              <EyeOff v-if="showKey" :size="19" /><Eye v-else :size="19" />
            </button>
          </div>
          <small>密钥只写入当前浏览器的 localStorage，不会上传到其他地方。</small>
        </label>

        <label class="form-field">
          <span><Sparkles :size="17" /> 模型名 <small>Model</small></span>
          <input v-model="settings.model" type="text" placeholder="gpt-4o-mini" />
          <small>可使用你的服务商支持的任意对话模型，如 gpt-4o-mini。</small>
        </label>

        <div class="form-field">
          <span><Clock :size="17" /> 今天可用学习时间 <small>影响任务量</small></span>
          <div class="time-option-group">
            <button
              v-for="minutes in [10, 20, 30, 45]"
              :key="minutes"
              type="button"
              :class="{ active: settings.availableMinutes === minutes }"
              @click="settings.availableMinutes = minutes"
            >{{ minutes }} 分钟</button>
          </div>
          <small>AI 会据此调整新词数量；可用时间少时优先复习，而不是硬塞新词。</small>
        </div>

        <div v-if="testResult" class="connection-result" :class="{ failed: !testResult.success }" role="status">
          <Check v-if="testResult.success" :size="19" /><WifiOff v-else :size="19" />
          <span>{{ testResult.message }}</span>
        </div>

        <div class="settings-actions">
          <button type="submit" class="button button-primary" :disabled="saving"><Save :size="18" /> {{ saved ? '已保存' : '保存设置' }}</button>
          <button type="button" class="button button-secondary" :disabled="testing" @click="connect">
            <LoaderCircle v-if="testing" :size="18" class="spin" /><Cloud v-else :size="18" />
            {{ testing ? '正在连接…' : '测试连接' }}
          </button>
        </div>
        <p class="privacy-note"><ShieldCheck :size="16" /> 请求会直接从你的浏览器发送到所填写的接口地址，请注意服务商的跨域（CORS）设置。</p>
      </form>

      <aside class="settings-aside">
        <article class="card mode-card">
          <span class="mode-card-icon"><WifiOff :size="25" /></span>
          <p class="section-kicker">NO KEY? NO PROBLEM.</p>
          <h2>离线也能完整学习</h2>
          <p>未填写 API Key 时，应用自动切换到内置规则，不会卡住学习流程。</p>
          <ul>
            <li><Check :size="17" /> 60 个基础词与慢速带读</li>
            <li><Check :size="17" /> 按错题权重从内置题库抽题</li>
            <li><Check :size="17" /> 本地规则点评与四类情景对话</li>
            <li><Check :size="17" /> 错题、复习与进度持续保存</li>
          </ul>
        </article>
        <article class="card ai-note-card">
          <Sparkles :size="24" />
          <div><h3>开启 AI 后有什么不同？</h3><p>会生成更多样的新题、针对答案给出点评，并在情景对话中逐句生成回应。接口失败时自动使用内置内容兜底。</p></div>
        </article>
      </aside>
    </div>
  </div>
</template>
