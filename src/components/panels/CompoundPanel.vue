<template>
  <div class="compound-panel">
    <!-- 复利计算器卡片 -->
    <div class="card" style="background: linear-gradient(135deg, rgba(232,184,75,0.1), rgba(78,204,163,0.05)); border: 1px solid rgba(232,184,75,0.2);">
      <h3>🧮 复利计算器</h3>
      <p style="color: var(--text-muted); margin-bottom: 20px;">输入初始参数，计算复利增长收益</p>
      
      <div class="input-grid">
        <div class="input-group">
          <label>初始本金 (元)</label>
          <input 
            type="number" 
            v-model.number="principal" 
            @input="calculate"
            class="input"
            placeholder="例如: 10000"
          >
        </div>
        <div class="input-group">
          <label>年化收益率 (%)</label>
          <input 
            type="number" 
            v-model.number="rate" 
            @input="calculate"
            class="input"
            step="0.1"
            placeholder="例如: 10"
          >
        </div>
        <div class="input-group">
          <label>投资年限</label>
          <input 
            type="number" 
            v-model.number="years" 
            @input="calculate"
            class="input"
            placeholder="例如: 10"
          >
        </div>
        <div class="input-group">
          <label>月定投金额 (元)</label>
          <input 
            type="number" 
            v-model.number="monthly" 
            @input="calculate"
            class="input"
            placeholder="例如: 1000"
          >
        </div>
      </div>

      <button class="btn btn-primary" @click="calculate">计算收益</button>

      <!-- 计算结果 -->
      <div v-if="showResult" class="result-section">
        <div class="result-cards">
          <div class="result-card green">
            <div class="result-label">最终本息</div>
            <div class="result-value">¥{{ formatNumber(finalAmount) }}</div>
          </div>
          <div class="result-card gold">
            <div class="result-label">总收益</div>
            <div class="result-value">¥{{ formatNumber(totalProfit) }}</div>
          </div>
          <div class="result-card blue">
            <div class="result-label">总投入</div>
            <div class="result-value">¥{{ formatNumber(totalInvested) }}</div>
          </div>
          <div class="result-card purple">
            <div class="result-label">收益率</div>
            <div class="result-value">{{ returnRate.toFixed(1) }}%</div>
          </div>
        </div>
        
        <!-- 收益曲线图 -->
        <div class="chart-section">
          <h4>📈 收益曲线</h4>
          <div class="chart-container">
            <canvas ref="chartCanvas"></canvas>
          </div>
        </div>

        <!-- 年度明细 -->
        <div class="detail-section">
          <h4>📋 年度明细</h4>
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>年份</th>
                  <th>年初本金</th>
                  <th>年度收益</th>
                  <th>年末本息</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in yearlyData" :key="item.year">
                  <td>第{{ item.year }}年</td>
                  <td>¥{{ formatNumber(item.startBalance) }}</td>
                  <td class="profit">+¥{{ formatNumber(item.profit) }}</td>
                  <td class="total">¥{{ formatNumber(item.endBalance) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- 复利小知识 -->
    <div class="card">
      <h3>💡 复利小知识</h3>
      <div class="knowledge-content">
        <p>爱因斯坦曾说：「复利是世界上第八大奇迹」。</p>
        <p><strong class="gold">复利公式：</strong> F = P × (1 + r)^n</p>
        <p>其中：F = 未来价值，P = 本金，r = 年收益率，n = 投资年数</p>
        <p><strong class="green">72法则：</strong> 资金翻倍需要的年数 ≈ 72 ÷ 年收益率</p>
        <p>例如：年收益10%，约7.2年翻倍；年收益7.2%，约10年翻倍</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useStore } from '../../store'
import Chart from 'chart.js/auto'

const store = useStore()

// 输入参数
const principal = ref(10000)
const rate = ref(10)
const years = ref(10)
const monthly = ref(1000)

// 计算结果
const showResult = ref(false)
const finalAmount = ref(0)
const totalProfit = ref(0)
const totalInvested = ref(0)
const returnRate = ref(0)
const yearlyData = ref([])

// 图表
const chartCanvas = ref(null)
let chartInstance = null

const formatNumber = (num) => {
  return Math.round(num).toLocaleString()
}

const calculate = () => {
  const P = principal.value || 0
  const r = (rate.value || 0) / 100
  const n = years.value || 1
  const m = monthly.value || 0

  if (P <= 0 && m <= 0) {
    showResult.value = false
    return
  }

  const monthlyRate = r / 12
  const data = []
  let balance = P
  let invested = P

  for (let year = 1; year <= n; year++) {
    const startBalance = balance
    
    for (let month = 1; month <= 12; month++) {
      balance = (balance + m) * (1 + monthlyRate)
      invested += m
    }

    const profit = balance - startBalance - (m * 12)
    data.push({
      year,
      startBalance,
      profit,
      endBalance: balance
    })
  }

  finalAmount.value = balance
  totalProfit.value = balance - invested
  totalInvested.value = invested
  returnRate.value = invested > 0 ? ((balance - invested) / invested) * 100 : 0
  yearlyData.value = data
  showResult.value = true

  // 绘制图表
  nextTick(() => {
    drawChart(data, P, m)
  })
}

const drawChart = (data, initialPrincipal, monthlyInvestment) => {
  if (!chartCanvas.value) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  const labels = ['初始'] + data.map(d => `第${d.year}年`)
  const balanceData = [initialPrincipal] + data.map(d => d.endBalance)
  
  const investedData = [initialPrincipal]
  let totalInvestedCalc = initialPrincipal
  data.forEach(() => {
    totalInvestedCalc += monthlyInvestment * 12
    investedData.push(totalInvestedCalc)
  })

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: '总资产',
          data: balanceData,
          borderColor: '#4ecca3',
          backgroundColor: 'rgba(78,204,163,0.1)',
          fill: true,
          tension: 0.4
        },
        {
          label: '累计投入',
          data: investedData,
          borderColor: '#e8b84b',
          backgroundColor: 'rgba(232,184,75,0.05)',
          fill: true,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#aaa' }
        }
      },
      scales: {
        y: { 
          beginAtZero: true, 
          grid: { color: 'rgba(128,128,128,0.2)' }, 
          ticks: { 
            color: '#888',
            callback: v => '¥' + v.toLocaleString()
          } 
        },
        x: { 
          grid: { color: 'rgba(128,128,128,0.2)' }, 
          ticks: { color: '#888' } 
        }
      }
    }
  })
}

