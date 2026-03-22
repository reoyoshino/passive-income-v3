<template>
  <div class="achievements-panel">
    <!-- 成就概览 -->
    <div class="card achievements-overview">
      <h3>🏆 成就系统</h3>
      <div class="overview-stats">
        <div class="stat-item" v-for="stat in overviewStats" :key="stat.label">
          <div class="stat-value" :class="stat.animation">
            <span class="stat-number">{{ stat.value }}</span>
            <span class="stat-suffix" v-if="stat.suffix">{{ stat.suffix }}</span>
          </div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
      <div class="progress-bar progress-bar-lg">
        <div class="progress-fill" :style="{ width: progress + '%' }">
          <div class="progress-shine"></div>
        </div>
      </div>
      <div class="progress-label">
        <span>完成度</span>
        <span class="progress-percent">{{ progress }}%</span>
      </div>
    </div>

    <!-- 成就分类标签 -->
    <div class="category-tabs">
      <button 
        v-for="cat in categories" 
        :key="cat.id"
        :class="['category-tab', { active: activeCategory === cat.id }]"
        @click="activeCategory = cat.id"
      >
        <span class="tab-icon">{{ cat.icon }}</span>
        <span class="tab-name">{{ cat.name }}</span>
        <span class="tab-count">{{ getCategoryCount(cat.id) }}</span>
      </button>
    </div>

    <!-- 成就列表 -->
    <div class="card achievements-list">
      <div class="list-header">
        <h3>{{ getCategoryName(activeCategory) }}</h3>
        <div class="filter-tabs">
          <button 
            :class="['btn', 'btn-sm', { active: filter === 'all' }]"
            @click="filter = 'all'"
          >
            全部
          </button>
          <button 
            :class="['btn', 'btn-sm', { active: filter === 'unlocked' }]"
            @click="filter = 'unlocked'"
          >
            已解锁
          </button>
          <button 
            :class="['btn', 'btn-sm', { active: filter === 'locked' }]"
            @click="filter = 'locked'"
          >
            未解锁
          </button>
        </div>
      </div>

      <TransitionGroup name="achievement" tag="div" class="achievements-grid">
        <div 
          v-for="(achievement, index) in filteredAchievements" 
          :key="achievement.id"
          :class="['achievement-card', { unlocked: achievement.unlocked, 'just-unlocked': achievement.justUnlocked }]"
          :style="{ '--delay': index * 0.05 + 's' }"
        >
          <div class="achievement-glow" v-if="achievement.unlocked"></div>
          <div class="achievement-icon" :class="{ shaking: achievement.unlocked && Math.random() > 0.7 }">
            <span v-if="achievement.unlocked" class="icon-content">{{ achievement.icon }}</span>
            <span v-else class="locked-icon">🔒</span>
          </div>
          <div class="achievement-info">
            <div class="achievement-name">{{ achievement.name }}</div>
            <div class="achievement-desc">{{ achievement.description }}</div>
            <div class="achievement-progress" v-if="!achievement.unlocked && achievement.progress !== undefined">
              <div class="progress-bar">
                <div 
                  class="progress-fill"
                  :class="{ animating: achievement.progress < achievement.target }"
                  :style="{ width: getProgressPercent(achievement) + '%' }"
                ></div>
              </div>
              <span class="progress-text">
                <span class="current">{{ achievement.progress }}</span>
                <span class="separator">/</span>
                <span class="target">{{ achievement.target }}</span>
                <span class="percent">({{ getProgressPercent(achievement) }}%)</span>
              </span>
            </div>
            <div class="achievement-reward" v-if="achievement.unlocked">
              <span class="reward-badge">+{{ achievement.reward }} 积分</span>
            </div>
          </div>
          <div class="achievement-badge" v-if="achievement.unlocked">
            <div class="badge-check">✓</div>
          </div>
        </div>
      </TransitionGroup>
      
      <!-- 空状态 -->
      <div v-if="filteredAchievements.length === 0" class="empty-state">
        <span class="empty-icon">🎖️</span>
        <p>该分类下暂无成就</p>
      </div>
    </div>

    <!-- 里程碑时间线 -->
    <div class="card milestones">
      <h3>🎯 成长里程碑</h3>
      <div class="milestones-timeline">
        <div 
          v-for="(milestone, index) in milestones" 
          :key="milestone.id"
          :class="['milestone-item', { completed: milestone.completed, 'in-progress': milestone.inProgress }]"
          :style="{ '--delay': index * 0.1 + 's' }"
        >
          <div class="milestone-connector" v-if="index < milestones.length - 1"></div>
          <div class="milestone-marker">
            <span v-if="milestone.completed" class="check-icon">✓</span>
            <span v-else-if="milestone.inProgress" class="progress-icon">◐</span>
            <span v-else class="number-icon">{{ index + 1 }}</span>
          </div>
          <div class="milestone-content">
            <div class="milestone-header">
              <div class="milestone-name">{{ milestone.name }}</div>
              <div class="milestone-badge" v-if="milestone.completed">
                <span class="badge-star">⭐</span>
              </div>
            </div>
            <div class="milestone-desc">{{ milestone.description }}</div>
            <div class="milestone-progress" v-if="!milestone.completed">
              <div class="progress-bar progress-bar-sm">
                <div class="progress-fill" :style="{ width: milestone.progress + '%' }"></div>
              </div>
              <span class="milestone-progress-text">{{ milestone.current }} / {{ milestone.target }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 荣誉墙 -->
    <div class="card honor-wall">
      <h3>🌟 荣誉墙</h3>
      <TransitionGroup name="honor" tag="div" class="honor-list" v-if="honorList.length > 0">
        <div v-for="honor in honorList" :key="honor.id" class="honor-item">
          <div class="honor-glow"></div>
          <div class="honor-icon">{{ honor.icon }}</div>
          <div class="honor-info">
            <div class="honor-title">{{ honor.title }}</div>
            <div class="honor-desc">{{ honor.description }}</div>
            <div class="honor-date">{{ honor.date }}</div>
          </div>
          <div class="honor-reward">+{{ honor.reward }}</div>
        </div>
      </TransitionGroup>
      <div v-else class="empty-state">
        <span class="empty-icon">🏆</span>
        <p>暂无荣誉记录，继续努力解锁成就吧！</p>
        <p class="empty-hint">每解锁成就会自动添加到荣誉墙</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from '../../store'

const store = useStore()
const filter = ref('all')
const activeCategory = ref('all')

// 分类定义
const categories = [
  { id: 'all', icon: '🎖️', name: '全部成就' },
  { id: 'learning', icon: '📚', name: '学习成就' },
  { id: 'checkin', icon: '🔥', name: '连续打卡' },
  { id: 'notes', icon: '📝', name: '笔记成就' },
  { id: 'income', icon: '💰', name: '财务里程碑' },
  { id: 'stock', icon: '📈', name: '投资成就' },
  { id: 'social', icon: '🤝', name: '社交成就' },
]

// 成就数据 - 增强版
const achievements = ref([
  // 学习成就
  { id: 1, category: 'learning', icon: '📚', name: '初学者', description: '完成第一个技能学习', target: 1, reward: 10 },
  { id: 2, category: 'learning', icon: '📖', name: '学而不厌', description: '完成5个技能学习', target: 5, reward: 50 },
  { id: 3, category: 'learning', icon: '🎓', name: '技能达人', description: '完成10个技能学习', target: 10, reward: 100 },
  { id: 4, category: 'learning', icon: '🏅', name: '技能大师', description: '完成20个技能学习', target: 20, reward: 200 },
  { id: 5, category: 'learning', icon: '👑', name: '全能专家', description: '完成30个技能学习', target: 30, reward: 300 },
  
  // 打卡成就 - 连续性
  { id: 6, category: 'checkin', icon: '🔥', name: '第一天', description: '连续打卡1天', target: 1, reward: 10 },
  { id: 7, category: 'checkin', icon: '💪', name: '坚持不懈', description: '连续打卡7天', target: 7, reward: 70 },
  { id: 8, category: 'checkin', icon: '🌟', name: '周冠军', description: '连续打卡14天', target: 14, reward: 140 },
  { id: 9, category: 'checkin', icon: '⭐', name: '月度之星', description: '连续打卡30天', target: 30, reward: 300 },
  { id: 10, category: 'checkin', icon: '🏆', name: '年度传奇', description: '连续打卡100天', target: 100, reward: 1000 },
  { id: 11, category: 'checkin', icon: '💎', name: '千日王者', description: '连续打卡365天', target: 365, reward: 3650 },
  
  // 笔记成就
  { id: 12, category: 'notes', icon: '📝', name: '笔记新人', description: '创建第一篇笔记', target: 1, reward: 10 },
  { id: 13, category: 'notes', icon: '✍️', name: '笔记达人', description: '创建10篇笔记', target: 10, reward: 100 },
  { id: 14, category: 'notes', icon: '📕', name: '知识库', description: '创建50篇笔记', target: 50, reward: 500 },
  { id: 15, category: 'notes', icon: '📚', name: '笔记大师', description: '创建100篇笔记', target: 100, reward: 1000 },
  
  // 收入成就 - 财务里程碑
  { id: 16, category: 'income', icon: '💰', name: '第一笔', description: '记录第一笔被动收入', target: 1, reward: 10 },
  { id: 17, category: 'income', icon: '💵', name: '千元户', description: '累计被动收入1000元', target: 1000, reward: 100 },
  { id: 18, category: 'income', icon: '💎', name: '万元户', description: '累计被动收入1万元', target: 10000, reward: 500 },
  { id: 19, category: 'income', icon: '🎰', name: '十万富翁', description: '累计被动收入10万元', target: 100000, reward: 2000 },
  { id: 20, category: 'income', icon: '🤑', name: '百万人生', description: '累计被动收入100万元', target: 1000000, reward: 10000 },
  { id: 21, category: 'income', icon: '🚀', name: '千万富翁', description: '累计被动收入1000万元', target: 10000000, reward: 50000 },
  
  // 股票/投资成就
  { id: 22, category: 'stock', icon: '📈', name: '新股民', description: '添加第一只自选股', target: 1, reward: 10 },
  { id: 23, category: 'stock', icon: '📊', name: '组合师', description: '创建第一个持仓', target: 1, reward: 10 },
  { id: 24, category: 'stock', icon: '🎯', name: '组合达人', description: '持仓5只股票', target: 5, reward: 50 },
  { id: 25, category: 'stock', icon: '💼', name: '资深投资人', description: '持仓10只股票', target: 10, reward: 100 },
  { id: 26, category: 'stock', icon: '🏦', name: '组合大师', description: '持仓20只股票', target: 20, reward: 200 },
  
  // 社交成就
  { id: 27, category: 'social', icon: '👋', name: '初次互动', description: '首次使用分享功能', target: 1, reward: 10 },
  { id: 28, category: 'social', icon: '📤', name: '分享达人', description: '分享内容5次', target: 5, reward: 50 },
  { id: 29, category: 'social', icon: '🌐', name: '传播者', description: '分享内容20次', target: 20, reward: 200 },
])

// 里程碑数据
const milestones = computed(() => {
  const completedSkills = store.state.data.learningProgress.completedSkills.length
  return [
    { 
      id: 1, 
      name: '入门阶段', 
      description: '完成5个技能学习', 
      target: 5, 
      current: completedSkills,
      completed: completedSkills >= 5,
      inProgress: completedSkills > 0 && completedSkills < 5,
      progress: Math.min(100, (completedSkills / 5) * 100)
    },
    { 
      id: 2, 
      name: '基础阶段', 
      description: '完成10个技能学习', 
      target: 10, 
      current: completedSkills,
      completed: completedSkills >= 10,
      inProgress: completedSkills >= 5 && completedSkills < 10,
      progress: Math.min(100, (completedSkills / 10) * 100)
    },
    { 
      id: 3, 
      name: '进阶阶段', 
      description: '完成20个技能学习', 
      target: 20, 
      current: completedSkills,
      completed: completedSkills >= 20,
      inProgress: completedSkills >= 10 && completedSkills < 20,
      progress: Math.min(100, (completedSkills / 20) * 100)
    },
    { 
      id: 4, 
      name: '高级阶段', 
      description: '完成30个技能学习', 
      target: 30, 
      current: completedSkills,
      completed: completedSkills >= 30,
      inProgress: completedSkills >= 20 && completedSkills < 30,
      progress: Math.min(100, (completedSkills / 30) * 100)
    },
    { 
      id: 5, 
      name: '专家阶段', 
      description: '完成50个技能学习', 
      target: 50, 
      current: completedSkills,
      completed: completedSkills >= 50,
      inProgress: completedSkills >= 30 && completedSkills < 50,
      progress: Math.min(100, (completedSkills / 50) * 100)
    },
  ]
})

// 荣誉记录
const honorList = ref([])

// 计算属性
const totalCount = computed(() => achievements.value.length)

const unlockedCount = computed(() => {
  const completedSkills = store.state.data.learningProgress.completedSkills.length
  const streak = store.state.data.learningProgress.streak
  const notesCount = store.state.data.notes.length
  const totalIncome = store.state.data.incomeData.total
  
  let unlocked = 0
  
  achievements.value.forEach(a => {
    const current = getCurrentValue(a)
    if (current >= a.target) unlocked++
  })
  
  return unlocked
})

const overviewStats = computed(() => {
  const completedSkills = store.state.data.learningProgress.completedSkills.length
  const streak = store.state.data.learningProgress.streak
  const notesCount = store.state.data.notes.length
  const totalIncome = store.state.data.incomeData.total
  
  return [
    { value: unlockedCount.value, label: '已解锁', suffix: '', animation: 'count-up' },
    { value: totalCount.value, label: '总成就', suffix: '', animation: '' },
    { value: streak, label: '连续打卡', suffix: '天', animation: 'pulse' },
    { value: completedSkills, label: '已学技能', suffix: '个', animation: '' },
  ]
})

const progress = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((unlockedCount.value / totalCount.value) * 100)
})

