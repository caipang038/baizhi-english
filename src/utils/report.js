import { dateKey } from './date'

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

function fillRounded(ctx, x, y, width, height, radius, color) {
  roundedRect(ctx, x, y, width, height, radius)
  ctx.fillStyle = color
  ctx.fill()
}

function drawFrog(ctx, x, y) {
  ctx.fillStyle = '#52d273'
  ctx.beginPath()
  ctx.arc(x - 48, y - 45, 34, 0, Math.PI * 2)
  ctx.arc(x + 48, y - 45, 34, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x, y, 88, 75, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(x - 47, y - 48, 21, 0, Math.PI * 2)
  ctx.arc(x + 47, y - 48, 21, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#203c2a'
  ctx.beginPath()
  ctx.arc(x - 43, y - 44, 9, 0, Math.PI * 2)
  ctx.arc(x + 43, y - 44, 9, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#285438'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x - 24, y + 16)
  ctx.quadraticCurveTo(x, y + 38, x + 24, y + 16)
  ctx.stroke()
  ctx.fillStyle = '#214d35'
  ctx.beginPath()
  ctx.moveTo(x - 62, y - 88)
  ctx.lineTo(x, y - 120)
  ctx.lineTo(x + 68, y - 88)
  ctx.lineTo(x, y - 61)
  ctx.closePath()
  ctx.fill()
}

export async function downloadReportImage({ learned, accuracy, streak, daysLeft }) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  const font = '"Microsoft YaHei", "PingFang SC", sans-serif'
  ctx.fillStyle = '#f5f7ef'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  fillRounded(ctx, 50, 50, 980, 330, 42, '#1d5b38')
  ctx.fillStyle = '#9de7af'
  ctx.font = `700 27px ${font}`
  ctx.fillText('白纸英语 · AI 零基础陪练', 105, 117)
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 60px ${font}`
  ctx.fillText('今日学习报告', 105, 205)
  ctx.fillStyle = '#d6eedc'
  ctx.font = `400 25px ${font}`
  ctx.fillText('把英语空白，写成每一天的进步。', 105, 258)
  ctx.fillStyle = '#a9cbb3'
  ctx.font = `400 22px ${font}`
  ctx.fillText(new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date()), 105, 315)
  drawFrog(ctx, 850, 227)

  fillRounded(ctx, 105, 405, 280, 46, 23, '#e2f3df')
  ctx.fillStyle = '#347c47'
  ctx.font = `700 20px ${font}`
  ctx.fillText('真实用户学习记录', 135, 436)

  fillRounded(ctx, 50, 485, 980, 650, 38, '#ffffff')
  ctx.fillStyle = '#1b3524'
  ctx.font = `700 37px ${font}`
  ctx.fillText('今天，我也在认真进步', 105, 560)
  ctx.fillStyle = '#77897c'
  ctx.font = `400 23px ${font}`
  ctx.fillText('从第 1 天的 5 个词，到现在每天坚持学习。', 105, 610)

  ctx.fillStyle = '#16883f'
  ctx.font = `800 104px ${font}`
  ctx.fillText(String(learned), 105, 752)
  const learnedWidth = ctx.measureText(String(learned)).width
  ctx.fillStyle = '#6e8073'
  ctx.font = `500 25px ${font}`
  ctx.fillText('个 · 累计已学词数', 115 + learnedWidth, 742)

  const stats = [
    { label: '累计正确率', value: `${accuracy}%`, note: '每次练习都有回响' },
    { label: '连续学习', value: `${streak} 天`, note: '保持自己的节奏' },
    { label: '四级倒计时', value: `${daysLeft} 天`, note: '目标 2027 年 6 月' },
  ]
  stats.forEach((stat, index) => {
    const x = 100 + index * 310
    fillRounded(ctx, x, 805, 280, 225, 24, index === 0 ? '#eaf8ec' : '#f4f7ef')
    ctx.fillStyle = '#738376'
    ctx.font = `500 21px ${font}`
    ctx.fillText(stat.label, x + 25, 850)
    ctx.fillStyle = '#1c452b'
    ctx.font = `800 46px ${font}`
    ctx.fillText(stat.value, x + 25, 922)
    ctx.fillStyle = '#8a998d'
    ctx.font = `400 17px ${font}`
    ctx.fillText(stat.note, x + 25, 977)
  })

  ctx.fillStyle = '#2b5a39'
  ctx.font = `600 28px ${font}`
  ctx.fillText('“不怕起点低，只怕不开始。”', 65, 1210)
  ctx.fillStyle = '#829085'
  ctx.font = `400 20px ${font}`
  ctx.fillText('由小蛙陪你保存的今日成长印记', 65, 1260)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#22a34e'
  ctx.font = `700 22px ${font}`
  ctx.fillText('BAIZHI ENGLISH', 1015, 1260)

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('图片生成失败，请重试。')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `白纸英语-今日学习报告-${dateKey()}.png`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
