<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowRight, BookOpen, CalendarCheck, Check, Eye, RotateCcw, Sprout } from 'lucide-vue-next'
import SpeakerButton from '../components/SpeakerButton.vue'
import { REVIEW_INTERVALS, useLearning } from '../stores/learning'
import { friendlyDate } from '../utils/date'

const { state, dueReviews, upcomingReviews, completeReview } = useLearning()
const showAnswer = ref(false)
const lastResult = ref('')
const current = computed(() => dueReviews.value[0])
const completedCount = computed(() => Object.values(state.reviews).filter((item) => item.completed).length)

watch(() => current.value?.word.id, () => { showAnswer.value = false })

function answer(remembered) {
  if (!current.value) return
  const word = current.value.word.word
  completeReview(current.value.word.id, remembered)
  lastResult.value = remembered
    ? `“${word}” 已安排到下一轮复习。`
    : `“${word}” 已放回明天的复习队列，并加入错题本。`
  showAnswer.value = false
}
</script>

<template>
  <div class="page review-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">REVIEW AT THE RIGHT TIME</p>
        <h1>间隔复习</h1>
        <p class="page-intro">在快要忘记时再见一面。按 1 天、3 天、7 天复习，让单词真正留下来。</p>
      </div>
      <div class="review-count"><CalendarCheck :size="22" /><span><strong>{{ dueReviews.length }}</strong> 个词今日到期</span></div>
    </header>

    <div class="review-timeline card">
      <div v-for="(days, index) in REVIEW_INTERVALS" :key="days" class="timeline-step">
        <span>{{ index + 1 }}</span>
        <div><strong>第 {{ index + 1 }} 次复习</strong><p>学习后 {{ days }} 天</p></div>
      </div>
      <div class="timeline-step completed-step">
        <span><Check :size="18" /></span>
        <div><strong>形成长期记忆</strong><p>{{ completedCount }} 个词已完成</p></div>
      </div>
    </div>

    <section v-if="current" class="review-session">
      <article class="card review-flashcard">
        <div class="review-card-top">
          <span class="soft-tag">{{ current.boosted ? 'AI 提前复习' : `第 ${current.stage + 1} 轮` }} · 还剩 {{ dueReviews.length }} 词</span>
          <span>{{ current.boosted ? '正确率偏低，AI 提前安排' : `${friendlyDate(current.due)}到期` }}</span>
        </div>
        <p class="review-prompt">看到中文，先回忆英文</p>
        <h2>{{ current.word.meaning }}</h2>
        <p class="word-pos">{{ current.word.pos }}</p>

        <button v-if="!showAnswer" type="button" class="button button-secondary reveal-button" @click="showAnswer = true"><Eye :size="19" /> 显示英文答案</button>
        <div v-else class="review-answer">
          <div><h3>{{ current.word.word }}</h3><SpeakerButton :text="current.word.word" compact /></div>
          <p>{{ current.word.phonetic }}</p>
          <div class="syllable-line"><span v-for="part in current.word.syllables" :key="part">{{ part }}</span></div>
          <blockquote>{{ current.word.example }}<small>{{ current.word.translation }}</small></blockquote>
        </div>

        <div class="review-answer-actions" :class="{ disabled: !showAnswer }">
          <button type="button" class="button button-secondary" :disabled="!showAnswer" @click="answer(false)"><RotateCcw :size="18" /> 还陌生，明天再来</button>
          <button type="button" class="button button-primary" :disabled="!showAnswer" @click="answer(true)"><Check :size="18" /> 记住了，进入下轮</button>
        </div>
      </article>
      <p v-if="lastResult" class="review-result" role="status">{{ lastResult }}</p>
    </section>

    <section v-else class="card review-empty">
      <span class="empty-illustration"><Sprout :size="42" /></span>
      <p class="eyebrow">ALL CLEAR</p>
      <h2>今天的复习清空啦</h2>
      <p>{{ upcomingReviews.length ? '新词正在按遗忘曲线排队，到期后首页会提醒你。' : '先去带读页学会几个词，系统会自动安排 1 天后的第一次复习。' }}</p>
      <RouterLink :to="upcomingReviews.length ? '/practice' : '/pronunciation'" class="button button-primary">
        {{ upcomingReviews.length ? '去做一组练习' : '先学一个新词' }} <ArrowRight :size="18" />
      </RouterLink>
    </section>

    <article v-if="upcomingReviews.length" class="card upcoming-card">
      <div class="card-heading">
        <div><p class="section-kicker">COMING UP</p><h2>接下来的复习</h2></div>
        <BookOpen :size="23" class="muted-icon" />
      </div>
      <div class="upcoming-list">
        <div v-for="item in upcomingReviews" :key="item.word.id" class="upcoming-item">
          <span class="review-date">{{ friendlyDate(item.due) }}</span>
          <div><strong>{{ item.word.word }}</strong><small>{{ item.word.phonetic }}</small></div>
          <span>{{ item.word.meaning }}</span>
          <span class="soft-tag">第 {{ item.stage + 1 }} 轮</span>
        </div>
      </div>
    </article>
  </div>
</template>
