<script setup>
import { computed, reactive, ref } from 'vue'
import {
  ArrowRight, BookOpenCheck, Camera, Check, CircleAlert, FileImage, ImagePlus,
  Lightbulb, LoaderCircle, Lock, RotateCcw, ScanText, ShieldCheck, Sparkles, UploadCloud, X,
} from 'lucide-vue-next'
import SpeakerButton from '../components/SpeakerButton.vue'
import { createSampleLifeCourse, SAMPLE_MENU_IMAGE } from '../data/lifeCourse'
import { generateLifeCourse } from '../services/ai'
import { hasApiKey } from '../services/settings'
import { useLearning } from '../stores/learning'
import { celebrate, encourage } from '../stores/coach'
import { speak } from '../utils/speech'
import { evaluateLocally } from '../utils/practice'
import { buildTaskFromCourse, evaluateTaskAnswer, normalizeSentence } from '../utils/task'
import { compressImage } from '../utils/image'

const { state, adaptiveDecision, importLifeCourse, recordAttempt, addMistake, markLearned } = useLearning()
const uploadInput = ref(null)
const cameraInput = ref(null)
const imageSrc = ref('')
const imageName = ref('')
const isSampleImage = ref(false)
const loading = ref(false)
const course = ref(null)
const notice = ref('')
const answers = reactive({})
const results = reactive({})
const hints = reactive({})
const exerciseStartedAt = reactive({})
const taskAnswers = reactive({})
const taskResults = reactive({})
const taskStartedAt = reactive({})
const taskShown = reactive({})
let courseStartedAt = Date.now()

const answeredCount = computed(() => course.value
  ? course.value.exercises.filter((item) => results[item.id]).length
  : 0)
const correctCount = computed(() => course.value
  ? course.value.exercises.filter((item) => results[item.id]?.correct).length
  : 0)
const allPassed = computed(() => Boolean(course.value && correctCount.value === course.value.exercises.length))
const taskPassed = computed(() => Boolean(course.value?.task
  && course.value.task.steps.every((step, index) => taskResults[index]?.correct)))

function resetAnswers() {
  Object.keys(answers).forEach((key) => delete answers[key])
  Object.keys(results).forEach((key) => delete results[key])
  Object.keys(hints).forEach((key) => delete hints[key])
  Object.keys(exerciseStartedAt).forEach((key) => delete exerciseStartedAt[key])
  Object.keys(taskAnswers).forEach((key) => delete taskAnswers[key])
  Object.keys(taskResults).forEach((key) => delete taskResults[key])
  Object.keys(taskStartedAt).forEach((key) => delete taskStartedAt[key])
  Object.keys(taskShown).forEach((key) => delete taskShown[key])
  courseStartedAt = Date.now()
}

function presentCourse(rawCourse, source) {
  const task = rawCourse.task || buildTaskFromCourse(rawCourse)
  course.value = importLifeCourse({ ...rawCourse, task, source })
  resetAnswers()
  notice.value = `已生成 ${course.value.words.length} 个生词、3 道练习和 1 个现实任务。生词先进入“待学习”，答错才会进入错题本。`
}

function useSample(message = '') {
  imageSrc.value = SAMPLE_MENU_IMAGE
  imageName.value = '内置示例 · 英文菜单'
  isSampleImage.value = true
  presentCourse(createSampleLifeCourse(), '内置示例')
  if (message) notice.value = `${message} 当前展示内置英文菜单课程，可完整体验学习、练习与任务验证流程。`
}

async function readImage(file) {
  notice.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    notice.value = '请选择 JPG、PNG 或 WebP 等图片文件。'
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    notice.value = '图片不能超过 10MB，请压缩后再上传。'
    return
  }
  loading.value = true
  try {
    const { dataUrl } = await compressImage(file)
    imageSrc.value = dataUrl
    imageName.value = file.name
    isSampleImage.value = false
    course.value = null
    resetAnswers()
    notice.value = hasApiKey.value
      ? '图片已在本地压缩，点击“生成我的小课”后才会发送给你配置的模型接口。'
      : '图片已载入。当前未配置 API Key，可点击“生成示例小课”，或先到设置页配置支持图片的模型。'
  } catch (error) {
    notice.value = error.message || '图片处理失败，请换一张图片。'
  } finally {
    loading.value = false
  }
}

