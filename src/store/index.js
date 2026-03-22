import { reactive, computed, watch } from 'vue'
import dataManager from '../utils/dataManager.js'

// 默认数据结构
const defaultData = {
  version: '4.0.0',
  exportDate: null,
  // 学习进度
  learningProgress: {
    completedSkills: [],
    completedKnowledge: [],
    streak: 0,
    lastCheckin: null,
    learningDays: 0,
  },
  // 收入数据
  incomeData: {
    monthly: {},
    total: 0,
  },
  // 笔记
  notes: [],
  // 里程碑
  milestones: {
    completed: [],
    achievements: {},
  },
  // 历史记录
  history: [],
  // 提醒设置
  reminders: {
    checkin: true,
    learning: true,
    income: true,
  },
  // 净资产信息
  netWorth: {
    stocks: 0,
    realEstate: 0,
    cash: 0,
    debt: 0,
    targetIncome: 100,
    expectedReturn: 8,
  },
  // 周行动清单
  weeklyActions: [
    { id: 1, text: '学习3个核心知识点', completed: false },
    { id: 2, text: '记录本周收入数据', completed: false },
    { id: 3, text: '复习已学技能', completed: false },
    { id: 4, text: '完成一次打卡', completed: false },
    { id: 5, text: '写一篇学习笔记', completed: false },
  ],
  // 股票数据
  stocks: {
    portfolio: [],
    watchlist: [],
  },
  // 设置
  settings: {
    theme: 'dark',
    language: 'zh-CN',
  },
}

// 状态管理
const state = reactive({
  data: { ...defaultData },
  activeTab: 'overview',
  toast: null,
  modal: null,
  currentUser: null,  // 当前登录用户
})

// 从 localStorage 加载数据
const loadData = () => {
  try {
    const saved = localStorage.getItem('passiveIncomeData')
    if (saved) {
      const parsed = JSON.parse(saved)
      // 执行数据迁移
      const migrationResult = dataManager.migrateData({ ...defaultData, ...parsed })
      state.data = migrationResult.data
      
      if (migrationResult.migrated) {
        console.log('数据已迁移:', migrationResult.migrationPath)
      }
    }
  } catch (error) {
    console.error('Failed to load data:', error)
  }
}

// 保存数据到 localStorage
const saveData = () => {
  try {
    localStorage.setItem('passiveIncomeData', JSON.stringify(state.data))
    
    // 自动创建增量备份（每10次保存触发一次）
    autoBackupCounter++
    if (autoBackupCounter >= 10) {
      autoBackupCounter = 0
      const incrementalBackup = dataManager.createIncrementalBackup(state.data)
      if (incrementalBackup) {
        const backupKey = `${dataManager.BACKUP_KEY_PREFIX || 'pi_backup_'}${Date.now()}_inc`
        localStorage.setItem(backupKey, JSON.stringify(incrementalBackup))
      }
    }
  } catch (error) {
    console.error('Failed to save data:', error)
  }
}

// 自动备份计数器
let autoBackupCounter = 0

// 监听数据变化自动保存
watch(() => state.data, saveData, { deep: true })

// 计算属性
const streak = computed(() => state.data.learningProgress.streak)
const completedSkills = computed(() => state.data.learningProgress.completedSkills.length)
const totalSkills = computed(() => 100) // 总技能数
const learningProgress = computed(() => {
  return Math.round((completedSkills.value / totalSkills.value) * 100)
})
const monthlyIncome = computed(() => {
  const currentMonth = new Date().toISOString().slice(0, 7)
  return state.data.incomeData.monthly[currentMonth] || 0
})
const notesCount = computed(() => state.data.notes.length)
const totalIncome = computed(() => state.data.incomeData.total)

// 方法
const setStreak = (days) => {
  state.data.learningProgress.streak = days
}

const addCompletedSkill = (skillId) => {
  if (!state.data.learningProgress.completedSkills.includes(skillId)) {
    state.data.learningProgress.completedSkills.push(skillId)
    addHistory({
      type: 'learning',
      content: `学习了新技能: ${skillId}`,
      timestamp: Date.now(),
    })
  }
}

