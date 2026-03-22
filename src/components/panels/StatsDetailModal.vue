<template>
  <div class="stats-detail-modal" v-if="visible" @click.self="$emit('close')">
    <div class="modal-content card">
      <div class="modal-header">
        <h3>📊 收入统计详情</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      <div class="modal-body">
        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-label">总收入</div>
            <div class="stat-value">¥{{ totalIncome }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">本月收入</div>
            <div class="stat-value">¥{{ monthlyIncome }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">记录笔数</div>
            <div class="stat-value">{{ recordCount }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">分类数量</div>
            <div class="stat-value">{{ categoryCount }}</div>
          </div>
        </div>
        <div class="stat-note">
          <p>💡 数据基于您的收入记录自动计算</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const props = defineProps({
  visible: Boolean
})

defineEmits(['close'])

const incomeData = computed(() => store.state.data.incomeData)

const totalIncome = computed(() => {
  const records = incomeData.value?.records || []
  return records.reduce((sum, r) => sum + (r.amount || 0), 0).toLocaleString()
})

const monthlyIncome = computed(() => {
  const records = incomeData.value?.records || []
  const now = new Date()
  const thisMonth = records.filter(r => {
    const d = new Date(r.date || r.createdAt)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  return thisMonth.reduce((sum, r) => sum + (r.amount || 0), 0).toLocaleString()
})

const recordCount = computed(() => {
  return (incomeData.value?.records || []).length
})

const categoryCount = computed(() => {
  return (incomeData.value?.categories || []).length
})
</script>

<style scoped>
.stats-detail-modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 90%;
  max-width: 600px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.modal-header h3 {
  color: var(--gold);
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: var(--text-xl);
  cursor: pointer;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
}

.stat-card {
  text-align: center;
  padding: var(--space-lg);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
}

.stat-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-bottom: var(--space-xs);
}

.stat-value {
  color: var(--gold);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
}

.stat-note {
  margin-top: var(--space-lg);
  text-align: center;
  color: var(--text-muted);
  font-size: var(--text-sm);
}

@media (max-width: 480px) {
  .stat-grid {
    grid-template-columns: 1fr;
  }
}
</style>