function onFileChange(event) {
  readImage(event.target.files?.[0])
  event.target.value = ''
}

function onDrop(event) {
  readImage(event.dataTransfer.files?.[0])
}

async function createCourse() {
  if (!imageSrc.value || isSampleImage.value || !hasApiKey.value) {
    useSample(hasApiKey.value ? '' : '未配置 API Key，已启用离线兜底。')
    return
  }
  loading.value = true
  notice.value = ''
  course.value = null
  resetAnswers()
  try {
    const generated = await generateLifeCourse(imageSrc.value)
    presentCourse(generated, '多模态 AI 识别')
  } catch (error) {
    useSample(`图片识别暂未完成：${error.message || '接口异常'}。`)
  } finally {
    loading.value = false
  }
}

function exerciseWord(exercise) {
  return course.value?.words.find((word) => word.id === exercise.wordId)
}

function markExerciseStart(id) {
  if (!exerciseStartedAt[id]) exerciseStartedAt[id] = Date.now()
}

function submitExercise(exercise) {
  const answer = (answers[exercise.id] || '').trim()
  if (!answer || results[exercise.id]) return
  const result = evaluateLocally(exercise, answer)
  results[exercise.id] = result
  const usedHint = Boolean(hints[exercise.id])
  recordAttempt({
    wordId: exercise.wordId,
    type: exercise.type,
    correct: result.correct,
    independent: !usedHint,
    usedHint,
    durationMs: Date.now() - (exerciseStartedAt[exercise.id] || courseStartedAt),
    knowledgePoints: ['生活词汇', exercise.type === 'typing' ? '单词拼写' : exercise.type === 'fill' ? '句子填空' : '造句表达'],
  })
  if (result.correct) {
    const learned = markLearned(exercise.wordId)
    celebrate('生活中的英文也被你学会啦！')
    if (!learned && adaptiveDecision.value.mode === 'intervention') {
      notice.value = '本题作答已记录。相似音专项尚未通过，因此暂不把它计为今日新词；复习计划仍会保留。'
    }
  } else {
    addMistake({
      wordId: exercise.wordId,
      type: exercise.type,
      question: exercise.sentence || exercise.prompt,
      answer: exercise.answer,
      userAnswer: answer,
      translation: exercise.translation,
    })
    encourage('这个词来自你的生活，再看一眼就能记住！')
  }
}

function markTaskStart(index) {
  if (!taskStartedAt[index]) taskStartedAt[index] = Date.now()
}

function chooseTaskOption(step, index, option) {
  if (taskResults[index]) return
  const correct = normalizeSentence(option) === normalizeSentence(step.answer)
  taskResults[index] = { correct, answer: step.answer, given: option }
  recordAttempt({
    type: 'life-task',
    correct,
    independent: true,
    durationMs: Date.now() - (taskStartedAt[index] || courseStartedAt),
    knowledgePoints: ['现实任务', '读取现实信息'],
  })
  if (!correct) encourage('再对照一下图片里的信息，答案就在图中。')
}

function submitTaskStep(step, index) {
  const answer = (taskAnswers[index] || '').trim()
  if (!answer || taskResults[index]) return
  const result = evaluateTaskAnswer(answer, step.answer, { requirePlease: Boolean(step.requirePlease) })
  taskResults[index] = { ...result, given: answer, answer: step.answer }
  recordAttempt({
    type: 'life-task',
    correct: result.correct,
    independent: true,
    durationMs: Date.now() - (taskStartedAt[index] || courseStartedAt),
    knowledgePoints: ['现实任务', '无提示表达'],
  })
  if (result.correct) celebrate('不用提示也能完成真实任务，这才是真的会用！')
  else encourage('参考表达就在下面，先读一遍，再独立写一次。')
}
</script>

