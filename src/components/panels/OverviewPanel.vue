<template>
  <div class="overview-panel">
    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">🔥</div>
        <div class="stat-value">{{ streak }}</div>
        <div class="stat-label">连续打卡</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📚</div>
        <div class="stat-value">{{ completedSkills }}</div>
        <div class="stat-label">已学技能</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-value">¥{{ formatMoney(monthlyIncome) }}</div>
        <div class="stat-label">本月收入</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-value">{{ notesCount }}</div>
        <div class="stat-label">学习笔记</div>
      </div>
    </div>

    <!-- 数据管理卡片 -->
    <div class="card data-card">
      <h3>💾 数据管理</h3>
      
      <!-- 导出选项 -->
      <div class="data-section">
        <h4>📤 导出数据</h4>
        <div class="data-actions">
          <button class="btn btn-primary" @click="exportData">
            📄 导出JSON
          </button>
          <button class="btn btn-primary" @click="showEncryptExport = true">
            🔒 加密导出
          </button>
          <button class="btn btn-secondary" @click="createBackup">
            💾 创建备份
          </button>
        </div>
      </div>
      
      <!-- 导入选项 -->
      <div class="data-section">
        <h4>📥 导入数据</h4>
        <div class="data-actions">
          <label class="btn btn-secondary import-btn">
            📄 导入JSON
            <input type="file" accept=".json" @change="importData" style="display: none;">
          </label>
          <label class="btn btn-secondary import-btn">
            🔓 解密导入
            <input type="file" accept=".json,.enc" @change="importEncrypted" style="display: none;">
          </label>
        </div>
        <p class="data-hint">支持普通JSON和加密文件导入</p>
      </div>
      
      <!-- 备份列表 -->
      <div class="data-section" v-if="backupList.length > 0">
        <h4>🗄️ 备份管理</h4>
        <div class="backup-list">
          <div v-for="backup in backupList.slice(0, 5)" :key="backup.key" class="backup-item">
            <div class="backup-info">
              <span class="backup-type" :class="backup.type">{{ backup.type === 'full' ? '完整' : '增量' }}</span>
              <span class="backup-date">{{ formatDate(backup.date) }}</span>
              <span class="backup-version">v{{ backup.schemaVersion }}</span>
            </div>
            <button class="btn btn-sm" @click="restoreBackup(backup.key)">恢复</button>
          </div>
        </div>
      </div>
      
      <!-- 回滚按钮 -->
      <div class="data-section" v-if="canRollback">
        <div class="rollback-notice">
          <span>⚠️ 可以回滚到导入前的状态</span>
          <button class="btn btn-warning btn-sm" @click="rollbackImport">
            ↩️ 回滚
          </button>
        </div>
      </div>
      
      <!-- 危险操作 -->
      <div class="data-section danger-zone">
        <h4>⚠️ 危险操作</h4>
        <button class="btn btn-danger" @click="clearAllData">
          🗑️ 清空所有数据
        </button>
      </div>
      
      <div class="data-info">
        <p>📅 数据版本: <span class="highlight">{{ dataVersion }}</span></p>
        <p>💰 累计总收入: <span class="highlight">¥{{ formatMoney(totalIncome) }}</span></p>
        <p>📊 学习进度: <span class="highlight">{{ learningProgress }}%</span></p>
      </div>
    </div>
    
    <!-- 加密导出弹窗 -->
    <div v-if="showEncryptExport" class="modal-overlay" @click.self="showEncryptExport = false">
      <div class="modal-content">
        <h3>🔒 加密导出</h3>
        <div class="form-group">
          <label>设置密码（至少6位）:</label>
          <input 
            type="password" 
            v-model="encryptPassword" 
            class="input" 
            placeholder="请输入密码"
            @keyup.enter="exportEncrypted"
          >
          <input 
            type="password" 
            v-model="encryptPasswordConfirm" 
            class="input mt-sm" 
            placeholder="确认密码"
            @keyup.enter="exportEncrypted"
          >
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showEncryptExport = false">取消</button>
          <button class="btn btn-primary" @click="exportEncrypted" :disabled="!canEncrypt">
            导出加密文件
          </button>
        </div>
      </div>
    </div>
    
    <!-- 解密导入弹窗 -->
    <div v-if="showDecryptImport" class="modal-overlay" @click.self="showDecryptImport = false">
      <div class="modal-content">
        <h3>🔓 解密导入</h3>
        <div class="form-group">
          <label>输入密码:</label>
          <input 
            type="password" 
            v-model="decryptPassword" 
            class="input" 
            placeholder="请输入密码"
            @keyup.enter="confirmDecryptImport"
          >
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showDecryptImport = false">取消</button>
          <button class="btn btn-primary" @click="confirmDecryptImport" :disabled="!decryptPassword">
            解密导入
          </button>
        </div>
      </div>
    </div>

    <!-- 打卡区域 -->
    <div class="card checkin-card">
      <h3>📅 每日打卡</h3>
      <div class="checkin-content">
        <button class="btn btn-primary checkin-btn" @click="doCheckin">
          <span v-if="canCheckin">✅ 今日打卡</span>
          <span v-else>🎉 已打卡</span>
        </button>
        <div class="checkin-info">
          <p>连续打卡: <span class="highlight">{{ streak }}天</span></p>
          <p>总学习天数: <span class="highlight">{{ learningDays }}天</span></p>
        </div>
      </div>
    </div>

    <!-- 净资产快照 -->
    <div class="card net-worth-card">
      <h3>💼 净资产快照</h3>
      <div class="net-worth-grid">
        <div class="input-group">
          <label>股票/基金(万元)</label>
          <input type="number" class="input" v-model.number="netWorth.stocks" @change="saveNetWorth">
        </div>
        <div class="input-group">
          <label>房产估值(万元)</label>
          <input type="number" class="input" v-model.number="netWorth.realEstate" @change="saveNetWorth">
        </div>
        <div class="input-group">
          <label>现金/存款(万元)</label>
          <input type="number" class="input" v-model.number="netWorth.cash" @change="saveNetWorth">
        </div>
        <div class="input-group">
          <label>负债(万元)</label>
          <input type="number" class="input" v-model.number="netWorth.debt" @change="saveNetWorth">
        </div>
        <div class="input-group">
          <label>目标年收入(万元)</label>
          <input type="number" class="input" v-model.number="netWorth.targetIncome" @change="saveNetWorth">
        </div>
        <div class="input-group">
          <label>预期年化收益率(%)</label>
          <input type="number" class="input" v-model.number="netWorth.expectedReturn" @change="saveNetWorth">
        </div>
      </div>

      <div class="net-worth-summary">
        <div class="summary-item">
          <span>当前净资产</span>
          <span class="value">¥{{ formatMoney(totalNetWorth) }}</span>
        </div>
        <div class="summary-item">
          <span>财自所需本金</span>
          <span class="value">¥{{ formatMoney(requiredCapital) }}</span>
        </div>
        <div class="summary-item">
          <span>距目标缺口</span>
          <span class="value" :class="{ negative: gap < 0 }">¥{{ formatMoney(gap) }}</span>
        </div>
        <div class="summary-item">
          <span>预计所需年数</span>
          <span class="value">{{ yearsToFreedom }}年</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: Math.min(100, freedomProgress) + '%' }"></div>
        </div>
        <div class="progress-text">自由进度: {{ freedomProgress }}%</div>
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
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: learningProgress + '%' }"></div>
      </div>
    </div>

    <!-- 本周行动清单 -->
    <div class="card action-card">
      <h3>🎯 本周行动清单</h3>
      <div class="action-list">
        <div v-for="action in weeklyActions" :key="action.id" class="action-item" :class="{ completed: action.completed }">
          <input type="checkbox" :checked="action.completed" @change="toggleAction(action.id)">
          <span>{{ action.text }}</span>
        </div>
      </div>
      <button class="btn btn-secondary" @click="showAddActionModal">
        ➕ 添加自定义任务
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '../../store'
import dataManager from '../../utils/dataManager.js'

