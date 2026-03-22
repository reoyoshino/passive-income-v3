<template>
  <header class="header">
    <div class="logo">
      <div class="logo-icon-wrapper">
        <span class="logo-icon">💰</span>
        <div class="logo-pulse"></div>
      </div>
      <h1 class="logo-title">被动收入路线图 <span class="pro-badge">Pro</span></h1>
    </div>
    
    <div class="header-actions">
      <!-- 主题切换 -->
      <button 
        class="btn btn-icon theme-toggle" 
        @click="toggleTheme"
        :title="isDarkMode ? '切换到浅色模式' : '切换到深色模式'"
      >
        <span class="theme-icon">{{ isDarkMode ? '☀️' : '🌙' }}</span>
      </button>
      
      <!-- 用户区域 -->
      <div class="user-area">
        <template v-if="store.state.currentUser">
          <div class="user-info" @click="handleLogout" title="点击退出登录">
            <div class="user-avatar">{{ store.state.currentUser.charAt(0).toUpperCase() }}</div>
            <span class="user-name">{{ store.state.currentUser }}</span>
          </div>
        </template>
        <template v-else>
          <button class="btn btn-primary" @click="showAuthModal('login')">
            登录
          </button>
          <button class="btn btn-secondary" @click="showAuthModal('register')">
            注册
          </button>
        </template>
      </div>
      
      <button class="btn btn-secondary" @click="exportData">
        <span class="btn-icon-text">📥</span>
        <span class="btn-label">导出</span>
      </button>
      
      <button class="btn btn-secondary" @click="triggerImport">
        <span class="btn-icon-text">📤</span>
        <span class="btn-label">导入</span>
      </button>
      
      <input
        type="file"
        ref="importInput"
        style="display: none"
        accept=".json"
        @change="importData"
      >
    </div>
    
    <!-- 登录/注册弹窗 -->
    <AuthModal 
      :show="authModalVisible" 
      :initialTab="authModalTab"
      @close="authModalVisible = false"
    />
  </header>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '../store'
import AuthModal from './AuthModal.vue'

const store = useStore()
const importInput = ref(null)

// 认证弹窗
const authModalVisible = ref(false)
const authModalTab = ref('login')

// 主题状态
const isDarkMode = ref(true)

onMounted(() => {
  // 检查系统偏好或存储的主题
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) {
    isDarkMode.value = savedTheme === 'dark'
  } else {
    isDarkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  applyTheme()
})

const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value
  localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light')
  applyTheme()
  store.showToast(isDarkMode.value ? '🌙 已切换到深色模式' : '☀️ 已切换到浅色模式', 'info')
}

const applyTheme = () => {
  document.documentElement.setAttribute('data-theme', isDarkMode.value ? 'dark' : 'light')
}

const showAuthModal = (tab) => {
  authModalTab.value = tab
  authModalVisible.value = true
}

const handleLogout = () => {
  if (confirm('确定要退出登录吗？')) {
    store.logout()
    store.showToast('已退出登录', 'info')
  }
}

const exportData = () => {
  const data = store.exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `passive_income_backup_${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
  store.showToast('数据已导出成功!', 'success')
}

const triggerImport = () => {
  importInput.value?.click()
}

const importData = (event) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      store.importData(data)
      store.showToast('数据导入成功!', 'success')
    } catch (error) {
      store.showToast('导入失败: 文件格式错误', 'error')
    }
  }
  reader.readAsText(file)
  event.target.value = ''
}
</script>

<style scoped>
.header {
  padding: var(--space-md) var(--space-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid var(--border-light);
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.logo-icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-icon {
  font-size: var(--text-3xl);
  filter: drop-shadow(0 2px 8px rgba(232, 184, 75, 0.5));
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

.logo-pulse {
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(232, 184, 75, 0.3), transparent 70%);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.2); opacity: 0.8; }
}

.logo-title {
  font-size: var(--text-xl);
  font-weight: 700;
  background: linear-gradient(135deg, var(--gold), var(--gold-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.pro-badge {
  font-size: 0.6em;
  background: linear-gradient(135deg, var(--green), var(--green-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  padding: 2px 6px;
  vertical-align: super;
  margin-left: 4px;
}

.header-actions {
  display: flex;
  gap: var(--space-md);
  align-items: center;
}

/* 主题切换按钮 */
.theme-toggle {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-full);
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--card-bg);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-toggle:hover {
  transform: rotate(15deg) scale(1.05);
  border-color: var(--gold);
  box-shadow: 0 0 16px rgba(232, 184, 75, 0.3);
}

.theme-icon {
  font-size: var(--text-xl);
  transition: transform 0.3s ease;
}

.theme-toggle:hover .theme-icon {
  transform: rotate(360deg);
}

/* 用户区域 */
.user-area {
  display: flex;
  gap: var(--space-sm);
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  cursor: pointer;
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-full);
  transition: all 0.3s ease;
}

.user-info:hover {
  background: var(--card-bg-hover);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--gold), var(--gold-light));
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: var(--text-inverse);
  font-size: var(--text-sm);
  box-shadow: 0 2px 8px rgba(232, 184, 75, 0.3);
  transition: transform 0.3s ease;
}

.user-info:hover .user-avatar {
  transform: scale(1.1);
}

.user-name {
  font-size: var(--text-sm);
  color: var(--text);
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 按钮样式 */
.btn-icon-text {
  font-size: var(--text-base);
}

.btn-label {
  transition: all 0.3s ease;
}

/* 按钮悬浮效果 */
.btn-secondary {
  position: relative;
  overflow: hidden;
}

.btn-secondary::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(232, 184, 75, 0.1), transparent);
  transition: left 0.5s ease;
}

.btn-secondary:hover::before {
  left: 100%;
}

@media (max-width: 768px) {
  .header {
    padding: var(--space-sm);
    flex-direction: column;
    gap: var(--space-sm);
  }

  .logo-title {
    font-size: var(--text-lg);
  }

  .header-actions {
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
    gap: var(--space-sm);
  }

  .user-name {
    display: none;
  }

  .btn-label {
    display: none;
  }

  .btn-icon-text {
    margin: 0;
  }

  .theme-toggle {
    width: 40px;
    height: 40px;
  }
}
</style>