<template>
  <div class="page life-course-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">THE WORLD IS YOUR TEXTBOOK</p>
        <h1>生活即教材 · 随手学</h1>
        <p class="page-intro">拍下物品、包装、菜单或软件界面：先看懂现实信息，再学必要知识，最后在不看提示的情况下完成真实任务。</p>
      </div>
      <span class="mode-badge"><span />{{ hasApiKey ? '多模态 AI 已就绪' : '内置示例 · 离线可演示' }}</span>
    </header>

    <section class="life-source-layout">
      <article class="card life-upload-card">
        <div
          class="image-drop-zone"
          :class="{ 'has-image': imageSrc }"
          @dragover.prevent
          @drop.prevent="onDrop"
        >
          <img v-if="imageSrc" :src="imageSrc" :alt="imageName || '待识别图片预览'" />
          <div v-else class="upload-placeholder">
            <span><ImagePlus :size="37" /></span>
            <h2>把生活里的英文放进来</h2>
            <p>点击上传、手机拍摄，或把图片拖到这里</p>
            <small>JPG / PNG / WebP · 不超过 10MB</small>
          </div>
          <span v-if="imageSrc" class="image-file-name"><FileImage :size="15" />{{ imageName }}</span>
        </div>
        <input ref="uploadInput" type="file" accept="image/*" hidden @change="onFileChange" />
        <input ref="cameraInput" type="file" accept="image/*" capture="environment" hidden @change="onFileChange" />
        <div class="upload-actions">
          <button type="button" class="button button-secondary" @click="uploadInput.click()"><UploadCloud :size="18" />上传图片</button>
          <button type="button" class="button button-ghost" @click="cameraInput.click()"><Camera :size="18" />拍照</button>
          <button type="button" class="button button-ghost" @click="useSample()"><ScanText :size="18" />示例菜单</button>
        </div>
        <button type="button" class="button button-primary generate-course-button" :disabled="!imageSrc || loading" @click="createCourse">
          <LoaderCircle v-if="loading" :size="19" class="spin" /><Sparkles v-else :size="19" />
          {{ loading ? '正在处理图片…' : isSampleImage || !hasApiKey ? '生成示例小课' : '识别图片，生成我的小课' }}
        </button>
        <p class="upload-privacy"><ShieldCheck :size="13" /> 图片仅在浏览器内压缩，识别时发送到你配置的接口；原图不会写入本机存储。</p>
      </article>

      <aside class="life-guide">
        <article class="card life-how-card">
          <p class="section-kicker">FROM PHOTO TO REAL TASK</p>
          <h2>一张照片，四步真正会用</h2>
          <div class="life-step"><span>01</span><div><strong>看懂现实信息</strong><p>识别场景、商品、价格和菜单选项，而不是只抽几个词。</p></div></div>
          <div class="life-step"><span>02</span><div><strong>只学必要知识</strong><p>精选 5–8 个生词，配好音标、拆音节、例句和译文。</p></div></div>
          <div class="life-step"><span>03</span><div><strong>完成实际任务</strong><p>用学到的词完成点餐、购物等可验证的小任务。</p></div></div>
          <div class="life-step"><span>04</span><div><strong>无提示独立应用</strong><p>隐藏中文和英文提示再写一次，系统按真实结果安排复习。</p></div></div>
        </article>
        <article v-if="!hasApiKey" class="offline-demo-note">
          <CircleAlert :size="20" />
          <div><strong>离线演示说明</strong><p>未配置 Key 时无法识别你上传的图片，系统会明确切换到内置英文菜单课程，不会伪造识别结果。</p><RouterLink to="/settings" class="text-link">去配置多模态模型 <ArrowRight :size="14" /></RouterLink></div>
        </article>
        <article v-if="state.lifeCourses.length" class="card life-history-card">
          <div class="card-heading"><h2>最近生成</h2><BookOpenCheck :size="20" class="muted-icon" /></div>
          <p v-for="item in state.lifeCourses.slice(0, 3)" :key="item.id"><span>{{ item.title }}</span><small>{{ item.scene || item.source }} · {{ item.wordIds.length }} 词</small></p>
        </article>
      </aside>
    </section>

    <div v-if="notice" class="inline-notice life-notice" role="status">{{ notice }}</div>

    <template v-if="course">
      <section class="card generated-course-heading">
        <div>
          <span class="soft-tag"><Sparkles :size="14" />{{ course.source }}<template v-if="course.scene"> · 场景：{{ course.scene }}</template></span>
          <h2>{{ course.title }}</h2>
          <p>生词会先进入“待学习”状态；只有真正答错，才会进入错题本。</p>
        </div>
        <details class="recognized-text">
          <summary><ScanText :size="16" />查看识别原文</summary>
          <pre>{{ course.recognizedText }}</pre>
        </details>
      </section>

      <section class="life-word-grid" aria-label="本课生词">
        <article v-for="(word, index) in course.words" :key="word.id" class="card life-word-card">
          <div class="life-word-top"><span>{{ String(index + 1).padStart(2, '0') }}</span><SpeakerButton :text="word.word" compact /></div>
          <h3>{{ word.word }}</h3>
          <p class="life-word-phonetic">{{ word.phonetic }} <span>{{ word.pos }}</span></p>
          <strong>{{ word.meaning }}</strong>
          <div class="life-syllables">
            <span>拆音节</span>
            <button v-for="part in word.syllables" :key="part" type="button" @click="speak(part, 0.5)">{{ part }}</button>
          </div>
          <blockquote>{{ word.example }}<small>{{ word.translation }}</small></blockquote>
        </article>
      </section>

      <section class="life-exercise-section">
        <div class="life-exercise-heading">
          <div><p class="eyebrow">USE IT NOW</p><h2>本课 3 道练习</h2></div>
          <span>{{ correctCount }} / 3 答对</span>
        </div>
        <article v-for="(exercise, index) in course.exercises" :key="exercise.id" class="card life-exercise-card">
          <div class="exercise-index" :class="{ correct: results[exercise.id]?.correct }">
            <Check v-if="results[exercise.id]?.correct" :size="19" /><span v-else>{{ index + 1 }}</span>
          </div>
          <div class="life-exercise-content">
            <span class="soft-tag">{{ { typing: '看中文写英文', fill: '句子填空', sentence: '简单造句' }[exercise.type] }}</span>
            <h3>{{ exercise.prompt }}</h3>
            <p v-if="exercise.sentence" class="life-fill-sentence">{{ exercise.sentence }}</p>
            <form @submit.prevent="submitExercise(exercise)">
              <textarea v-if="exercise.type === 'sentence'" v-model="answers[exercise.id]" rows="2" placeholder="写一个简单英文句子" :disabled="Boolean(results[exercise.id])" @focus="markExerciseStart(exercise.id)" />
              <input v-else v-model="answers[exercise.id]" type="text" placeholder="输入英文答案" autocomplete="off" :disabled="Boolean(results[exercise.id])" @focus="markExerciseStart(exercise.id)" />
              <button v-if="!results[exercise.id]" type="submit" class="button button-primary" :disabled="!answers[exercise.id]?.trim()">检查答案</button>
            </form>
            <button type="button" class="life-hint-toggle" @click="hints[exercise.id] = !hints[exercise.id]"><Lightbulb :size="15" />{{ hints[exercise.id] ? '收起提示（本次记为提示作答）' : '需要提示（会降低独立判定）' }}</button>
            <p v-if="hints[exercise.id]" class="life-hint">{{ exercise.hint }}</p>
            <div v-if="results[exercise.id]" class="life-answer-result" :class="{ wrong: !results[exercise.id].correct }">
              <span><Check v-if="results[exercise.id].correct" :size="19" /><X v-else :size="19" /></span>
              <div><strong>{{ results[exercise.id].correct ? '答对了！' : `正确答案：${exercise.answer}` }}</strong><p>{{ results[exercise.id].comment }}</p><small v-if="!results[exercise.id].correct">已收入错题本，可到错题页重练。</small><small v-else-if="hints[exercise.id]">本次使用了提示，只记为“学习中”，不算独立掌握。</small></div>
              <SpeakerButton :text="exerciseWord(exercise)?.example || exercise.example" compact />
            </div>
          </div>
        </article>
      </section>

      <section v-if="course.task" class="card real-task-card">
        <div class="real-task-heading">
          <div>
            <p class="section-kicker">REAL-WORLD TASK</p>
            <h2>现实任务：{{ course.task.scene || course.scene || '用起来' }}</h2>
            <p>{{ course.task.goal }}</p>
          </div>
          <span class="task-mode-tag" :class="{ passed: taskPassed }"><Lock :size="14" />{{ taskPassed ? '无提示任务已通过' : '不看提示完成验证' }}</span>
        </div>

        <div class="real-task-steps">
          <div v-for="(step, index) in course.task.steps" :key="index" class="real-task-step" :class="{ passed: taskResults[index]?.correct }">
            <div class="real-task-step-top"><span>{{ String(index + 1).padStart(2, '0') }}</span><strong>{{ step.type === 'understand' ? '理解现实信息' : '独立完成表达' }}</strong><Check v-if="taskResults[index]?.correct" :size="16" /></div>
            <p class="real-task-prompt">{{ step.prompt }}</p>

            <div v-if="step.type === 'understand'" class="task-options">
              <button
                v-for="option in step.options"
                :key="option"
                type="button"
                :disabled="Boolean(taskResults[index])"
                :class="{ correct: taskResults[index] && option === taskResults[index].answer, wrong: taskResults[index] && option === taskResults[index].given && !taskResults[index].correct }"
                @click="chooseTaskOption(step, index, option)"
              >{{ option }}</button>
            </div>
            <form v-else class="task-answer-form" @submit.prevent="submitTaskStep(step, index)">
              <textarea
                v-model="taskAnswers[index]"
                rows="2"
                :placeholder="taskShown[index] ? '参考表达已显示，试着自己写一遍' : '不看提示，写出你会说的英文'"
                :disabled="Boolean(taskResults[index])"
                @focus="markTaskStart(index)"
              />
              <button v-if="!taskResults[index]" type="submit" class="button button-primary" :disabled="!taskAnswers[index]?.trim()">检查表达</button>
            </form>

            <div v-if="taskResults[index]" class="task-result" :class="{ wrong: !taskResults[index].correct }">
              <strong>{{ taskResults[index].correct ? '通过' : '还差一点' }}</strong>
              <p>{{ taskResults[index].comment || (taskResults[index].correct ? '任务完成，进入下一步。' : `参考：${taskResults[index].answer}`) }}</p>
              <small v-if="step.translation">参考表达：{{ step.answer }}（{{ step.translation }}）</small>
            </div>
            <button v-else-if="step.type === 'apply'" type="button" class="task-reveal" @click="taskShown[index] = true">
              <Lightbulb :size="14" />{{ taskShown[index] ? course.task.keySentence : '实在不会？先看参考表达（仍可继续作答）' }}
            </button>
          </div>
        </div>

        <div v-if="taskPassed" class="task-complete">
          <Check :size="18" />
          <p>你已经在没有中文提示的情况下完成任务。这一步的结果会写入知识状态，决定后续复习强度。</p>
          <RouterLink to="/review" class="text-link">查看复习安排 <ArrowRight :size="14" /></RouterLink>
        </div>
        <p v-else class="task-note">任务只按关键词和礼貌用语判断，不做语义级评分；写错会进入错题本。</p>
      </section>

      <div v-if="allPassed" class="life-course-complete">
        <span><Check :size="28" /></span>
        <div><h2>这堂生活小课完成了！</h2><p>答对的词会按 1 / 3 / 7 天安排复习；仍待巩固的词会留在复习与错题里。</p></div>
        <RouterLink to="/review" class="button button-dark">查看复习计划 <ArrowRight :size="17" /></RouterLink>
      </div>

      <div class="life-course-bottom-actions">
        <button type="button" class="button button-ghost" @click="course = null"><RotateCcw :size="17" />再学一张图片</button>
        <RouterLink to="/progress" class="text-link">查看生词与错题 <ArrowRight :size="15" /></RouterLink>
      </div>
    </template>
  </div>
</template>
