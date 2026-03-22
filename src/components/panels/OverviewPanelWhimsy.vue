<template>
  <div class="overview-panel-whimsy">
    <!-- 动画统计卡片 -->
    <div class="stats-grid">
      <AnimatedStatCard
        icon="🔥"
        :value="streak"
        label="连续打卡"
        unit="天"
        :trend="streakTrend"
        :show-trend="true"
        :quote="getRandomEncouragement()"
        @click="navigateTo('history')"
      />

      <AnimatedStatCard
        icon="📚"
        :value="completedSkills"
        label="已学技能"
        unit="个"
        :trend="skillsTrend"
        :show-trend="true"
        :quote="'知识就是财富!'"
        @click="navigateTo('learning')"
      />

      <AnimatedStatCard
        icon="💰"
        :value="formatMoney(monthlyIncome)"
        label="本月收入"
        unit="元"
        :trend="incomeTrend"
        :show-trend="true"
        :quote="'收入稳步增长!'"
        @click="navigateTo('income')"
      />

      <AnimatedStatCard
        icon="📝"
        :value="notesCount"
        label="学习笔记"
        unit="篇"
        :trend="notesTrend"
        :show-trend="true"
        :quote="'记录成长点滴!'"
        @click="navigateTo('notes')"
      />
    </div>

    <!-- 愉悦打卡区域 -->
    <div class="card checkin-card">
      <h3>📅 每日打卡</h3>
      <WhimsyCheckinButton />

      <div class="checkin-info">
        <p>连续打卡: <span class="highlight">{{ streak }}天</span></p>
        <p>总学习天数: <span class="highlight">{{ learningDays }}天</span></p>
      </div>
    </div>

    <!-- 财务自由进度 -->
    <div class="card freedom-card">
      <h3>💼 财务自由进度</h3>
      <WhimsyProgressBar
        label="财务自由"
        :value="freedomProgress"
        :milestones="freedomMilestones"
        :message="getFreedomMessage()"
        :show-encouragement="true"
      />

      <div class="freedom-details">
        <div class="detail-item">
          <span>当前净资产</span>
          <span class="value">¥{{ formatMoney(totalNetWorth) }}</span>
        </div>
        <div class="detail-item">
          <span>所需本金</span>
          <span class="value">¥{{ formatMoney(requiredCapital) }}</span>
        </div>
        <div class="detail-item">
          <span>距目标缺口</span>
          <span class="value">¥{{ formatMoney(gap) }}</span>
        </div>
        <div class="detail-item">
          <span>预计所需年数</span>
          <span class="value">{{ yearsToFreedom }}年</span>
        </div>
      </div>
    </div>

    <!-- 学习进度概览 -->
    <div class="card progress-card">
      <h3>📈 学习进度概览</h3>
      <div class="progress-stats">
        <div class="progress-stat">
          <div class="progress-value">{{ learningProgress }}%</div>
          <div class="progress-label">总体完成度</div>
        </div>
        <div class="progress-stat">
          <div class="progress-value">{{ completedSkills }}</div>
          <div class="progress-label">已完成技能</div>
        </div>
        <div class="progress-stat">
          <div class="progress-value">{{ learningDays }}</div>
          <div class="progress-label">学习天数</div>
        </div>
      </div>
      <WhimsyProgressBar
        label="学习进度"
        :value="learningProgress"
        :milestones="learningMilestones"
        :show-encouragement="false"
      />
    </div>

    <!-- 本周行动清单 -->
    <div class="card action-card">
      <h3>🎯 本周行动清单</h3>
      <div class="action-list">
        <div
          v-for="action in weeklyActions"
          :key="action.id"
          class="action-item"
          :class="{ completed: action.completed }"
          @click="toggleAction(action)"
        >
          <input
            type="checkbox"
            :checked="action.completed"
            @click.stop
          >
          <span class="action-text">{{ action.text }}</span>
          <span v-if="action.completed" class="completion-emoji">✨</span>
        </div>
      </div>
      <div class="action-summary">
        <span>已完成: {{ completedCount }} / {{ weeklyActions.length }}</span>
        <WhimsyProgressBar
          v-if="completedCount > 0"
          label="本周任务"
          :value="taskProgress"
          :show-encouragement="false"
          :milestones="[]"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useStore } from '../../store'
