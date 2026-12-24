import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('./views/DashboardView.vue'), meta: { title: '学习驾驶舱' } },
  { path: '/diagnostic', name: 'diagnostic', component: () => import('./views/DiagnosticView.vue'), meta: { title: '零基础入学诊断' } },
  { path: '/life-course', name: 'life-course', component: () => import('./views/LifeCourseView.vue'), meta: { title: '生活即教材 · 随手学' } },
  { path: '/phonetics', name: 'phonetics', component: () => import('./views/PhoneticsView.vue'), meta: { title: '零基础音标专项' } },
  { path: '/sound-training', name: 'sound-training', component: () => import('./views/SoundTrainingView.vue'), meta: { title: 'AI 相似音专项训练' } },
  { path: '/pronunciation', name: 'pronunciation', component: () => import('./views/PronunciationView.vue'), meta: { title: 'AI 带读纠音' } },
  { path: '/practice', name: 'practice', component: () => import('./views/PracticeView.vue'), meta: { title: 'AI 动态出题' } },
  { path: '/dialogue', name: 'dialogue', component: () => import('./views/DialogueView.vue'), meta: { title: 'AI 情景对话' } },
  { path: '/review', name: 'review', component: () => import('./views/ReviewView.vue'), meta: { title: '间隔复习' } },
  { path: '/progress', name: 'progress', component: () => import('./views/MistakesProgressView.vue'), meta: { title: '错题与进度' } },
  { path: '/settings', name: 'settings', component: () => import('./views/SettingsView.vue'), meta: { title: 'AI 设置' } },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  document.title = `${to.meta.title} · 白纸英语`
})

export default router