const store = useStore()

// ============ 数据管理状态 ============
const showEncryptExport = ref(false)
const showDecryptImport = ref(false)
const encryptPassword = ref('')
const encryptPasswordConfirm = ref('')
const decryptPassword = ref('')
const pendingImportFile = ref(null)
const backupList = ref([])
const canRollback = ref(false)

// 检查是否可以回滚
const checkRollback = () => {
  canRollback.value = !!dataManager.getRollbackData()
}

// 加载备份列表
const loadBackupList = () => {
  backupList.value = store.getBackups()
}

onMounted(() => {
  loadBackupList()
  checkRollback()
})

// 加密导出相关
const canEncrypt = computed(() => {
  return encryptPassword.value.length >= 6 && 
         encryptPassword.value === encryptPasswordConfirm.value
})

// 计算属性
const streak = computed(() => store.streak.value)
const completedSkills = computed(() => store.completedSkills.value)
const monthlyIncome = computed(() => store.monthlyIncome.value)
const notesCount = computed(() => store.notesCount.value)
const learningProgress = computed(() => store.learningProgress.value)
const learningDays = computed(() => store.state.data.learningProgress.learningDays)
const totalIncome = computed(() => store.totalIncome.value)
const netWorth = computed(() => store.state.data.netWorth)
const dataVersion = computed(() => store.state.data.version || '4.0.0')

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
  if (totalNetWorth.value <= 0) return 0
  const annualReturn = netWorth.value.expectedReturn / 100
  if (annualReturn <= 0) return Infinity
  return Math.ceil(Math.log(requiredCapital.value / totalNetWorth.value) / Math.log(1 + annualReturn))
})

