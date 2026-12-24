<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { BookOpenCheck, Check, ChartNoAxesCombined, CircleAlert, RotateCcw, ShieldCheck, Target, Trash2, TrendingUp, UserRoundCheck, X } from 'lucide-vue-next'
import BaseChart from '../components/BaseChart.vue'
import SpeakerButton from '../components/SpeakerButton.vue'
import { useLearning } from '../stores/learning'
import { knowledgeStateLabel } from '../stores/knowledge'
import { celebrate, encourage } from '../stores/coach'
import { evaluateLocally } from '../utils/practice'
import { shortDay } from '../utils/date'
import { createGrowthOption } from '../utils/charts'

const route = useRoute()
const { state, courseWords, learnedCount, accuracy, weakSyllables, phonemeStats, knowledgeStats, weeklyStats, growthStats, knowledgeCounts, wordStateList, getLearningWord, recordAttempt, addMistake, removeMistake, markLearned } = useLearning()
const activeTab = ref(route.query.demoStep === 'report' ? 'progress' : 'mistakes')
const retryId = ref(null)
const retryAnswer = ref('')
const retryResult = ref(null)
const typeLabels = { typing: '单词拼写', fill: '句子填空', sentence: '造句练习', review: '复习巩固', pronunciation: '发音练习', 'life-course': '随手学生词' }
const correctAttempts = computed(() => state.records.filter((item) => item.correct).length)
const growthOption = computed(() => createGrowthOption(growthStats.value))

const trendOption = computed(() => ({
  grid: { left: 16, right: 22, top: 32, bottom: 10, containLabel: true },
  tooltip: { trigger: 'axis', valueFormatter: (value) => value == null ? '暂无练习' : `${value}%` },
  xAxis: { type: 'category', boundaryGap: false, data: weeklyStats.value.map((item) => shortDay(item.day)), axisLine: { lineStyle: { color: '#e6ece4' } }, axisTick: { show: false }, axisLabel: { color: '#809085' } },
  yAxis: { type: 'value', min: 0, max: 100, axisLabel: { formatter: '{value}%', color: '#809085' }, splitLine: { lineStyle: { color: '#edf1ea', type: 'dashed' } } },
  series: [{
    name: '正确率', type: 'line', smooth: true, connectNulls: false,
    data: weeklyStats.value.map((item) => item.total ? item.accuracy : null),
    symbol: 'circle', symbolSize: 9, lineStyle: { color: '#22c55e', width: 4 }, itemStyle: { color: '#ffffff', borderColor: '#22c55e', borderWidth: 3 },
    areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(34,197,94,.25)' }, { offset: 1, color: 'rgba(34,197,94,.015)' }] } },
  }],
}))

