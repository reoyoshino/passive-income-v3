<template>
  <div class="history-panel">
    <div class="history-header">
      <h2>📜 历史记录</h2>
      <div class="filter-buttons">
        <button
          v-for="filter in filters"
          :key="filter.id"
          :class="['btn', 'btn-sm', { active: activeFilter === filter.id }]"
          @click="activeFilter = filter.id"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <div class="history-list">
      <div v-for="record in filteredHistory" :key="record.id" class="history-item">
        <div class="history-icon">{{ getTypeIcon(record.type) }}</div>
        <div class="history-content">
          <div class="history-text">{{ record.content }}</div>
          <div class="history-time">{{ formatDate(record.timestamp) }}</div>
        </div>
        <div class="history-type" :class="`type-${record.type}`">
          {{ getTypeLabel(record.type) }}
        </div>
      </div>
    </div>

    <div class="history-actions">
      <button class="btn btn-secondary" @click="exportHistory">
        📋 导出历史报告
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../../store'

const store = useStore()
const activeFilter = ref('all')

const filters = [
  { id: 'all', label: '全部' },
  { id: 'checkin', label: '打卡' },
  { id: 'learning', label: '学习' },
  { id: 'milestone', label: '里程碑' },
  { id: 'income', label: '收入' },
]

const history = computed(() => store.state.data.history)

const filteredHistory = computed(() => {
  if (activeFilter.value === 'all') {
    return history.value
  }
  return history.value.filter(record => record.type === activeFilter.value)
})

const getTypeIcon = (type) => {
  const icons = {
    checkin: '✅',
    learning: '📚',
    milestone: '🏆',
    income: '💰',
  }
  return icons[type] || '📝'
}

const getTypeLabel = (type) => {
  const labels = {
    checkin: '打卡',
    learning: '学习',
    milestone: '里程碑',
    income: '收入',
  }
  return labels[type] || '其他'
}

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  return date.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const exportHistory = () => {
  const report = filteredHistory.value.map(record => {
    return `[${formatDate(record.timestamp)}] ${record.content}`
  }).join('\n')

  const blob = new Blob([report], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `history_report_${new Date().toISOString().split('T')[0]}.txt`
  a.click()
  URL.revokeObjectURL(url)

  store.showToast('历史报告已导出!', 'success')
}
</script>

<style scoped>
.history-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-md);
}

.history-header h2 {
  margin: 0;
  color: var(--gold);
}

.filter-buttons {
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.btn-sm {
  padding: 6px 12px;
  font-size: var(--text-sm);
}

.btn.active {
  background: linear-gradient(135deg, var(--gold), var(--gold-light));
  color: #1a1a2e;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.history-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.04);
  border-radius: var(--radius-md);
  border-left: 3px solid transparent;
  transition: all 0.3s ease;
}

.history-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.history-item.type-checkin {
  border-left-color: var(--green);
}

.history-item.type-learning {
  border-left-color: var(--blue);
}

.history-item.type-milestone {
  border-left-color: var(--gold);
}

.history-item.type-income {
  border-left-color: #e74c3c;
}

.history-icon {
  font-size: var(--text-xl);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.history-content {
  flex: 1;
}

.history-text {
  color: var(--text);
  margin-bottom: 4px;
}

.history-time {
  color: var(--text-secondary);
  font-size: var(--text-xs);
}

.history-type {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: var(--text-xs);
  font-weight: 500;
}

.history-actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .history-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .history-item {
    flex-wrap: wrap;
  }
}
</style>
