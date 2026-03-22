<template>
  <div class="card income-stats">
    <div class="stats-header">
      <h3>📊 收入统计</h3>
      <button class="btn btn-sm btn-secondary" @click="$emit('view-detail')">
        查看详情
      </button>
    </div>

    <!-- 核心指标 -->
    <div class="stats-grid">
      <div class="stat-item">
        <div class="stat-label">月度环比</div>
        <div :class="['stat-value', momChange >= 0 ? 'positive' : 'negative']">
          <span class="trend-icon">{{ momChange >= 0 ? '↑' : '↓' }}</span>
          {{ Math.abs(momChange).toFixed(1) }}%
        </div>
        <div class="stat-desc">较上月</div>
      </div>

      <div class="stat-item">
        <div class="stat-label">年度同比</div>
        <div :class="['stat-value', yoyChange >= 0 ? 'positive' : 'negative']">
          <span class="trend-icon">{{ yoyChange >= 0 ? '↑' : '↓' }}</span>
          {{ Math.abs(yoyChange).toFixed(1) }}%
        </div>
        <div class="stat-desc">较去年同期</div>
      </div>

      <div class="stat-item">
        <div class="stat-label">收入波动</div>
        <div class="stat-value">{{ volatility.toFixed(1) }}%</div>
        <div class="stat-desc">近6个月</div>
      </div>

      <div class="stat-item">
        <div class="stat-label">最高月份</div>
        <div class="stat-value highlight">{{ formatMoney(maxMonth.value) }}</div>
        <div class="stat-desc">{{ maxMonth.month }}</div>
      </div>
    </div>

    <!-- 收入结构饼图 -->
    <div class="structure-section">
      <h4>收入结构占比</h4>
      <div class="chart-wrapper">
        <canvas ref="structureChart"></canvas>
      </div>
      <!-- 图例 -->
      <div class="structure-legend">
        <div 
          v-for="item in structureData.slice(0, 5)" 
          :key="item.category"
          class="legend-item"
        >
          <span class="legend-color" :style="{ background: item.color }"></span>
          <span class="legend-label">{{ item.category }}</span>
          <span class="legend-value">{{ item.percentage.toFixed(1) }}%</span>
        </div>
      </div>
    </div>

    <!-- 趋势摘要 -->
    <div class="trend-summary">
      <div class="summary-title">📈 趋势摘要</div>
      <p class="summary-text">{{ trendSummary }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Chart } from 'chart.js/auto'

const props = defineProps({
  monthlyData: {
    type: Object,
    default: () => ({})
  },
  currentMonth: {
    type: String,
    default: ''
  }
})

defineEmits(['view-detail'])

const structureChart = ref(null)
let chart = null

// 获取最近N个月的数据
const getRecentMonths = (n) => {
  const months = Object.keys(props.monthlyData).sort().reverse()
  return months.slice(0, n)
}

// 计算月度收入
const getMonthIncome = (month) => {
  const data = props.monthlyData[month]
  if (!data) return 0
  return Object.entries(data)
    .filter(([key]) => !key.startsWith('_'))
    .reduce((sum, [, value]) => sum + (value || 0), 0)
}

// 月度环比
const momChange = computed(() => {
  const recent = getRecentMonths(2)
  if (recent.length < 2) return 0
  const current = getMonthIncome(recent[0])
  const previous = getMonthIncome(recent[1])
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
})

// 年度同比
const yoyChange = computed(() => {
  if (!props.currentMonth) return 0
  const [year, month] = props.currentMonth.split('-')
  const current = getMonthIncome(props.currentMonth)
  const lastYearMonth = `${parseInt(year) - 1}-${month}`
  const lastYear = getMonthIncome(lastYearMonth)
  if (lastYear === 0) return current > 0 ? 100 : 0
  return ((current - lastYear) / lastYear) * 100
})

// 收入波动率（近6个月标准差/均值）
const volatility = computed(() => {
  const months = getRecentMonths(6)
  if (months.length < 3) return 0
  const values = months.map(getMonthIncome)
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  if (mean === 0) return 0
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)
  return (stdDev / mean) * 100
})

// 最高月份
const maxMonth = computed(() => {
  const months = Object.keys(props.monthlyData)
  if (months.length === 0) return { month: '-', value: 0 }
  
  let maxValue = 0
  let maxMonth = ''
  
  months.forEach(month => {
    const value = getMonthIncome(month)
    if (value > maxValue) {
      maxValue = value
      maxMonth = month
    }
  })
  
  return {
    month: maxMonth ? formatMonthLabel(maxMonth) : '-',
    value: maxValue
  }
})

// 收入结构数据
const structureData = computed(() => {
  const totals = {}
  
  Object.values(props.monthlyData).forEach(monthData => {
    Object.entries(monthData).forEach(([key, value]) => {
      if (!key.startsWith('_') && value > 0) {
        totals[key] = (totals[key] || 0) + value
      }
    })
  })
  
  const total = Object.values(totals).reduce((a, b) => a + b, 0)
  if (total === 0) return []
  
  const colors = [
    '#e8b84b', '#4ecca3', '#457b9d', '#e74c3c', 
    '#9b59b6', '#3498db', '#1abc9c', '#f39c12'
  ]
  
  return Object.entries(totals)
    .map(([category, value], index) => ({
      category: getCategoryName(category),
      value,
      percentage: (value / total) * 100,
      color: colors[index % colors.length]
    }))
    .sort((a, b) => b.value - a.value)
})

