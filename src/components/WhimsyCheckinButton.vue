<template>
  <div class="whimsy-checkin">
    <button
      class="checkin-btn-whimsy"
      @click="handleCheckin"
      :disabled="!canCheckin"
      :class="{ 'checked': !canCheckin }"
    >
      <span class="btn-content">
        <span class="btn-icon">{{ canCheckin ? '🚀' : '🎉' }}</span>
        <span class="btn-text">{{ checkinText }}</span>
      </span>
      <div v-if="canCheckin" class="btn-sparkle"></div>
    </button>

    <!-- 打卡成功庆祝效果 -->
    <transition name="celebration">
      <div v-if="showCelebration" class="celebration-overlay">
        <div class="fireworks-container">
          <div
            v-for="n in 20"
            :key="n"
            class="firework-particle"
            :style="getFireworkStyle(n)"
          ></div>
        </div>
        <div class="celebration-content">
          <div class="celebration-icon">🎊</div>
          <h3 class="celebration-title">{{ celebrationTitle }}</h3>
          <p class="celebration-message">{{ celebrationMessage }}</p>
          <button class="celebration-close" @click="closeCelebration">
            继续加油! 💪
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../store'

const store = useStore()
const showCelebration = ref(false)

const canCheckin = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return store.state.data.learningProgress.lastCheckin !== today
})

const streak = computed(() => store.streak.value)

const checkinText = computed(() => {
  if (!canCheckin.value) return '今天已完成打卡'
  return getCheckinGreeting()
})

const celebrationTitle = computed(() => {
  const messages = [
    '太棒了!亮哥今天也坚持学习!',
    '打卡成功!离财富自由又近了一步!',
    '今日目标达成!✨',
    '亮哥真自律!继续保持!🔥',
  ]
  return messages[Math.floor(Math.random() * messages.length)]
})

const celebrationMessage = computed(() => {
  const s = streak.value
  const nextMilestone = getNextMilestone(s)
  const daysToMilestone = nextMilestone - s

  if (s === 1) {
    return '开始就是成功的一半,继续加油!'
  } else if (daysToMilestone === 0) {
    return `恭喜达成 ${s} 天连续打卡里程碑!🏆`
  } else {
    return `连续打卡 ${s} 天,距离下一个里程碑还差 ${daysToMilestone} 天!`
  }
})

const getCheckinGreeting = () => {
  const hour = new Date().getHours()
  const greetings = []

  if (hour >= 5 && hour < 9) {
    greetings.push('早安,今天也要元气满满!', '早上好,学习模式开启!')
  } else if (hour >= 9 && hour < 12) {
    greetings.push('上午好,学习状态佳!', '上午学习效率高!')
  } else if (hour >= 12 && hour < 14) {
    greetings.push('午安,下午继续加油!', '下午学习开始!')
  } else if (hour >= 14 && hour < 18) {
    greetings.push('下午好,坚持就是胜利!', '下午学习加油!')
  } else if (hour >= 18 && hour < 22) {
    greetings.push('晚上好,今天也要完成目标!', '晚间学习模式!')
  } else {
    greetings.push('深夜学习,亮哥太自律!', '夜猫子模式,继续加油!')
  }

  return greetings[Math.floor(Math.random() * greetings.length)]
}

const getNextMilestone = (currentStreak) => {
  const milestones = [1, 7, 14, 30, 60, 100, 180, 365]
  for (const m of milestones) {
    if (m > currentStreak) return m
  }
  return currentStreak + 30
}

const getFireworkStyle = (index) => {
  const colors = ['#e8b84b', '#4ceca3', '#7c3aed', '#f472b6', '#60a5fa']
  const color = colors[Math.floor(Math.random() * colors.length)]
  const delay = (index * 0.1) + 's'
  const left = Math.random() * 100 + '%'
  const top = Math.random() * 100 + '%'

  return {
    '--firework-color': color,
    'animation-delay': delay,
    left,
    top
  }
}

