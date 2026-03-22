<template>
  <transition-group
    name="toast"
    tag="div"
    class="toast-container-whimsy"
  >
    <div
      v-for="toast in toasts"
      :key="toast.id"
      :class="['toast-whimsy', `toast-${toast.type}`, { 'can-dismiss': toast.canDismiss }]"
      @click="dismissToast(toast.id)"
    >
      <div class="toast-icon-wrapper">
        <span class="toast-icon">{{ getIcon(toast.type) }}</span>
        <div class="icon-ring"></div>
      </div>

      <div class="toast-content">
        <h4 class="toast-title">{{ toast.title }}</h4>
        <p class="toast-message">{{ toast.message }}</p>
      </div>

      <button class="toast-dismiss" @click.stop="dismissToast(toast.id)">
        <span class="dismiss-icon">×</span>
      </button>

      <div class="toast-progress" v-if="toast.duration">
        <div
          class="progress-bar"
          :style="{ animation: `toast-progress ${toast.duration}ms linear forwards` }"
        ></div>
      </div>
    </div>
  </transition-group>
</template>

<script setup>
import { ref, computed } from 'vue'

const toasts = ref([])
let toastId = 0

const showToast = (options) => {
  const id = ++toastId
  const toast = {
    id,
    type: options.type || 'info',
    title: options.title || '',
    message: options.message,
    duration: options.duration || 3000,
    canDismiss: options.canDismiss !== false,
    timestamp: Date.now()
  }

  toasts.value.push(toast)

  // 自动消失
  if (toast.duration > 0) {
    setTimeout(() => {
      dismissToast(id)
    }, toast.duration)
  }

  return id
}

const dismissToast = (id) => {
  const index = toasts.value.findIndex(t => t.id === id)
  if (index > -1) {
    toasts.value.splice(index, 1)
  }
}

const getIcon = (type) => {
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: '💡',
    achievement: '🏆',
    milestone: '🎯',
    celebration: '🎉'
  }
  return icons[type] || icons.info
}

// 预设消息类型
const presets = {
  success: (message) => showToast({ type: 'success', title: '成功', message }),
  error: (message) => showToast({ type: 'error', title: '错误', message }),
  warning: (message) => showToast({ type: 'warning', title: '提醒', message }),
  info: (message) => showToast({ type: 'info', title: '提示', message }),
  achievement: (message) => showToast({
    type: 'achievement',
    title: '🎉 成就解锁!',
    message,
    duration: 5000
  }),
  milestone: (message) => showToast({
    type: 'milestone',
    title: '🏆 里程碑达成!',
    message,
    duration: 5000
  })
}

// 导出方法
defineExpose({
  showToast,
  dismissToast,
  ...presets
})
</script>

<style scoped>
.toast-container-whimsy {
  position: fixed;
  top: 100px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  pointer-events: none;
}

.toast-whimsy {
  position: relative;
  background: linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(13, 13, 26, 0.95));
  border: 2px solid var(--gold);
  border-radius: var(--radius-xl);
  padding: var(--space-md);
  min-width: 320px;
  max-width: 420px;
  backdrop-filter: blur(20px);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  overflow: hidden;
}

.toast-whimsy::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--gold);
}

.toast-success::before { background: var(--green); }
.toast-error::before { background: #e74c3c; }
.toast-warning::before { background: #f39c12; }
.toast-achievement::before { background: linear-gradient(90deg, #e8b84b, #4ceca3); }
.toast-milestone::before { background: linear-gradient(90deg, #7c3aed, #e8b84b); }

.toast-icon-wrapper {
  position: relative;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  animation: icon-bounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.icon-ring {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border: 2px solid var(--gold);
  border-radius: 50%;
  opacity: 0.3;
  animation: ring-pulse 2s ease-in-out infinite;
}

.toast-content {
  flex: 1;
  min-width: 0;
}

.toast-title {
  margin: 0 0 var(--space-xs) 0;
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--gold);
  line-height: 1.3;
}

.toast-message {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: 1.5;
}

.toast-dismiss {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.toast-dismiss:hover {
  background: rgba(232, 184, 75, 0.2);
  transform: rotate(90deg);
}

.dismiss-icon {
  font-size: 24px;
  color: var(--text-secondary);
  line-height: 1;
}

.toast-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.1);
}

.progress-bar {
  height: 100%;
  background: var(--gold);
}

.toast-success .progress-bar { background: var(--green); }
.toast-error .progress-bar { background: #e74c3c; }
.toast-warning .progress-bar { background: #f39c12; }

/* 动画 */
@keyframes icon-bounce {
  0% { transform: scale(0) rotate(-180deg); }
  60% { transform: scale(1.2) rotate(10deg); }
  100% { transform: scale(1) rotate(0deg); }
}

@keyframes ring-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.1;
  }
}

@keyframes toast-progress {
  from { width: 100%; }
  to { width: 0%; }
}

/* 过渡动画 */
.toast-enter-active {
  animation: toast-slide-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-leave-active {
  animation: toast-slide-out 0.4s ease-in;
}

@keyframes toast-slide-in {
  from {
    opacity: 0;
    transform: translateX(100%) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes toast-slide-out {
  from {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateX(100%) scale(0.8);
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .toast-container-whimsy {
    top: auto;
    bottom: 20px;
    right: 20px;
    left: 20px;
  }

  .toast-whimsy {
    min-width: auto;
    max-width: none;
  }
}
</style>