// 获取当前值
const getCurrentValue = (achievement) => {
  const completedSkills = store.state.data.learningProgress.completedSkills.length
  const streak = store.state.data.learningProgress.streak
  const notesCount = store.state.data.notes.length
  const totalIncome = store.state.data.incomeData.total
  
  switch (achievement.condition) {
    case 'skills': return completedSkills
    case 'streak': return streak
    case 'notes': return notesCount
    case 'income': return totalIncome
    case 'stocks': return store.state.data.stocks.watchlist.length
    case 'portfolio': return store.state.data.stocks.portfolio.length
    case 'share': return store.state.data.shares?.length || 0
    default: return 0
  }
}

const filteredAchievements = computed(() => {
  const completedSkills = store.state.data.learningProgress.completedSkills.length
  const streak = store.state.data.learningProgress.streak
  const notesCount = store.state.data.notes.length
  const totalIncome = store.state.data.incomeData.total
  
  const processed = achievements.value.map(a => {
    const progress = getCurrentValue(a)
    return {
      ...a,
      progress,
      unlocked: progress >= a.target,
      condition: a.condition || getConditionByCategory(a.category)
    }
  })
  
  // 分类筛选
  let filtered = processed
  if (activeCategory.value !== 'all') {
    filtered = filtered.filter(a => a.category === activeCategory.value)
  }
  
  // 状态筛选
  if (filter.value === 'unlocked') {
    return filtered.filter(a => a.unlocked)
  } else if (filter.value === 'locked') {
    return filtered.filter(a => !a.unlocked)
  }
  return filtered
})

