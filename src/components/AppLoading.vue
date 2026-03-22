<template>
  <Transition name="loading">
    <div v-if="loading" class="loading-overlay">
      <div class="loading-content">
        <div class="loading-spinner">
          <div class="spinner-ring">
            <div class="spinner-ring-inner"></div>
          </div>
          <div class="spinner-orbit">
            <div class="orbit-dot"></div>
          </div>
        </div>
        <p class="loading-text">{{ message }}</p>
        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  message: {
    type: String,
    default: '正在加载应用...'
  }
})
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  inset: 0;
  background: linear-gradient(135deg, rgba(13, 13, 26, 0.95), rgba(26, 26, 46, 0.95));
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(8px);
}

.loading-content {
  text-align: center;
}

.loading-spinner {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto var(--space-lg);
}

/* 环形旋转器 */
.spinner-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 3px solid transparent;
  border-top-color: var(--gold);
  animation: spin 1.2s linear infinite;
}

.spinner-ring-inner {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  border: 3px solid transparent;
  border-bottom-color: var(--green);
  animation: spin 0.8s linear infinite reverse;
}

/* 轨道旋转器 */
.spinner-orbit {
  position: absolute;
  inset: -10px;
  border-radius: 50%;
  border: 2px solid rgba(232, 184, 75, 0.2);
  animation: orbit 3s linear infinite;
}

.orbit-dot {
  position: absolute;
  top: -4px;
  left: 50%;
  width: 8px;
  height: 8px;
  background: var(--gold);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--gold);
  transform: translateX(-50%);
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes orbit {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.loading-text {
  color: var(--text);
  font-size: var(--text-base);
  margin-bottom: var(--space-md);
  font-weight: var(--font-medium);
}

/* 加载点动画 */
.loading-dots {
  display: flex;
  justify-content: center;
  gap: var(--space-sm);
}

.loading-dots span {
  width: 8px;
  height: 8px;
  background: var(--gold);
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}

.loading-dots span:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dots span:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 过渡动画 */
.loading-enter-active {
  transition: all 0.4s ease;
}

.loading-leave-active {
  transition: all 0.6s ease;
}

.loading-enter-from {
  opacity: 0;
}

.loading-enter-from .loading-content {
  transform: scale(0.9);
}

.loading-leave-to {
  opacity: 0;
}

.loading-leave-to .loading-content {
  transform: scale(1.1);
}
</style>
