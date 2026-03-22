<template>
  <div v-if="hasError" class="error-boundary">
    <div class="error-content">
      <div class="error-icon">⚠️</div>
      <h2>出现了一些问题</h2>
      <p>{{ errorMessage }}</p>
      <div class="error-actions">
        <button class="btn btn-primary" @click="retry">
          🔄 重试
        </button>
        <button class="btn btn-secondary" @click="resetApp">
          🗑️ 重置应用
        </button>
      </div>
    </div>
  </div>
  <template v-else>
    <slot></slot>
  </template>
</template>

<script setup>
import { ref, onErrorCaptured } from 'vue'

const hasError = ref(false)
const errorMessage = ref('')

onErrorCaptured((err) => {
  console.error('Error captured:', err)
  hasError.value = true
  errorMessage.value = err.message || '应用程序发生了未知错误'
  return false
})

const retry = () => {
  hasError.value = false
  errorMessage.value = ''
}

const resetApp = () => {
  if (confirm('确定要重置应用吗？这将清除所有数据！')) {
    localStorage.clear()
    sessionStorage.clear()
    window.location.reload()
  }
}
</script>

<style scoped>
.error-boundary {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
}

.error-content {
  text-align: center;
  max-width: 400px;
}

.error-icon {
  font-size: 64px;
  margin-bottom: var(--space-lg);
}

.error-content h2 {
  color: var(--gold);
  margin-bottom: var(--space-md);
}

.error-content p {
  color: var(--text-secondary);
  margin-bottom: var(--space-lg);
}

.error-actions {
  display: flex;
  gap: var(--space-md);
  justify-content: center;
}
</style>