// 根据分类获取条件类型
const getConditionByCategory = (category) => {
  const map = {
    'learning': 'skills',
    'checkin': 'streak',
    'notes': 'notes',
    'income': 'income',
    'stock': 'stocks',
    'social': 'share'
  }
  return map[category] || 'skills'
}

// 获取分类名称
const getCategoryName = (categoryId) => {
  const cat = categories.find(c => c.id === categoryId)
  return cat ? cat.name : '全部成就'
}

// 获取分类数量
const getCategoryCount = (categoryId) => {
  if (categoryId === 'all') return achievements.value.length
  return achievements.value.filter(a => a.category === categoryId).length
}

// 获取进度百分比
const getProgressPercent = (achievement) => {
  if (!achievement.progress || !achievement.target) return 0
  return Math.min(100, Math.round((achievement.progress / achievement.target) * 100))
}
</script>

<style scoped>
.achievements-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

/* ===== 成就概览 ===== */
.achievements-overview h3 {
  color: var(--gold);
  margin-bottom: var(--space-lg);
}

.overview-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.stat-item {
  text-align: center;
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  transition: all 0.3s ease;
}

.stat-item:hover {
  background: rgba(255, 255, 255, 0.06);
  transform: translateY(-2px);
}

.stat-value {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--gold);
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
}

