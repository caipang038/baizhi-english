import { shortDay } from './date'

export function createGrowthOption(growth) {
  return {
    animationDuration: 750,
    grid: { left: 12, right: 18, top: 42, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['每日新学', '当日正确率'], top: 0, right: 0, itemWidth: 10, itemHeight: 10, textStyle: { color: '#708074' } },
    xAxis: {
      type: 'category',
      data: growth.map((item, index) => index === 0 ? `第1天 ${shortDay(item.day)}` : shortDay(item.day)),
      axisLine: { lineStyle: { color: '#e8ede7' } },
      axisTick: { show: false },
      axisLabel: { color: '#809085', fontSize: 10 },
    },
    yAxis: [
      {
        type: 'value', name: '词', min: 0, max: 12, minInterval: 2,
        splitLine: { lineStyle: { color: '#eef2eb', type: 'dashed' } },
        axisLabel: { color: '#809085' }, nameTextStyle: { color: '#94a097' },
      },
      {
        type: 'value', name: '%', min: 0, max: 100, position: 'right',
        splitLine: { show: false }, axisLabel: { color: '#809085' }, nameTextStyle: { color: '#94a097' },
      },
    ],
    series: [
      {
        name: '每日新学', type: 'bar', data: growth.map((item) => item.newWords), barWidth: 20,
        itemStyle: { color: '#bfe8c9', borderRadius: [6, 6, 0, 0] },
        label: { show: true, position: 'top', color: '#478355', fontSize: 10 },
      },
      {
        name: '当日正确率', type: 'line', yAxisIndex: 1, smooth: true,
        data: growth.map((item) => item.accuracy), symbol: 'circle', symbolSize: 8,
        lineStyle: { color: '#16a34a', width: 3 },
        itemStyle: { color: '#fff', borderColor: '#16a34a', borderWidth: 3 },
      },
    ],
  }
}
