<template>
  <div class="income-panel">
    <!-- 收入概览 -->
    <div class="card income-overview">
      <h3>💰 收入概览</h3>
      <div class="income-grid">
        <div class="income-item">
          <div class="income-label">本月收入</div>
          <div class="income-value">¥{{ formatMoney(monthlyIncome) }}</div>
        </div>
        <div class="income-item">
          <div class="income-label">总收入</div>
          <div class="income-value">¥{{ formatMoney(totalIncome) }}</div>
        </div>
        <div class="income-item">
          <div class="income-label">月均收入</div>
          <div class="income-value">¥{{ formatMoney(averageIncome) }}</div>
        </div>
      </div>
    </div>

    <!-- 收入目标进度 -->
    <IncomeGoalCard 
      :monthly-income="monthlyIncome" 
      :yearly-income="yearlyIncome"
      :monthly-goal="incomeGoals.monthly"
      :yearly-goal="incomeGoals.yearly"
      @update-goals="openGoalModal"
    />

    <!-- 收入统计报表 -->
    <IncomeStatsCard 
      :monthly-data="store.state.data.incomeData.monthly"
      :current-month="currentMonth"
      @view-detail="openStatsDetail"
    />

    <!-- 月度收入记录 -->
    <div class="card monthly-income">
      <div class="card-header">
        <h3>📊 月度收入记录</h3>
        <button class="btn btn-icon" @click="openCategoryManager" title="管理收入类别">
          ⚙️ 类别管理
        </button>
      </div>
      
      <div class="month-selector">
        <button class="month-nav" @click="changeMonth(-1)">◀</button>
        <select class="input" v-model="selectedMonth" @change="loadMonthData">
          <option v-for="month in months" :key="month" :value="month">
            {{ formatMonth(month) }}
          </option>
        </select>
        <button class="month-nav" @click="changeMonth(1)">▶</button>
      </div>

      <transition-group name="category-fade" tag="div" class="income-categories">
        <div v-for="category in incomeCategories" :key="category.id" class="category-input">
          <label>
            <span class="category-icon">{{ category.icon }}</span>
            {{ category.name }}
          </label>
          <input
            type="number"
            class="input"
            v-model.number="monthData[category.id]"
            placeholder="0"
            @focus="onInputFocus"
            @blur="onInputBlur"
          >
        </div>
      </transition-group>

      <div class="month-total">
        <span>本月总计:</span>
        <span class="total-value">¥{{ formatMoney(monthTotal) }}</span>
      </div>

      <div class="action-buttons">
        <button class="btn btn-primary" @click="saveMonthData">
          💾 保存本月数据
        </button>
        <button class="btn btn-secondary" @click="clearMonthData">
          🗑️ 清空数据
        </button>
        <button class="btn btn-secondary" @click="exportCSV">
          📊 导出CSV
        </button>
      </div>
    </div>

    <!-- 收入趋势图 -->
    <div class="card income-chart">
      <div class="card-header">
        <h3>📈 收入趋势</h3>
        <div class="chart-controls">
          <button 
            v-for="period in chartPeriods" 
            :key="period.value"
            :class="['btn btn-sm', chartPeriod === period.value ? 'btn-primary' : 'btn-secondary']"
            @click="changeChartPeriod(period.value)"
          >
            {{ period.label }}
          </button>
        </div>
      </div>
      <div class="chart-container">
        <canvas ref="incomeChart"></canvas>
      </div>
    </div>

    <!-- 收入预测 -->
    <IncomeForecast 
      :monthly-data="store.state.data.incomeData.monthly"
      :categories="incomeCategories"
    />

    <!-- 类别管理弹窗 -->
    <CategoryManagerModal
      v-if="showCategoryModal"
      :categories="incomeCategories"
      @close="closeCategoryManager"
      @save="saveCategories"
      @delete="deleteCategory"
    />

    <!-- 目标设置弹窗 -->
    <GoalSettingModal
      v-if="showGoalModal"
      :goals="incomeGoals"
      @close="closeGoalModal"
      @save="saveGoals"
    />

    <!-- 统计详情弹窗 -->
    <StatsDetailModal
      v-if="showStatsModal"
      :data="store.state.data.incomeData.monthly"
      :categories="incomeCategories"
      @close="showStatsModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useStore } from '../../store'
