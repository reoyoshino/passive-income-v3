<template>
  <div
    class="stat-card-whimsy"
    @mouseenter="onHover"
    @mouseleave="onLeave"
    @click="onClick"
  >
    <div class="stat-icon-wrapper">
      <span class="stat-icon" :class="{ 'bouncing': isBouncing }">
        {{ icon }}
      </span>
      <div class="icon-sparkle" v-if="showSparkle"></div>
    </div>

    <div class="stat-content">
      <div class="stat-value">
        <transition name="count-up">
          <span :key="displayValue">{{ displayValue }}</span>
        </transition>
        <span v-if="unit" class="stat-unit">{{ unit }}</span>
        <span v-if="showTrend && trend !== 0" class="trend-badge" :class="trendClass">
          {{ trend > 0 ? '↗' : '↘' }} {{ Math.abs(trend) }}%
        </span>
      </div>
      <div class="stat-label">{{ label }}</div>
      <div v-if="quote" class="stat-quote">{{ quote }}</div>
    </div>

    <div class="card-glow"></div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  icon: {
    type: String,
    default: '📊'
  },
  value: {
    type: [Number, String],
    required: true
  },
  unit: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    required: true
  },
  trend: {
    type: Number,
    default: 0
  },
  showTrend: {
    type: Boolean,
    default: true
  },
  quote: {
    type: String,
    default: ''
  },
  onClick: {
    type: Function,
    default: () => {}
  }
})

const isBouncing = ref(false)
const showSparkle = ref(false)
const displayValue = ref(props.value)

// 数字滚动动画
const animateValue = (start, end, duration) => {
  const startTime = performance.now()

  const animate = (currentTime) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)

    // 缓动函数
    const easeOutQuart = 1 - Math.pow(1 - progress, 4)

    const current = Math.round(start + (end - start) * easeOutQuart)
    displayValue.value = current

    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }

  requestAnimationFrame(animate)
}

// 值变化时触发动画
const handleValueChange = (oldValue, newValue) => {
  if (typeof newValue === 'number' && typeof oldValue === 'number') {
    animateValue(oldValue, newValue, 1000)
  } else {
    displayValue.value = newValue
  }
}

// 监听值变化
watch(() => props.value, (newVal, oldVal) => {
  handleValueChange(oldVal, newVal)
})

const trendClass = computed(() => {
  return props.trend > 0 ? 'trend-up' : 'trend-down'
})

const onHover = () => {
  isBouncing.value = true
  showSparkle.value = true
}

const onLeave = () => {
  isBouncing.value = false
  setTimeout(() => {
    showSparkle.value = false
  }, 300)
}

const onClick = () => {
  isBouncing.value = true
  setTimeout(() => {
    isBouncing.value = false
  }, 500)
  props.onClick()
}
</script>

<style scoped>
.stat-card-whimsy {
  position: relative;
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(78, 204, 163, 0.05));
  border: 2px solid rgba(232, 184, 75, 0.2);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  text-align: center;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  overflow: hidden;
}

.stat-card-whimsy:hover {
  transform: translateY(-6px) scale(1.03);
  border-color: var(--gold);
  box-shadow: 0 15px 40px rgba(232, 184, 75, 0.3);
}

.stat-card-whimsy:active {
  transform: translateY(-3px) scale(1.01);
}

.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at center, rgba(232, 184, 75, 0.1), transparent);
  opacity: 0;
  transition: opacity 0.4s ease;
  pointer-events: none;
}

.stat-card-whimsy:hover .card-glow {
  opacity: 1;
}

.stat-icon-wrapper {
  position: relative;
  display: inline-block;
  margin-bottom: var(--space-md);
}

.stat-icon {
  display: inline-block;
  font-size: 48px;
  line-height: 1;
  transition: transform 0.3s ease;
}

.stat-icon.bouncing {
  animation: bounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.icon-sparkle {
  position: absolute;
  top: -20%;
  left: -20%;
  width: 140%;
  height: 140%;
  pointer-events: none;
}

.icon-sparkle::before,
.icon-sparkle::after {
  content: '';
  position: absolute;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.8), transparent);
  border-radius: 50%;
  animation: sparkle 1s ease-in-out infinite;
}

.icon-sparkle::before {
  width: 20px;
  height: 20px;
  top: 10%;
  left: 20%;
  animation-delay: 0s;
}

.icon-sparkle::after {
  width: 15px;
  height: 15px;
  top: 60%;
  right: 15%;
  animation-delay: 0.5s;
}

.stat-content {
  position: relative;
  z-index: 1;
}

.stat-value {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
  font-size: var(--text-3xl);
  font-weight: bold;
  color: var(--gold);
  margin-bottom: var(--space-sm);
}

.stat-unit {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

.trend-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: var(--text-xs);
  font-weight: 600;
}

.trend-up {
  background: rgba(78, 204, 163, 0.2);
  color: var(--green);
}

.trend-down {
  background: rgba(231, 76, 60, 0.2);
  color: #e74c3c;
}

.stat-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-bottom: var(--space-xs);
}

.stat-quote {
  font-size: var(--text-xs);
  color: var(--gold);
  opacity: 0.8;
  font-style: italic;
  transition: opacity 0.3s ease;
}

.stat-card-whimsy:hover .stat-quote {
  opacity: 1;
}

/* 动画 */
@keyframes bounce {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-10px) scale(1.1); }
}

@keyframes sparkle {
  0%, 100% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes countUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.count-up-enter-active {
  animation: countUp 0.5s ease-out;
}

.count-up-leave-active {
  animation: countUp 0.3s ease-in reverse;
}

@media (max-width: 768px) {
  .stat-icon {
    font-size: 36px;
  }

  .stat-value {
    font-size: var(--text-2xl);
  }
}
</style>