const freedomProgress = computed(() => {
  if (requiredCapital.value === 0) return 100
  return Math.min(100, Math.round((totalNetWorth.value / requiredCapital.value) * 100))
})

const canCheckin = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return store.state.data.learningProgress.lastCheckin !== today
})

const weeklyActions = computed(() => store.state.data.weeklyActions || [])

// ============ 导出/导入方法 ============

// 普通导出
const exportData = () => {
  try {
    const exportObj = store.exportData()
    const dataStr = JSON.stringify(exportObj, null, 2)
    downloadFile(dataStr, `passive-income-${getExportFileName()}.json`, 'application/json')
    store.showToast('📄 数据导出成功！', 'success')
  } catch (error) {
    console.error('Export error:', error)
    store.showToast('❌ 导出失败：' + error.message, 'error')
  }
}

// 加密导出
const exportEncrypted = () => {
  if (!canEncrypt.value) {
    store.showToast('⚠️ 密码长度至少6位且两次输入一致', 'warning')
    return
  }
  
  try {
    const exportObj = store.exportData({ encrypted: true, password: encryptPassword.value })
    const dataStr = JSON.stringify(exportObj, null, 2)
    downloadFile(dataStr, `passive-income-encrypted-${getExportFileName()}.enc`, 'application/octet-stream')
    showEncryptExport.value = false
    encryptPassword.value = ''
    encryptPasswordConfirm.value = ''
    store.showToast('🔒 加密导出成功！请妥善保管密码', 'success')
  } catch (error) {
    console.error('Encrypted export error:', error)
    store.showToast('❌ 加密导出失败：' + error.message, 'error')
  }
}

// 创建备份
const createBackup = () => {
  try {
    const backupKey = store.createBackup()
    loadBackupList()
    store.showToast('💾 备份创建成功！', 'success')
  } catch (error) {
    console.error('Backup error:', error)
    store.showToast('❌ 备份失败：' + error.message, 'error')
  }
}

// 获取导出文件名
const getExportFileName = () => {
  return new Date().toISOString().split('T')[0]
}