const weakOption = computed(() => ({
  grid: { left: 12, right: 30, top: 15, bottom: 10, containLabel: true },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  xAxis: { type: 'value', minInterval: 1, splitLine: { lineStyle: { color: '#eef2eb', type: 'dashed' } }, axisLabel: { color: '#809085' } },
  yAxis: { type: 'category', data: weakSyllables.value.slice(0, 8).reverse().map((item) => item.name), axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#354b3b', fontWeight: 600 } },
  series: [{ type: 'bar', data: weakSyllables.value.slice(0, 8).reverse().map((item) => item.count), barWidth: 18, label: { show: true, position: 'right', color: '#637367' }, itemStyle: { color: '#22c55e', borderRadius: [0, 8, 8, 0] } }],
}))

function startRetry(item) {
  retryId.value = item.id
  retryAnswer.value = ''
  retryResult.value = null
}

function submitRetry(item) {
  if (!retryAnswer.value.trim()) return
  const word = getLearningWord(item.wordId)
  const type = ['review', 'life-course'].includes(item.type) ? 'typing' : item.type
  const result = evaluateLocally({ type, answer: item.answer, meaning: word.meaning }, retryAnswer.value)
  retryResult.value = result
  recordAttempt({ wordId: item.wordId, type: 'retry', correct: result.correct })
  if (result.correct) celebrate('错题毕业啦！你看，练习真的有用！')
  else encourage('差一点点，再读一遍正确拼写吧！')
  if (result.correct) {
    markLearned(item.wordId)
    removeMistake(item.id)
    retryId.value = null
    retryAnswer.value = ''
  } else {
    addMistake({ ...item, userAnswer: retryAnswer.value })
  }
}
</script>

<template>
  <div class="page progress-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">EVERY MISTAKE IS A CLUE</p>
        <h1>错题与进度</h1>
        <p class="page-intro">错题不是失败，是下一次练习的线索。重新答对，就能让它毕业。</p>
      </div>
      <div class="progress-tabs" role="tablist">
        <button type="button" :class="{ active: activeTab === 'mistakes' }" @click="activeTab = 'mistakes'"><BookOpenCheck :size="18" /> 错题本 <span>{{ state.mistakes.length }}</span></button>
        <button type="button" :class="{ active: activeTab === 'progress' }" @click="activeTab = 'progress'"><ChartNoAxesCombined :size="18" /> 学习进度</button>
      </div>
    </header>

    <section v-if="activeTab === 'mistakes'" class="mistakes-section">
      <p class="mistakes-rule-note"><ShieldCheck :size="17" />错题本只记录真正答错或复习遗忘的内容；新识别的生词只进入“待学习”，不会自动成为错题。</p>
      <div v-if="state.mistakes.length" class="mistake-list">
        <article v-for="item in state.mistakes" :key="item.id" class="card mistake-card">
          <div class="mistake-card-top">
            <span class="mistake-type"><CircleAlert :size="16" /> {{ typeLabels[item.type] || '练习错题' }}</span>
            <span>已错 {{ item.wrongCount }} 次</span>
          </div>
          <h2>{{ item.question }}</h2>
          <div class="mistake-word-info">
            <div><strong>{{ getLearningWord(item.wordId).word }}</strong><small>{{ getLearningWord(item.wordId).phonetic }} · {{ getLearningWord(item.wordId).meaning }}</small></div>
            <SpeakerButton :text="getLearningWord(item.wordId).word" compact />
          </div>
          <p class="old-answer"><X :size="16" /> 上次答案：<span>{{ item.userAnswer || '未作答' }}</span></p>
          <p v-if="item.translation" class="chinese-translation">{{ item.translation }}</p>

          <form v-if="retryId === item.id" class="retry-form" @submit.prevent="submitRetry(item)">
            <label>重新作答 <small>{{ item.type === 'sentence' ? '使用目标词写至少 3 个单词' : '输入正确英文，答对后自动移出' }}</small></label>
            <div>
              <textarea v-if="item.type === 'sentence'" v-model="retryAnswer" rows="2" placeholder="写下你的新句子" autofocus />
              <input v-else v-model="retryAnswer" type="text" placeholder="输入英文答案" autocomplete="off" autofocus />
              <button type="submit" class="button button-primary" :disabled="!retryAnswer.trim()"><Check :size="17" /> 检查</button>
            </div>
            <p v-if="retryResult && !retryResult.correct" class="retry-feedback">{{ retryResult.comment }}</p>
          </form>
          <button v-else type="button" class="button button-secondary retry-button" @click="startRetry(item)"><RotateCcw :size="17" /> 重新练这题</button>
        </article>
      </div>
      <div v-else class="card mistakes-empty">
        <span><Trash2 :size="38" /></span>
        <p class="eyebrow">NO MISTAKES</p>
        <h2>错题本空空，真好！</h2>
        <p>去做一组练习吧。答错的题会自动出现在这里，重练答对就会移出。</p>
        <RouterLink to="/practice" class="button button-primary">开始一组练习</RouterLink>
      </div>
    </section>

    <section v-else class="progress-section">
      <div class="profile-strip">
        <span class="real-user-badge"><UserRoundCheck :size="16" /> 真实用户学习记录</span>
        <p><strong>{{ state.profile?.name || '小纸' }}</strong> · {{ state.profile?.description || '零基础大学生' }} · 从 {{ state.profile?.startedAt }} 开始</p>
      </div>
      <div class="progress-stat-grid">
        <article class="card"><span class="stat-icon green"><Target :size="21" /></span><div><p>整体正确率</p><strong>{{ accuracy }}%</strong></div></article>
        <article class="card"><span class="stat-icon blue"><TrendingUp :size="21" /></span><div><p>累计答对</p><strong>{{ correctAttempts }} 次</strong></div></article>
        <article class="card"><span class="stat-icon mint"><BookOpenCheck :size="21" /></span><div><p>已学单词</p><strong>{{ learnedCount }} / {{ courseWords.length }}</strong></div></article>
        <article class="card"><span class="stat-icon orange"><RotateCcw :size="21" /></span><div><p>待攻克错题</p><strong>{{ state.mistakes.length }} 道</strong></div></article>
      </div>

      <article class="card knowledge-state-card">
        <div class="card-heading">
          <div><p class="section-kicker">MASTERY MODEL</p><h2>五级知识状态</h2></div>
          <span class="soft-tag">允许回退</span>
        </div>
        <div class="knowledge-state-summary">
          <div v-for="key in ['new', 'learning', 'consolidating', 'mastered', 'longterm']" :key="key" :class="`tone-${key}`">
            <strong>{{ knowledgeCounts[key] }}</strong><small>{{ knowledgeStateLabel(key) }}</small>
          </div>
        </div>
        <div v-if="wordStateList.length" class="knowledge-word-list">
          <div v-for="item in wordStateList.slice(0, 10)" :key="item.word.id">
            <strong>{{ item.word.word }}</strong>
            <span class="knowledge-badge" :class="`tone-${item.state}`">{{ knowledgeStateLabel(item.state) }}</span>
            <small>{{ item.correctCount }} 对 / {{ item.wrongCount }} 错 · 独立答对 {{ item.independentCorrect }} 次</small>
          </div>
        </div>
        <p v-else class="analysis-intro">还没有已学习的词，完成一次小课或练习后这里会出现状态流转。</p>
        <p class="analysis-intro">规则：待学习 → 学习中；2 次无提示独立答对 → 初步掌握；完成 1 / 3 / 7 天复习 → 长期掌握；答错或复习遗忘会回退到待巩固。使用提示或自评只记为“学习中”。</p>
      </article>

      <article class="card progress-chart-card">
        <div class="card-heading"><div><p class="section-kicker">GROWTH CURVE</p><h2>零基础成长曲线</h2></div><span class="real-user-badge"><UserRoundCheck :size="14" /> 真实用户学习记录</span></div>
        <BaseChart :option="growthOption" height="320px" />
        <p class="chart-caption">第 1 天只学 I / You / He / She / We，之后每天 10 词；柱形为每日新学，折线为当日正确率。</p>
      </article>

      <article class="card progress-chart-card">
        <div class="card-heading"><div><p class="section-kicker">ACCURACY TREND</p><h2>近 7 日正确率趋势</h2></div><span class="soft-tag">每日练习</span></div>
        <BaseChart :option="trendOption" height="320px" />
        <p class="chart-caption">没有练习的日期不会计入趋势；每天完成一点，就能看到自己的变化。</p>
      </article>

      <section class="knowledge-analysis-grid">
        <article class="card phoneme-stats-card">
          <div class="card-heading"><div><p class="section-kicker">48 PHONEMES</p><h2>音标错误率</h2></div><RouterLink to="/phonetics" class="text-link">去专项练习 <ArrowRight :size="14" /></RouterLink></div>
          <p class="analysis-intro">跟读和辨音会更新每个音标的真实错误率，连续混淆同一组音会自动生成训练。</p>
          <div class="phoneme-stat-list">
            <div v-for="item in [...phonemeStats].filter((stat) => stat.total).sort((a, b) => b.errorRate - a.errorRate).slice(0, 10)" :key="item.symbol">
              <strong>/{{ item.symbol }}/</strong><span class="error-rate-track"><i :style="{ width: `${item.errorRate}%` }" /></span><small>{{ item.errors }} / {{ item.total }} 次错误</small><b>{{ item.errorRate }}%</b>
            </div>
            <div v-if="!phonemeStats.some((item) => item.total)" class="chart-empty"><p>完成音标辨音或单词跟读后显示数据。</p></div>
          </div>
        </article>
        <article class="card knowledge-stats-card">
          <div class="card-heading"><div><p class="section-kicker">KNOWLEDGE POINTS</p><h2>知识点错误率</h2></div><Target :size="22" class="muted-icon" /></div>
          <p class="analysis-intro">拼写、填空、造句、复习和听辨分别统计，AI 决策会优先照顾薄弱环节。</p>
          <div class="knowledge-stat-list">
            <div v-for="item in knowledgeStats.slice(0, 8)" :key="item.name"><div><strong>{{ item.name }}</strong><small>{{ item.total }} 次练习 · {{ item.errors }} 次错误</small></div><span :class="{ danger: item.errorRate >= 40 }">{{ item.errorRate }}%</span></div>
          </div>
        </article>
      </section>

      <article class="card progress-chart-card">
        <div class="card-heading"><div><p class="section-kicker">SYLLABLE INSIGHT</p><h2>薄弱音节分布</h2></div><span class="soft-tag">跟读纠音数据</span></div>
        <BaseChart v-if="weakSyllables.length" :option="weakOption" height="310px" />
        <div v-else class="chart-empty"><ChartNoAxesCombined :size="32" /><h3>还没有音节数据</h3><p>到带读页完成跟读评分后，这里会画出你的薄弱音节分布。</p><RouterLink to="/pronunciation" class="text-link">去完成一次跟读</RouterLink></div>
      </article>
    </section>
  </div>
</template>