const removeCompletedSkill = (skillId) => {
  const index = state.data.learningProgress.completedSkills.indexOf(skillId)
  if (index > -1) {
    state.data.learningProgress.completedSkills.splice(index, 1)
  }
}

const doCheckin = () => {
  const today = new Date().toISOString().split('T')[0]
  if (state.data.learningProgress.lastCheckin !== today) {
    state.data.learningProgress.streak += 1
    state.data.learningProgress.lastCheckin = today
    state.data.learningProgress.learningDays += 1
    addHistory({
      type: 'checkin',
      content: '完成每日打卡',
      timestamp: Date.now(),
    })
    showToast('🎉 打卡成功!继续保持!', 'success')
  } else {
    showToast('今天已经打卡过了', 'info')
  }
}

const addNote = (note) => {
  state.data.notes.unshift({
    ...note,
    id: Date.now(),
    timestamp: Date.now(),
  })
  showToast('笔记已保存', 'success')
}

const updateNote = (id, content) => {
  const note = state.data.notes.find(n => n.id === id)
  if (note) {
    note.content = content
    note.timestamp = Date.now()
  }
}

const deleteNote = (id) => {
  state.data.notes = state.data.notes.filter(n => n.id !== id)
  showToast('笔记已删除', 'success')
}

const addMilestone = (milestoneId) => {
  if (!state.data.milestones.completed.includes(milestoneId)) {
    state.data.milestones.completed.push(milestoneId)
    state.data.milestones.achievements[milestoneId] = Date.now()
    addHistory({
      type: 'milestone',
      content: `达成里程碑: ${milestoneId}`,
      timestamp: Date.now(),
    })
    showToast('🏆 恭喜达成里程碑!', 'success')
  }
}

const removeMilestone = (milestoneId) => {
  const index = state.data.milestones.completed.indexOf(milestoneId)
  if (index > -1) {
    state.data.milestones.completed.splice(index, 1)
    delete state.data.milestones.achievements[milestoneId]
  }
}

// 周行动清单
const toggleWeeklyAction = (actionId) => {
  const action = state.data.weeklyActions.find(a => a.id === actionId)
  if (action && !action.completed) {
    action.completed = true
    showToast('🎉 任务完成!', 'success')
  }
}

const resetWeeklyActions = () => {
  state.data.weeklyActions.forEach(a => {
    a.completed = false
  })
  showToast('已重置本周任务', 'info')
}

const saveMonthlyIncome = (month, amountOrData) => {
  // 支持两种格式：数字(总金额) 或 对象(分类明细)
  if (typeof amountOrData === 'number') {
    // 数字：直接作为总金额
    state.data.incomeData.monthly[month] = { total: amountOrData }
    const currentTotal = getMonthlyTotal(month)
    const diff = amountOrData - currentTotal
    state.data.incomeData.total += diff
    addHistory({
      type: 'income',
      content: `记录${month}收入: ¥${amountOrData}`,
      timestamp: Date.now(),
    })
  } else if (typeof amountOrData === 'object') {
    // 对象：包含分类明细
    state.data.incomeData.monthly[month] = amountOrData
    const total = getMonthlyTotal(month)
    const currentSaved = state.data.incomeData.monthly[month]?._savedTotal || 0
    const diff = total - currentSaved
    if (diff !== 0) {
      state.data.incomeData.total += diff
      state.data.incomeData.monthly[month]._savedTotal = total
      addHistory({
        type: 'income',
        content: `更新${month}收入: ¥${total}`,
        timestamp: Date.now(),
      })
    }
  }
  showToast('收入数据已保存', 'success')
}

// 辅助函数：计算月度总收入
const getMonthlyTotal = (month) => {
  const data = state.data.incomeData.monthly[month]
  if (!data) return 0
  if (typeof data === 'number') return data
  // 排除_savedTotal字段
  return Object.entries(data)
    .filter(([key]) => key !== '_savedTotal')
    .reduce((sum, [, value]) => sum + (value || 0), 0)
}

