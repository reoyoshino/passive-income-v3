<template>
  <div class="progress-bar-whimsy">
    <div class="progress-header">
      <span class="progress-label">{{ label }}</span>
      <span class="progress-percentage">{{ value }}%</span>
    </div>

    <div class="progress-track" ref="trackRef">
      <div
        class="progress-fill"
        :style="{ width: value + '%' }"
        :class="{ 'animated': isAnimating }"
      >
        <div class="progress-glow"></div>
        <div class="progress-sparkle" v-for="n in 3" :key="n"></div>
      </div>
      <div class="progress-milestone" v-if="milestones.length > 0">
        <div
          v-for="(milestone, index) in milestones"
          :key="milestone.value"
          class="milestone-marker"
          :class="{ 'achieved': value >= milestone.value, 'near': value >= milestone.value - 10 && value < milestone.value }"
          :style="{ left: milestone.value + '%' }"
          :title="milestone.label"
        >
          <span class="milestone-dot"></span>
          <span class="milestone-label">{{ milestone.label }}</span>
        </div>
      </div>
    </div>

    <div class="progress-message" v-if="message">
      {{ message }}
    </div>

    <div class="progress-encouragement" v-if="showEncouragement">
      {{ getRandomEncouragement() }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: Number,
    required: true,
    validator: (v) => v >= 0 && v <= 100
  },
  milestones: {
    type: Array,
    default: () => []
  },
  message: {
    type: String,
    default: ''
  },
  showEncouragement: {
    type: Boolean,
    default: true
  }
})

const trackRef = ref(null)
const isAnimating = ref(false)

const encouragements = [
  '亮哥太棒了!继续保持! 🔥',
  '每一步都算数! 💪',
  '离目标越来越近了! 🚀',
  '这种坚持令人敬佩! ✨',
  '亮哥是最棒的! 🌟',
  '坚持就是胜利! 🏆',
]

const getRandomEncouragement = () => {
  return encouragements[Math.floor(Math.random() * encouragements.length)]
}

// 进度条动画
const animateProgress = () => {
  isAnimating.value = true
  setTimeout(() => {
    isAnimating.value = false
  }, 1000)
}

// 检测里程碑达成
const checkMilestone = () => {
  if (!props.milestones.length) return

  const previousValue = localStorage.getItem(`progress-${props.label}`) || 0
  const currentValue = props.value

  props.milestones.forEach(milestone => {
    if (previousValue < milestone.value && currentValue >= milestone.value) {
      triggerMilestoneCelebration(milestone)
    }
  })

  localStorage.setItem(`progress-${props.label}`, currentValue)
}

// 里程碑庆祝
const triggerMilestoneCelebration = (milestone) => {
  // 可以触发烟花或彩带效果
  console.log('里程碑达成:', milestone.label)

  // 创建一个自定义事件
  const event = new CustomEvent('milestone-achieved', {
    detail: {
      label: props.label,
      milestone: milestone.label,
      value: milestone.value
    }
  })
  window.dispatchEvent(event)
}

// 监听值变化
watch(() => props.value, (newVal) => {
  animateProgress()
  checkMilestone()
})

onMounted(() => {
  animateProgress()
})
</script>

<style scoped>
.progress-bar-whimsy {
  width: 100%;
  margin-bottom: var(--space-lg);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.progress-label {
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--text);
}

.progress-percentage {
  font-size: var(--text-xl);
  font-weight: bold;
  color: var(--gold);
}

.progress-track {
  position: relative;
  width: 100%;
  height: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  overflow: visible;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.3);
}

.progress-fill {
  position: relative;
  height: 100%;
  background: linear-gradient(90deg, var(--gold), var(--green));
  border-radius: 10px;
  transition: width 1s cubic-bezier(0.34, 1.56, 0.64, 1);
  overflow: hidden;
}

.progress-fill.animated {
  animation: progress-glow 1s ease-in-out;
}

.progress-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg,
    transparent,
    rgba(255, 255, 255, 0.3),
    transparent
  );
  animation: shimmer 2s ease-in-out infinite;
}

.progress-sparkle {
  position: absolute;
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  box-shadow: 0 0 10px white, 0 0 20px white;
  animation: sparkle-move 1.5s ease-in-out infinite;
}

.progress-sparkle:nth-child(1) {
  top: 20%;
  animation-delay: 0s;
}

.progress-sparkle:nth-child(2) {
  top: 50%;
  animation-delay: 0.5s;
}

.progress-sparkle:nth-child(3) {
  top: 80%;
  animation-delay: 1s;
}

.progress-milestone {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100%;
  pointer-events: none;
}

.milestone-marker {
  position: absolute;
  top: -2px;
  transform: translateX(-50%);
}

.milestone-dot {
  display: block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid var(--text-secondary);
  transition: all 0.3s ease;
}

.milestone-marker.achieved .milestone-dot {
  background: var(--gold);
  border-color: var(--gold);
  box-shadow: 0 0 10px var(--gold);
  animation: milestone-achieve 0.5s ease;
}

.milestone-marker.near .milestone-dot {
  background: rgba(232, 184, 75, 0.5);
  border-color: var(--gold);
  animation: milestone-pulse 1s ease-in-out infinite;
}

.milestone-label {
  position: absolute;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: var(--text-xs);
  color: var(--text-secondary);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.milestone-marker:hover .milestone-label {
  opacity: 1;
}

.progress-message {
  margin-top: var(--space-md);
  padding: var(--space-md);
  background: rgba(232, 184, 75, 0.1);
  border-left: 3px solid var(--gold);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text);
  line-height: 1.6;
}

.progress-encouragement {
  margin-top: var(--space-sm);
  text-align: center;
  font-size: var(--text-sm);
  color: var(--gold);
  font-style: italic;
  animation: fade-in-up 0.5s ease;
}

/* 动画 */
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}

@keyframes sparkle-move {
  0%, 100% {
    opacity: 0;
    transform: scale(0) translateX(0);
  }
  50% {
    opacity: 1;
    transform: scale(1) translateX(100px);
  }
}

@keyframes progress-glow {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.3); }
}

@keyframes milestone-achieve {
  0% { transform: scale(1); }
  50% { transform: scale(1.5); }
  100% { transform: scale(1); }
}

@keyframes milestone-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(232, 184, 75, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(232, 184, 75, 0); }
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .progress-track {
    height: 12px;
  }

  .milestone-dot {
    width: 16px;
    height: 16px;
  }

  .milestone-label {
    font-size: 10px;
    top: 20px;
  }
}
</style>
