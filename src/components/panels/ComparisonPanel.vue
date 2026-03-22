<template>
  <div class="comparison-panel">
    <div class="comparison-header">
      <h2>🔄 数据对比</h2>
      <p>对比不同时间点的数据变化</p>
    </div>

    <div class="comparison-controls">
      <div class="date-selector">
        <div class="selector-group">
          <label>起始日期</label>
          <input type="date" class="input" v-model="startDate">
        </div>
        <div class="vs-divider">VS</div>
        <div class="selector-group">
          <label>结束日期</label>
          <input type="date" class="input" v-model="endDate">
        </div>
        <button class="btn btn-primary" @click="compareData">
          📊 开始对比
        </button>
      </div>

      <div class="quick-presets">
        <button
          v-for="preset in presets"
          :key="preset.id"
          class="btn btn-secondary btn-sm"
          @click="applyPreset(preset)"
        >
          {{ preset.label }}
        </button>
      </div>
    </div>

    <div v-if="comparisonResult" class="comparison-results">
      <!-- 学习进度对比 -->
      <div class="card comparison-section">
        <h3>📚 学习进度对比</h3>
        <div class="comparison-grid">
          <div class="comparison-card start">
            <div class="card-header">
              <span class="card-label">起始状态</span>
              <span class="card-date">{{ formatDate(startDate) }}</span>
            </div>
            <div class="card-content">
              <div class="metric">
                <span class="metric-label">已完成技能</span>
                <span class="metric-value">{{ comparisonResult.start.skills }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">连续打卡</span>
                <span class="metric-value">{{ comparisonResult.start.streak }}天</span>
              </div>
              <div class="metric">
                <span class="metric-label">学习天数</span>
                <span class="metric-value">{{ comparisonResult.start.days }}天</span>
              </div>
            </div>
          </div>

          <div class="comparison-divider">
            <span class="arrow">→</span>
          </div>

          <div class="comparison-card end">
            <div class="card-header">
              <span class="card-label">当前状态</span>
              <span class="card-date">{{ formatDate(endDate) }}</span>
            </div>
            <div class="card-content">
              <div class="metric">
                <span class="metric-label">已完成技能</span>
                <span class="metric-value">{{ comparisonResult.end.skills }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">连续打卡</span>
                <span class="metric-value">{{ comparisonResult.end.streak }}天</span>
              </div>
              <div class="metric">
                <span class="metric-label">学习天数</span>
                <span class="metric-value">{{ comparisonResult.end.days }}天</span>
              </div>
            </div>
          </div>

          <div class="comparison-card diff">
            <div class="card-header">
              <span class="card-label">变化量</span>
            </div>
            <div class="card-content">
              <div class="metric">
                <span class="metric-label">技能增长</span>
                <span class="metric-value positive" v-if="comparisonResult.diff.skills > 0">
                  +{{ comparisonResult.diff.skills }}
                </span>
                <span class="metric-value" v-else>{{ comparisonResult.diff.skills }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">打卡变化</span>
                <span class="metric-value positive" v-if="comparisonResult.diff.streak > 0">
                  +{{ comparisonResult.diff.streak }}天
                </span>
                <span class="metric-value" v-else>{{ comparisonResult.diff.streak }}天</span>
              </div>
              <div class="metric">
                <span class="metric-label">学习天数</span>
                <span class="metric-value positive" v-if="comparisonResult.diff.days > 0">
                  +{{ comparisonResult.diff.days }}天
                </span>
                <span class="metric-value" v-else>{{ comparisonResult.diff.days }}天</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 收入对比 -->
      <div class="card comparison-section">
        <h3>💰 收入对比</h3>
        <div class="comparison-grid">
          <div class="comparison-card start">
            <div class="card-header">
              <span class="card-label">起始收入</span>
            </div>
            <div class="card-content">
              <div class="metric">
                <span class="metric-label">总收入</span>
                <span class="metric-value">¥{{ formatMoney(comparisonResult.start.income) }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">月均收入</span>
                <span class="metric-value">¥{{ formatMoney(comparisonResult.start.avgIncome) }}</span>
              </div>
            </div>
          </div>

          <div class="comparison-divider">
            <span class="arrow">→</span>
          </div>

          <div class="comparison-card end">
            <div class="card-header">
              <span class="card-label">当前收入</span>
            </div>
            <div class="card-content">
              <div class="metric">
                <span class="metric-label">总收入</span>
                <span class="metric-value">¥{{ formatMoney(comparisonResult.end.income) }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">月均收入</span>
                <span class="metric-value">¥{{ formatMoney(comparisonResult.end.avgIncome) }}</span>
              </div>
            </div>
          </div>

          <div class="comparison-card diff">
            <div class="card-header">
              <span class="card-label">增长</span>
            </div>
            <div class="card-content">
              <div class="metric">
                <span class="metric-label">收入增长</span>
                <span class="metric-value positive" v-if="comparisonResult.diff.income > 0">
                  +¥{{ formatMoney(comparisonResult.diff.income) }}
                </span>
                <span class="metric-value" v-else>¥{{ formatMoney(comparisonResult.diff.income) }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">增长率</span>
                <span class="metric-value positive" v-if="comparisonResult.diff.growth > 0">
                  +{{ comparisonResult.diff.growth }}%
                </span>
                <span class="metric-value" v-else>{{ comparisonResult.diff.growth }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 总结 -->
      <div class="card summary-card">
        <h3>📊 总结</h3>
        <div class="summary-content">
          <p class="summary-text">
            从 {{ formatDate(startDate) }} 到 {{ formatDate(endDate) }} 期间,
            你取得了以下进步:
          </p>
          <ul class="summary-list">
            <li v-if="comparisonResult.diff.skills > 0">
              📚 新学习了 <strong>{{ comparisonResult.diff.skills }}</strong> 个技能
            </li>
            <li v-if="comparisonResult.diff.days > 0">
              📅 学习了 <strong>{{ comparisonResult.diff.days }}</strong> 天
            </li>
            <li v-if="comparisonResult.diff.income > 0">
              💰 收入增长了 <strong>¥{{ formatMoney(comparisonResult.diff.income) }}</strong>
            </li>
            <li v-if="comparisonResult.diff.growth > 0">
              📈 收入增长了 <strong>{{ comparisonResult.diff.growth }}%</strong>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const startDate = ref(getDefaultDate(-30))
const endDate = ref(getDefaultDate(0))
const comparisonResult = ref(null)

const presets = [
  { id: 'week', label: '近一周', days: -7 },
  { id: 'month', label: '近一月', days: -30 },
  { id: 'quarter', label: '近三月', days: -90 },
  { id: 'halfyear', label: '近半年', days: -180 },
  { id: 'year', label: '近一年', days: -365 },
]

function getDefaultDate(daysOffset) {
  const date = new Date()
  date.setDate(date.getDate() + daysOffset)
  return date.toISOString().split('T')[0]
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function formatMoney(value) {
  if (value >= 100000000) {
    return (value / 100000000).toFixed(2) + '亿'
  } else if (value >= 10000) {
    return (value / 10000).toFixed(2) + '万'
  } else {
    return value.toLocaleString()
  }
}

function applyPreset(preset) {
  endDate.value = getDefaultDate(0)
  startDate.value = getDefaultDate(preset.days)
  compareData()
}

function compareData() {
  const startData = getSnapshotData(startDate.value)
  const endData = getSnapshotData(endDate.value)

  comparisonResult.value = {
    start: startData,
    end: endData,
    diff: {
      skills: endData.skills - startData.skills,
      streak: endData.streak - startData.streak,
      days: endData.days - startData.days,
      income: endData.income - startData.income,
      avgIncome: endData.avgIncome - startData.avgIncome,
      growth: startData.avgIncome > 0
        ? Math.round(((endData.avgIncome - startData.avgIncome) / startData.avgIncome) * 100)
        : 0,
    },
  }

  store.showToast('数据对比完成!', 'success')
}

function getSnapshotData(dateStr) {
  // 这里简化处理,实际应该从历史数据中恢复对应日期的状态
  const date = new Date(dateStr)
  const progress = store.state.data.learningProgress
  const income = store.state.data.incomeData

  return {
    skills: progress.completedSkills.length,
    streak: progress.streak,
    days: progress.learningDays,
    income: income.total,
    avgIncome: income.total / (Object.keys(income.monthly).length || 1),
  }
}
</script>

<style scoped>
.comparison-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.comparison-header {
  text-align: center;
}

.comparison-header h2 {
  margin: 0;
  color: var(--gold);
  font-size: var(--text-3xl);
}

.comparison-header p {
  color: var(--text-secondary);
  margin: var(--space-sm) 0;
}

.comparison-controls {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
}

.date-selector {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
  flex-wrap: wrap;
}

.selector-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.selector-group label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.vs-divider {
  color: var(--gold);
  font-weight: bold;
  font-size: var(--text-xl);
}

.quick-presets {
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border);
}

.comparison-results {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.comparison-section h3 {
  color: var(--gold);
  margin-bottom: var(--space-md);
}

.comparison-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-md);
  align-items: stretch;
}

.comparison-card {
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.comparison-card.start {
  border-left: 3px solid var(--blue);
}

.comparison-card.end {
  border-left: 3px solid var(--green);
}

.comparison-card.diff {
  border-left: 3px solid var(--gold);
  background: rgba(232, 184, 75, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.card-date {
  font-size: var(--text-xs);
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-sm) 0;
}

.metric-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.metric-value {
  font-size: var(--text-lg);
  font-weight: bold;
  color: var(--text);
}

.metric-value.positive {
  color: var(--green);
}

.comparison-divider {
  display: flex;
  align-items: center;
  justify-content: center;
}

.comparison-divider .arrow {
  font-size: var(--text-2xl);
  color: var(--gold);
}

.summary-card {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(232, 184, 75, 0.2);
}

.summary-content {
  line-height: 1.8;
}

.summary-text {
  color: var(--text);
  margin-bottom: var(--space-md);
}

.summary-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.summary-list li {
  padding: var(--space-sm) 0;
  color: var(--text);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.summary-list li:last-child {
  border-bottom: none;
}

.summary-list strong {
  color: var(--gold);
}

@media (max-width: 768px) {
  .date-selector {
    flex-direction: column;
    align-items: stretch;
  }

  .comparison-grid {
    grid-template-columns: 1fr;
  }

  .comparison-divider {
    display: none;
  }
}
</style>