onMounted(() => {
  calculate()
})
</script>

<style scoped>
.compound-panel {
  max-width: 1000px;
  margin: 0 auto;
}

.input-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  color: var(--text-muted);
}

.result-section {
  margin-top: 24px;
}

.result-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.result-card {
  text-align: center;
  padding: 20px;
  border-radius: 12px;
}

.result-card.green {
  background: rgba(78,204,163,0.1);
  border: 1px solid rgba(78,204,163,0.3);
}

.result-card.gold {
  background: rgba(232,184,75,0.1);
  border: 1px solid rgba(232,184,75,0.3);
}

.result-card.blue {
  background: rgba(69,123,157,0.1);
  border: 1px solid rgba(69,123,157,0.3);
}

.result-card.purple {
  background: rgba(123,94,167,0.1);
  border: 1px solid rgba(123,94,167,0.3);
}

.result-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.result-value {
  font-size: 24px;
  font-weight: bold;
}

.result-card.green .result-value { color: var(--green); }
.result-card.gold .result-value { color: var(--gold); }
.result-card.blue .result-value { color: var(--blue); }
.result-card.purple .result-value { color: #7b5ea7; }

.chart-section, .detail-section {
  margin-top: 20px;
}

.chart-section h4, .detail-section h4 {
  margin-bottom: 12px;
}

.chart-container {
  height: 350px;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 12px;
  text-align: left;
}

th {
  border-bottom: 1px solid var(--border);
  color: var(--text-muted);
}

td {
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

td.profit {
  color: var(--green);
}

td.total {
  color: var(--gold);
}

.knowledge-content {
  line-height: 1.8;
  color: var(--text-muted);
}

.knowledge-content strong.gold {
  color: var(--gold);
}

.knowledge-content strong.green {
  color: var(--green);
}

.knowledge-content p {
  margin-bottom: 8px;
}
</style>
