<template>
  <div class="goal-setting-modal" v-if="visible" @click.self="$emit('close')">
    <div class="modal-content card">
      <div class="modal-header">
        <h3>🎯 设置目标</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>目标名称</label>
          <input v-model="goalName" type="text" placeholder="例如：月被动收入5000" />
        </div>
        <div class="form-group">
          <label>目标金额</label>
          <input v-model="goalAmount" type="number" placeholder="5000" />
        </div>
        <div class="form-group">
          <label>截止日期</label>
          <input v-model="goalDate" type="date" />
        </div>
        <button class="save-btn" @click="saveGoal">保存目标</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const props = defineProps({
  visible: Boolean
})

defineEmits(['close'])

const goalName = ref('')
const goalAmount = ref('')
const goalDate = ref('')

const saveGoal = () => {
  if (!goalName.value || !goalAmount.value) return
  // Add goal to store
  const goals = store.state.data.incomeData?.goals || []
  goals.push({
    id: Date.now(),
    name: goalName.value,
    amount: parseFloat(goalAmount.value),
    date: goalDate.value,
    completed: false
  })
  goalName.value = ''
  goalAmount.value = ''
  goalDate.value = ''
  // Emit close
}
</script>

<style scoped>
.goal-setting-modal {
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

.form-group {
  margin-bottom: var(--space-md);
}

.form-group label {
  display: block;
  color: var(--text-secondary);
  margin-bottom: var(--space-xs);
  font-size: var(--text-sm);
}

.form-group input {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text);
  font-size: var(--text-base);
}

.form-group input:focus {
  border-color: var(--gold);
  outline: none;
}

.save-btn {
  width: 100%;
  padding: var(--space-md);
  background: var(--gold);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  cursor: pointer;
  margin-top: var(--space-md);
}

.save-btn:hover {
  opacity: 0.9;
}
</style>
