<template>
  <transition name="toast">
    <div v-if="toast" :class="['toast', `toast-${toast.type}`]">
      <div class="toast-glow"></div>
      <span class="toast-icon">{{ toastIcon }}</span>
      <div class="toast-content">
        <span class="toast-title">{{ toastTitle }}</span>
        <span class="toast-message">{{ toast.message }}</span>
      </div>
      <button class="toast-close" @click="closeToast" aria-label="关闭">×</button>
      <div class="toast-progress"></div>
    </div>
  </transition>
</template>

<script setup>
import { computed, watch, ref } from 'vue'
import { useStore } from '../store'

const store = useStore()
const toast = computed(() => store.state.toast)

const toastIcon = computed(() => {
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  }
  return icons[toast.value?.type] || icons.info
})

const toastTitle = computed(() => {
  const titles = {
    success: '成功',
    error: '错误',
    warning: '警告',
    info: '提示',
  }
  return titles[toast.value?.type] || '提示'
})

const closeToast = () => {
  store.state.toast = null
}

// 自动关闭
watch(() => toast.value, (newVal) => {
  if (newVal) {
    setTimeout(() => {
      closeToast()
    }, 4000)
  }
})
</script>

<style scoped>
.toast {
  position: fixed;
  top: 80px;
  right: 20px;
  background: var(--card-bg);
  border: 2px solid var(--gold);
  padding: var(--space-md);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  min-width: 320px;
  max-width: 420px;
  z-index: 2000;
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  overflow: hidden;
}

.toast-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(180deg, rgba(232, 184, 75, 0.15), transparent);
  pointer-events: none;
}

.toast-success {
  border-color: var(--green);
}

.toast-success .toast-glow {
  background: linear-gradient(180deg, rgba(78, 204, 163, 0.2), transparent);
}

.toast-error {
  border-color: var(--red);
}

.toast-error .toast-glow {
  background: linear-gradient(180deg, rgba(231, 76, 60, 0.2), transparent);
}

.toast-warning {
  border-color: var(--orange);
}

.toast-warning .toast-glow {
  background: linear-gradient(180deg, rgba(243, 156, 18, 0.2), transparent);
}

.toast-info {
  border-color: var(--blue);
}

.toast-info .toast-glow {
  background: linear-gradient(180deg, rgba(69, 123, 157, 0.2), transparent);
}

.toast-icon {
  font-size: var(--text-2xl);
  flex-shrink: 0;
  animation: iconBounce 0.5s ease;
}

@keyframes iconBounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.toast-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.toast-title {
  font-weight: var(--font-semibold);
  color: var(--text);
  font-size: var(--text-sm);
}

.toast-message {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  line-height: 1.5;
}

.toast-close {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: var(--text-secondary);
  font-size: var(--text-xl);
  cursor: pointer;
  padding: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.toast-close:hover {
  transform: rotate(90deg) scale(1.1);
  background: rgba(255, 255, 255, 0.2);
  color: var(--text);
}

.toast-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--gold);
  animation: progressShrink 4s linear forwards;
}

.toast-success .toast-progress {
  background: var(--green);
}

.toast-error .toast-progress {
  background: var(--red);
}

.toast-warning .toast-progress {
  background: var(--orange);
}

.toast-info .toast-progress {
  background: var(--blue);
}

@keyframes progressShrink {
  from { width: 100%; }
  to { width: 0%; }
}

.toast-enter-active {
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(120%) scale(0.8);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(120%);
}

@media (max-width: 768px) {
  .toast {
    top: auto;
    bottom: 20px;
    right: 16px;
    left: 16px;
    min-width: auto;
    max-width: none;
  }
  
  .toast-enter-from {
    transform: translateY(100%) scale(0.8);
  }
  
  .toast-leave-to {
    transform: translateY(100%);
  }
}
</style>
