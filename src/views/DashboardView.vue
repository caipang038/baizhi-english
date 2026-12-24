<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight, BookOpen, CalendarClock, CalendarDays, Check, Flame, Play, Share2, Target,
  TrendingUp, BrainCircuit, Mic2, UserRoundCheck, AudioLines, Camera, CircleAlert, Sparkles,
  ClipboardCheck, Clock, Activity,
} from 'lucide-vue-next'
import BaseChart from '../components/BaseChart.vue'
import SpeakerButton from '../components/SpeakerButton.vue'
import { useLearning } from '../stores/learning'
import { createGrowthOption } from '../utils/charts'
import { hasApiKey } from '../services/settings'
import { startDemo } from '../stores/demo'
import ReportModal from '../components/ReportModal.vue'

const {
  state, courseWords, learnedCount, todayLearnedCount, accuracy, streak,
  weakSyllables, dueReviews, growthStats, todayLesson, adaptiveDecision,
  knowledgeCounts, setAvailableMinutes,
} = useLearning()
const knowledgeOrder = [
  { key: 'consolidating', label: '待巩固' },
  { key: 'learning', label: '学习中' },
  { key: 'mastered', label: '初步掌握' },
  { key: 'longterm', label: '长期掌握' },
  { key: 'new', label: '待学习' },
]
const timeOptions = [10, 20, 30, 45]
const router = useRouter()
const showReport = ref(false)
const cetDays = computed(() => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const exam = new Date(2027, 5, 1)
  return Math.max(0, Math.ceil((exam - today) / 86400000))
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})
const dailyWord = computed(() => todayLesson.value[0])
const dailyGoal = computed(() => adaptiveDecision.value.newWords)
const lessonPercent = computed(() => dailyGoal.value ? Math.min(100, Math.round(todayLearnedCount.value / dailyGoal.value * 100)) : 0)

const accuracyOption = computed(() => ({
  animationDuration: 700,
  tooltip: { show: false },
  title: {
    text: `${accuracy.value}%`,
    subtext: '整体正确率',
    left: 'center',
    top: '33%',
    textStyle: { fontSize: 32, fontWeight: 750, color: '#17281d' },
    subtextStyle: { fontSize: 13, color: '#809085', lineHeight: 28 },
  },
  series: [{
    type: 'pie',
    radius: ['69%', '84%'],
    avoidLabelOverlap: false,
    silent: true,
    label: { show: false },
    data: [
      { value: accuracy.value, name: '正确', itemStyle: { color: '#22c55e', borderRadius: 8 } },
      { value: accuracy.value ? 100 - accuracy.value : 100, name: '待提升', itemStyle: { color: '#edf1e9' } },
    ],
  }],
}))

const growthOption = computed(() => createGrowthOption(growthStats.value))
</script>