.stat-number {
  display: inline-block;
}

.stat-suffix {
  font-size: var(--text-sm);
  opacity: 0.7;
}

.stat-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  margin-top: var(--space-xs);
}

/* 数字动画 */
.count-up {
  animation: countUp 0.6s ease-out;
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

.pulse {
  animation: pulse 2s infinite;
}

/* 进度条 */
.progress-bar-lg {
  height: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--gold-gradient);
  border-radius: var(--radius-full);
  transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.progress-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.3),
    transparent
  );
  animation: shine 2s infinite;
}

@keyframes shine {
  0% { left: -100%; }
  50%, 100% { left: 100%; }
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-top: var(--space-sm);
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.progress-percent {
  color: var(--gold);
  font-weight: var(--font-semibold);
}

/* ===== 分类标签 ===== */
.category-tabs {
  display: flex;
  gap: var(--space-sm);
  overflow-x: auto;
  padding-bottom: var(--space-sm);
  scrollbar-width: thin;
}

.category-tab {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.category-tab:hover {
  border-color: var(--gold);
  color: var(--text);
}

.category-tab.active {
  background: var(--gold);
  border-color: var(--gold);
  color: var(--text-inverse);
}

.tab-icon {
  font-size: var(--text-base);
}

.tab-count {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
}

.category-tab.active .tab-count {
  background: rgba(0, 0, 0, 0.2);
}

/* ===== 成就列表 ===== */
.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
  flex-wrap: wrap;
  gap: var(--space-md);
}

.list-header h3 {
  color: var(--gold);
}

.filter-tabs {
  display: flex;
  gap: var(--space-sm);
}

.filter-tabs .btn {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-secondary);
}