import { Chart } from 'chart.js/auto'
import IncomeGoalCard from './IncomeGoalCard.vue'
import IncomeStatsCard from './IncomeStatsCard.vue'
import IncomeForecast from './IncomeForecast.vue'
import CategoryManagerModal from './CategoryManagerModal.vue'
import GoalSettingModal from './GoalSettingModal.vue'
import StatsDetailModal from './StatsDetailModal.vue'

const store = useStore()
const incomeChart = ref(null)

// 当前月份
const currentMonth = new Date().toISOString().slice(0, 7)

// 收入目标
const incomeGoals = ref({
  monthly: 10000,
  yearly: 120000
})

// 从localStorage加载目标
const loadGoals = () => {
  const saved = localStorage.getItem('incomeGoals')
  if (saved) {
    incomeGoals.value = JSON.parse(saved)
  }
}

// 图表周期
const chartPeriod = ref(12)
const chartPeriods = [
  { label: '6个月', value: 6 },
  { label: '12个月', value: 12 },
  { label: '24个月', value: 24 },
]

const monthlyIncome = computed(() => {
  const data = store.state.data.incomeData.monthly[currentMonth]
  if (!data) return 0
  return Object.entries(data)
    .filter(([key]) => !key.startsWith('_'))
    .reduce((sum, [, value]) => sum + (value || 0), 0)
})

const yearlyIncome = computed(() => {
  const currentYear = currentMonth.slice(0, 4)
  return Object.entries(store.state.data.incomeData.monthly)
    .filter(([month]) => month.startsWith(currentYear))
    .reduce((sum, [, data]) => {
      const monthTotal = Object.entries(data)
        .filter(([key]) => !key.startsWith('_'))
        .reduce((mSum, [, value]) => mSum + (value || 0), 0)
      return sum + monthTotal
    }, 0)
})

const totalIncome = computed(() => store.state.data.incomeData.total)

const months = computed(() => {
  const allMonths = new Set(Object.keys(store.state.data.incomeData.monthly))
  allMonths.add(currentMonth)
  
  // 生成过去24个月的月份选项
  const now = new Date()
  for (let i = 0; i < 24; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    allMonths.add(d.toISOString().slice(0, 7))
  }
  
  return Array.from(allMonths).sort().reverse()
})

const selectedMonth = ref(months.value[0])

// 收入类别 - 从localStorage加载
const defaultCategories = [
  { id: 'dividend', name: '股息/红利', icon: '📈' },
  { id: 'bond', name: '债券/基金', icon: '💼' },
  { id: 'reit', name: '房产/REITs', icon: '🏠' },
  { id: 'digitalProduct', name: '数字产品', icon: '💻' },
  { id: 'content', name: '内容创作', icon: '📝' },
  { id: 'trading', name: '量化交易', icon: '⚡' },
  { id: 'ai', name: 'AI新兴', icon: '🤖' },
  { id: 'sharing', name: '共享经济', icon: '🚗' },
  { id: 'ip', name: '知识产权', icon: '💡' },
  { id: 'business', name: '商业系统', icon: '🏢' },
]

const incomeCategories = ref([...defaultCategories])

// 加载自定义类别
const loadCategories = () => {
  const saved = localStorage.getItem('incomeCategories')
  if (saved) {
    incomeCategories.value = JSON.parse(saved)
  }
}

const monthData = ref({})

// 初始化monthData结构
const initMonthData = () => {
  const data = {}
  incomeCategories.value.forEach(cat => {
    data[cat.id] = 0
  })
  return data
}

const monthTotal = computed(() => {
  return Object.entries(monthData.value)
    .filter(([key]) => !key.startsWith('_'))
    .reduce((sum, [, value]) => sum + (value || 0), 0)
})

const averageIncome = computed(() => {
  const months = Object.keys(store.state.data.incomeData.monthly).length
  if (months === 0) return 0
  return Math.round(totalIncome.value / months)
})

const formatMoney = (value) => {
  if (value >= 100000000) {
    return (value / 100000000).toFixed(2) + '亿'
  } else if (value >= 10000) {
    return (value / 10000).toFixed(2) + '万'
  } else {
    return value.toLocaleString()
  }
}