import AnimatedStatCard from '../AnimatedStatCard.vue'
import WhimsyCheckinButton from '../WhimsyCheckinButton.vue'
import WhimsyProgressBar from '../WhimsyProgressBar.vue'
import { getRandomQuote } from '../../utils/whimsyQuotes'
import { inject } from 'vue'

const store = useStore()
const toast = inject('toast')

// 计算属性
const streak = computed(() => store.streak.value)
const completedSkills = computed(() => store.completedSkills.value)
const monthlyIncome = computed(() => store.monthlyIncome.value)
const notesCount = computed(() => store.notesCount.value)
const learningProgress = computed(() => store.learningProgress.value)
const learningDays = computed(() => store.state.data.learningProgress.learningDays)

const netWorth = computed(() => store.state.data.netWorth)

const totalNetWorth = computed(() => {
  const { stocks, realEstate, cash, debt } = netWorth.value
  return Math.max(0, stocks + realEstate + cash - debt) * 10000
})

const requiredCapital = computed(() => {
  return (netWorth.value.targetIncome * 10000) / (netWorth.value.expectedReturn / 100)
})

const gap = computed(() => {
  return Math.max(0, requiredCapital.value - totalNetWorth.value)
})

const yearsToFreedom = computed(() => {
  if (gap.value === 0) return 0
  const annualReturn = netWorth.value.expectedReturn / 100
  return Math.ceil(Math.log(requiredCapital.value / totalNetWorth.value) / Math.log(1 + annualReturn))
})

const freedomProgress = computed(() => {
  if (requiredCapital.value === 0) return 100
  return Math.min(100, Math.round((totalNetWorth.value / requiredCapital.value) * 100))
})

// 趋势数据 (模拟)
const streakTrend = computed(() => 15) // 连续打卡增长15%
const skillsTrend = computed(() => 8)  // 技能增长8%
const incomeTrend = computed(() => 12) // 收入增长12%
const notesTrend = computed(() => 5)   // 笔记增长5%

// 财务自由里程碑
const freedomMilestones = computed(() => [
  { value: 10, label: '起步' },
  { value: 25, label: '小成' },
  { value: 50, label: '过半' },
  { value: 75, label: '冲刺' },
  { value: 100, label: '自由!' }
])

// 学习里程碑
const learningMilestones = computed(() => [
  { value: 20, label: '入门' },
  { value: 50, label: '进阶' },
  { value: 80, label: '精通' },
  { value: 100, label: '完成!' }
])

// 每周行动清单
const weeklyActions = ref([
  { id: 1, text: '学习3个核心知识点', completed: false },
  { id: 2, text: '记录本周收入数据', completed: false },
  { id: 3, text: '复习已学技能', completed: false },
  { id: 4, text: '完成一次打卡', completed: false },
  { id: 5, text: '写一篇学习笔记', completed: false },
])

const completedCount = computed(() => {
  return weeklyActions.value.filter(a => a.completed).length
})

const taskProgress = computed(() => {
  return Math.round((completedCount.value / weeklyActions.value.length) * 100)
})

// 方法
const formatMoney = (value) => {
  if (value >= 100000000) {
    return (value / 100000000).toFixed(2) + '亿'
  } else if (value >= 10000) {
    return (value / 10000).toFixed(2) + '万'
  } else {
    return value.toLocaleString()
  }
}

const getFreedomMessage = () => {
  const progress = freedomProgress.value
  if (progress < 10) return '起步阶段,每个积累都珍贵! 💪'
  if (progress < 30) return '正在稳步前进,继续加油! 🚀'
  if (progress < 50) return '半程达成,亮哥很棒! 🌟'
  if (progress < 70) return '冲刺阶段,终点在望! 🔥'
  if (progress < 90) return '即将实现,坚持就是胜利! 🏆'
  return '恭喜亮哥,财务自由达成! 🎉'
}