.filter-tabs .btn.active {
  background: var(--gold);
  border-color: var(--gold);
  color: var(--text-inverse);
}

.filter-tabs .btn:hover:not(.active) {
  border-color: var(--gold);
  color: var(--text);
}

/* 成就卡片网格 */
.achievements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--space-md);
}

/* 成就卡片 */
.achievement-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  padding: var(--space-lg);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  opacity: 0.5;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  animation: fadeInUp 0.5s ease backwards;
  animation-delay: var(--delay, 0s);
}

.achievement-card.unlocked {
  opacity: 1;
  border-color: rgba(232, 184, 75, 0.4);
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.08), rgba(78, 204, 163, 0.04));
}

.achievement-card.just-unlocked {
  animation: unlockedPop 0.6s ease;
}

@keyframes unlockedPop {
  0% { transform: scale(1); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
}

.achievement-card:hover {
  transform: translateY(-4px);
  border-color: var(--gold);
  box-shadow: 0 8px 24px rgba(232, 184, 75, 0.15);
}

.achievement-glow {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(232, 184, 75, 0.15) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.achievement-card.unlocked:hover .achievement-glow {
  opacity: 1;
}

/* 图标 */
.achievement-icon {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-2xl);
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-lg);
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.achievement-card.unlocked .achievement-icon {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.3), rgba(212, 160, 23, 0.2));
  box-shadow: 0 4px 12px rgba(232, 184, 75, 0.2);
}

.achievement-icon.shaking {
  animation: iconShake 0.5s ease;
}

@keyframes iconShake {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-10deg); }
  75% { transform: rotate(10deg); }
}

.locked-icon {
  opacity: 0.4;
}

.icon-content {
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

/* 成就信息 */
.achievement-info {
  flex: 1;
  min-width: 0;
}

.achievement-name {
  font-weight: var(--font-semibold);
  font-size: var(--text-base);
  margin-bottom: var(--space-xs);
  color: var(--text);
}

.achievement-card.unlocked .achievement-name {
  color: var(--gold);
}

.achievement-desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: 1.5;
}

/* 进度条 */
.achievement-progress {
  margin-top: var(--space-md);
}

.achievement-progress .progress-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.achievement-progress .progress-fill {
  background: linear-gradient(90deg, var(--gold), var(--gold-light));
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.achievement-progress .progress-fill.animating {
  animation: progressGlow 1.5s infinite;
}

@keyframes progressGlow {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.2); }
}

.progress-text {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: var(--space-xs);
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.progress-text .current {
  color: var(--gold);
  font-weight: var(--font-semibold);
}

.progress-text .separator {
  opacity: 0.5;
}

.progress-text .percent {
  color: var(--green);
  margin-left: var(--space-xs);
}

/* 奖励 */
.achievement-reward {
  margin-top: var(--space-sm);
}

.reward-badge {
  display: inline-block;
  padding: 2px 10px;
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.2), rgba(78, 204, 163, 0.1));
  border: 1px solid rgba(232, 184, 75, 0.3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  color: var(--gold);
}

/* 徽章 */
.achievement-badge {
  flex-shrink: 0;
}

.badge-check {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--green);
  color: white;
  border-radius: 50%;
  font-size: var(--text-sm);
  font-weight: bold;
  animation: badgePop 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

@keyframes badgePop {
  0% { transform: scale(0); }
  100% { transform: scale(1); }
}

/* ===== 成就动画过渡 ===== */
.achievement-enter-active {
  transition: all 0.4s ease;
}

.achievement-leave-active {
  transition: all 0.3s ease;
}

.achievement-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.achievement-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.achievement-move {
  transition: transform 0.4s ease;
}