// 类别名称映射
const categoryNames = {
  dividend: '股息/红利',
  bond: '债券/基金',
  reit: '房产/REITs',
  digitalProduct: '数字产品',
  content: '内容创作',
  trading: '量化交易',
  ai: 'AI新兴',
  sharing: '共享经济',
  ip: '知识产权',
  business: '商业系统'
}

const getCategoryName = (id) => {
  return categoryNames[id] || id
}

// 趋势摘要
const trendSummary = computed(() => {
  const parts = []
  
  if (momChange.value > 10) {
    parts.push('本月收入较上月大幅增长，势头良好！')
  } else if (momChange.value < -10) {
    parts.push('本月收入有所下降，建议关注收入来源。')
  } else {
    parts.push('本月收入与上月基本持平。')
  }
  
  if (yoyChange.value > 20) {
    parts.push('较去年同期有显著提升，长期趋势向好。')
  } else if (yoyChange.value < -20) {
    parts.push('较去年同期有所下滑，需要调整策略。')
  }
  
  if (volatility.value > 50) {
    parts.push('收入波动较大，建议增加稳定收入来源。')
  } else if (volatility.value < 20) {
    parts.push('收入非常稳定，财务基础扎实。')
  }
  
  return parts.join('') || '继续记录收入数据，趋势分析将更加准确。'
})

const formatMoney = (value) => {
  if (value >= 10000) {
    return (value / 10000).toFixed(1) + '万'
  }
  return value.toLocaleString()
}

const formatMonthLabel = (month) => {
  const [year, mon] = month.split('-')
  return `${year}年${parseInt(mon)}月`
}

const updateChart = () => {
  if (!structureChart.value || structureData.value.length === 0) return
  
  const data = structureData.value.slice(0, 6)
  
  if (chart) {
    chart.data.labels = data.map(d => d.category)
    chart.data.datasets[0].data = data.map(d => d.value)
    chart.data.datasets[0].backgroundColor = data.map(d => d.color)
    chart.update()
  } else {
    const ctx = structureChart.value.getContext('2d')
    chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.category),
        datasets: [{
          data: data.map(d => d.value),
          backgroundColor: data.map(d => d.color),
          borderWidth: 0,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(30, 30, 30, 0.95)',
            titleColor: '#e8b84b',
            bodyColor: '#eaeaea',
            borderColor: 'rgba(232, 184, 75, 0.3)',
            borderWidth: 1,
            callbacks: {
              label: (context) => {
                const item = data[context.dataIndex]
                return `${item.category}: ¥${item.value.toLocaleString()} (${item.percentage.toFixed(1)}%)`
              }
            }
          }
        },
        animation: {
          animateRotate: true,
          duration: 1000
        }
      }
    })
  }
}

onMounted(() => {
  updateChart()
})

watch(() => props.monthlyData, () => {
  updateChart()
}, { deep: true })
</script>

<style scoped>
.income-stats {
  background: linear-gradient(135deg, rgba(69, 123, 157, 0.08), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(69, 123, 157, 0.2);
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.stats-header h3 {
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.stat-item {
  text-align: center;
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
}

.stat-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-bottom: var(--space-xs);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
}

.stat-value.positive {
  color: #4ecca3;
}

.stat-value.negative {
  color: #e74c3c;
}

.stat-value.highlight {
  color: var(--gold);
}

.trend-icon {
  font-size: var(--text-lg);
}

.stat-desc {
  color: var(--text-secondary);
  font-size: var(--text-xs);
  margin-top: var(--space-xs);
}

.structure-section {
  margin-top: var(--space-lg);
  padding-top: var(--space-lg);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.structure-section h4 {
  margin: 0 0 var(--space-md) 0;
  color: var(--text-primary);
  font-size: var(--text-base);
}

.chart-wrapper {
  height: 200px;
  position: relative;
}

.structure-legend {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--space-sm);
  margin-top: var(--space-md);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--text-sm);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  flex-shrink: 0;
}

.legend-label {
  color: var(--text-secondary);
  flex: 1;
}

.legend-value {
  color: var(--text-primary);
  font-weight: 500;
}

.trend-summary {
  margin-top: var(--space-lg);
  padding: var(--space-md);
  background: rgba(232, 184, 75, 0.05);
  border-radius: var(--radius-lg);
  border-left: 3px solid var(--gold);
}

.summary-title {
  font-weight: bold;
  color: var(--gold);
  margin-bottom: var(--space-xs);
}

.summary-text {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  line-height: 1.6;
  margin: 0;
}

.btn-sm {
  padding: var(--space-xs) var(--space-sm);
  font-size: var(--text-sm);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-header {
    flex-direction: column;
    gap: var(--space-sm);
    align-items: flex-start;
  }
  
  .structure-legend {
    grid-template-columns: 1fr;
  }
}
</style>