<template>
  <div class="page dashboard-page">
    <section class="cet-banner">
      <div class="cet-date">
        <span><CalendarDays :size="23" /></span>
        <p>距 2027 年 6 月大学英语四级还有 <strong>{{ cetDays }}</strong> 天</p>
      </div>
      <div class="cet-actions">
        <span class="real-user-badge"><UserRoundCheck :size="16" /> 真实用户学习记录</span>
        <button type="button" class="button button-secondary" @click="showReport = true"><Share2 :size="17" /> 学习报告</button>
        <button type="button" class="button button-primary demo-start" @click="startDemo(router)"><Play :size="17" fill="currentColor" /> 演示模式</button>
      </div>
    </section>

    <section class="welcome-row">
      <div>
        <p class="eyebrow">{{ greeting }}，今天也很棒</p>
        <h1>把英语空白，写成<span>每一天的进步。</span></h1>
        <p class="page-intro">从第一个单词开始，敢开口，也能一步步走向四级。</p>
      </div>
      <span class="mode-badge"><span />{{ hasApiKey ? 'AI 增强陪练中' : '内置课程 · 离线可学' }}</span>
    </section>

    <RouterLink v-if="!state.onboarding" to="/diagnostic" class="diagnostic-banner">
      <span><ClipboardCheck :size="22" /></span>
      <div><strong>还没做入学诊断？先花 3 分钟确认起点</strong><p>8 道小题覆盖字母、音标听辨、词汇和句型；也可以直接选择“完全不会”。</p></div>
      <span class="button button-dark">开始诊断 <ArrowRight :size="15" /></span>
    </RouterLink>

    <section class="ai-decision-card" :class="`decision-${adaptiveDecision.mode}`">
      <div class="ai-decision-main">
        <span class="ai-decision-icon"><BrainCircuit :size="27" /></span>
        <div>
          <div class="ai-decision-title"><p class="section-kicker">LEARNING DATA → TEACHING ACTION</p><span>{{ adaptiveDecision.badge }}</span></div>
          <h2>AI 今日决策：{{ adaptiveDecision.title }}</h2>
          <p>{{ adaptiveDecision.reason }}</p>
        </div>
      </div>
      <div class="ai-decision-footer">
        <div><small>今日新词</small><strong>{{ adaptiveDecision.newWords }}<span> 个</span></strong></div>
        <div><small>复习安排</small><strong>{{ adaptiveDecision.reviewTarget }}<span> 个到期</span></strong></div>
        <div class="decision-focus"><small>当前教学重点</small><strong>{{ adaptiveDecision.focus }}</strong></div>
        <RouterLink :to="adaptiveDecision.action" class="button button-dark">{{ adaptiveDecision.actionText }} <ArrowRight :size="16" /></RouterLink>
      </div>
      <div class="decision-metrics">
        <div><small>独立正确率</small><strong>{{ adaptiveDecision.metrics.independentAccuracy }}<span>%</span></strong></div>
        <div><small>提示依赖</small><strong>{{ adaptiveDecision.metrics.hintRate }}<span>%</span></strong></div>
        <div><small>平均耗时</small><strong>{{ adaptiveDecision.metrics.avgSeconds || '—' }}<span> 秒</span></strong></div>
        <div><small>连续错误</small><strong>{{ adaptiveDecision.metrics.consecutiveErrors }}<span> 次</span></strong></div>
        <div><small>遗忘风险</small><strong class="metric-text">{{ adaptiveDecision.metrics.forgettingRisk }}</strong></div>
        <div><small>独立样本</small><strong>{{ adaptiveDecision.metrics.sampleSize }}<span> / 8</span></strong></div>
      </div>
      <div class="ai-decision-links">
        <span><Sparkles :size="14" />依据独立正确率、提示依赖、作答耗时、连续错误、遗忘风险与可用时间；样本不足时不加大难度</span>
        <span class="time-selector">
          <Clock :size="14" />今天可用
          <button
            v-for="minutes in timeOptions"
            :key="minutes"
            type="button"
            :class="{ active: adaptiveDecision.availableMinutes === minutes }"
            @click="setAvailableMinutes(minutes)"
          >{{ minutes }}′</button>
        </span>
        <RouterLink to="/life-course"><Camera :size="15" />生活随手学</RouterLink>
        <RouterLink to="/phonetics"><AudioLines :size="15" />先学 48 音标</RouterLink>
      </div>
    </section>

    <section class="knowledge-state-strip" aria-label="知识状态分布">
      <div class="knowledge-state-title"><Activity :size="18" /><span>知识状态</span><small>共 {{ knowledgeCounts.total }} 词</small></div>
      <div
        v-for="item in knowledgeOrder"
        :key="item.key"
        class="knowledge-state-item"
        :class="`tone-${item.key}`"
      ><strong>{{ knowledgeCounts[item.key] }}</strong><small>{{ item.label }}</small></div>
      <RouterLink to="/progress" class="text-link">查看明细 <ArrowRight :size="14" /></RouterLink>
    </section>

    <section class="hero-card">
      <div class="hero-copy">
        <span class="hero-label"><BookOpen :size="16" />{{ adaptiveDecision.mode === 'intervention' ? 'AI 专项小课 · 新词已暂停' : `今日小课 · ${dailyGoal} 个基础词` }}</span>
        <h2>{{ adaptiveDecision.mode === 'intervention' ? '先分清相似音，' : '不用准备得很好，' }}<br />{{ adaptiveDecision.mode === 'intervention' ? '再继续向前。' : '现在就可以开始。' }}</h2>
        <p>{{ adaptiveDecision.mode === 'intervention' ? '完成听音选词和跟读对比，测试通过后自动恢复新词课程。' : `先听，再拆音节，最后大声跟读。今天按 AI 决策完成 ${dailyGoal} 个词。` }}</p>
        <div class="hero-actions">
          <RouterLink :to="adaptiveDecision.mode === 'intervention' ? '/sound-training' : '/pronunciation'" class="button button-dark">
            {{ adaptiveDecision.mode === 'intervention' ? '继续专项训练' : '开始今日小课' }} <ArrowRight :size="18" />
          </RouterLink>
          <RouterLink to="/review" class="hero-review-link">
            <CalendarClock :size="18" /> 今日待复习 {{ dueReviews.length }} 词
          </RouterLink>
        </div>
      </div>
      <div v-if="dailyWord && adaptiveDecision.mode !== 'intervention'" class="daily-word-card">
        <div class="daily-word-top"><span>今日第一个词</span><span>01 / {{ dailyGoal }}</span></div>
        <div class="daily-word-main">
          <div>
            <h3>{{ dailyWord.word }}</h3>
            <p>{{ dailyWord.phonetic }} · {{ dailyWord.pos }}</p>
          </div>
          <SpeakerButton :text="dailyWord.word" compact />
        </div>
        <strong>{{ dailyWord.meaning }}</strong>
        <div class="syllable-line">
          <span v-for="part in dailyWord.syllables" :key="part">{{ part }}</span>
        </div>
        <p class="daily-example">{{ dailyWord.example }}</p>
        <small>{{ dailyWord.translation }}</small>
      </div>
      <div v-else class="daily-word-card intervention-word-card">
        <span class="intervention-card-icon"><CircleAlert :size="27" /></span>
        <p class="section-kicker">FOCUS BEFORE NEW WORDS</p>
        <h3>专项辨音进行中</h3>
        <strong>{{ adaptiveDecision.focus }}</strong>
        <p>听辨至少 4 题且正确率达到 75%，再完成两个词的跟读对比。</p>
        <RouterLink to="/sound-training" class="text-link">查看通过进度 <ArrowRight :size="15" /></RouterLink>
      </div>
    </section>

    <section class="stats-grid" aria-label="学习数据概览">
      <article class="stat-card">
        <span class="stat-icon green"><BookOpen :size="21" /></span>
        <div><p>今日小课</p><strong>{{ Math.min(todayLearnedCount, dailyGoal) }}<small> / {{ dailyGoal }} 词</small></strong></div>
        <span class="stat-foot">{{ lessonPercent }}% 完成</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon mint"><TrendingUp :size="21" /></span>
        <div><p>已学词数</p><strong>{{ learnedCount }}<small> / {{ courseWords.length }} 词</small></strong></div>
        <span class="stat-foot">{{ state.customWords.length }} 个来自随手学</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon orange"><Flame :size="21" /></span>
        <div><p>连续学习</p><strong>{{ streak }}<small> 天</small></strong></div>
        <span class="stat-foot">保持自己的节奏</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon blue"><Target :size="21" /></span>
        <div><p>累计正确率</p><strong>{{ accuracy }}<small> %</small></strong></div>
        <span class="stat-foot">{{ state.records.length }} 次练习记录</span>
      </article>
    </section>

    <section class="dashboard-charts">
      <article class="card chart-card accuracy-card">
        <div class="card-heading">
          <div><p class="section-kicker">学习画像</p><h2>每一次作答，都有回响</h2></div>
          <span class="real-user-badge"><UserRoundCheck :size="14" /> 真实用户学习记录</span>
        </div>
        <BaseChart :option="accuracyOption" height="240px" />
        <p class="chart-caption"><Check :size="15" /> 练习越多，学习画像越准确</p>
      </article>
      <article class="card chart-card growth-chart-card">
        <div class="card-heading">
          <div><p class="section-kicker">零基础成长曲线</p><h2>从第 1 天 5 词，到每天 10 词</h2></div>
          <RouterLink to="/progress" class="text-link">完整画像 <ArrowRight :size="15" /></RouterLink>
        </div>
        <BaseChart :option="growthOption" height="270px" />
        <p class="chart-caption">第 1 天：I / You / He / She / We · 正确率从 43% 稳步提升到 83%</p>
      </article>
    </section>

    <section class="dashboard-bottom">
      <article class="card lesson-list-card">
        <div class="card-heading">
          <div><p class="section-kicker">TODAY'S LESSON</p><h2>今天的 {{ dailyGoal }} 个小目标</h2></div>
          <RouterLink to="/pronunciation" class="text-link">全部单词 <ArrowRight :size="15" /></RouterLink>
        </div>
        <div v-if="adaptiveDecision.mode !== 'intervention'" class="mini-lesson-list">
          <RouterLink v-for="(word, index) in todayLesson" :key="word.id" :to="{ path: '/pronunciation', query: { word: word.id } }" class="mini-lesson-item">
            <span class="lesson-index" :class="{ done: state.learnedWordIds.includes(word.id) }">
              <Check v-if="state.learnedWordIds.includes(word.id)" :size="16" />
              <template v-else>{{ String(index + 1).padStart(2, '0') }}</template>
            </span>
            <span class="mini-word"><strong>{{ word.word }}</strong><small>{{ word.phonetic }}</small></span>
            <span class="mini-meaning">{{ word.meaning }}</span>
            <ArrowRight :size="17" />
          </RouterLink>
        </div>
        <div v-else class="lesson-paused-state">
          <CircleAlert :size="28" /><strong>今日新词已暂停</strong><p>不是停下来，而是先解决最影响学习的一组相似音。</p><RouterLink to="/sound-training" class="text-link">去完成专项测试 <ArrowRight :size="15" /></RouterLink>
        </div>
      </article>

      <article class="card weak-card">
        <div class="card-heading">
          <div><p class="section-kicker">PRONUNCIATION</p><h2>薄弱音节 TOP 3</h2></div>
          <Mic2 :size="23" class="muted-icon" />
        </div>
        <div v-if="weakSyllables.length" class="weak-list">
          <div v-for="(item, index) in weakSyllables.slice(0, 3)" :key="item.name" class="weak-item">
            <span class="weak-rank">0{{ index + 1 }}</span>
            <strong>{{ item.name }}</strong>
            <div class="weak-track"><span :style="{ width: `${Math.max(22, item.count / weakSyllables[0].count * 100)}%` }" /></div>
            <small>{{ item.count }} 次待巩固</small>
          </div>
        </div>
        <div v-else class="empty-mini">
          <span><BrainCircuit :size="26" /></span>
          <strong>还没有薄弱音节</strong>
          <p>完成一次跟读，这里会帮你找到需要加强的地方。</p>
          <RouterLink to="/pronunciation" class="text-link">去试试跟读 <ArrowRight :size="15" /></RouterLink>
        </div>
      </article>
    </section>

    <ReportModal
      v-if="showReport"
      :learned="learnedCount"
      :accuracy="accuracy"
      :streak="streak"
      :days-left="cetDays"
      @close="showReport = false"
    />
  </div>
</template>
