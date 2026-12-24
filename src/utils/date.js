export function dateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(days, from = new Date()) {
  const date = new Date(from)
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return dateKey(date)
}

export function recentDays(count = 7) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (count - 1 - index))
    return dateKey(date)
  })
}

export function shortDay(key) {
  const [, month, day] = key.split('-')
  return `${Number(month)}/${Number(day)}`
}

export function friendlyDate(key) {
  if (!key) return '已完成'
  if (key === dateKey()) return '今天'
  if (key === addDays(1)) return '明天'
  const [, month, day] = key.split('-')
  return `${Number(month)}月${Number(day)}日`
}