const getRandomEncouragement = () => {
  const encouragements = [
    '坚持就是胜利!',
    '亮哥太自律了!',
    '每一天都算数!',
    '离财富自由又近了一步!',
    '这种坚持令人敬佩!'
  ]
  return getRandomQuote(encouragements)
}

const navigateTo = (tab) => {
  store.setActiveTab(tab)
}

const toggleAction = (action) => {
  action.completed = !action.completed

  if (action.completed) {
    // 显示任务完成提示
    const messages = [
      '🎉 任务完成!',
      '✨ 又完成一项!',
      '💪 亮哥真棒!',
      '🌟 继续加油!'
    ]
    toast.success(messages[Math.floor(Math.random() * messages.length)])
  }
}

// 监听任务完成
watch(taskProgress, (newProgress, oldProgress) => {
  // 任务全部完成时的庆祝
  if (newProgress === 100 && oldProgress < 100) {
    setTimeout(() => {
      toast.achievement('本周任务全部完成!亮哥太棒了! 🎉')
    }, 500)
  }
})

// 监听里程碑达成
watch(freedomProgress, (newProgress, oldProgress) => {
  freedomMilestones.value.forEach(milestone => {
    if (oldProgress < milestone.value && newProgress >= milestone.value) {
      setTimeout(() => {
        toast.milestone(`财务自由里程碑: ${milestone.label}! 🎯`)
      }, 500)
    }
  })
})

onMounted(() => {
  // 显示欢迎消息
  const hour = new Date().getHours()
  let greeting = '你好,亮哥!'

  if (hour >= 5 && hour < 9) greeting = '早上好,亮哥!新的一天开始了! 🌅'
  else if (hour >= 9 && hour < 12) greeting = '上午好,亮哥!学习状态佳! ☀️'
  else if (hour >= 12 && hour < 14) greeting = '午安,亮哥!下午继续加油! 🌤️'
  else if (hour >= 14 && hour < 18) greeting = '下午好,亮哥!坚持就是胜利! 🌞'
  else if (hour >= 18 && hour < 22) greeting = '晚上好,亮哥!今天也要完成目标! 🌆'
  else greeting = '亮哥这么晚还在学习,太自律了! 🌙'

  setTimeout(() => {
    toast.info(greeting)
  }, 1000)
})
</script>

<style scoped>
.overview-panel-whimsy {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-md);
}

.checkin-card {
  background: linear-gradient(135deg, rgba(78, 204, 163, 0.1), rgba(69, 123, 157, 0.05));
  border: 2px solid rgba(78, 204, 163, 0.2);
}

.checkin-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  align-items: center;
}

.checkin-info {
  display: flex;
  gap: var(--space-xl);
  color: var(--text-secondary);
  justify-content: center;
  margin-top: var(--space-md);
}

.highlight {
  color: var(--gold);
  font-weight: bold;
}

.freedom-card,
.progress-card {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(78, 204, 163, 0.05));
  border: 2px solid rgba(232, 184, 75, 0.2);
}

.freedom-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-md);
  margin-top: var(--space-lg);
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
}

.detail-item .value {
  color: var(--gold);
  font-weight: bold;
}

.progress-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.progress-stat {
  text-align: center;
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
}

.progress-value {
  font-size: var(--text-3xl);
  color: var(--gold);
  font-weight: bold;
  margin-bottom: var(--space-xs);
}

.progress-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.action-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.04);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.action-item:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(232, 184, 75, 0.3);
}

.action-item.completed {
  opacity: 0.6;
  text-decoration: line-through;
}

.action-item.completed .action-text {
  color: var(--green);
}

.completion-emoji {
  margin-left: auto;
  font-size: var(--text-lg);
}

.action-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: var(--gold);
}

.action-summary {
  text-align: center;
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-top: var(--space-md);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .checkin-info {
    flex-direction: column;
    gap: var(--space-sm);
    text-align: center;
  }

  .freedom-details {
    grid-template-columns: 1fr;
  }

  .progress-stats {
    grid-template-columns: 1fr;
  }
}
</style>