const formatMonth = (month) => {
  const [year, mon] = month.split('-')
  return `${year}年${parseInt(mon)}月`
}

const loadMonthData = () => {
  const data = store.state.data.incomeData.monthly[selectedMonth.value]
  if (data) {
    // 合并保存的数据和当前类别结构
    const merged = initMonthData()
    Object.entries(data).forEach(([key, value]) => {
      if (merged.hasOwnProperty(key)) {
        merged[key] = value
      }
    })
    monthData.value = merged
  } else {
    monthData.value = initMonthData()
  }
}

// 月份切换动画
const changeMonth = (delta) => {
  const currentIndex = months.value.indexOf(selectedMonth.value)
  const newIndex = currentIndex + delta
  if (newIndex >= 0 && newIndex < months.value.length) {
    selectedMonth.value = months.value[newIndex]
    loadMonthData()
  }
}

const saveMonthData = () => {
  store.saveMonthlyIncome(selectedMonth.value, { ...monthData.value })
  updateChart()
}

const clearMonthData = () => {
  Object.keys(monthData.value).forEach(key => {
    monthData.value[key] = 0
  })
  store.saveMonthlyIncome(selectedMonth.value, { ...monthData.value })
  updateChart()
}

// 导出CSV
const exportCSV = () => {
  const headers = ['月份', ...incomeCategories.value.map(c => c.name), '总计']
  const rows = []
  
  // 添加所有月份数据
  for (const month of months.value) {
    const data = store.state.data.incomeData.monthly[month] || {}
    const total = incomeCategories.value.reduce((sum, cat) => sum + (data[cat.id] || 0), 0)
    rows.push([
      month,
      ...incomeCategories.value.map(cat => data[cat.id] || 0),
      total
    ])
  }
  
  // 生成CSV
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `passive-income-${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  URL.revokeObjectURL(url)
  
  store.showToast('CSV导出成功!', 'success')
}

// 弹窗控制
const showCategoryModal = ref(false)
const showGoalModal = ref(false)
const showStatsModal = ref(false)

const openCategoryManager = () => {
  showCategoryModal.value = true
}

const closeCategoryManager = () => {
  showCategoryModal.value = false
}

const saveCategories = (newCategories) => {
  incomeCategories.value = newCategories
  localStorage.setItem('incomeCategories', JSON.stringify(newCategories))
  // 重新初始化monthData以包含新类别
  loadMonthData()
  updateChart()
  closeCategoryManager()
  store.showToast('类别已更新', 'success')
}

const deleteCategory = (categoryId) => {
  incomeCategories.value = incomeCategories.value.filter(c => c.id !== categoryId)
  localStorage.setItem('incomeCategories', JSON.stringify(incomeCategories.value))
  loadMonthData()
  updateChart()
}

const openGoalModal = () => {
  showGoalModal.value = true
}

const closeGoalModal = () => {
  showGoalModal.value = false
}

const saveGoals = (goals) => {
  incomeGoals.value = goals
  localStorage.setItem('incomeGoals', JSON.stringify(goals))
  closeGoalModal()
  store.showToast('目标已更新', 'success')
}

const openStatsDetail = () => {
  showStatsModal.value = true
}

const changeChartPeriod = (period) => {
  chartPeriod.value = period
  updateChart()
}

let chart = null

const updateChart = () => {
  if (!incomeChart.value) return

  const labels = months.value.slice(0, chartPeriod.value).reverse()
  const data = labels.map(month => {
    const monthData = store.state.data.incomeData.monthly[month]
    if (!monthData) return 0
    return Object.entries(monthData)
      .filter(([key]) => !key.startsWith('_'))
      .reduce((sum, [, value]) => sum + (value || 0), 0)
  })

  if (chart) {
    chart.data.labels = labels
    chart.data.datasets[0].data = data
    chart.update('active')
  } else {
    const ctx = incomeChart.value.getContext('2d')
    
    // 创建渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, 400)
    gradient.addColorStop(0, 'rgba(232, 184, 75, 0.3)')
    gradient.addColorStop(1, 'rgba(232, 184, 75, 0.0)')
    
    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: '月度收入',
          data,
          borderColor: '#e8b84b',
          backgroundColor: gradient,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#e8b84b',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 8,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#e8b84b',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            labels: {
              color: '#eaeaea',
            },
          },
          tooltip: {
            backgroundColor: 'rgba(30, 30, 30, 0.95)',
            titleColor: '#e8b84b',
            bodyColor: '#eaeaea',
            borderColor: 'rgba(232, 184, 75, 0.3)',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              title: (context) => {
                return formatMonth(context[0].label)
              },
              label: (context) => {
                return `收入: ¥${context.parsed.y.toLocaleString()}`
              },
              afterLabel: (context) => {
                // 计算环比
                const dataIndex = context.dataIndex
                if (dataIndex > 0) {
                  const current = context.parsed.y
                  const previous = context.dataset.data[dataIndex - 1]
                  if (previous > 0) {
                    const change = ((current - previous) / previous * 100).toFixed(1)
                    const symbol = change >= 0 ? '↑' : '↓'
                    return `环比: ${symbol} ${Math.abs(change)}%`
                  }
                }
                return ''
              }
            }
          },
        },
        scales: {
          x: {
            ticks: {
              color: '#aaa',
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
            },
          },
          y: {
            ticks: {
              color: '#aaa',
              callback: (value) => formatMoney(value),
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
            },
          },
        },
        animation: {
          duration: 800,
          easing: 'easeOutQuart',
        },
      },
    })
  }
}

// 输入框焦点效果
const onInputFocus = (e) => {
  e.target.parentElement.classList.add('focused')
}

const onInputBlur = (e) => {
  e.target.parentElement.classList.remove('focused')
}

onMounted(() => {
  loadCategories()
  loadGoals()
  loadMonthData()
  nextTick(() => {
    updateChart()
  })
})

watch(selectedMonth, loadMonthData)
</script>

<style scoped>
.income-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.income-overview {
  background: linear-gradient(135deg, rgba(78, 204, 163, 0.1), rgba(69, 123, 157, 0.05));
  border: 1px solid rgba(78, 204, 163, 0.2);
}

.income-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-md);
  margin-top: var(--space-md);
}

.income-item {
  text-align: center;
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
}

.income-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-bottom: var(--space-xs);
}

.income-value {
  font-size: var(--text-2xl);
  color: var(--gold);
  font-weight: bold;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
}

.card-header h3 {
  margin: 0;
}

.btn-icon {
  background: transparent;
  border: 1px solid rgba(232, 184, 75, 0.3);
  color: var(--gold);
  padding: var(--space-xs) var(--space-sm);
  font-size: var(--text-sm);
}

.btn-icon:hover {
  background: rgba(232, 184, 75, 0.1);
}

.month-selector {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.month-nav {
  background: rgba(232, 184, 75, 0.1);
  border: 1px solid rgba(232, 184, 75, 0.3);
  color: var(--gold);
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
}

.month-nav:hover {
  background: rgba(232, 184, 75, 0.2);
}

.month-nav:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.income-categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.category-input {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding: var(--space-sm);
  border-radius: var(--radius-md);
  transition: background 0.2s ease;
}

.category-input.focused {
  background: rgba(232, 184, 75, 0.05);
}

.category-input label {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.category-icon {
  font-size: var(--text-lg);
}

.month-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-lg);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-lg);
  font-size: var(--text-lg);
}

.total-value {
  color: var(--gold);
  font-weight: bold;
  font-size: var(--text-2xl);
}

.action-buttons {
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
}

.chart-container {
  height: 400px;
  position: relative;
}

.chart-controls {
  display: flex;
  gap: var(--space-xs);
}

.btn-sm {
  padding: var(--space-xs) var(--space-sm);
  font-size: var(--text-sm);
}

/* 类别切换动画 */
.category-fade-enter-active,
.category-fade-leave-active {
  transition: all 0.3s ease;
}

.category-fade-enter-from,
.category-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 768px) {
  .income-grid {
    grid-template-columns: 1fr;
  }

  .income-categories {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }

  .chart-container {
    height: 300px;
  }

  .card-header {
    flex-direction: column;
    gap: var(--space-sm);
    align-items: flex-start;
  }

  .chart-controls {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>