// 下载文件辅助函数
const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 读取文件辅助函数
const readFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = (e) => reject(new Error('文件读取失败'))
    reader.readAsText(file)
  })
}

// 数据导入
const importData = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  if (!confirm('⚠️ 导入将覆盖当前所有数据！\n\n建议：导入前先创建备份。是否继续？')) {
    event.target.value = ''
    return
  }
  
  try {
    const content = await readFile(file)
    const data = JSON.parse(content)
    
    // 验证数据格式
    if (!data.version || !data.learningProgress) {
      throw new Error('无效的数据格式')
    }
    
    const result = store.importData(data)
    store.showToast('📥 数据导入成功！', 'success')
    
    if (result.migrated) {
      store.showToast(`🔄 数据已从 v${data.version} 迁移到 v${result.data.version}`, 'info')
    }
    
    checkRollback()
    loadBackupList()
    
    // 刷新页面以加载新数据
    setTimeout(() => {
      window.location.reload()
    }, 1500)
  } catch (error) {
    console.error('Import error:', error)
    store.showToast('❌ 导入失败：' + error.message, 'error')
  }
  
  event.target.value = ''
}

// 加密导入 - 读取文件后弹出密码框
const importEncrypted = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  pendingImportFile.value = file
  showDecryptImport.value = true
  decryptPassword.value = ''
  
  event.target.value = ''
}

// 确认解密导入
const confirmDecryptImport = async () => {
  if (!pendingImportFile.value || !decryptPassword.value) return
  
  try {
    const content = await readFile(pendingImportFile.value)
    const data = JSON.parse(content)
    
    if (data.type !== 'encrypted') {
      throw new Error('这不是一个加密文件')
    }
    
    const result = store.importData(data, { password: decryptPassword.value })
    showDecryptImport.value = false
    pendingImportFile.value = null
    decryptPassword.value = ''
    
    store.showToast('🔓 解密导入成功！', 'success')
    checkRollback()
    loadBackupList()
    
    setTimeout(() => {
      window.location.reload()
    }, 1500)
  } catch (error) {
    console.error('Decrypt import error:', error)
    store.showToast('🔓 解密失败：' + error.message, 'error')
  }
}

// 恢复备份
const restoreBackup = (backupKey) => {
  if (!confirm('⚠️ 恢复备份将覆盖当前所有数据！\n\n是否继续？')) {
    return
  }
  
  try {
    store.restoreFromBackup(backupKey)
    store.showToast('🗄️ 备份恢复成功！', 'success')
    loadBackupList()
    
    setTimeout(() => {
      window.location.reload()
    }, 1500)
  } catch (error) {
    console.error('Restore error:', error)
    store.showToast('❌ 恢复失败：' + error.message, 'error')
  }
}

// 回滚
const rollbackImport = () => {
  if (!confirm('↩️ 确认回滚到导入前的状态？')) {
    return
  }
  
  try {
    const success = store.rollbackImport()
    if (success) {
      canRollback.value = false
      store.showToast('↩️ 已回滚到导入前的状态', 'success')
      loadBackupList()
      
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    } else {
      store.showToast('⚠️ 无可回滚的数据', 'warning')
    }
  } catch (error) {
    console.error('Rollback error:', error)
    store.showToast('❌ 回滚失败：' + error.message, 'error')
  }
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// 清空数据
const clearAllData = () => {
  const confirmText = prompt('⚠️ 危险操作！\n\n请输入"确认清空"来确认删除所有数据：')
  
  if (confirmText === '确认清空') {
    if (confirm('最后确认：所有数据将被永久删除！')) {
      localStorage.removeItem('passiveIncomeData')
      localStorage.removeItem('pi_users')
      localStorage.removeItem('pi_current_user')
      
      store.showToast('所有数据已清空，页面将重新加载', 'success')
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    }
  } else if (confirmText !== null && confirmText !== '') {
    store.showToast('验证码不正确，操作已取消', 'warning')
  }
}

// 方法
const formatMoney = (value) => {
  if (value === null || value === undefined || isNaN(value)) return '0'
  if (value >= 100000000) {
    return (value / 100000000).toFixed(2) + '亿'
  } else if (value >= 10000) {
    return (value / 10000).toFixed(2) + '万'
  } else {
    return value.toLocaleString()
  }
}

const doCheckin = () => {
  store.doCheckin()
}

const saveNetWorth = () => {
  store.showToast('净资产数据已保存', 'success')
}

const toggleAction = (id) => {
  store.toggleWeeklyAction(id)
}

const showAddActionModal = () => {
  const text = prompt('请输入新任务内容：')
  if (text && text.trim()) {
    const newId = Math.max(...weeklyActions.value.map(a => a.id), 0) + 1
    store.state.data.weeklyActions.push({
      id: newId,
      text: text.trim(),
      completed: false
    })
    store.showToast('新任务已添加!', 'success')
  }
}
</script>

<style scoped>
.overview-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-md);
}

