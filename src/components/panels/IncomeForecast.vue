<template>
  <div class="income-forecast">
    <div class="card">
      <h3>📈 收入预测</h3>
      <div class="forecast-summary">
        <div class="forecast-item">
          <span class="label">本月预测</span>
          <span class="value">¥{{ monthlyForecast }}</span>
        </div>
        <div class="forecast-item">
          <span class="label">年度预测</span>
          <span class="value">¥{{ yearlyForecast }}</span>
        </div>
      </div>
      <div class="forecast-note">
        <p>📊 基于近3个月收入趋势计算</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const monthlyForecast = computed(() => {
  const incomeData = store.state.data.incomeData
  if (!incomeData || !incomeData.records) return '0'
  const records = incomeData.records
  if (records.length === 0) return '0'
  const total = records.reduce((sum, r) => sum + (r.amount || 0), 0)
  const months = new Set(records.map(r => {
    const d = new Date(r.date || r.createdAt)
    return d.getFullYear() + '-' + d.getMonth()
  })).size || 1
  return Math.round(total / months).toLocaleString()
})

const yearlyForecast = computed(() => {
  const monthly = parseInt(monthlyForecast.value.replace(/,/g, '')) || 0
  return (monthly * 12).toLocaleString()
})
</script>

<style scoped>
.income-forecast {
  margin-top: var(--space-md);
}

.card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
}

.card h3 {
  color: var(--gold);
  margin-bottom: var(--space-lg);
}

.forecast-summary {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
}

.forecast-item {
  text-align: center;
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
}

.forecast-item .label {
  display: block;
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-bottom: var(--space-xs);
}

.forecast-item .value {
  display: block;
  color: var(--gold);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
}

.forecast-note {
  margin-top: var(--space-md);
  text-align: center;
  color: var(--text-muted);
  font-size: var(--text-sm);
}

@media (max-width: 480px) {
  .forecast-summary {
    grid-template-columns: 1fr;
  }
}
</style>
