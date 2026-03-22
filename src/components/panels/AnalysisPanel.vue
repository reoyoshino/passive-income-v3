<template>
  <div class="analysis-panel">
    <!-- 财务分析概览 -->
    <div class="card analysis-overview">
      <h3>📊 财务健康分析</h3>
      <div class="analysis-grid">
        <div class="analysis-item">
          <div class="analysis-icon">💰</div>
          <div class="analysis-content">
            <div class="analysis-label">当前净资产</div>
            <div class="analysis-value">¥{{ formatMoney(netWorth.total) }}</div>
          </div>
        </div>
        <div class="analysis-item">
          <div class="analysis-icon">🎯</div>
          <div class="analysis-content">
            <div class="analysis-label">财务自由本金</div>
            <div class="analysis-value">¥{{ formatMoney(netWorth.requiredCapital) }}</div>
          </div>
        </div>
        <div class="analysis-item">
          <div class="analysis-icon">📈</div>
          <div class="analysis-content">
            <div class="analysis-label">自由进度</div>
            <div class="analysis-value">{{ netWorth.progress }}%</div>
          </div>
        </div>
        <div class="analysis-item">
          <div class="analysis-icon">⏰</div>
          <div class="analysis-content">
            <div class="analysis-label">预计达成年数</div>
            <div class="analysis-value">{{ netWorth.yearsToFreedom }}年</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 收入结构分析 -->
    <div class="card income-structure">
      <h3>💵 收入结构分析</h3>
      <div class="structure-chart">
        <canvas ref="structureChart"></canvas>
      </div>
      <div class="structure-legend">
        <div v-for="item in incomeStructure" :key="item.name" class="legend-item">
          <span class="legend-color" :style="{ background: item.color }"></span>
          <span class="legend-name">{{ item.name }}</span>
          <span class="legend-value">{{ item.percentage }}%</span>
        </div>
      </div>
    </div>

    <!-- 资产配置建议 -->
    <div class="card asset-allocation">
      <h3>🏦 资产配置建议</h3>
      <div class="allocation-chart">
        <canvas ref="allocationChart"></canvas>
      </div>
      <div class="allocation-advice">
        <div class="advice-item">
          <span class="advice-label">建议配置：</span>
          <span class="advice-value">{{ allocationAdvice }}</span>
        </div>
      </div>
    </div>

    <!-- 风险评估 -->
    <div class="card risk-assessment">
      <h3>⚠️ 风险评估</h3>
      <div class="risk-grid">
        <div class="risk-item">
          <div class="risk-header">
            <span>应急资金充足度</span>
            <span class="risk-score" :class="riskLevel(emergencyFundScore)">
              {{ emergencyFundScore }}分
            </span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: emergencyFundScore + '%' }"></div>
          </div>
        </div>
        <div class="risk-item">
          <div class="risk-header">
            <span>投资分散度</span>
            <span class="risk-score" :class="riskLevel(diversificationScore)">
              {{ diversificationScore }}分
            </span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: diversificationScore + '%' }"></div>
          </div>
        </div>
        <div class="risk-item">
          <div class="risk-header">
            <span>负债健康度</span>
            <span class="risk-score" :class="riskLevel(debtHealthScore)">
              {{ debtHealthScore }}分
            </span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: debtHealthScore + '%' }"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 收益预测 -->
    <div class="card projection">
      <h3>🔮 收益预测</h3>
      <div class="projection-controls">
        <div class="input-group">
          <label>预期年化收益率 (%)</label>
          <input type="number" class="input" v-model.number="expectedReturn" @change="calculateProjection">
        </div>
        <div class="input-group">
          <label>投资年限</label>
          <input type="number" class="input" v-model.number="projectionYears" @change="calculateProjection">
        </div>
      </div>
      <div class="projection-chart">
        <canvas ref="projectionChart"></canvas>
      </div>
      <div class="projection-summary">
        <div class="summary-item">
          <span>当前本金</span>
          <span>¥{{ formatMoney(netWorth.total) }}</span>
        </div>
        <div class="summary-item highlight">
          <span>{{ projectionYears }}年后预计</span>
          <span>¥{{ formatMoney(projectedAmount) }}</span>
        </div>
        <div class="summary-item">
          <span>预期收益</span>
          <span class="text-green">+¥{{ formatMoney(projectedAmount - netWorth.total) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useStore } from '../../store'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const store = useStore()

// Refs
const structureChart = ref(null)
const allocationChart = ref(null)
const projectionChart = ref(null)

// 净资产数据
const netWorth = computed(() => {
  const data = store.state.data.netWorth
  const total = (data.stocks || 0) + (data.realEstate || 0) + (data.cash || 0) - (data.debt || 0)
  const targetMonthly = data.targetIncome * 10000 / 12
  const requiredCapital = targetMonthly * 100 / (data.expectedReturn || 8)
  const progress = requiredCapital > 0 ? Math.min(100, Math.round((total * 10000 / requiredCapital) * 100)) : 0
  
  let yearsToFreedom = 0
  if (progress < 100 && total > 0 && data.expectedReturn > 0) {
    const annualReturn = data.expectedReturn / 100
    yearsToFreedom = Math.ceil(Math.log(requiredCapital / (total * 10000)) / Math.log(1 + annualReturn))
  }
  
  return {
    total: total * 10000,
    requiredCapital,
    progress,
    yearsToFreedom: yearsToFreedom > 0 ? yearsToFreedom : 0
  }
})

// 收入结构
const incomeStructure = ref([
  { name: '股息红利', value: 30, color: '#e8b84b' },
  { name: '债券基金', value: 20, color: '#4ecca3' },
  { name: '房产/REITs', value: 25, color: '#457b9d' },
  { name: '数字产品', value: 15, color: '#7b5ea7' },
  { name: '其他', value: 10, color: '#6b6b80' }
])

// 风险评分
const emergencyFundScore = ref(75)
const diversificationScore = ref(60)
const debtHealthScore = ref(80)

// 收益预测
const expectedReturn = ref(8)
const projectionYears = ref(10)
const projectedAmount = ref(0)

// 资产配置建议
const allocationAdvice = computed(() => {
  return '建议：股票40% + 债券30% + 现金15% + 另类投资15%'
})

const formatMoney = (value) => {
  if (!value || isNaN(value)) return '0'
  if (value >= 100000000) return (value / 100000000).toFixed(2) + '亿'
  if (value >= 10000) return (value / 10000).toFixed(2) + '万'
  return Math.round(value).toLocaleString()
}

const riskLevel = (score) => {
  if (score >= 80) return 'high'
  if (score >= 60) return 'medium'
  return 'low'
}

const calculateProjection = () => {
  const principal = netWorth.value.total
  const r = expectedReturn.value / 100
  const n = projectionYears.value
  projectedAmount.value = principal * Math.pow(1 + r, n)
}

const drawStructureChart = () => {
  if (!structureChart.value) return
  
  new Chart(structureChart.value, {
    type: 'doughnut',
    data: {
      labels: incomeStructure.value.map(i => i.name),
      datasets: [{
        data: incomeStructure.value.map(i => i.value),
        backgroundColor: incomeStructure.value.map(i => i.color),
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      cutout: '60%'
    }
  })
}

const drawAllocationChart = () => {
  if (!allocationChart.value) return
  
  new Chart(allocationChart.value, {
    type: 'pie',
    data: {
      labels: ['股票', '债券', '现金', '另类'],
      datasets: [{
        data: [40, 30, 15, 15],
        backgroundColor: ['#e8b84b', '#4ecca3', '#457b9d', '#7b5ea7'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      }
    }
  })
}

const drawProjectionChart = () => {
  if (!projectionChart.value) return
  
  const labels = []
  const data = []
  const principal = netWorth.value.total
  const r = expectedReturn.value / 100
  
  for (let i = 0; i <= projectionYears.value; i++) {
    labels.push(`第${i}年`)
    data.push(principal * Math.pow(1 + r, i))
  }
  
  new Chart(projectionChart.value, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: '预计资产',
        data,
        borderColor: '#4ecca3',
        backgroundColor: 'rgba(78, 204, 163, 0.1)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: (value) => '¥' + formatMoney(value)
          }
        }
      }
    }
  })
}