.stat-card {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(232, 184, 75, 0.2);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  text-align: center;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(232, 184, 75, 0.2);
}

.stat-icon {
  font-size: var(--text-3xl);
  margin-bottom: var(--space-sm);
}

.stat-value {
  font-size: var(--text-2xl);
  font-weight: bold;
  color: var(--gold);
  margin-bottom: var(--space-xs);
}

.stat-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

/* 数据管理卡片 */
.data-card {
  background: linear-gradient(135deg, rgba(69, 123, 157, 0.1), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(78, 204, 163, 0.2);
  transition: all 0.3s ease;
}

.data-card:hover {
  border-color: rgba(78, 204, 163, 0.4);
  box-shadow: 0 8px 24px rgba(78, 204, 163, 0.1);
}

.data-card h3 {
  color: var(--green);
  margin-bottom: var(--space-md);
}

.data-actions {
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
  margin-bottom: var(--space-lg);
}

.import-btn {
  cursor: pointer;
}

.data-info {
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
  padding: var(--space-md);
}

.data-info p {
  margin: var(--space-xs) 0;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.highlight {
  color: var(--gold);
  font-weight: bold;
}

.checkin-card {
  background: linear-gradient(135deg, rgba(78, 204, 163, 0.1), rgba(69, 123, 157, 0.05));
  border: 1px solid rgba(78, 204, 163, 0.2);
}

.checkin-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  align-items: center;
}

.checkin-btn {
  padding: var(--space-lg) var(--space-2xl);
  font-size: var(--text-lg);
  border-radius: var(--radius-xl);
}

.checkin-info {
  display: flex;
  gap: var(--space-xl);
  color: var(--text-secondary);
}

.highlight {
  color: var(--gold);
  font-weight: bold;
}

.net-worth-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.input-group label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.net-worth-summary {
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
}

.summary-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-sm);
  font-size: var(--text-base);
}

.summary-item .value {
  color: var(--gold);
  font-weight: bold;
}

.summary-item .value.negative {
  color: var(--green);
}

.progress-bar {
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  height: 12px;
  overflow: hidden;
  margin: var(--space-lg) 0;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--gold), var(--green));
  transition: width 0.5s ease;
  border-radius: var(--radius-sm);
}

.progress-text {
  text-align: center;
  color: var(--gold);
  font-weight: bold;
}

.progress-card {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(232, 184, 75, 0.2);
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
  padding: var(--space-sm);
  background: rgba(255, 255, 255, 0.04);
  border-radius: var(--radius-md);
  transition: all 0.3s ease;
}

.action-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.action-item.completed {
  opacity: 0.5;
  text-decoration: line-through;
}

.action-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .data-actions {
    flex-direction: column;
  }

  .checkin-info {
    flex-direction: column;
    gap: var(--space-sm);
    text-align: center;
  }

  .net-worth-grid {
    grid-template-columns: 1fr;
  }

  .progress-stats {
    grid-template-columns: 1fr;
  }
}
</style>