const handleCheckin = () => {
  if (!canCheckin.value) return

  store.doCheckin()

  // 显示庆祝效果
  showCelebration.value = true

  // 3秒后自动关闭
  setTimeout(() => {
    closeCelebration()
  }, 3000)
}

const closeCelebration = () => {
  showCelebration.value = false
}
</script>

<style scoped>
.whimsy-checkin {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: var(--space-lg) 0;
}

.checkin-btn-whimsy {
  position: relative;
  padding: var(--space-xl) var(--space-3xl);
  font-size: var(--text-lg);
  font-weight: 600;
  border: 2px solid var(--gold);
  border-radius: 50px;
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.2), rgba(78, 204, 163, 0.1));
  color: var(--gold);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  overflow: hidden;
}

.checkin-btn-whimsy:hover:not(:disabled) {
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 15px 40px rgba(232, 184, 75, 0.4);
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.3), rgba(78, 204, 163, 0.2));
}

.checkin-btn-whimsy:active:not(:disabled) {
  transform: translateY(-2px) scale(1.02);
}

.checkin-btn-whimsy:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  border-color: var(--green);
  color: var(--green);
  background: linear-gradient(135deg, rgba(78, 204, 163, 0.2), rgba(78, 204, 163, 0.1));
}

.btn-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.btn-icon {
  font-size: var(--text-2xl);
  animation: pulse 2s ease-in-out infinite;
}

.btn-sparkle {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
  animation: sparkle 1.5s ease-in-out infinite;
  opacity: 0;
  transition: opacity 0.3s;
}

.checkin-btn-whimsy:hover .btn-sparkle {
  opacity: 1;
}

/* 庆祝覆盖层 */
.celebration-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

.fireworks-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.firework-particle {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--firework-color);
  box-shadow: 0 0 20px var(--firework-color), 0 0 40px var(--firework-color);
  animation: firework 1s ease-out forwards;
}

.celebration-content {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: var(--space-3xl);
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.9), rgba(78, 204, 163, 0.9));
  border-radius: var(--radius-2xl);
  backdrop-filter: blur(20px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  animation: scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  max-width: 90%;
  width: 400px;
}

.celebration-icon {
  font-size: 64px;
  margin-bottom: var(--space-lg);
  animation: bounce 1s ease-in-out infinite;
}

.celebration-title {
  font-size: var(--text-2xl);
  font-weight: bold;
  color: #0d0d1a;
  margin-bottom: var(--space-md);
}

.celebration-message {
  font-size: var(--text-base);
  color: #1a1a2e;
  margin-bottom: var(--space-xl);
  line-height: 1.6;
}

.celebration-close {
  padding: var(--space-md) var(--space-2xl);
  font-size: var(--text-base);
  font-weight: 600;
  border: none;
  border-radius: 25px;
  background: #0d0d1a;
  color: var(--gold);
  cursor: pointer;
  transition: all 0.3s ease;
}

.celebration-close:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
}

/* 动画 */
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

@keyframes sparkle {
  0%, 100% { transform: rotate(0deg); opacity: 0.3; }
  50% { transform: rotate(180deg); opacity: 0.8; }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes firework {
  0% {
    transform: scale(0) translateY(0);
    opacity: 1;
  }
  100% {
    transform: scale(1.5) translateY(-200px);
    opacity: 0;
  }
}

@keyframes scaleIn {
  from {
    transform: scale(0.5);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

/* 过渡动画 */
.celebration-enter-active,
.celebration-leave-active {
  transition: all 0.5s ease;
}

.celebration-enter-from {
  opacity: 0;
}

.celebration-leave-to {
  opacity: 0;
  transform: scale(1.2);
}

@media (max-width: 768px) {
  .checkin-btn-whimsy {
    padding: var(--space-lg) var(--space-2xl);
    font-size: var(--text-base);
  }

  .celebration-content {
    width: 90%;
    padding: var(--space-xl);
  }

  .celebration-icon {
    font-size: 48px;
  }

  .celebration-title {
    font-size: var(--text-xl);
  }
}
</style>
