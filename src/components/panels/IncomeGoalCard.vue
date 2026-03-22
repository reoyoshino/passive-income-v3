<template>
  <div class="card income-goals">
    <h3>🎯 收入目标</h3>
    
    <!-- 月度目标 -->
    <div class="goal-section">
      <div class="goal-header">
        <span class="goal-label">本月目标</span>
        <span class="goal-value">¥{{ monthlyGoal.toLocaleString() }}</span>
      </div>
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: `${Math.min(monthlyProgress, 100)}%` }"
          :class="{ 'over-achieved': monthlyProgress > 100 }"
        >
          <span class="progress-text">{{ monthlyProgress.toFixed(1) }}%</span>
        </div>
      </div>
      <div class="goal-status">
        <span :class="['status-badge', monthlyStatus.type]">
          {{ monthlyStatus.text }}
        </span>
        <span class="goal-amount">
          当前: ¥{{ monthlyIncome.toLocaleString() }}
        </span>
      </div>
    </div>

    <!-- 年度目标 -->
    <div class="goal-section">
      <div class="goal-header">
        <span class="goal-label">年度目标</span>
        <span class="goal-value">¥{{ yearlyGoal.toLocaleString() }}</span>
      </div>
      <div class="progress-bar">
        <div 
          class="progress-fill yearly" 
          :style="{ width: `${Math.min(yearlyProgress, 100)}%` }"
          :class="{ 'over-achieved': yearlyProgress > 100 }"
        >
          <span class="progress-text">{{ yearlyProgress.toFixed(1) }}%</span>
        </div>
      </div>
      <div class="goal-status">
        <span :class="['status-badge', yearlyStatus.type]">
          {{ yearlyStatus.text }}
        </span>
        <span class="goal-amount">
          当前: ¥{{ yearlyIncome.toLocaleString() }}
        </span>
      </div>
      <!-- 年度预测 -->
      <div class="forecast-hint" v-if="yearlyForecast > 0">
        <span class="forecast-icon">🔮</span>
        <span>预计全年: ¥{{ yearlyForecast.toLocaleString() }}</span>
        <span :class="['forecast-diff', forecastDiff >= 0 ? 'positive' : 'negative']">
          {{ forecastDiff >= 0 ? '+' : '' }}{{ forecastDiff.toFixed(1) }}%
        </span>
      </div>
    </div>

    <button class="btn btn-secondary btn-sm edit-goals" @click="$emit('update-goals')">
      ✏️ 编辑目标
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  monthlyIncome: {
    type: Number,
    default: 0
  },
  yearlyIncome: {
    type: Number,
    default: 0
  },
  monthlyGoal: {
    type: Number,
    default: 10000
  },
  yearlyGoal: {
    type: Number,
    default: 120000
  }
})

defineEmits(['update-goals'])

// 月度进度
const monthlyProgress = computed(() => {
  if (props.monthlyGoal === 0) return 0
  return (props.monthlyIncome / props.monthlyGoal) * 100
})

// 年度进度
const yearlyProgress = computed(() => {
  if (props.yearlyGoal === 0) return 0
  return (props.yearlyIncome / props.yearlyGoal) * 100
})

// 月度状态
const monthlyStatus = computed(() => {
  const progress = monthlyProgress.value
  if (progress >= 100) return { type: 'success', text: '已达成 🎉' }
  if (progress >= 80) return { type: 'warning', text: '即将达成' }
  if (progress >= 50) return { type: 'info', text: '进行中' }
  return { type: 'default', text: '刚开始' }
})

// 年度状态
const yearlyStatus = computed(() => {
  const progress = yearlyProgress.value
  const monthProgress = (new Date().getMonth() + 1) / 12 * 100
  
  if (progress >= 100) return { type: 'success', text: '已达成 🎉' }
  if (progress >= monthProgress) return { type: 'success', text: '超前进度' }
  if (progress >= monthProgress * 0.8) return { type: 'warning', text: '正常进度' }
  return { type: 'danger', text: '需要加油' }
})

// 年度预测（基于当前月均）
const yearlyForecast = computed(() => {
  const currentMonth = new Date().getMonth() + 1
  if (currentMonth === 0) return 0
  const monthlyAvg = props.yearlyIncome / currentMonth
  return Math.round(monthlyAvg * 12)
})

// 预测差异
const forecastDiff = computed(() => {
  if (props.yearlyGoal === 0) return 0
  return ((yearlyForecast.value - props.yearlyGoal) / props.yearlyGoal) * 100
})
</script>

<style scoped>
.income-goals {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.08), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(232, 184, 75, 0.2);
}

.goal-section {
  margin-bottom: var(--space-lg);
}

.goal-section:last-of-type {
  margin-bottom: var(--space-md);
}

.goal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.goal-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.goal-value {
  color: var(--gold);
  font-weight: bold;
  font-size: var(--text-lg);
}

.progress-bar {
  height: 28px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: var(--radius-full);
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #e8b84b, #f0c94f);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: var(--space-sm);
  transition: width 0.8s ease;
  min-width: 40px;
}

.progress-fill.yearly {
  background: linear-gradient(90deg, #4ecca3, #5dd4b0);
}

.progress-fill.over-achieved {
  background: linear-gradient(90deg, #4ecca3, #7ee8c5);
}

.progress-text {
  color: #1a1a1a;
  font-weight: bold;
  font-size: var(--text-sm);
}

.goal-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-sm);
}

.status-badge {
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 500;
}

.status-badge.success {
  background: rgba(78, 204, 163, 0.2);
  color: #4ecca3;
}

.status-badge.warning {
  background: rgba(232, 184, 75, 0.2);
  color: #e8b84b;
}

.status-badge.info {
  background: rgba(69, 123, 157, 0.2);
  color: #457b9d;
}

.status-badge.danger {
  background: rgba(231, 76, 60, 0.2);
  color: #e74c3c;
}

.status-badge.default {
  background: rgba(170, 170, 170, 0.2);
  color: #aaa;
}

.goal-amount {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.forecast-hint {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
  padding: var(--space-sm);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.forecast-icon {
  font-size: var(--text-lg);
}

.forecast-diff {
  font-weight: bold;
  margin-left: auto;
}

.forecast-diff.positive {
  color: #4ecca3;
}

.forecast-diff.negative {
  color: #e74c3c;
}

.edit-goals {
  width: 100%;
  margin-top: var(--space-sm);
}

.btn-sm {
  padding: var(--space-xs) var(--space-sm);
  font-size: var(--text-sm);
}

@media (max-width: 768px) {
  .goal-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-xs);
  }
  
  .goal-status {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-xs);
  }
  
  .forecast-hint {
    flex-wrap: wrap;
  }
}
</style>
