<script setup>
import { ref } from 'vue'
import { CalendarDays, Check, Download, Flame, Leaf, Share2, Target, X } from 'lucide-vue-next'
import FrogAvatar from './FrogAvatar.vue'
import { downloadReportImage } from '../utils/report'

const props = defineProps({
  learned: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  streak: { type: Number, required: true },
  daysLeft: { type: Number, required: true },
})
defineEmits(['close'])
const downloading = ref(false)
const downloaded = ref(false)
const error = ref('')
const today = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())

async function download() {
  downloading.value = true
  error.value = ''
  try {
    await downloadReportImage(props)
    downloaded.value = true
  } catch (err) {
    error.value = err.message || '图片生成失败，请重试。'
  } finally {
    downloading.value = false
  }
}
</script>

<template>
  <div class="report-backdrop" role="presentation" @click.self="$emit('close')">
    <section class="report-modal" role="dialog" aria-modal="true" aria-labelledby="report-title">
      <button type="button" class="report-close" aria-label="关闭学习报告" @click="$emit('close')"><X :size="21" /></button>
      <div class="report-modal-heading">
        <div><p class="eyebrow">SHARE YOUR PROGRESS</p><h2 id="report-title">今日学习报告</h2><p>生成一张绿色成长卡片，保存后就能分享给同学。</p></div>
        <Share2 :size="25" />
      </div>

      <div class="report-sheet">
        <div class="report-sheet-header">
          <span class="report-brand"><Leaf :size="18" /> 白纸英语</span>
          <span>{{ today }}</span>
          <h2>今天，我也在认真进步。</h2>
          <p>AI 零基础陪练 · 每日学习报告</p>
          <FrogAvatar class="report-frog" mood="happy" />
        </div>
        <div class="report-sheet-body">
          <span class="real-user-badge">真实用户学习记录</span>
          <div class="report-learned"><strong>{{ learned }}</strong><span>个</span><p>累计已学词数</p></div>
          <div class="report-stat-row">
            <div><Target :size="20" /><strong>{{ accuracy }}%</strong><span>累计正确率</span></div>
            <div><Flame :size="20" /><strong>{{ streak }} 天</strong><span>连续学习</span></div>
            <div><CalendarDays :size="20" /><strong>{{ daysLeft }} 天</strong><span>四级倒计时</span></div>
          </div>
          <blockquote>不怕起点低，只怕不开始。<small>小蛙陪你，每天学会一点英语。</small></blockquote>
        </div>
      </div>

      <p v-if="error" class="report-error">{{ error }}</p>
      <button type="button" class="button button-primary report-download" :disabled="downloading" @click="download">
        <Check v-if="downloaded" :size="19" /><Download v-else :size="19" />
        {{ downloading ? '正在生成图片…' : downloaded ? '已下载，再保存一张' : '下载 PNG 分享图' }}
      </button>
      <p class="report-download-note">图片仅在本机生成，不会上传学习数据。</p>
    </section>
  </div>
</template>

<style scoped>
.report-backdrop { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 24px; background: rgba(17,38,24,.48); backdrop-filter: blur(8px); }
.report-modal { position: relative; width: min(520px, 100%); max-height: calc(100vh - 40px); overflow-y: auto; padding: 25px; border-radius: 24px; background: #f8f9f4; box-shadow: 0 25px 80px rgba(15,45,26,.25); }
.report-close { position: absolute; z-index: 2; top: 17px; right: 17px; width: 35px; height: 35px; display: grid; place-items: center; border: 1px solid #e1e7de; border-radius: 10px; background: #fff; color: #77857a; cursor: pointer; }
.report-modal-heading { display: flex; justify-content: space-between; align-items: center; padding: 0 4px 19px; color: #40804d; }
.report-modal-heading h2 { margin: 0 0 5px; color: #1b2b21; font-size: 23px; }
.report-modal-heading p:last-child { margin: 0; color: #7c8a7f; font-size: 11px; }
.report-sheet { overflow: hidden; border: 1px solid #e0e8dc; border-radius: 21px; background: #fff; box-shadow: 0 10px 30px rgba(41,72,47,.08); }
.report-sheet-header { position: relative; min-height: 190px; padding: 23px; color: #fff; background: #1d5b38; }
.report-brand { display: flex; align-items: center; gap: 6px; color: #a7e8b6; font-size: 12px; font-weight: 700; }
.report-sheet-header > span:nth-child(2) { display: block; margin-top: 12px; color: #a9cbb3; font-size: 9px; }
.report-sheet-header h2 { max-width: 290px; margin: 23px 0 7px; font-size: 24px; line-height: 1.45; }
.report-sheet-header p { margin: 0; color: #c6dfcc; font-size: 10px; }
.report-frog { position: absolute; right: 7px; bottom: 2px; width: 130px; }
.report-sheet-body { padding: 20px 23px 23px; }
.report-learned { margin: 16px 0; }
.report-learned strong { color: #16883f; font-size: 57px; line-height: 1; letter-spacing: -.05em; }
.report-learned > span { margin-left: 7px; color: #6f8174; font-size: 14px; }
.report-learned p { margin: 5px 0 0; color: #6f8174; font-size: 11px; }
.report-stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.report-stat-row > div { display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 12px; color: #4a8b59; background: #f0f7ec; }
.report-stat-row strong { color: #254c31; font-size: 18px; }
.report-stat-row span { color: #839087; font-size: 9px; }
.report-sheet blockquote { margin: 18px 0 0; padding: 13px 0 0; border-top: 1px solid #edf1e9; color: #365c41; font-size: 12px; font-weight: 600; }
.report-sheet blockquote small { display: block; margin-top: 4px; color: #8c9990; font-size: 9px; font-weight: 400; }
.report-download { width: 100%; margin-top: 18px; }
.report-download-note { margin: 9px 0 0; color: #98a29a; font-size: 9px; text-align: center; }
.report-error { color: #a56a2d; font-size: 11px; }
@media (max-width: 600px) {
  .report-backdrop { padding: 12px; }
  .report-modal { padding: 18px; border-radius: 19px; }
  .report-sheet-header { min-height: 170px; padding: 19px; }
  .report-sheet-header h2 { max-width: 230px; font-size: 21px; }
  .report-frog { width: 108px; }
  .report-sheet-body { padding: 17px; }
  .report-stat-row { gap: 6px; }
  .report-stat-row > div { padding: 9px; }
  .report-stat-row strong { font-size: 16px; }
}
</style>
