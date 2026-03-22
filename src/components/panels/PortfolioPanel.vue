<template>
  <div class="portfolio-panel">
    <!-- 投资组合概览 -->
    <div class="card portfolio-overview">
      <h3>💼 投资组合概览</h3>
      <div class="overview-stats">
        <div class="stat-item">
          <div class="stat-label">总市值</div>
          <div class="stat-value">¥{{ formatMoney(totalValue) }}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">总成本</div>
          <div class="stat-value">¥{{ formatMoney(totalCost) }}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">总收益</div>
          <div class="stat-value" :class="totalProfit >= 0 ? 'profit' : 'loss'">
            {{ totalProfit >= 0 ? '+' : '' }}¥{{ formatMoney(totalProfit) }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-label">收益率</div>
          <div class="stat-value" :class="totalProfitRate >= 0 ? 'profit' : 'loss'">
            {{ totalProfitRate >= 0 ? '+' : '' }}{{ totalProfitRate.toFixed(2) }}%
          </div>
        </div>
      </div>
    </div>

    <!-- 持仓列表 -->
    <div class="card positions-card">
      <div class="card-header">
        <h3>📊 当前持仓</h3>
        <button class="btn btn-primary btn-sm" @click="showAddPosition = true">
          ➕ 添加持仓
        </button>
      </div>

      <div v-if="positions.length === 0" class="empty-state">
        <span class="empty-icon">📊</span>
        <p>暂无持仓记录，开始你的投资之旅吧！</p>
        <button class="btn btn-primary" @click="showAddPosition = true">
          添加第一笔持仓
        </button>
      </div>

      <div v-else class="positions-table">
        <table class="table">
          <thead>
            <tr>
              <th>股票</th>
              <th>持仓</th>
              <th>成本价</th>
              <th>当前价</th>
              <th>盈亏</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="position in positions" :key="position.code">
              <td>
                <div class="stock-info">
                  <div class="stock-name">{{ position.name }}</div>
                  <div class="stock-code">{{ position.code }}</div>
                </div>
              </td>
              <td>{{ position.shares }}股</td>
              <td>¥{{ position.costPrice.toFixed(2) }}</td>
              <td>¥{{ (position.costPrice * (1 + position.profitRate / 100)).toFixed(2) }}</td>
              <td :class="position.profit >= 0 ? 'profit' : 'loss'">
                <div>{{ position.profit >= 0 ? '+' : '' }}¥{{ formatMoney(position.profit) }}</div>
                <div class="profit-rate">
                  ({{ position.profitRate >= 0 ? '+' : '' }}{{ position.profitRate.toFixed(2) }}%)
                </div>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="btn btn-sm btn-secondary" @click="editPosition(position)">
                    编辑
                  </button>
                  <button class="btn btn-sm btn-danger" @click="deletePosition(position)">
                    删除
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 资产配置 -->
    <div class="card allocation-card">
      <h3>🥧 资产配置</h3>
      <div class="allocation-chart">
        <canvas ref="allocationChart"></canvas>
      </div>
      <div class="allocation-details">
        <div v-for="item in allocationData" :key="item.name" class="allocation-item">
          <span class="allocation-color" :style="{ background: item.color }"></span>
          <span class="allocation-name">{{ item.name }}</span>
          <span class="allocation-value">{{ item.percentage }}%</span>
          <span class="allocation-amount">¥{{ formatMoney(item.value) }}</span>
        </div>
      </div>
    </div>

    <!-- 交易记录 -->
    <div class="card transactions-card">
      <div class="card-header">
        <h3>📜 交易记录</h3>
      </div>
      <div v-if="transactions.length === 0" class="empty-state small">
        <p>暂无交易记录</p>
      </div>
      <div v-else class="transactions-list">
        <div v-for="tx in transactions" :key="tx.id" class="transaction-item">
          <div class="tx-icon" :class="tx.type">
            {{ tx.type === 'buy' ? '买' : '卖' }}
          </div>
          <div class="tx-info">
            <div class="tx-stock">{{ tx.name }} ({{ tx.code }})</div>
            <div class="tx-detail">
              {{ tx.type === 'buy' ? '买入' : '卖出' }} {{ tx.shares }}股 @ ¥{{ tx.price }}
            </div>
          </div>
          <div class="tx-amount" :class="tx.type === 'buy' ? 'loss' : 'profit'">
            {{ tx.type === 'buy' ? '-' : '+' }}¥{{ formatMoney(tx.shares * tx.price) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑持仓弹窗 -->
    <div v-if="showAddPosition" class="modal-overlay" @click.self="showAddPosition = false">
      <div class="modal-box">
        <h3>{{ editingPosition ? '编辑持仓' : '添加持仓' }}</h3>
        <div class="form-group">
          <label>股票代码</label>
          <input 
            type="text" 
            class="input" 
            v-model="positionForm.code"
            placeholder="如: 600519"
          >
        </div>
        <div class="form-group">
          <label>股票名称</label>
          <input 
            type="text" 
            class="input" 
            v-model="positionForm.name"
            placeholder="如: 贵州茅台"
          >
        </div>
        <div class="form-group">
          <label>持仓数量(股)</label>
          <input 
            type="number" 
            class="input" 
            v-model.number="positionForm.shares"
            placeholder="100"
          >
        </div>
        <div class="form-group">
          <label>成本价(元)</label>
          <input 
            type="number" 
            class="input" 
            v-model.number="positionForm.costPrice"
            placeholder="100.00"
            step="0.01"
          >
        </div>
        <div class="form-actions">
          <button class="btn btn-secondary" @click="showAddPosition = false">
            取消
          </button>
          <button class="btn btn-primary" @click="savePosition">
            保存
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useStore } from '../../store'
import { Chart } from 'chart.js/auto'

const store = useStore()

// Refs
const allocationChart = ref(null)
const showAddPosition = ref(false)
const editingPosition = ref(null)

// 表单数据
const positionForm = ref({
  code: '',
  name: '',
  shares: 0,
  costPrice: 0
})

// 持仓数据
const positions = computed(() => store.state.data.stocks.portfolio || [])

// 交易记录
const transactions = ref([])

// 计算属性
const totalValue = computed(() => {
  return positions.value.reduce((sum, p) => {
    const currentPrice = p.costPrice * (1 + p.profitRate / 100)
    return sum + (p.shares * currentPrice)
  }, 0)
})

const totalCost = computed(() => {
  return positions.value.reduce((sum, p) => sum + (p.shares * p.costPrice), 0)
})

const totalProfit = computed(() => totalValue.value - totalCost.value)

const totalProfitRate = computed(() => {
  if (totalCost.value === 0) return 0
  return (totalProfit.value / totalCost.value) * 100
})

const allocationData = computed(() => {
  if (totalValue.value === 0) return []
  
  // 简化：按持仓数量占比分配
  return [
    { name: '股票', percentage: 60, value: totalValue.value * 0.6, color: '#e8b84b' },
    { name: '基金', percentage: 25, value: totalValue.value * 0.25, color: '#4ecca3' },
    { name: '债券', percentage: 10, value: totalValue.value * 0.1, color: '#457b9d' },
    { name: '现金', percentage: 5, value: totalValue.value * 0.05, color: '#7b5ea7' }
  ]
})

const formatMoney = (value) => {
  if (!value || isNaN(value)) return '0'
  if (value >= 100000000) return (value / 100000000).toFixed(2) + '亿'
  if (value >= 10000) return (value / 10000).toFixed(2) + '万'
  return Math.round(value).toLocaleString()
}

const drawAllocationChart = () => {
  if (!allocationChart.value || allocationData.value.length === 0) return
  
  new Chart(allocationChart.value, {
    type: 'doughnut',
    data: {
      labels: allocationData.value.map(i => i.name),
      datasets: [{
        data: allocationData.value.map(i => i.percentage),
        backgroundColor: allocationData.value.map(i => i.color),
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

const savePosition = () => {
  if (!positionForm.value.code || !positionForm.value.name) {
    store.showToast('请填写股票代码和名称', 'warning')
    return
  }
  
  const newPosition = {
    code: positionForm.value.code,
    name: positionForm.value.name,
    shares: positionForm.value.shares,
    costPrice: positionForm.value.costPrice,
    currentPrice: positionForm.value.costPrice,
    profit: 0,
    profitRate: 0,
    addTime: Date.now()
  }
  
  if (editingPosition.value) {
    // 编辑
    const index = positions.value.findIndex(p => p.code === editingPosition.value.code)
    if (index !== -1) {
      store.state.data.stocks.portfolio[index] = newPosition
    }
    store.showToast('持仓已更新', 'success')
  } else {
    // 新增
    store.state.data.stocks.portfolio.push(newPosition)
    store.showToast('持仓已添加', 'success')
  }
  
  // 添加交易记录
  transactions.value.unshift({
    id: Date.now(),
    type: 'buy',
    ...newPosition
  })
  
  // 重置表单
  positionForm.value = { code: '', name: '', shares: 0, costPrice: 0 }
  showAddPosition.value = false
  editingPosition.value = null
  
  nextTick(drawAllocationChart)
}

const editPosition = (position) => {
  editingPosition.value = position
  positionForm.value = { ...position }
  showAddPosition.value = true
}

const deletePosition = (position) => {
  if (confirm(`确定要删除 ${position.name} 的持仓吗？`)) {
    store.state.data.stocks.portfolio = store.state.data.stocks.portfolio.filter(
      p => p.code !== position.code
    )
    store.showToast('持仓已删除', 'success')
    nextTick(drawAllocationChart)
  }
}

onMounted(() => {
  nextTick(drawAllocationChart)
})
</script>

<style scoped>
.portfolio-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.portfolio-overview h3,
.positions-card h3,
.allocation-card h3,
.transactions-card h3 {
  color: var(--gold);
  margin-bottom: var(--space-lg);
}

.overview-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--space-md);
}

.stat-item {
  text-align: center;
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
}

.stat-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-xs);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
}

.stat-value.profit { color: var(--green); }
.stat-value.loss { color: var(--red); }

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.card-header h3 {
  margin-bottom: 0;
}

.empty-state {
  text-align: center;
  padding: var(--space-2xl);
  color: var(--text-secondary);
}

.empty-state.small {
  padding: var(--space-lg);
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: var(--space-md);
}

.positions-table {
  overflow-x: auto;
}

.stock-info {
  display: flex;
  flex-direction: column;
}

.stock-name {
  font-weight: var(--font-semibold);
}

.stock-code {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.profit { color: var(--green); }
.loss { color: var(--red); }

.profit-rate {
  font-size: var(--text-xs);
}

.action-buttons {
  display: flex;
  gap: var(--space-xs);
}

.allocation-chart {
  height: 200px;
  margin-bottom: var(--space-lg);
}

.allocation-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.allocation-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
}

.allocation-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.allocation-name {
  flex: 1;
}

.allocation-value {
  color: var(--text-secondary);
  min-width: 50px;
}

.allocation-amount {
  color: var(--gold);
  font-weight: var(--font-medium);
}

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.transaction-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
}

.tx-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  font-weight: var(--font-bold);
  font-size: var(--text-sm);
}

.tx-icon.buy {
  background: rgba(231, 76, 60, 0.2);
  color: var(--red);
}

.tx-icon.sell {
  background: rgba(78, 204, 163, 0.2);
  color: var(--green);
}

.tx-info {
  flex: 1;
}

.tx-stock {
  font-weight: var(--font-medium);
}

.tx-detail {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.tx-amount {
  font-weight: var(--font-bold);
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-box {
  background: var(--secondary);
  padding: var(--space-lg);
  border-radius: var(--radius-xl);
  width: 90%;
  max-width: 400px;
}

.modal-box h3 {
  color: var(--gold);
  margin-bottom: var(--space-lg);
}

.form-group {
  margin-bottom: var(--space-md);
}

.form-group label {
  display: block;
  margin-bottom: var(--space-xs);
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.form-actions {
  display: flex;
  gap: var(--space-md);
  margin-top: var(--space-lg);
}

.form-actions .btn {
  flex: 1;
}

@media (max-width: 768px) {
  .overview-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .positions-table {
    font-size: var(--text-sm);
  }
}
</style>