onMounted(() => {
  calculateProjection()
  nextTick(() => {
    drawStructureChart()
    drawAllocationChart()
    drawProjectionChart()
  })
})
</script>

<style scoped>
.analysis-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.analysis-overview {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(232, 184, 75, 0.2);
}

.analysis-overview h3 {
  color: var(--gold);
  margin-bottom: var(--space-lg);
}

.analysis-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-md);
}

.analysis-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
}

.analysis-icon {
  font-size: var(--text-2xl);
}

.analysis-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.analysis-value {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--gold);
}

.structure-chart,
.allocation-chart,
.projection-chart {
  height: 250px;
  margin-bottom: var(--space-md);
}

.structure-legend,
.allocation-legend {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--space-sm);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--text-sm);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-value {
  margin-left: auto;
  color: var(--text-secondary);
}

.allocation-advice {
  margin-top: var(--space-md);
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
}

.advice-label {
  color: var(--text-secondary);
}

.advice-value {
  color: var(--gold);
  font-weight: var(--font-medium);
}

.risk-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.risk-item {
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
}

.risk-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-sm);
  font-size: var(--text-sm);
}

.risk-score {
  font-weight: var(--font-bold);
}

.risk-score.high { color: var(--green); }
.risk-score.medium { color: var(--orange); }
.risk-score.low { color: var(--red); }

.projection-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.projection-summary {
  margin-top: var(--space-lg);
  padding: var(--space-lg);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: var(--space-sm) 0;
  border-bottom: 1px solid var(--border);
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-item.highlight {
  font-size: var(--text-lg);
  color: var(--gold);
  font-weight: var(--font-bold);
}

@media (max-width: 768px) {
  .analysis-grid {
    grid-template-columns: 1fr;
  }
}
</style>