const addHistory = (record) => {
  state.data.history.unshift(record)
  // 只保留最近1000条
  if (state.data.history.length > 1000) {
    state.data.history = state.data.history.slice(0, 1000)
  }
}

const exportData = (options = {}) => {
  return dataManager.exportDataPackage(state.data, options)
}

const importData = (importData, options = {}) => {
  // 保存回滚点
  dataManager.saveRollbackPoint(state.data)
  
  try {
    const result = dataManager.importDataPackage(importData, options)
    
    if (result.success) {
      state.data = result.data
      return result
    }
  } catch (error) {
    // 导入失败，不清除回滚点，允许用户回滚
    throw error
  }
}

const rollbackImport = () => {
  const rollbackData = dataManager.performRollback()
  if (rollbackData) {
    state.data = rollbackData
    return true
  }
  return false
}

const createBackup = () => {
  return dataManager.saveFullBackup(state.data)
}

const getBackups = () => {
  return dataManager.getBackupList()
}

const restoreFromBackup = (backupKey) => {
  // 保存回滚点
  dataManager.saveRollbackPoint(state.data)
  
  const restoredData = dataManager.restoreBackup(backupKey)
  state.data = restoredData
  return true
}

const setActiveTab = (tabId) => {
  state.activeTab = tabId
}

const showToast = (message, type = 'info') => {
  state.toast = {
    message,
    type,
    id: Date.now(),
  }
  setTimeout(() => {
    state.toast = null
  }, 5000)
}

const showModal = (content) => {
  state.modal = content
}

const closeModal = () => {
  state.modal = null
}

// ============ 用户认证 ============
const getUsers = () => {
  try {
    return JSON.parse(localStorage.getItem('pi_users') || '{}')
  } catch {
    return {}
  }
}

const saveUsers = (users) => {
  localStorage.setItem('pi_users', JSON.stringify(users))
}

const register = (username, password) => {
  const users = getUsers()
  if (users[username]) {
    return { success: false, message: '用户名已存在' }
  }
  users[username] = { 
    password: btoa(password), 
    createdAt: new Date().toISOString() 
  }
  saveUsers(users)
  
  // 自动登录
  state.currentUser = username
  localStorage.setItem('pi_current_user', username)
  
  return { success: true }
}

const login = (username, password) => {
  const users = getUsers()
  const user = users[username]
  
  if (!user) {
    return { success: false, message: '用户不存在' }
  }
  
  if (atob(user.password) !== password) {
    return { success: false, message: '密码错误' }
  }
  
  state.currentUser = username
  localStorage.setItem('pi_current_user', username)
  
  return { success: true }
}

const logout = () => {
  state.currentUser = null
  localStorage.removeItem('pi_current_user')
}

const checkLogin = () => {
  const savedUser = localStorage.getItem('pi_current_user')
  if (savedUser) {
    const users = getUsers()
    if (users[savedUser]) {
      state.currentUser = savedUser
    }
  }
}

// 初始化时检查登录状态
checkLogin()

// 初始化
loadData()

// 导出 store
export function useStore() {
  return {
    state,
    streak,
    completedSkills,
    totalSkills,
    learningProgress,
    monthlyIncome,
    notesCount,
    totalIncome,
    setStreak,
    addCompletedSkill,
    removeCompletedSkill,
    doCheckin,
    addNote,
    updateNote,
    deleteNote,
    addMilestone,
    removeMilestone,
    saveMonthlyIncome,
    addHistory,
    exportData,
    importData,
    rollbackImport,
    createBackup,
    getBackups,
    restoreFromBackup,
    setActiveTab,
    showToast,
    showModal,
    closeModal,
    // 用户认证
    register,
    login,
    logout,
    // 周行动清单
    toggleWeeklyAction,
    resetWeeklyActions,
  }
}
