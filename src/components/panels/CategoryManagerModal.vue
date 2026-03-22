<template>
  <div class="category-manager-modal" v-if="visible" @click.self="$emit('close')">
    <div class="modal-content card">
      <div class="modal-header">
        <h3>📂 管理分类</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      <div class="modal-body">
        <div class="category-list">
          <div v-for="cat in categories" :key="cat.id" class="category-item">
            <span class="cat-name">{{ cat.name }}</span>
            <span class="cat-icon">{{ cat.icon }}</span>
          </div>
        </div>
        <div v-if="categories.length === 0" class="empty-state">
          <p>暂无分类</p>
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

const categories = computed(() => {
  const incomeData = store.state.data.incomeData
  return incomeData?.categories || []
})
</script>

<style scoped>
.category-manager-modal {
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
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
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

.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-md);
  border-bottom: 1px solid var(--border);
}

.cat-name {
  color: var(--text);
}

.cat-icon {
  font-size: var(--text-lg);
}

.empty-state {
  text-align: center;
  padding: var(--space-xl);
  color: var(--text-muted);
}
</style>