/* ===== 里程碑 ===== */
.milestones h3 {
  color: var(--gold);
  margin-bottom: var(--space-lg);
}

.milestones-timeline {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.milestone-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  padding: var(--space-md) 0;
  position: relative;
  animation: fadeInUp 0.5s ease backwards;
  animation-delay: var(--delay, 0s);
}

.milestone-connector {
  position: absolute;
  left: 23px;
  top: 56px;
  width: 2px;
  height: calc(100% - 40px);
  background: var(--border);
  transition: background 0.3s ease;
}

.milestone-item.completed .milestone-connector {
  background: var(--green);
}

.milestone-marker {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  font-weight: var(--font-bold);
  flex-shrink: 0;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
}

.milestone-item.completed .milestone-marker {
  background: linear-gradient(135deg, var(--green), var(--green-dark));
  box-shadow: 0 4px 12px rgba(78, 204, 163, 0.4);
}

.milestone-item.in-progress .milestone-marker {
  background: linear-gradient(135deg, var(--gold), var(--gold-dark));
  box-shadow: 0 4px 12px rgba(232, 184, 75, 0.4);
  animation: pulse 2s infinite;
}

.check-icon {
  font-size: var(--text-xl);
  color: white;
}

.progress-icon {
  font-size: var(--text-xl);
  color: white;
}

.number-icon {
  font-size: var(--text-sm);
  color: var(--text-muted);
}

.milestone-content {
  flex: 1;
  padding-top: var(--space-xs);
}

.milestone-header {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-xs);
}

.milestone-name {
  font-weight: var(--font-semibold);
  color: var(--text);
}

.milestone-item.completed .milestone-name {
  color: var(--green);
}

.milestone-item.in-progress .milestone-name {
  color: var(--gold);
}

.milestone-badge {
  animation: starSpin 1s ease;
}

@keyframes starSpin {
  0% { transform: rotate(0deg) scale(0); }
  50% { transform: rotate(180deg) scale(1.2); }
  100% { transform: rotate(360deg) scale(1); }
}

.milestone-desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.milestone-progress {
  margin-top: var(--space-sm);
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.progress-bar-sm {
  height: 4px;
  flex: 1;
}

.milestone-progress-text {
  font-size: var(--text-xs);
  color: var(--text-muted);
  white-space: nowrap;
}

/* ===== 荣誉墙 ===== */
.honor-wall h3 {
  color: var(--gold);
  margin-bottom: var(--space-lg);
}

.honor-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.honor-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-lg);
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.08), rgba(78, 204, 163, 0.04));
  border: 1px solid rgba(232, 184, 75, 0.3);
  border-radius: var(--radius-xl);
  position: relative;
  overflow: hidden;
}

.honor-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at top right, rgba(232, 184, 75, 0.15), transparent 60%);
  pointer-events: none;
}

.honor-icon {
  font-size: var(--text-3xl);
  filter: drop-shadow(0 2px 8px rgba(232, 184, 75, 0.4));
}

.honor-info {
  flex: 1;
}

.honor-title {
  font-weight: var(--font-semibold);
  color: var(--gold);
  margin-bottom: var(--space-xs);
}

.honor-desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-xs);
}

.honor-date {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.honor-reward {
  padding: var(--space-sm) var(--space-md);
  background: linear-gradient(135deg, var(--green), var(--green-dark));
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: white;
}

/* 荣誉动画 */
.honor-enter-active {
  transition: all 0.5s ease;
}

.honor-leave-active {
  transition: all 0.3s ease;
}

.honor-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.honor-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

/* ===== 空状态 ===== */
.empty-state {
  text-align: center;
  padding: var(--space-2xl);
  color: var(--text-secondary);
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: var(--space-md);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.empty-hint {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-top: var(--space-sm);
}

/* ===== 基础动画 ===== */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

/* ===== 响应式设计 ===== */
@media (max-width: 768px) {
  .overview-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .achievements-grid {
    grid-template-columns: 1fr;
  }
  
  .list-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-tabs {
    justify-content: center;
  }
  
  .category-tabs {
    justify-content: flex-start;
  }
  
  .milestone-marker {
    width: 40px;
    height: 40px;
  }
  
  .milestone-connector {
    left: 19px;
  }
}

@media (max-width: 480px) {
  .overview-stats {
    grid-template-columns: 1fr;
  }
  
  .achievement-card {
    padding: var(--space-md);
  }
  
  .achievement-icon {
    width: 48px;
    height: 48px;
  }
}
</style>
